import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { join } from "node:path";
import { defaultRelationship } from "../app/relationship-content.ts";
import { loadGameEngine } from "./load-game-engine.mjs";
import { plannerFixture } from "./planner-harness.mjs";

const game = loadGameEngine(false, source =>
  source + "\nexport { makeTeammateDepartureEvent, makeExternalDepartureEvent };\n");
const { makeTeammateDepartureEvent, makeExternalDepartureEvent } =
  createRequire(import.meta.url)(join(game.testBuildRoot, "app", "page.js"));
const calendar = game.calendarFor(2026, 1);
const relation = { ...defaultRelationship(), route: "strained", bond: 65, trust: 38 };

// Same draws and same people, including someone else's boundary in the control.
function example(school, boundary) {
  const id = school ? "rival-shen" : "rival-he";
  const other = school ? "rival-tang" : "rival-lin";
  for (let i = 0; i < 120; i++) {
    const seed = "depart-boundary-" + i;
    const retired = game.rivalsForSeed(seed).filter(r => r.id !== id).map(r => r.id);
    for (let week = 57; week <= (school ? 59 : 67); week++) {
      const play = (relations, gone = retired) => school
        ? makeTeammateDepartureEvent(week, seed, 4, 6, gone, calendar, relations, [])
        : makeExternalDepartureEvent(week, seed, gone, [], relations);
      const original = play({ [id]: relation });
      if (!original) continue;
      const limited = { ...relation, friendshipBoundary: boundary };
      assert.deepEqual(play({ [id]: relation, [other]: limited }), original);
      assert.equal(play({ [id]: limited }, [...retired, id]), null);
      const scene = play({ [id]: limited });
      assert.equal(scene.id, (school ? "teammate" : "external") + "-departure-" + id + "-" + week);
      assert.equal(scene.id, original.id);
      assert.deepEqual(scene.trigger, original.trigger);
      assert.ok(original.choices.some(c => /^(departure-message|external-wish)-/.test(c.id)));
      assert.ok(scene.choices.length >= 2);
      for (const c of scene.choices) {
        assert.doesNotMatch(c.id, /^(departure-message|departure-persuade|external-wish)-/);
        assert.doesNotMatch((c.effects.tags ?? []).join(), /保持联系|挽留|劝回/);
      }
      assert.notDeepEqual(scene.body, original.body);
      assert.doesNotMatch(JSON.stringify(scene), /偶尔聊题|下次还一起吃饭|共同好友转达|收到一句同样克制/);
      return { scene, id, seed };
    }
  }
  assert.fail("没有抽到离队事件");
}

for (const school of [true, false]) {
  test((school ? "同校" : "外校") + "离队仍按原名单和周次结算，但不能约饭、挽留或托人传话", () => {
    const civil = example(school, "civil").scene;
    const closed = example(school, "closed").scene;
    assert.notDeepEqual(civil.body, closed.body);
  });
}

test("两种学校、两种关系分别归档，编辑正文和选择结果仅影响对应版本，姓名随存档变化", () => {
  const catalog = game.pageFlowDeveloperCatalog("departure-archive");
  const keys = new Set();
  for (const school of [true, false]) for (const boundary of ["civil", "closed"]) {
    const { scene, id } = example(school, boundary);
    const key = scene.textAlias + "::" + scene.archive.variantKey;
    const entries = catalog.filter(event => event.textAlias + "::" + event.archive?.variantKey === key);
    assert.equal(entries.length, 1);
    keys.add(key);
    const choice = entries[0].choices[0];
    const edited = game.applyStoryTextOverride(scene, { [key]: {
      body: ["{NPC}的座位空了。"], choices: { [choice.textAlias ?? choice.id]: { result: "原来是{NPC}。" } },
    } }, { [id]: "谢小雨" });
    assert.deepEqual(edited.body, ["谢小雨的座位空了。"]);
    assert.equal(edited.choices[0].result, "原来是谢小雨。");
    assert.deepEqual(edited.choices[0].effects, scene.choices[0].effects);
  }
  assert.equal(keys.size, 4);
});

test("选完旁观事件照常记入退队档案，外校不扣本校人数，存读档后仍然保持原界限", () => {
  const { start } = plannerFixture();
  for (const school of [true, false]) for (const boundary of ["civil", "closed"]) {
    const { scene, id, seed } = example(school, boundary);
    const render = start();
    render().setSeed(seed);
    render().startCareer();
    render().setFirstChoice(render().openingEvent.choices[0].id);
    render().confirmOpening();
    const previous = { ...relation, friendshipBoundary: boundary };
    render().setRivalRelationships({ ...render().rivalRelationships, [id]: previous });
    render().setPendingEvent(scene);
    const { week, activeTeamSize } = render();
    render().setEventChoice(scene.choices[boundary === "closed" ? 1 : 0].id);
    render().resolvePendingEvent();
    assert.deepEqual(render().rivalRelationships[id], previous);
    render().continueAfterEventResult();
    render().saveGame();
    render().loadGame(false, 0);
    const state = render();
    assert.equal(state.rivalRelationships[id].friendshipBoundary, boundary);
    assert.equal(state.activeTeamSize, activeTeamSize - Number(school));
    assert.equal(state.retiredRivalWeeks[id], week);
    assert.deepEqual(state.retiredRivalIds, [id]);
    assert.equal(state.resolvedEvents.filter(key => key === scene.id).length, 1);
    assert.ok(!state.storyTags.includes(id + "-退赛后保持联系"));
    assert.equal(state.narrativeMemories.at(-1).eventId, scene.id);
  }
});
