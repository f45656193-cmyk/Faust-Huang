import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { defaultRelationship } from "../app/relationship-content.ts";
import { normalMemory, rememberDecision, rememberExam } from "../app/exam-memory.ts";
import { examStoryCatalog, nextExamStory } from "../app/exam-stories.ts";
import { loadGameEngine } from "./load-game-engine.mjs";

// Expose the real handlers only in the disposable test compilation.
const game = loadGameEngine(false, source =>
  source + "\nexport { closeEnoughToAsk, makeTeammateDepartureEvent };\n");
const { closeEnoughToAsk, makeTeammateDepartureEvent } =
  createRequire(import.meta.url)(join(game.testBuildRoot, "app", "page.js"));
const calendar = game.calendarFor(2026, 1);
const regular = { ...defaultRelationship(), bond: 46, trust: 25, meaningfulInteractions: 4, lastMeaningfulWeek: 18 };
const friend = { ...regular, route: "friend", bond: 34, trust: 16, meaningfulInteractions: 2 };

test("普通同学需要相处基础，恋人、挚友和好感对象也需要好感与信任", () => {
  assert.equal(closeEnoughToAsk(defaultRelationship(), 20), false);
  assert(closeEnoughToAsk(regular, 20));
  for (const patch of [{ bond: 45.9 }, { trust: 24.9 }, { meaningfulInteractions: 3 }])
    assert.equal(closeEnoughToAsk({ ...regular, ...patch }, 20), false);
  for (const route of ["friend", "dating", "crush"]) {
    const relation = { ...friend, route };
    assert(closeEnoughToAsk(relation, 20));
    assert.equal(closeEnoughToAsk({ ...relation, bond: 33.9 }, 20), false);
    assert.equal(closeEnoughToAsk({ ...relation, trust: 15.9 }, 20), false);
  }
});

test("刚断联仍能开口，超过十二周、疏远、冲突或已经分手都不能靠高好感绕过", () => {
  for (const relation of [regular, { ...friend, route: "dating", bond: 96, trust: 93 }]) {
    assert(closeEnoughToAsk(relation, 19));
    assert(closeEnoughToAsk(relation, 30));
    assert.equal(closeEnoughToAsk({ ...relation, lastInteractionWeek: 31 }, 31), false);
    assert(closeEnoughToAsk({ ...relation, lastMeaningfulWeek: 31 }, 31));
    for (const [field, limit] of [["estrangement", 24], ["tension", 35], ["conflict", 30]]) {
      assert(closeEnoughToAsk({ ...relation, [field]: limit - 0.1 }, 20));
      assert.equal(closeEnoughToAsk({ ...relation, [field]: limit }, 20), false);
    }
    for (const route of ["broken-up", "strained"])
      assert.equal(closeEnoughToAsk({ ...relation, route }, 20), false);
  }
});

test("同一队友同周离队，亲近时才有挽留选项，既可能留下也可能离开", () => {
  const outcomes = new Set();
  const seasons = new Set();
  for (let i = 0; i < 160; i++) {
    const seed = "LEAVE-" + i;
    const school = game.rivalsForSeed(seed).filter(r => r.scope.startsWith("school"));
    const [peer] = school.filter(r => r.scope === "school-peer");
    const unavailable = school.filter(r => r !== peer).map(r => r.id);
    for (const base of [15, 69]) for (let week = base; week < base + 3; week++) {
      const relation = { ...friend, lastMeaningfulWeek: week - 1 };
      const play = (r, retired = unavailable, size = 5) => makeTeammateDepartureEvent(
        week, seed, size, 6, retired, calendar, { [peer.id]: r }, []);
      const scene = play(relation);
      if (!scene) continue;
      seasons.add(base);
      assert.equal(scene.id, "teammate-departure-" + peer.id + "-" + week);
      assert.equal(scene.trigger.earliestWeek, week);
      assert.equal(scene.trigger.latestWeek, week);
      assert.deepEqual(play(relation), scene);
      const persuasive = choice => choice.id.startsWith("departure-persuade-");
      const offer = scene.choices.find(persuasive);
      assert(offer && !offer.preview && offer.result);
      const success = offer.id.startsWith("departure-persuade-success-");
      outcomes.add(success);
      assert(offer.effects.tags.includes(peer.id + (success ? "-被羁绊劝回" : "-挽留未果")));
      assert(success ? offer.effects.mindset > 0 : offer.effects.mindset < 0);
      for (const distant of [undefined, { ...relation, conflict: 30 }, { ...relation, lastMeaningfulWeek: week - 13 }]) {
        const other = play(distant);
        assert.equal(other?.id, scene.id);
        assert.deepEqual(other.choices, scene.choices.filter(choice => !persuasive(choice)));
      }
      assert.equal(play(relation, [...unavailable, peer.id]), null);
      assert.equal(play(relation, unavailable, 2), null);
    }
  }
  assert.equal(seasons.size, 2);
  assert.equal(outcomes.size, 2);
});

const next = (memory, week, options = {}) => nextExamStory({
  memory, week, secondSchoolWeek: calendar.secondSchoolWeek, inSchool: true,
  ordinaryClass: true, resolved: [], tags: [], ...options,
});
const score = (memory, week, outcome) => rememberExam(memory, { week, outcome, assessment: "mock" });

test("光荣榜只回忆高一压线进队，升高二返校后十二周内出现一次", () => {
  const start = calendar.secondSchoolWeek;
  const league = narrow => rememberExam(undefined, {
    week: calendar.firstExamWeek + 4, outcome: 1, assessment: "league", narrow,
  });
  const memory = league(true);
  assert.equal(next(league(false), start), null);
  assert.equal(next(memory, start - 1), null);
  assert.equal(next(memory, start, { inSchool: false }), null);
  assert.equal(next({ ...memory, narrowWeek: start }, start + 1), null);
  assert.equal(next({ ...memory, narrowWeek: calendar.secondExamWeek }, start + 1), null);
  const scene = next(memory, start, { ordinaryClass: false });
  assert.equal(scene.id, "breath-paper");
  assert.equal(next(memory, start + 11).id, scene.id);
  assert.equal(next(memory, start + 12), null);
  assert.equal(next(memory, start + 1, { resolved: [scene.id] }), null);
  assert(rememberDecision(memory, "breath-admit").burden < memory.burden);
  const promise = rememberDecision(memory, "breath-keep");
  assert(promise.burden > memory.burden && promise.trust > memory.trust);
});

test("考场失常要等回校，临场静下来还要回到普通班，不在出分当周或过期后补播", () => {
  for (const [field, id, weeks] of [["freezeWeek", "breath-miss", 10], ["quietWeek", "breath-quiet", 8]]) {
    const memory = normalMemory({ [field]: 49, burden: 0.5 });
    assert.equal(next(undefined, 50), null);
    assert.equal(next(normalMemory(), 50), null);
    assert.equal(next(memory, 49), null);
    assert.equal(next(memory, 50, { inSchool: false }), null);
    assert.equal(next(memory, 50, { ordinaryClass: false })?.id, field === "freezeWeek" ? id : undefined);
    assert.equal(next(memory, 50).id, id);
    assert.equal(next(memory, 49 + weeks).id, id);
    assert.equal(next(memory, 50 + weeks), null);
    assert.equal(next(memory, 50, { resolved: [id] }), null);
  }
  const memory = normalMemory({ freezeWeek: 49, burden: 0.5 });
  const [approach, leave] = next(memory, 50).choices;
  const admitted = rememberDecision(memory, approach.id);
  assert(admitted.trust > memory.trust && admitted.burden > memory.burden);
  assert(rememberDecision(memory, leave.id).burden < memory.burden);
});

test("连续失利后让同桌带饼，要等到后来真的考好才有回响；没托人带饭则走另一段", () => {
  const first = score(undefined, 19, -1);
  assert.equal(next(first, 20), null);
  const missed = score(first, 20, -1);
  assert.equal(next(missed, 20), null);
  assert.equal(next(missed, 21, { ordinaryClass: false }), null);
  assert.equal(next(missed, 25), null);
  const scene = next(missed, 21);
  assert.equal(scene.id, "breath-numb");
  const routes = [];
  for (const choice of scene.choices) {
    const memory = rememberDecision(missed, choice.id);
    const tags = choice.effects.tags.flatMap(t => [t, "tag-week:" + t + ":21"]);
    const options = { tags, resolved: [scene.id] };
    const asked = choice.id === "breath-go";
    assert(asked ? memory.numb > missed.numb : memory.numb < missed.numb);
    assert(asked ? memory.burden < missed.burden : memory.burden > missed.burden);
    assert.equal(next(memory, 24, options), null);
    const improved = score(memory, 22, 1);
    const follow = asked ? "breath-bun" : "breath-again";
    if (asked) {
      assert.equal(next(improved, 23, options), null, "不能买完饼隔周就补播");
      assert.equal(next(improved, 24, { ...options, tags: choice.effects.tags }), null);
      assert.equal(next(score(memory, 21, 1), 24, options), null, "回升必须晚于第一次托人带饭");
    }
    assert.equal(next(improved, 24, options).id, follow);
    assert.equal(next(improved, 24, { ...options, ordinaryClass: false }), null);
    assert.equal(next(improved, 24, { ...options, resolved: [scene.id, follow] }), null);
    assert.equal(next(improved, asked ? 28 : 26, options), null);
    assert.equal(next(score(improved, 23, -1), 24, options), null, "新失利后不能再说刚刚考好");
    routes.push(follow);
  }
  assert.deepEqual(routes.sort(), ["breath-again", "breath-bun"]);
  assert.deepEqual(examStoryCatalog().map(s => s.id).sort(),
    ["breath-paper", "breath-miss", "breath-quiet", scene.id, ...routes].sort());
});
