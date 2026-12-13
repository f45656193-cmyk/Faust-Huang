import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { rankNationalField } from "../app/national-reweight.ts";
import { parseCareerSave } from "../app/save-slots.ts";

const { start, engine } = plannerFixture();
const four = value => ({ module1: value, module2: value, module3: value, module4: value });
const seed = "LAB-DAY";
const slot = "shengjing-rensheng-save-v1";

function beforeLab(number, san = 53, prepare = attempt => attempt) {
  const storage = new Map();
  const r = start({ storage });
  r().setSeed(seed);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().continueAfterEventResult();
  r().saveGame();
  const save = JSON.parse(storage.get(slot));
  const week = number === 1 ? r().calendar.firstNationalWeek : r().calendar.secondNationalWeek;
  const stats = { ...save.playerStats, ...four(86), reasoning: 88, problemSpeed: 82, san: 83, mindset: 80,
    experimentUnlocked: true, experiment: 64, experimentModules: four(64) };
  const original = prepare(JSON.parse(JSON.stringify(engine.simulateNationalExam(stats, seed, week, number))));
  assert.ok(original.qualifiedForExperiment);
  const revision = engine.nextNationalFlowEvent(`national-${number}-theory-night`, [original]);
  storage.set(slot, JSON.stringify({ ...save, week, nationalAttempts: [original], pendingEvent: revision,
    playerStats: { ...stats, san, mindset: 53 }, resolvedEvents: [`national-${number}-theory-night`] }));
  const play = choice => {
    r().loadGame(false, 0);
    r().setEventChoice(choice);
    r().resolvePendingEvent();
    return r().nationalAttempts[0];
  };
  return { original, play, r, stats, week, storage };
}

test("同一夜的两种选择只改变次日实验发挥，不重抽试题、对手或理论分", () => {
  for (const n of [1, 2]) {
    const { original, play, r, stats, week } = beforeLab(n);
    const rested = play("midnight-verify-rest-" + n);
    const { san, mindset, mental } = r().playerStats;
    const sameDraw = engine.simulateNationalExam({ ...stats, san, mindset, mental }, seed, week, n);
    assert.deepEqual(rested.experimentScores, sameDraw.experimentScores);
    const stayed = play("midnight-support-friends-" + n);
    for (const attempt of [rested, stayed]) {
      for (const key of ["competitorField", "theoryRank", "theoryRaw", "theoryT", "paper"]) {
        assert.deepEqual(attempt[key], original[key]);
      }
    }
    assert.notDeepEqual(rested.experimentScores, stayed.experimentScores);
    assert.ok(rested.experimentT > stayed.experimentT);
    assert.deepEqual(play("midnight-verify-rest-" + n), rested);
    r().continueAfterEventResult();
    const event = r().pendingEvent;
    assert.equal(event.id, `national-${n}-experiment-day`);
    assert.deepEqual(event.body, engine.nextNationalFlowEvent(`national-${n}-list-revision`, [rested]).body);
    r().saveGame();
    r().loadGame(false, 0);
    assert.deepEqual(r().nationalAttempts[0], JSON.parse(JSON.stringify(rested)));
    assert.deepEqual(r().pendingEvent.body, event.body);
  }
});

test("实验请假后保留理论入围，清空试算的失手、个人排名和奖牌", () => {
  const { original, play } = beforeLab(1, 15);
  const absent = play("health-skip-national-lab");
  assert.equal(absent.experimentAbsent, true);
  assert.equal(absent.theoryRank, original.theoryRank);
  assert.equal(absent.finalRank, null);
  assert.equal(absent.experimentRank, undefined);
  assert.equal(absent.slippedStation, undefined);
  assert.equal(absent.medal, "未参评");
  assert.equal(engine.nextNationalFlowEvent("national-1-list-revision", [absent]), undefined);
});

test("真题改分从第241进到第240，次日沿用新名单，不挤回旧第240名", () => {
  const { original, play } = beforeLab(1, 53, attempt => {
    const field = attempt.competitorField.map((row, i) => ({
      ...row, theoryRaw: i < 239 ? 80 : i === 239 ? 65 : 40, rivalId: i === 239 ? "boundary" : undefined,
    }));
    const named = [{ rivalId: "boundary", name: "周同学", school: "外校", theoryRaw: 65 }];
    const prior = { ...attempt, competitorField: field, ...rankNationalField(field, 64.9, attempt.experimentScores, named) };
    assert.equal(prior.theoryRank, 241);
    const questions = Array.from({ length: 4 }, (_, i) => ({ id: "test-" + i, answers: ["T", "T", "T", "T"] }));
    return engine.resolveRealQuestionRecap({ nationalStage: "theory", nationalAttempt: prior },
      { questions, responses: questions.map(q => q.answers) }).nationalAttempt;
  });
  const actual = play("midnight-verify-rest-1");
  assert.equal(actual.theoryRank, 240);
  assert.equal(actual.theoryRaw, original.theoryRaw);
  assert.equal(actual.namedResults[0].theoryRank, 241);
  assert.equal(actual.namedResults[0].qualifiedForExperiment, false);
  assert.equal(actual.competitorFinal.length, 239);
  assert.ok(actual.sanAtExperiment > 0);
});

test("旧存档缺少实验底稿时原样保留；新底稿缺场次或对手分数损坏时不读入", () => {
  const { original, play } = beforeLab(2, 53, attempt => {
    delete attempt.labProfile;
    delete attempt.competitorField;
    return attempt;
  });
  const old = play("midnight-verify-rest-2");
  assert.deepEqual(old.experimentScores, original.experimentScores);
  assert.equal(old.finalRank, original.finalRank);
  const save = JSON.parse(beforeLab(1).storage.get(slot));
  assert.ok(parseCareerSave(JSON.stringify(save)));
  const a = save.nationalAttempts[0];
  a.labProfile.practical.pop();
  assert.equal(parseCareerSave(JSON.stringify(save)), null);
  delete a.labProfile;
  a.competitorField[0].experimentRaw = null;
  assert.equal(parseCareerSave(JSON.stringify(save)), null);
});
