import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadGameEngine } from "./load-game-engine.mjs";
import { rivals, textbooks } from "../app/game-data.ts";
import { afterAssessmentReview, reviewStressChance } from "../app/assessment-review-events.ts";
import { allowanceReplyDeveloperEvents, allowanceReplyEvent } from "../app/allowance-events.ts";
import { competitionDisplayPoints, examAbilityFromMastery, leagueAbilityFromMastery, schoolDisplayPoints } from "../app/exam-scoring.ts";
import { provincialPreparationCohort } from "../app/competition-sampling.ts";
import { removeLegacyMemoryPrelude } from "../app/narrative-causality.ts";
import { revealedRivalImpressions } from "../app/rival-impressions.ts";

const engine = loadGameEngine();
const stats = {
  module1: 56, module2: 56, module3: 50, module4: 50, reasoning: 58, problemSpeed: 58, san: 65, mindset: 60,
  competitionNeglectWeeks: 0, regularNeglectWeeks: 7, academics: 450, familySupport: 99, coachFavor: 30, social: 85, peerFavor: 45,
};

test("九月摸底、二月第二周复课，全年常规考试由日期排表", () => {
  for (const year of [2022, 2026, 2027, 2033]) {
    const calendar = engine.calendarFor(year, 1);
    const staged = Array.from({ length: calendar.firstSummerFinalWeek }, (_, i) => {
      const week = i + 1;
      const entry = engine.calendarFor(year, week);
      return [entry.weekStart, engine.getWeekPhase(week, 68, entry, [])];
    });
    assert.deepEqual(staged.flatMap(([date, phase]) =>
      phase.fixed.filter((item) => item.assessment?.type === "school").map(({ title }) => [date.getMonth() + 1, title])),
    [[9,"开学摸底考"], [10,"学校月考"], [11,"学校期中考试"], [12,"学校月考"], [1,"学校期末考试"],
      [2,"开学摸底考"], [4,"学校月考"], [5,"学校期中考试"], [6,"学校月考"], [7,"学校期末考试"]]);

    const [february, opening] = staged[calendar.springSchoolWeek - 1];
    assert(february.getDate() >= 8 && february.getDate() <= 14);
    assert.match(opening.label, /高一下学期/);
    assert(staged.slice(calendar.springSchoolWeek - 5, calendar.springSchoolWeek - 1).every(([, phase]) => phase.label.includes("寒假")));
    assert(staged.filter(([, phase]) => phase.label.includes("军训")).every(([, phase]) => !phase.fixed.some((item) => item.assessment)));
  }
});

test("同周有常规期中和联赛时两者都保留，停课只跳过常规", () => {
  const week = engine.calendarFor(2022, 1).firstExamWeek;
  const calendar = engine.calendarFor(2022, week);
  const exams = (tags) => engine.getWeekPhase(week, 60, calendar, tags).fixed.flatMap(({ assessment }) => assessment ? [assessment] : []);
  assert.deepEqual(exams([]).map((exam) => exam.type), ["school", "competition"]);
  assert.deepEqual(exams(["临时停课"]).map((exam) => exam.type), ["competition"]);
  const allowed = engine.getWeekPhase(calendar.octoberTrainingWeek, 65, engine.calendarFor(2022, calendar.octoberTrainingWeek), ["国庆外培-南辰"]);
  assert.equal(allowed.trainingName, "南辰学社");
  assert(allowed.fixed.some((item) => item.assessment?.title.includes("国庆模考")));
  assert(allowed.fixed.some((item) => item.assessment?.title === "学校月考"));
  const secondTerm = engine.calendarFor(2022, calendar.secondSchoolWeek);
  assert(engine.getWeekPhase(calendar.secondSchoolWeek, 60, secondTerm, []).fixed.some(({ assessment }) => assessment?.type === "school"));
  assert(!engine.getWeekPhase(calendar.secondSchoolWeek, 60, secondTerm, ["正式停课"]).fixed.some(({ assessment }) => assessment?.type === "school"));
});

test("军训不抽刷题卷和考试事件，学校考试剧情等实际月考，机构剧情看当前机构", () => {
  const ids = engine.weeklyEventIds();
  const prior = [{ eventId: "chain-practice-02", week: 8, choiceId: "example", choiceTitle: "", result: "", tags: [] }];
  const sample = (id, week, tags, attended, military, training = false, provider) => Array.from({ length: 70 }, (_, i) =>
    engine.findWeeklyEvent(week, stats, `ELIGIBILITY-${i}`, ids.filter((value) => value !== id),
      tags, { practice: 30 }, training, [], prior, "open", attended, military, provider)).filter((event) => event?.id === id);
  assert(sample("chain-practice-03", 14, ["chain:practice:2:done"], false, false).length > 0);
  assert.equal(sample("chain-practice-03", 14, ["chain:practice:2:done"], false, true).length, 0);
  assert.equal(sample("chain-school-exam-01", 17, [], false, false).length, 0);
  assert(sample("chain-school-exam-01", 17, [], true, false).length > 0);
  assert.equal(sample("training-professor-overrun", 35, [], false, false, true, "圆阶生科").length, 0);
  assert(sample("training-professor-overrun", 35, [], false, false, true, "南辰学社").length > 0);
});

test("完整复盘才可能焦虑，触发后保持后续剧情和第二场考试", () => {
  assert.deepEqual([0, 34.9, 35, 49.9, 50, 70].map(reviewStressChance), [.3, .3, .15, .15, 0, 0]);
  const next = allowanceReplyDeveloperEvents[0];
  const secondExam = { id: "midterm-48" };
  const anxious = afterAssessmentReview("competition", "provincial-48", 49, "review", 32, 0.29, next, secondExam);
  assert.equal(anxious.event.id, "assessment-review-stress-provincial-48");
  assert.equal(anxious.queued, next);
  assert.equal(anxious.nextAssessment, null);
  const reduced = afterAssessmentReview("school", "midterm-48", 49, "review", 40, 0.15, null, secondExam);
  assert.equal(reduced.event, null);
  assert.equal(reduced.nextAssessment, secondExam);
  const rest = afterAssessmentReview("competition", "provincial-48", 49, "rest", 12, 0, next, secondExam);
  assert.equal(rest.event, next);
  assert.equal(rest.queued, null);
});

test("家长回应有八份独立归档，到账金额不随接话增加", () => {
  assert.equal(new Set(allowanceReplyDeveloperEvents.map((event) => event.body[0])).size, 8);
  for (const family of ["open", "longterm", "anxious", "results"]) {
    for (const accepted of [true, false]) {
      const event = allowanceReplyEvent(family, accepted, 80, 4, 20, { familySupport: -4, san: -1 });
      assert(event.id.endsWith("-4"));
      assert(allowanceReplyDeveloperEvents.some((entry) => entry.id === event.textAlias));
      assert(event.choices.every((choice) => choice.effects.pocketMoney === (accepted ? 80 : 0)));
      assert.equal(event.choices[0].effects.familySupport, event.choices[1].effects.familySupport + 0.5);
      assert.notEqual(event.choices[0].result, event.choices[1].result);
    }
  }
});

test("印象只读实际结算和正确人物，旧事件段落移除自动拼接的回忆", () => {
  const makeMemory = (eventId, tags = [], extras = {}) =>
    ({ eventId, tags, week: 20, choiceId: "example", result: "", choiceTitle: "", ...extras });
  const id = "rival-tang";
  const withNote = makeMemory(`bondstory-${id}-daily-saved-seat`);
  const other = makeMemory(`bondstory-${id}-else-daily-lost-keychain`);
  assert.deepEqual(revealedRivalImpressions(id, "playful", []), []);
  assert.deepEqual(revealedRivalImpressions(id, "playful", [withNote, other, withNote]), ["那次你快迟到了，靠窗的座上压着一张写有你名字的草稿纸。"]);
  assert.equal(revealedRivalImpressions(id, "playful", [
    makeMemory(`bondstory-${id}-night`, [], { choiceId: `rel-dismiss-${id}`, result: "讲到半路TA还想添个笑话" }),
    makeMemory(`bondstory-${id}-desk`, ["关系:另一人:初动:lab-rain"]),
  ]).length, 0);
  assert.equal(revealedRivalImpressions(id, "playful", [
    makeMemory(`bondstory-${id}-night`, [], { choiceId: `rel-listen-${id}`, result: "讲到半路TA还想添个笑话" }),
  ]).length, 1);
  assert.deepEqual(removeLegacyMemoryPrelude({ id: "old", body: ["前情记忆 · 第4周，你选择了“x”。", "保留正文。"] }).body, ["保留正文。"]);
  assert.deepEqual(removeLegacyMemoryPrelude({ id: "author", body: ["前情记忆犹新。", "保留正文。"] }).body, ["前情记忆犹新。", "保留正文。"]);

  const props = { stats, week: 30, seed: "HOME-SEED", remainingTime: 2, storyTags: [], schoolName: "本校",
    relationships: {}, retiredRivalIds: [], retiredRivalWeeks: {}, provincialAttempts: [], nationalAttempts: [], onStudy() {}, onBack() {} };
  const render = (memories) => renderToStaticMarkup(createElement(engine.RivalsPage, { ...props, memories }));
  assert.equal((render([]).match(/class="rival-impression"/g) ?? []).length, 0);
  assert.match(render([withNote]), /靠窗的座上压着/);
  assert.doesNotMatch(render([]), /关系底色/);
  const card = renderToStaticMarkup(createElement(engine.StudyMethodCard, { action: engine.makeBookAction(textbooks[0], "lecture"), onSelect() {}, disabled: false }));
  assert.match(card, /study-method-rewards[\s\S]*课程进度/);
});

test("校考取整、竞赛按0.2展示并保留数值上限", () => {
  const week = engine.calendarFor(2026, 1).firstSchoolWeek;
  const assessment = engine.getWeekPhase(week, 60, engine.calendarFor(2026, week), []).fixed.find((item) => item.assessment?.type === "school").assessment;
  const recap = engine.generateAssessmentRecap(assessment, stats, "TEST", week);
  assert.equal(recap.totalScore, recap.subjects.reduce((sum, row) => sum + row.score, 0));
  assert(recap.subjects.every((row) => Number.isInteger(row.score)));
  assert.deepEqual([55.13, 63.27, 80.31, 97.5].map((v) => competitionDisplayPoints(v, 97.5)), [55.2, 63.2, 80.4, 97.4]);
  assert.equal(schoolDisplayPoints(43.6), 43.5);
});

test("联赛老对手不会因名单列表换序而变分，相同年级有各自的训练曲线", () => {
  const candidates = rivals.filter((rival) => rival.scope === "school-peer").map((rival) => ({ rival, name: rival.name, knownAtExam: true }));
  const world = { teamPlaces: 17, provinceParticipants: 800, firstPrizeEnd: 80, secondPrizeEnd: 220, thirdPrizeEnd: 400, competitionStrength: 1 };
  for (const seed of ["GROW-A", "GROW-B", "GROW-C"]) {
    const rank = (entries) => engine.simulateProvincialExam(stats, seed, 50, 1, world, 0, entries);
    const normal = rank(candidates);
    const reversed = rank([...candidates].reverse());
    const scores = (exam) => Object.fromEntries(exam.namedResults.map(({ rivalId, score }) => [rivalId, score]));
    assert.deepEqual(scores(normal), scores(reversed));
    assert.equal(normal.rawScore, reversed.rawScore);
    assert(normal.seriousFieldSize > 100 && normal.seriousFieldSize <= 200);
    assert.equal(normal.competitorScores.length, world.provinceParticipants - 1);
    assert(new Set(normal.namedResults.map((entry) => entry.rank)).size > 1);
    const gains = candidates.map(({ rival }) => engine.rivalSnapshot(rival, seed, 54).level - engine.rivalSnapshot(rival, seed, 22).level);
    assert(new Set(gains.map((gain) => Math.round(gain))).size > 1);
    assert.equal(engine.rivalSnapshot(candidates[0].rival, seed, 25).level, engine.rivalSnapshot(candidates[0].rival, seed, 54, 25).level);
  }
});

test("长期备赛人数随省份和赛季变化，小圈子允许低于150，具名选手不叠加", () => {
  const smaller = provincialPreparationCohort(1050, 70, 0.9, 0.2);
  const larger = provincialPreparationCohort(1500, 90, 1.1, 0.9);
  assert(smaller.targetSerious < 150);
  assert(larger.targetSerious > 170 && larger.targetSerious <= 200);
  assert.equal(larger.otherSerious + 90 + 1, larger.targetSerious);
  assert.equal(provincialPreparationCohort(1500, 100, 1.1, 0.9).targetSerious, larger.targetSerious);
  assert.deepEqual(provincialPreparationCohort(10, 8, 1, 0.999), { targetSerious: 10, otherSerious: 1 });
});

test("联赛基础学习换算保持单调，在高掌握区不再额外加分", () => {
  const levels = Array.from({ length: 83 }, (_, mastery) => leagueAbilityFromMastery(mastery));
  assert(levels.slice(1).every((value, i) => value > levels[i]));
  assert.equal(levels[0], 0);
  assert(levels[36] > examAbilityFromMastery(36));
  assert.equal(levels[74], examAbilityFromMastery(74));
  assert.equal(levels[82], examAbilityFromMastery(82));
});
