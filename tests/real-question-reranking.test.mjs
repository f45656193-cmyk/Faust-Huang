import test from "node:test";
import assert from "node:assert/strict";
import { loadGameEngine } from "./load-game-engine.mjs";
import { defaultSupplementaryBookStudy } from "../app/supplementary-books.ts";
import { reweightNationalAttempt } from "../app/national-reweight.ts";
import { rivals } from "../app/game-data.ts";
import { bestCompletedNationalRank, nationalMedalForRank } from "../app/national-rules.ts";
import { createPostCareer } from "../app/post-career.ts";

const engine = loadGameEngine();
const questions = Array.from({ length: 4 }, (_, index) => ({ id: `ranking-${index}`, answers: ["T", "T", "T", "T"] }));
const session = (correct) => ({ questions, responses: questions.map(() => correct === null ? "abandoned" : Array(4).fill(correct ? "T" : "F")) });

function national(theoryRaw) {
  const competitorField = Array.from({ length: 599 }, (_, index) => ({
    index, theoryRaw: index < 239 ? 80 : index === 239 ? 65 : 40,
    experimentRaw: index === 239 ? 95 : 60,
    ...(index === 239 ? { rivalId: "boundary" } : {}),
  }));
  const qualified = theoryRaw >= 65;
  return { attemptNumber: 1, theoryWeek: 57, participants: 600, theoryRaw,
    theoryRank: qualified ? 240 : 241, theoryT: 50, qualifiedForExperiment: qualified,
    competitorTheory: competitorField.map((item) => item.theoryRaw), competitorField,
    experimentScores: [{ name: "实验", score: 60 }], experimentT: 50, finalScore: 50,
    competitorFinal: Array(qualified ? 239 : 240).fill(50), finalRank: qualified ? 100 : 241, medal: "银牌",
    namedResults: [{ rivalId: "boundary", name: "边界对手", theoryRaw: 65, theoryRank: qualified ? 241 : 240,
      qualifiedForExperiment: !qualified, finalRank: qualified ? 241 : 1, experimentRaw: qualified ? undefined : 95, medal: qualified ? "银牌" : "金牌" }],
  };
}

const finishNational = (attempt, correct) => engine.resolveRealQuestionRecap({ nationalStage: "theory", nationalAttempt: attempt }, session(correct)).nationalAttempt;

test("实际联赛真题提交后玩家掉到具名对手之后，对手名次同步前移", () => {
  const attempt = { rawScore: 80, estimateLow: 79, estimateHigh: 81, draftScore: 80,
    competitorScores: [90, 79.5, 60], namedResults: [{ rivalId: "named", score: 79.5, rank: 3 }] };
  const result = engine.resolveRealQuestionRecap({ provincialAttempt: attempt }, session(false)).provincialAttempt;
  assert(result.rawScore < 79.5);
  assert.equal(result.namedResults[0].rank, 2);
  assert.equal(attempt.namedResults[0].rank, 3, "不原地污染提交前的成绩");
});

test("实际国赛提交跨入实验线，移除被挤出的第240人并重算实验标准分", () => {
  const result = finishNational(national(64.9), true);
  assert.equal(result.qualifiedForExperiment, true);
  assert.equal(result.competitorFinal.length, 239);
  assert.equal(result.experimentT, 50, "对手与玩家实验均60，实验T分应为50");
  assert.equal(result.namedResults[0].qualifiedForExperiment, false);
  assert.equal(result.namedResults[0].experimentRaw, undefined);
  assert.equal(result.namedResults[0].finalRank, 241);
});

test("实际国赛提交跌出实验线，补入第240人并更新其资格和最终排名", () => {
  const result = finishNational(national(65.1), false);
  assert.equal(result.qualifiedForExperiment, false);
  assert.equal(result.competitorFinal.length, 240);
  assert.equal(result.finalRank, result.theoryRank);
  assert.equal(result.namedResults[0].theoryRank, 240);
  assert.equal(result.namedResults[0].qualifiedForExperiment, true);
  assert.equal(result.namedResults[0].experimentRaw, 95);
  assert(result.namedResults[0].finalRank <= 240);
});

test("真题跨线后复盘、名单标签和实验链都读取同一份结算，旧档也能续接", () => {
  for (const [beforeQualified, afterQualified] of [[false, true], [true, false]]) {
    const original = national(beforeQualified ? 65.1 : 64.9);
    const staleRecap = { nationalStage: "theory", nationalAttempt: original, rank: original.theoryRank };
    const staleEvent = engine.assessmentFollowUpEvent(staleRecap, null);
    const updated = engine.resolveRealQuestionRecap(staleRecap, session(afterQualified));
    assert.equal(updated.nationalAttempt.qualifiedForExperiment, afterQualified);
    assert.equal(updated.rank, afterQualified ? 240 : 241);
    const next = engine.assessmentFollowUpEvent(updated, staleEvent);
    assert.match(next.title, afterQualified ? /第 240 名，进入实验/ : /第 241 名，未进入实验/);
    assert.deepEqual(next.choices[0].effects.tags, [afterQualified ? "第1次国赛-进入实验" : "第1次国赛-理论止步"]);
    assert.deepEqual(engine.restoreNationalFlowEvent(staleEvent, [updated.nationalAttempt], []), next);
    const steps = [];
    for (let event = next; event; event = engine.nextNationalFlowEvent(event.id, [updated.nationalAttempt])) steps.push(event.id);
    assert.deepEqual(steps, [
      "national-1-theory-night", ...(afterQualified ? ["national-1-list-revision", "national-1-experiment-day"] : []),
      "national-1-rest-day", "national-1-award",
    ]);
    const beforeNext = engine.nextNationalFlowEvent(staleEvent.id, [original]);
    const restored = engine.restoreNationalFlowEvent(beforeNext, [updated.nationalAttempt], [staleEvent.id]);
    assert.equal(restored.id, steps[1]);
    const oldTag = beforeQualified ? "第1次国赛-进入实验" : "第1次国赛-理论止步";
    assert.deepEqual(engine.restoreNationalTheoryTags(["其他事件", oldTag], [updated.nationalAttempt], [staleEvent.id]),
      ["其他事件", next.choices[0].effects.tags[0]]);
    assert.deepEqual(engine.restoreNationalTheoryTags(["其他事件"], [updated.nationalAttempt], []), ["其他事件"]);
  }
});

test("两次国赛都归档理论止步与实验入围，数字和对手名不锁死在编辑稿", () => {
  const catalog = engine.pageFlowDeveloperCatalog("NATIONAL-EDITOR");
  const entries = catalog.filter((event) => /^national-[12]-(theory-night|list-revision|experiment-day|rest-day|award)$/.test(event.id));
  assert.equal(entries.length, 16);
  assert.equal(new Set(entries.map((item) => `${item.id}::${item.archive?.variantKey}`)).size, 16);
  for (const number of [1, 2]) {
    const attempt = { ...national(64.9), attemptNumber: number, theoryRank: 371, finalRank: 371, medal: "银牌",
      namedResults: [{ ...national(64.9).namedResults[0], name: "改过名的同学" }] };
    const theory = engine.assessmentFollowUpEvent({ nationalStage: "theory", nationalAttempt: attempt }, null);
    assert.match(theory.title, /371/);
    const rest = engine.nextNationalFlowEvent(theory.id, [attempt]);
    assert.match(rest.choices[1].title, /理论题/);
    assert.doesNotMatch(rest.choices[1].result, /四场实验|移液枪|操作步骤/);
    const award = engine.nextNationalFlowEvent(rest.id, [attempt]);
    assert.match(award.title, /371.*银牌/);
    assert.match(award.body.join(""), /未参加实验，按理论排名颁奖/);
    assert.doesNotMatch(award.body.join(""), /实验 T 分/);
    const theoryEntry = entries.find((item) => item.id === theory.id && item.archive.variantKey === `${number}-theory-only`);
    assert.match(theoryEntry.title, /\{理论排名\}/);
    const awardEntry = entries.find((item) => item.id === award.id && item.archive.variantKey === `${number}-theory-only`);
    assert.match(awardEntry.title, /\{最终排名\}.*\{奖牌\}/);
    const editedAward = engine.applyStoryTextOverride(award, { [`${award.id}::${award.archive.variantKey}`]: { title: "本局第 {最终排名} 名 · {奖牌}" } });
    assert.equal(editedAward.title, "本局第 371 名 · 银牌");
    const restEntry = entries.find((item) => item.id === rest.id && item.archive.variantKey === `${number}-theory-only`);
    assert.equal(restEntry.choices.length, 3);
    const alias = restEntry.choices[2].id;
    const editedRest = engine.applyStoryTextOverride(rest, { [`${rest.id}::${rest.archive.variantKey}`]: { choices: {
      [alias]: { title: "去找{赛场对手}" },
    } } });
    assert.equal(editedRest.choices[2].title, "去找改过名的同学");
    assert.equal(editedRest.choices[2].id, rest.choices[2].id);
    assert.deepEqual(editedRest.choices[2].effects, rest.choices[2].effects);
  }
});

test("两届联赛保留原赛前入住，两届国赛报到前夜接回同周开幕", () => {
  const engine = loadGameEngine();
  const seed = "COMPETITION-EVE";
  const calendar = engine.calendarFor(2027, 1);
  const eves = engine.pageFlowDeveloperCatalog(seed).filter((event) => /^provincial-[12]-hotel$|^national-[12]-eve$/.test(event.id));
  assert.equal(eves.length, 4);
  for (const number of [1, 2]) {
    const leagueWeek = number === 1 ? calendar.firstExamWeek : calendar.secondExamWeek;
    const nationalWeek = number === 1 ? calendar.firstNationalWeek : calendar.secondNationalWeek;
    const next = (week, tags = []) => engine.findMilestoneEvent(week, calendar, [], [], [], tags, seed);
    assert.equal(next(leagueWeek).id, `provincial-${number}-hotel`);
    assert.notEqual(next(nationalWeek)?.id, `national-${number}-eve`);
    const eve = next(nationalWeek, [`第${number}次省赛-进入省队`]);
    assert.equal(eve.id, `national-${number}-eve`);
    assert.equal(eve.trigger.earliestWeek, nationalWeek);
    assert(eve.choices.every((choice) => Object.keys(choice.effects).length === 0));
    const opening = engine.nextNationalFlowEvent(eve.id, [], seed);
    assert.equal(opening.id, `national-${number}-opening`);
    assert.equal(engine.nextNationalFlowEvent(opening.id, [], seed), undefined);
  }
});

test("转入高三保留最好一届国赛成绩，理论止步不抹掉参赛与保送资格", () => {
  const first = { ...national(80), finalRank: 48 };
  const second = { ...national(64.9), attemptNumber: 2, theoryRank: 310, finalRank: null };
  assert.equal(bestCompletedNationalRank([second, first]), 48);
  assert.equal(bestCompletedNationalRank([second]), 310);
  assert.equal(bestCompletedNationalRank([{ ...first, finalRank: null }]), null);
  assert.equal(bestCompletedNationalRank([{ ...first, finalRank: 100, theoryRank: 1 }]), 100);
  const best = bestCompletedNationalRank([first, second]);
  assert.equal(nationalMedalForRank(best), "金牌");
  const state = createPostCareer({ seed: "RESULT-HANDOFF", name: "测试选手", originId: "ordinary", originAcademic: 56,
    academics: 100, reasoning: 66, biologyMastery: 70, experiment: 65, retiredWeek: 108, retired: false,
    san: 62, mindset: 70, social: 62, familySupport: 60, coachFavor: 30, peerFavor: 40, nationalRank: best });
  assert.equal(state.medalTier, "training-team");
  assert.equal(state.nationalSelection.eligible, true);
});

test("放弃全部真题时国赛排名、实验数据和奖牌逐字段不变", () => {
  const original = national(64.9);
  assert.deepEqual(finishNational(original, null), original);
});

test("理论同分时玩家按既有规则优先，边界NPC资格和名次保持一致", () => {
  const result = reweightNationalAttempt(national(64.9), 65);
  assert.equal(result.theoryRank, 240);
  assert.equal(result.qualifiedForExperiment, true);
  assert.equal(result.namedResults[0].theoryRank, 241);
  assert.equal(result.namedResults[0].qualifiedForExperiment, false);
});

test("旧存档缺少配对实验赛场时明确标记估算，并保持可读取", () => {
  const original = national(65.1);
  delete original.competitorField;
  const recap = engine.resolveRealQuestionRecap({ nationalStage: "theory", nationalAttempt: original }, session(false));
  assert.equal(recap.nationalAttempt.rankingApproximate, true);
  assert(recap.conditionNote.includes("旧存档未保存完整实验赛场"));
  assert(Number.isFinite(recap.nationalAttempt.finalScore));
  assert.equal(recap.nationalAttempt.namedResults[0].theoryRank, 240);
});

test("新生成的实际国赛保存完整配对赛场，加权后的资格人数与名次相符", () => {
  const rival = rivals.find((item) => item.scope === "national");
  assert(rival);
  const stats = { module1: 72, module2: 70, module3: 73, module4: 71, reasoning: 67, problemSpeed: 70,
    san: 65, mindset: 70, experiment: 72, experimentModules: { module1: 70, module2: 73, module3: 72, module4: 72 },
    competitionNeglectWeeks: 0, supplementaryBookStudy: defaultSupplementaryBookStudy() };
  for (let index = 0; index < 8; index++) {
    const original = engine.simulateNationalExam(stats, `FIELD-${index}`, 57, 1, 0, [{ rival, name: "赛场对手", knownAtExam: true }]);
    assert.equal(original.competitorField.length, original.participants - 1);
    assert.equal(new Set(original.competitorField.map((item) => item.index)).size, original.participants - 1);
    assert(original.competitorField.some((item) => item.rivalId === rival.id));
    const rankedTheory = [...original.competitorField].sort((a, b) => b.theoryRaw - a.theoryRaw || a.index - b.index);
    const rivalPosition = rankedTheory.findIndex((item) => item.rivalId === rival.id);
    const expectedRank = rivalPosition + 1 + Number(original.theoryRaw >= rankedTheory[rivalPosition].theoryRaw);
    assert.equal(original.namedResults[0].theoryRank, expectedRank);
    assert.equal(original.namedResults[0].qualifiedForExperiment, expectedRank <= 240);
    const before = structuredClone(original);
    for (const correct of [true, false]) {
      const result = finishNational(original, correct);
      assert(Math.abs(result.theoryRaw - original.theoryRaw) <= 2.5);
      assert.equal(result.theoryRank, 1 + result.competitorTheory.filter((score) => score > result.theoryRaw).length);
      assert.equal(result.competitorFinal.length, result.qualifiedForExperiment ? 239 : 240);
      assert.equal(result.rankingApproximate, false);
      assert(result.namedResults.every((item) => item.qualifiedForExperiment === (item.theoryRank <= 240)));
    }
    assert.deepEqual(original, before);
    assert.deepEqual(finishNational(original, null), original);
  }
});
