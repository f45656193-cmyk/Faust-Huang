import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { causalLifeEvents, causalLifeDeveloperCatalog } from "../app/causal-life-events.ts";
import { createPostCareer, getPostScene, advancePostCareer, postCareerDeveloperCatalog } from "../app/post-career.ts";
import { loadGameEngine } from "./load-game-engine.mjs";
import { lifeMemoryParagraphs } from "../app/future-epilogues.ts";
import { linkedStoryDeveloperEvents } from "../app/event-library.ts";

const engine = loadGameEngine();
const { applyStoryTextOverride } = engine;
test("每个实际引擎测试副本使用独立目录，不会读取其他测试正在重写的脚本", () => {
  const second = loadGameEngine();
  assert.notEqual(engine.testBuildRoot, second.testBuildRoot);
});
test("道具改写保留10个事件的选择ID、顺序和即时数值", () => {
  const fingerprint = createHash("sha256").update(JSON.stringify(causalLifeEvents.map((event) => [event.id, event.choices.map((choice) => [choice.id, choice.effects])]))).digest("hex");
  assert.equal(fingerprint, "24d84496f78bd29d7a7e1831cb6ed84bf46a483daf3424194728f1298bbcbcec");
});
const futureId = "keepsake-letter-open-future";
const memory = (week) => ({ eventId: "keepsake-letter-first", week, choiceId: "letter-future", choiceTitle: "写给第二次联赛结束后的自己", result: "你把信封收好。", tags: ["letter:future-self"] });
function isolatedEvent(id, week, tags, memories, training = false, profile = "open", coachFavor = 10) {
  const resolved = engine.weeklyEventIds().filter((key) => key !== id);
  for (let seed = 0; seed < 30; seed++) {
    const event = engine.findWeeklyEvent(week, { social: 50, peerFavor: 30, coachFavor, san: 70, regularNeglectWeeks: 0 }, `LIFE-${seed}`, resolved, tags, {}, training, [], memories, profile);
    if (event.id === id) return event;
  }
  return null;
}

test("教练好感为负不会屏蔽无关课堂事件，普通周仍不冒出外培剧情", () => {
  assert(isolatedEvent("chain-classroom-01", 29, [], [], true, "open", -15));
  assert.equal(isolatedEvent("chain-classroom-01", 29, [], [], false, "open", -15), null);
});

test("外培旧链续改只动文案，十场的条件和即时结算保持不变", () => {
  const events = linkedStoryDeveloperEvents.filter((event) => event.causality?.chainId === "training-chaos");
  assert.equal(events.length, 10);
  const fingerprint = createHash("sha256").update(JSON.stringify(events.map((event) => [event.id, event.archive, event.phase, event.trigger, event.causality, event.choices.map((choice) => [choice.id, choice.effects])]))).digest("hex");
  assert.equal(fingerprint, "7969fcf134aae3116b49adace0c09d8a3882b2b45f8d136d06e56dbbde12fa0b");
});

test("未来信不能在第二次联赛前开封，也不能在真正考后被写信间隔作废", () => {
  assert.equal(isolatedEvent(futureId, 60, ["letter:future-self"], [memory(40)]), null);
  assert.equal(isolatedEvent(futureId, 100, ["letter:future-self"], [memory(12)]), null, "只有日期，没有实际考试结果不能开封");
  assert(isolatedEvent(futureId, 100, ["letter:future-self", "第2次省赛-最终名单确认"], [memory(12)]));
  assert.equal(isolatedEvent(futureId, 100, ["letter:future-self", "第2次省赛-最终名单确认"], [memory(12)], true), null);
});

test("家庭书信四种家长独立归档，实际周事件使用相同版本，选项数值不变", () => {
  const id = "keepsake-letter-open-family";
  const variants = causalLifeDeveloperCatalog.filter((event) => event.id === id);
  assert.equal(variants.length, 4);
  assert.equal(new Set(variants.map((event) => event.body.join(""))).size, 4);
  assert.equal(new Set(variants.flatMap((event) => event.choices.map((choice) => choice.result))).size, 8);
  for (const profile of ["anxious", "results", "longterm", "open"]) {
    const variant = variants.find((event) => event.archive.variantKey === `family-${profile}`);
    assert(variant, profile);
    const event = isolatedEvent(id, 40, ["letter:family"], [{ ...memory(28), choiceId: "letter-family", tags: ["letter:family"] }], false, profile);
    assert(event);
    assert.equal(event.archive.variantKey, variant.archive.variantKey);
    assert.deepEqual(event.choices, variant.choices);
    assert.equal(event.body.at(-1), variant.body[0]);
  }
});

const input = (tags) => ({ seed: "LETTER-RETURN", name: "测试", originId: "ordinary", originAcademic: 60, retiredWeek: 20, retired: true, academics: 200, reasoning: 50, biologyMastery: 45, experiment: 30, san: 60, mindset: 60, social: 50, familySupport: 60, coachFavor: 0, peerFavor: 25, nationalRank: null, lifeTags: tags });

test("退赛后的高三期中仍会拆未读信，完成一次后恢复期中主线，已拆过不重复", () => {
  for (const attended of [false, true]) {
    const context = input(["letter:future-self", ...(attended ? ["第2次省赛-最终名单确认"] : [])]);
    const state = { ...createPostCareer(context), stage: "midterm" };
    const scene = getPostScene(state, context);
    assert.deepEqual(scene.choices.map((choice) => choice.id), ["letter-future-do", "letter-future-reply"]);
    if (!attended) assert(scene.lead.includes("没有再参加"));
    for (const [index, choice] of scene.choices.entries()) {
      const next = advancePostCareer(state, choice.id, context);
      assert.equal(next.stage, "midterm");
      assert.equal(next.san, state.san + (index === 0 ? 5 : 1));
      assert.equal(next.mindset, state.mindset + (index === 0 ? 3 : 4));
      assert.equal(next.reasoning, state.reasoning + (index === 0 ? 0 : 0.5));
      assert(getPostScene(next, context).choices.every((item) => !item.id.startsWith("letter-future")));
      assert.deepEqual(advancePostCareer(next, choice.id, context), next, "重复提交信件选项不得误推进期中");
    }
  }
  const done = input(["letter:future-self", "memory:answered-past-self"]);
  assert(!getPostScene({ ...createPostCareer(done), stage: "midterm" }, done).choices.some((choice) => choice.id.startsWith("letter-future")));
  assert.equal(postCareerDeveloperCatalog().filter((event) => event.archive?.clusterKey === "post-career-keepsake-letter").length, 2);
});

test("补拍回忆不捏造离队，高三补拆的信也进入成年后日谈", () => {
  const memories = [{ eventId: "keepsake-camera-developed-outside", week: 30, choiceId: "camera-outside-ask", tags: [] }];
  assert(!lifeMemoryParagraphs({ lifeMemories: memories }).join("").includes("离队"));
  for (const choiceId of ["letter-future-do", "letter-future-reply"]) {
    assert(lifeMemoryParagraphs({ futureLetterChoice: choiceId }).some((paragraph) => paragraph.includes("信")));
    const context = input(["letter:future-self"]);
    let state = { ...createPostCareer(context), stage: "midterm" };
    state = advancePostCareer(state, choiceId, context);
    const ended = advancePostCareer({ ...state, stage: "admission" }, "admission-open", context);
    assert.equal(ended.stage, "ending");
    assert(ended.ending.epilogueParagraphs.some((paragraph) => paragraph.includes("信封") || paragraph.includes("回信")));
  }
});

test("高三拆信的编辑器条目和实际展示、结果使用同一套文本键", () => {
  const context = input(["letter:future-self"]);
  const state = { ...createPostCareer(context), stage: "midterm" };
  const entry = postCareerDeveloperCatalog().find((event) => event.archive?.variantKey === "future-returned");
  assert(entry);
  const customize = (event) => {
    assert.equal(event.id, entry.id);
    assert.equal(event.archive.variantKey, entry.archive.variantKey);
    assert.deepEqual(event.choices, entry.choices);
    return { ...event, title: "作者的信件标题", body: ["作者写的正文", "作者补充的第二段"], choices: event.choices.map((choice) => ({ ...choice, result: "作者的结果" })) };
  };
  assert.equal(getPostScene(state, context, customize).title, "作者的信件标题");
  assert.equal(getPostScene(state, context, customize).detail, "作者补充的第二段");
  assert.equal(advancePostCareer(state, "letter-future-do", context, customize).lastResult, "作者的结果");
});

test("新增家庭子类保留旧编辑文本，单独编辑某类不会覆盖其他家长", () => {
  const id = "keepsake-letter-open-family";
  const variants = causalLifeDeveloperCatalog.filter((event) => event.id === id);
  const overrides = { [`${id}::family`]: { body: ["旧编辑内容"] }, [`${id}::family-open`]: { body: ["只写给包容型的修改"] } };
  for (const event of variants) {
    assert.equal(applyStoryTextOverride(event, overrides).body[0], event.archive.variantKey === "family-open" ? "只写给包容型的修改" : "旧编辑内容");
    assert.deepEqual(applyStoryTextOverride(event, overrides).choices.map((choice) => choice.effects), event.choices.map((choice) => choice.effects));
  }
});

test("32条带未读信的人生路线走完高三，考前不拆、考后只拆一次并抵达结局", () => {
  for (let index = 0; index < 32; index++) {
    const context = { ...input(["letter:future-self", ...(index % 2 ? ["第2次省赛-最终名单确认"] : [])]), seed: `LETTER-ROUTE-${index}`, retired: index % 4 !== 0, retiredWeek: [12, 48, 96, 104][index % 4], san: 85, mindset: 80 };
    let state = createPostCareer(context);
    let deliveries = 0;
    for (let step = 0; step < 80 && state.stage !== "ending"; step++) {
      const scene = getPostScene(state, context);
      const isLetter = scene.choices[0]?.id.startsWith("letter-future-");
      if (isLetter) { assert.equal(state.stage, "midterm"); deliveries++; }
      assert(scene.choices.length, `${index}: ${state.stage}`);
      const choice = isLetter ? scene.choices[index % 2] : scene.choices[0];
      state = advancePostCareer(state, choice.id, context);
      assert(Number.isFinite(state.san) && Number.isFinite(state.mindset));
    }
    assert.equal(state.stage, "ending", String(index));
    assert.equal(deliveries, 1, String(index));
    assert(state.ending.epilogueParagraphs.some((paragraph) => paragraph.includes("信封") || paragraph.includes("回信")));
  }
});

import { defaultRelationship } from "../app/relationship-content.ts";
import { nextRelationshipDailyEvent, relationshipDailyDeveloperCatalog } from "../app/relationship-dailies.ts";

test("通用日常的编辑器剧情和选项覆盖跟随实际对象，保留原来的运行时编号和数值", () => {
  const seed = "EDITOR-DAILY";
  for (const id of ["rival-shen", "rival-team-reserve-a"]) {
    const candidate = { rival: { id, name: "当事同学", scope: "school-peer" },
      gender: "male", personalityKey: "warm", innerConflictKey: "family" };
    const live = Array.from({ length: 10 }, (_, i) => nextRelationshipDailyEvent({ seed, week: 30 + i, isTraining: false,
      candidates: [candidate], retiredRivalIds: [],
      relationships: { [id]: { ...defaultRelationship(seed, id), route: "dating", bond: 68, lastInteractionWeek: 30 } },
      san: 75, storyTags: [], resolvedEvents: [] })).find(Boolean);
    assert.ok(live);
    const source = relationshipDailyDeveloperCatalog(candidate, seed).find(item =>
      item.id === live.id.replace(id, "common"));
    const edited = applyStoryTextOverride(live, { [source.id + "::common"]: { title: "和{NPC}说话",
      choices: { [source.choices[0].id]: { result: "我写的{npc}。" } } } }, { [id]: "当事同学" });
    assert.equal(edited.title, "和当事同学说话");
    assert.equal(edited.choices[0].result, "我写的当事同学。");
    assert.equal(edited.id, live.id);
    assert.equal(edited.choices[0].id, live.choices[0].id);
    assert.deepEqual(edited.choices[0].effects, live.choices[0].effects);
    const previous = applyStoryTextOverride(live, {
      [source.id + "::common"]: { title: "和{NPC}说话", choices: { [source.choices[0].id]: { result: "通用结果" } } },
      [live.id]: { choices: { [live.choices[0].id]: { result: "{NPC}的专属结果" } } },
    }, { [id]: "当事同学" });
    assert.equal(previous.title, "和当事同学说话");
    assert.equal(previous.choices[0].result, "当事同学的专属结果");
  }
});
