import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { loadGameEngine } from "./load-game-engine.mjs";
import { plannerFixture } from "./planner-harness.mjs";

const engine = loadGameEngine(false, source => source + "\nexport { retirementDeveloperCatalog, retirementScene };\n");
const { retirementDeveloperCatalog, retirementScene } =
  createRequire(import.meta.url)(join(engine.testBuildRoot, "app/page.js"));
const catalog = retirementDeveloperCatalog();
const prefix = "developer-retirement-";
const stats = { familySupport: 62, coachFavor: 15, peerFavor: 28 };

test("无人挽留时，退赛协商不虚构挽留、失眠或动机", () => {
  for (const coachFavor of [-4, 10]) {
    const scene = retirementScene({ stage: "early-study", step: 1 }, { coachFavor, familySupport: 20, peerFavor: 3 });
    for (const c of scene.choices) assert.doesNotMatch(c.title + c.result, /挽留|持续失眠|大家明显松了口气/);
  }
});

function localCopy(t, copy, game = engine) {
  const runtime = createRequire(import.meta.url)(join(game.testBuildRoot, "app/story-text-runtime.js"));
  t.mock.method(runtime, "loadStoryTextOverrides", () => copy);
}

test("退赛协商的十二种现场各用自己的稿子；旧版只展示过的组合仍沿用原键", t => {
  assert.equal(new Set(catalog.map(e => e.id)).size, catalog.length);
  const variants = catalog.filter(event => event.archive.clusterKey === prefix + "mid-course-1");
  assert.equal(variants.length, 12);
  assert.equal(new Set(variants.map(e => e.archive.variantLabel)).size, 12);
  const copy = Object.fromEntries(variants.map(event => [event.id, { title: event.id, body: [event.id] }]));
  localCopy(t, copy);
  const flow = { stage: "mid-course", step: 1 };
  const selected = new Set();
  for (const familySupport of [61, 62]) for (const coachFavor of [5, 10, 15]) for (const peerFavor of [27, 28]) {
    const scene = retirementScene(flow, { familySupport, coachFavor, peerFavor });
    const entry = variants.find(e => e.id === scene.title);
    assert.ok(entry);
    assert.deepEqual(scene.body, [entry.id]);
    assert.deepEqual(scene.choices.map(c => c.effects), entry.choices.map(c => c.effects));
    selected.add(scene.title);
  }
  assert.equal(selected.size, 12);
  assert.equal(retirementScene(flow, stats).title, prefix + "mid-course-1");
  assert.ok(!selected.has(retirementScene({ stage: "early-study", step: 1 }, stats).title));
});

test("家长施压和教练劝退不与主动退赛串稿，最终协商仍按原阶段结算", t => {
  localCopy(t, {
    [prefix + "family-pressure"]: { title: "家长单独稿" },
    [prefix + "coach-pressure"]: { title: "教练单独稿" },
    [prefix + "after-medal-0"]: { title: "自己单独稿" },
    [prefix + "after-medal-2"]: { title: "奖牌之后" },
  });
  const open = { stage: "after-medal", step: 0 };
  assert.equal(retirementScene(open, stats).title, "自己单独稿");
  assert.equal(retirementScene({ ...open, initiatedBy: "family" }, stats).title, "家长单独稿");
  assert.equal(retirementScene({ ...open, initiatedBy: "coach" }, stats).title, "教练单独稿");
  const final = retirementScene({ ...open, step: 2, initiatedBy: "family" }, stats);
  assert.equal(final.title, "奖牌之后");
  assert.equal(final.choices[0].action, "retire");
  assert.equal(final.choices[0].effects.mindset, -1);
  assert.equal(retirementScene({ stage: "mid-course", step: 2 }, stats).choices[0].effects.mindset, -3);
});

test("联赛资格用尽后，显示作者的交接原稿，三项确认仍不能延长参赛资格", () => {
  const flow = { stage: "second-failure", step: 0, initiatedBy: "eligibility" };
  const opening = retirementScene(flow, stats);
  assert.equal(opening.choices.length, 3);
  assert.ok(opening.choices.every(choice => choice.action === "advance"));
  const scene = retirementScene({ ...flow, step: 1 }, stats);
  assert.match(scene.body[0], /高考能上什么样的学校/);
  assert.match(scene.choices[0].result, /黑色硬壳笔记本/);
  assert.match(scene.choices[1].result, /教练没有拒绝/);
});

test("真实结算读取同一项修改，导入的额外字段不能伪造选择、改数值或改变路线", t => {
  const previous = globalThis.window;
  t.after(() => { if (previous === undefined) delete globalThis.window; else globalThis.window = previous; });
  const id = "forced-retire-refuse";
  const override = { [prefix + "family-pressure"]: {
    title: "家里的谈话", body: ["饭桌上放着一张成绩单。"],
    choices: { [id]: { title: "暂时留下", result: "你把成绩单折了两折。", action: "retire", id: "bad", effects: { san: 99 } } },
  } };
  const planner = plannerFixture();
  localCopy(t, override, planner.engine);
  const render = planner.start();
  render().setSeed("RETIRE-COPY");
  render().startCareer();
  render().setFirstChoice(render().openingEvent.choices[0].id);
  render().confirmOpening();
  const flow = { stage: "mid-course", step: 0, initiatedBy: "family" };
  render().setRetirementFlow(flow);
  const scene = render().retirementScene(flow, render().playerStats);
  assert.equal(scene.body[0], override[prefix + "family-pressure"].body[0]);
  const choice = scene.choices.find(c => c.id === id);
  assert.equal(choice.action, "cancel");
  assert.equal(choice.effects.san, -5);
  render().setRetirementChoice(id);
  render().resolveRetirementChoice();
  const result = render();
  assert.equal(result.eventResultNotice.title, scene.title);
  assert.equal(result.eventResultNotice.choice, "暂时留下");
  assert.equal(result.eventResultNotice.result, "你把成绩单折了两折。");
  assert.equal(result.retirementFlow, null);
  assert.equal(result.retirementCooldownUntil, result.week + 4);
  assert.ok(!result.storyTags.includes("已退赛"));
});
