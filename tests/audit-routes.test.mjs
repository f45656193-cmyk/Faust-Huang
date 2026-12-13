import assert from "node:assert/strict";
import test from "node:test";
import { loadGameEngine } from "./load-game-engine.mjs";
import { reweightNationalAttempt } from "../app/national-reweight.ts";
import { keepsakeById } from "../app/keepsakes.ts";
import { parseCareerSave, latestCareerSave } from "../app/save-slots.ts";
import { rivals } from "../app/game-data.ts";
import { leagueQuestionUnits } from "../app/competition-sampling.ts";

test("四项判断的部分分不改变难度曲线，答题本身的波动小于单次全对或全错", () => {
  for (const reading of [false, true]) for (const tier of [0,1,2,3]) for (const target of [0.055, 0.2, 0.46, 0.6, 0.75, 0.91]) {
    let sum = 0, square = 0;
    const outcomes = new Set();
    for (let i = 0; i < 20000; i++) {
      const result = leagueQuestionUnits(target, (i + 0.5) / 20000, tier, reading);
      outcomes.add(result);
      sum += result / 10;
      square += (result / 10) ** 2;
    }
    // The rarest tail can be narrower than one grid interval.
    assert.equal(leagueQuestionUnits(target, 0, tier, reading), 10);
    const tail = leagueQuestionUnits(target, 1 - Number.EPSILON, tier, reading);
    assert.equal(tail, 0);
    outcomes.add(tail);
    assert.deepEqual([...outcomes], [10, 5, 1, 0]);
    assert.ok(Math.abs(sum / 20000 - target) < 0.00025);
    assert.ok(square / 20000 - (sum / 20000) ** 2 < target * (1 - target));
  }
});

const engine = loadGameEngine();
const contexts = rivals.map(rival => ({ rival, name: rival.name, knownAtExam: true }));
const weak = { module1: 12, module2: 15, module3: 14, module4: 14, reasoning: 10, problemSpeed: 20,
  san: 56, mindset: 54, competitionNeglectWeeks: 0, experiment: 0,
  experimentModules: { module1: 0, module2: 0, module3: 0, module4: 0 } };
const session = (correct) => ({
  questions: Array.from({ length: 4 }, (_, id) => ({ id, answers: Array(4).fill("T") })),
  responses: Array.from({ length: 4 }, () => correct == null ? "abandoned" : Array(4).fill(correct ? "T" : "F")),
});

test("理论止步者的实验能力不影响入围者的成绩，真题重排也一样", () => {
  const run = (experiment) => engine.simulateNationalExam({ ...weak, experiment }, "AUDIT", 57, 1);
  const a = run(0), b = run(82);
  assert.equal(a.qualifiedForExperiment, false);
  assert.equal(a.theoryRank, b.theoryRank);
  for (const x of [a, b]) {
    assert.equal(x.finalRank, x.theoryRank);
    assert.equal(x.competitorFinal.length, 240);
  }
  assert.equal(a.competitorFinal[0], b.competitorFinal[0]);
  const rescore = (x) => reweightNationalAttempt(x, x.theoryRaw + 1);
  assert.deepEqual(rescore(a).competitorFinal, rescore(b).competitorFinal);
});

test("国赛综合分同分按原名单稳定分配名次，不能多发金牌或国集资格", () => {
  const competitorField = Array.from({ length: 599 }, (_, index) => ({
    index, rivalId: String(index), theoryRaw: 60, experimentRaw: 60,
  }));
  const result = reweightNationalAttempt({ ...engine.simulateNationalExam(weak, "TIE", 57, 1),
    competitorField, experimentScores: [{ name: "实验", score: 60 }], namedResults: competitorField }, 60);
  const ranks = [result.finalRank, ...result.namedResults.map(r => r.finalRank)];
  assert.equal(new Set(ranks).size, 600);
  assert.equal(ranks.filter(r => r <= 50).length, 50);
  assert.equal(result.namedResults.filter(r => r.medal === "金牌").length, 149);
});

test("国赛奖牌与档案使用同一银牌线，实验缺考不能拿预计算奖牌", () => {
  const medal = keepsakeById["national-medal"];
  const ctx = (rank) => ({ nationalAttempts: [{ finalRank: rank, medal: "银牌" }] });
  assert.equal(medal.variant(ctx(410)).name, "国赛银牌");
  assert.equal(medal.variant(ctx(411)).name, "国赛铜牌");
  assert.equal(medal.unlock(ctx(null)), false);
});

test("真题重算联赛估分后，复盘名次按新估分区间计算", () => {
  const recap = { rank: 3, provincialAttempt: { rawScore: 80, estimateLow: 79, estimateHigh: 81,
    draftScore: 80, competitorScores: [78.5, 79, 80, 81, 81.5], namedResults: [] } };
  const after = engine.resolveRealQuestionRecap(recap, session(true));
  const result = after.provincialAttempt;
  assert.equal(after.rank, Math.round((result.estimateRankLow + result.estimateRankHigh) / 2));
  assert.deepEqual(engine.resolveRealQuestionRecap(recap, session(null)), recap);
});

test("机构整卷模考真题加权同时调整预估名次，放弃全卷保留原记录", () => {
  const recap = engine.generateAssessmentRecap({ id: "audit", title: "省赛冲刺机构模考", type: "competition",
    subjects: ["第一模块","第二模块","第三模块","第四模块"] }, weak, "INSTITUTE", 40);
  // Guarantee a real overtake; a score increase alone need not move a rank.
  recap.mockField[0].score = recap.totalScore + 0.2;
  recap.rank = 1 + recap.mockField.filter(row => row.score > recap.totalScore).length;
  const answer = (correct) => engine.resolveRealQuestionRecap(recap, { ...session(correct), assessmentId: recap.id });
  const after = answer(true);
  assert.ok(after.totalScore > recap.totalScore && after.totalScore - recap.totalScore <= 4);
  assert.ok(after.rank < recap.rank);
  assert.deepEqual(answer(null), recap);
});

test("继续游戏绕开内容损坏的新档，旧版可读存档仍可用", () => {
  const valid = JSON.stringify({ version: 1, playerStats: { san: 30 }, week: 30, savedAt: "2026-11-23" });
  for (const bad of [{ schedule: {} }, { storyTags: [null] }, { playerStats: { san: "0" } },
    { provincialAttempts: [{}] }, { week: -1 }, { nationalAttempts: [null] }, { screen: "postcareer" }]) {
    const raw = JSON.stringify({ ...JSON.parse(valid), savedAt: "2026-12-01", ...bad });
    assert.equal(parseCareerSave(raw), null);
    assert.equal(latestCareerSave([valid, raw]), valid);
  }
});

test("国赛具名选手的实验不能因为名单换序而换卷", () => {
  const compare = list => engine.simulateNationalExam(weak, "ORDER", 110, 2, 0, list)
    .competitorField.filter(row => row.rivalId).map(row => [row.rivalId, row.experimentRaw]).sort();
  assert.ok(compare(contexts).length >= 2);
  assert.deepEqual(compare(contexts), compare([...contexts].reverse()));
});

test("校测、机构按同场分数排位，退赛与未入学的同学不占位，真题不换对手", () => {
  const absent = contexts.find(entry => entry.rival.scope === "school-peer");
  const roster = contexts.map(entry => entry === absent ? { ...entry, retiredWeek: 25 } : entry);
  for (const title of ["省赛冲刺机构模考","竞赛队阶段小测","南辰学社国庆模考","圆阶生科寒假第一次模考"]) {
    const exam = { id: "audit", type: "competition", title, subjects: ["第一模块","第二模块","第三模块","第四模块"] };
    const run = list => engine.generateAssessmentRecap(exam, weak, "FIELD", 38, undefined, undefined, undefined, .6, 680, 7, list);
    const result = run(roster);
    assert.equal(result.mockField.length + 1, result.participants);
    assert.deepEqual(run([...roster].reverse()), result);
    assert.ok(result.mockField.some(row => row.rivalId));
    assert.ok(!result.mockField.some(row => row.rivalId === absent.rival.id));
    if (title.includes("小测")) assert.equal(result.participants, 7);
    else assert.ok(institutionSize(result.participants));
    for (const correct of [true, false, null]) {
      const updated = engine.resolveRealQuestionRecap(result, { ...session(correct), assessmentId: "audit" });
      assert.deepEqual(updated.mockField, result.mockField);
      const score = updated.totalScore ?? updated.mockRate;
      assert.equal(updated.rank, 1 + result.mockField.filter(r => r.score > score).length);
    }
  }
});

test("校队只剩自己时不凭空生成第二个对手", () => {
  const recap = engine.generateAssessmentRecap({ id: "alone", title: "竞赛队阶段小测", type: "competition",
    subjects: ["第一模块"] }, weak, "SOLO", 44, undefined, undefined, undefined, .6, 680, 1);
  assert.equal(recap.participants, 1);
  assert.equal(recap.rank, 1);
});

function institutionSize(n) {
  return (n >= 30 && n <= 45) || (n >= 101 && n <= 180);
}

test("外培既有三四十人的小班也有百人大班，换期重招，班级大小不按玩家水平变化", () => {
  const sizes = new Set();
  for (let i = 0; i < 32; i++) {
    const exam = { id: "training-mock-14", type: "competition", title: "南辰学社国庆模考", subjects: ["第一模块"] };
    const paper = stats => engine.generateAssessmentRecap(exam, stats, "GROUP-" + i, 14);
    const a = paper(weak), b = paper({ ...weak, module1: 80, reasoning: 70 });
    assert.ok(institutionSize(a.participants));
    assert.deepEqual(a.mockField, b.mockField);
    sizes.add(a.participants);
  }
  assert.ok(Math.min(...sizes) < 46 && Math.max(...sizes) > 100);
});

test("同一期外培模考的班级规模与在读同学保持稳定，但分数会变", () => {
  const exam = week => engine.generateAssessmentRecap({
    id: "winter-training-mock-" + week, type: "competition", title: "南辰学社寒假第" + (week === 31 ? "一" : "二") + "次模考",
    subjects: ["第二模块", "第三模块", "遗传学", "文献阅读"],
  }, weak, "CAMPUS-0", week, undefined, undefined, undefined, .6, 680, 8, contexts);
  const a = exam(31), b = exam(32);
  assert.equal(a.participants, b.participants);
  assert.deepEqual(a.mockField.map(r => r.rivalId), b.mockField.map(r => r.rivalId));
  assert.notDeepEqual(a.mockField.map(r => r.score), b.mockField.map(r => r.score));
});

test("实力足够时机构第一可达；没有超过同场选手时，加分不送名次", () => {
  const exam = { id: "winter-training-mock-31", type: "competition", title: "省赛冲刺机构模考", subjects: ["第一模块","第二模块","第三模块","第四模块"] };
  const top = { ...weak, module1: 80, module2: 80, module3: 80, module4: 80, san: 78, reasoning: 80, problemSpeed: 78 };
  const best = engine.generateAssessmentRecap(exam, top, "TOP", 31);
  assert.equal(best.rank, 1);
  assert.equal(engine.resolveRealQuestionRecap(best, { ...session(true), assessmentId: exam.id }).rank, 1);
});
