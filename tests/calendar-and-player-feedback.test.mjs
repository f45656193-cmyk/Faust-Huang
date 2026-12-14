import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadGameEngine } from "./load-game-engine.mjs";
import { rivals, textbooks } from "../app/game-data.ts";
import { afterAssessmentReview, reviewStressChance } from "../app/assessment-review-events.ts";
import { allowanceReplyDeveloperEvents, allowanceReplyEvent } from "../app/allowance-events.ts";
import { competitionDisplayPoints, examAbilityFromMastery, leagueAbilityFromMastery, schoolDisplayPoints } from "../app/exam-scoring.ts";
import { namedProvincialPartialCredit, provincialPreparationCohort } from "../app/competition-sampling.ts";
import { removeLegacyMemoryPrelude } from "../app/narrative-causality.ts";
import { revealedRivalImpressions } from "../app/rival-impressions.ts";
import { createPostCareer } from "../app/post-career.ts";
import { regularActionAllowed, regularReturnWeek, regularSchoolDeveloperCatalog, regularSchoolEvent, regularSchoolHealthHistory, regularSchoolHealthScene, regularSchoolWeek } from "../app/regular-school.ts";
import { freshLowSanHistory } from "../app/low-san.ts";
import { makeLowSanEvent } from "../app/low-san-text.ts";
import { campusActivityDeveloperCatalog, campusActivityForWeek } from "../app/campus-activities.ts";
import { monthMonday } from "../app/school-calendar.ts";

const engine = loadGameEngine();

test("退赛后沿当前年级过周，保留校考但不再排竞赛，完成校历后不重复补课", () => {
  const year = 2027;
  const fallOfSecondYear = engine.calendarFor(year, 1).secondSchoolWeek;
  const phase = (week, retiredWeek) => engine.getWeekPhase(week, 60, engine.calendarFor(year, week),
    ["已退赛", "正式停课", "第1次省赛-进入省队", `regular-return-week:${retiredWeek}`]);
  const early = phase(10, 10);
  assert.match(early.label, /高一上.*回班/);
  const late = phase(fallOfSecondYear, fallOfSecondYear);
  assert.match(late.label, /高二上.*回班/);
  assert(late.fixed.some(({ assessment }) => assessment?.title === "开学摸底考"));
  const secondLeague = engine.calendarFor(year, 1).secondExamWeek;
  assert(phase(secondLeague, fallOfSecondYear).fixed.every(({ assessment }) => assessment?.type !== "competition"));
  assert([secondLeague - 1, secondLeague].some((week) =>
    phase(week, fallOfSecondYear).fixed.some(({ assessment }) => assessment?.title === "学校期中考试")));
  const post = createPostCareer({ seed: "REGULAR-CALENDAR", name: "测试", originId: "ordinary", originAcademic: 60,
    retiredWeek: 10, retired: true, regularSchoolCompleted: true, academics: 545, reasoning: 50, biologyMastery: 40,
    experiment: 20, san: 65, mindset: 60, social: 40, familySupport: 50, coachFavor: 8, peerFavor: 40, nationalRank: null });
  assert.equal(post.stage, "return");
  assert.equal(post.bridgeRemaining, 0);
});

test("高一和高二回班后保留两年校历，高三上继续按周上课和考试", () => {
  for (const year of [2022, 2027, 2033]) {
    const initial = engine.calendarFor(year, 1);
    const calendar = Array.from({ length: 150 }, (_, i) => {
      const { weekStart } = engine.calendarFor(year, i + 1);
      return [weekStart, regularSchoolWeek(initial.start, weekStart)];
    });
    const opening = calendar.findIndex(([, phase]) => phase.gradeThree);
    assert(opening > initial.secondNationalWeek);
    assert.equal(calendar[opening][0].getMonth(), 8);
    assert.match(calendar[opening - 1][1].label, /高二结束后的暑假/);
    const previous = calendar.slice(0, opening);
    assert.deepEqual(previous.filter(([, phase]) => phase.label.includes("寒假")).map(([, phase]) => phase.label),
      [...Array(4).fill("高一寒假"), ...Array(4).fill("高二寒假")]);
    assert.equal(previous.filter(([, phase]) => phase.exam?.key === "final").length, 4);
    const spring = calendar.findIndex(([, phase]) => phase.fastTrack);
    assert(spring > opening);
    const exams = [];
    for (let i = opening; i <= spring; i++) {
      const entry = engine.calendarFor(year, i + 1);
      const phase = tags => engine.getWeekPhase(i + 1, 60, entry, tags);
      const returned = phase(["已退赛", "正式停课", "regular-return-week:65"]);
      assert(!returned.isLeave && !returned.isTraining);
      assert.equal(returned.fixed.some(item => item.title === "五天常规课程"), calendar[i][1].inClass);
      for (const { assessment } of returned.fixed) if (assessment) {
        assert.equal(assessment.type, "school");
        exams.push(assessment.title);
      }
      for (const leave of ["正式停课", "统一停课"]) {
        assert(!phase([leave]).fixed.some(item => item.assessment?.type === "school"));
      }
    }
    assert.deepEqual(exams, ["开学摸底考", "学校月考", "学校期中考试", "学校月考", "学校期末考试"]);
  }
  assert.equal(regularReturnWeek(["已退赛", "regular-return-week:65"]), 65);
  assert.equal(regularReturnWeek(["已退赛"]), undefined);
  assert.equal(regularActionAllowed({ id: "coach-talk", category: "relationship" }), false);
  assert.equal(regularActionAllowed({ id: "regular-office-hour", category: "regular" }), true);
  assert.equal(regularActionAllowed({ id: "experiment", category: "study" }), false);
});

test("常规事件跟着上课、考完和玩家自己的选择走，假期不会冒出课堂剧情", () => {
  const catalog = regularSchoolDeveloperCatalog();
  assert.equal(catalog.length, 9);
  assert(catalog.every((event) => event.concealConsequences && event.choices.length >= 2));
  const query = (extras) => regularSchoolEvent({
    week: 23, term: 1, inClass: true, resolved: [], tags: [], recentSchoolExam: false, draw: 1, ...extras,
  });
  const prior = "school-life-return-desk";
  assert.equal(query({ returningSince: 21 })?.id, prior);
  assert.equal(query({ returningSince: 21, inClass: false }), null);
  assert.equal(query({ returningSince: 21, resolved: [prior], tags: ["tag-week:school-life:asked-math:22"] }), null);
  assert.equal(query({ returningSince: 21, resolved: [prior], tags: ["tag-week:school-life:asked-math:21"] })?.id, "school-life-borrowed-corner");
  assert.equal(query({ resolved: [prior], tags: ["tag-week:school-life:helped-board:21"] })?.id, "school-life-spare-print");
  const resolved = catalog.filter((event) => event.id !== "school-life-exam-walk").map((event) => event.id);
  assert.equal(query({ resolved, draw: 0 }), null);
  assert.equal(query({ resolved, draw: 0, recentSchoolExam: true })?.id, "school-life-exam-walk");
  assert.equal(query({ resolved: catalog.filter(({ id }) => id !== "school-life-summer-packet").map(({ id }) => id), draw: 0 }), null);
  const final = catalog.filter(({ id }) => id !== "school-life-summer-packet").map(({ id }) => id);
  assert.equal(query({ resolved: final, draw: 0, term: 4 }), null);
  assert.equal(query({ resolved: final, draw: 0, term: 4, nearSummerFinal: true })?.id, "school-life-summer-packet");
});

test("已经离队后保留就诊记录和预约，归零时走学校请假而非再次办离队", () => {
  const history = { ...freshLowSanHistory(), next: "coach", diagnosisWeek: 17, appointment: { week: 19, by: "school" } };
  const resumed = regularSchoolHealthHistory(history);
  assert.deepEqual(resumed, { ...history, next: "recovery" });
  assert.deepEqual(regularSchoolHealthScene({ stage: "school", variant: "coach" }, true), { stage: "school", variant: "teacher" });
  assert.equal(regularSchoolHealthScene({ stage: "school", variant: "coach" }, false), undefined);
  const collapse = makeLowSanEvent(regularSchoolHealthScene({ stage: "collapse", variant: "known" }, true), 21, resumed);
  assert.equal(collapse.title, "下周的课先请假");
  assert.doesNotMatch(JSON.stringify(collapse.body), /训练|离队|教练/);
});

test("校运会、元旦晚会、研学和远足各在自己的活动周触发，同一学年不重复", () => {
  const defaultContext = { week: 30, inSchoolTerm: true, offCampus: false, retired: true, competitionLeave: false,
    competitionExamWeek: false, schoolSupport: 60, coachFavor: 20, resolved: [], roll: () => 0.9 };
  const pick = (weekStart, overrides = {}) => campusActivityForWeek({ weekStart, ...defaultContext, ...overrides });
  for (const year of [2022, 2026, 2027, 2033]) {
    const { start } = engine.calendarFor(year + 1, 1);
    const found = [];
    const resolved = [];
    for (let week = 10; week <= 106; week++) {
      const { weekStart } = engine.calendarFor(year + 1, week);
      const term = regularSchoolWeek(start, weekStart);
      const event = pick(weekStart, { week, inSchoolTerm: term.inClass, resolved });
      if (!event) continue;
      resolved.push(event.id);
      found.push([event.archive.group, weekStart.getMonth() + 1]);
      assert.equal(event.trigger.earliestWeek, week);
      assert.equal(pick(weekStart, { resolved }), null);
    }
    assert.deepEqual(found, Array.from({ length: 2 }).flatMap(() => [["校运会", 10], ["元旦晚会", 12], ["春季研学", 3], ["春季远足", 4]]));
  }
  assert.equal(pick(monthMonday(2027, 1)), null);
  assert.equal(pick(monthMonday(2027, 10, 3), { inSchoolTerm: false }), null);
  assert.equal(pick(monthMonday(2027, 10, 3), { offCampus: true }), null);
});

test("校园活动跟随在队状态、训练压力和学校许可，三种版本都在编辑器里", () => {
  const when = monthMonday(2027, 3, 3);
  const context = { weekStart: when, week: 43, inSchoolTerm: true, offCampus: false, retired: false,
    competitionLeave: false, competitionExamWeek: false, schoolSupport: 46, coachFavor: 15, resolved: [] };
  const at = (roll, overrides = {}) => campusActivityForWeek({ ...context, ...overrides,
    roll: (key) => key.endsWith("-permission") ? roll : 0 });
  assert.equal(at(0.9).archive.variantKey, "open");
  assert.equal(at(0.35).archive.variantKey, "split");
  assert.equal(at(0.35, { competitionExamWeek: true }).archive.variantKey, "blocked");
  assert.equal(at(0.99, { competitionLeave: true }).archive.variantKey, "blocked");
  assert.equal(at(0, { retired: true, competitionLeave: true }).archive.variantKey, "open");
  const catalog = campusActivityDeveloperCatalog();
  assert.equal(catalog.length, 12);
  assert.equal(new Set(catalog.map((event) => event.id + "::" + event.archive.variantKey)).size, 12);
  assert.equal(new Set(catalog.map(({ title }) => title)).size, 12);
  assert(catalog.every((event) => event.lowSanOptional && event.concealConsequences &&
    event.choices.every((choice) => choice.preview === "" && choice.textAlias)));
  const live = at(0.35);
  const customized = engine.applyStoryTextOverride(live, { [live.textAlias + "::split"]: { title: "测试覆盖",
    choices: { [live.choices[0].textAlias]: { title: "测试选项" } } } });
  assert.equal(customized.title, "测试覆盖");
  assert.equal(customized.choices[0].title, "测试选项");
  assert.deepEqual(customized.choices[0].effects, live.choices[0].effects);
});

const activityDates = [
  { kind: "sports", term: 1, first: monthMonday(2026, 10, 3), second: monthMonday(2027, 10, 3), mode: "open", key: "cross" },
  { kind: "newyear", term: 1, first: new Date(2026, 11, 28, 12), second: new Date(2027, 11, 27, 12), mode: "blocked", key: "sound" },
  { kind: "studytrip", term: 2, first: monthMonday(2027, 3, 3), second: monthMonday(2028, 3, 3), mode: "split", key: "photos" },
  { kind: "hike", term: 2, first: monthMonday(2027, 4, 3), second: monthMonday(2028, 4, 3), mode: "open", key: "window" },
];

function annualActivity(date, second, mode, overrides = {}) {
  return campusActivityForWeek({
    weekStart: second ? date.second : date.first, term: date.term + (second ? 2 : 0),
    week: second ? 68 : 16, inSchoolTerm: true, offCampus: false, retired: false,
    competitionLeave: false, competitionExamWeek: false, schoolSupport: 46, coachFavor: 15,
    resolved: [], roll: key => key.endsWith("-permission") ? { open: 0.99, split: 0.34, blocked: 0 }[mode] : 0,
    ...overrides,
  });
}

test("高二四项活动的三种出席方式全部换故事，编辑器能独立修改两年文案", () => {
  const catalog = campusActivityDeveloperCatalog({ includeSecondYear: true });
  const editorKey = event => event.textAlias + "::" + event.archive.variantKey;
  const entries = new Map(catalog.map(event => [editorKey(event), event]));
  assert.equal(entries.size, 28);
  assert.equal(new Set(catalog.map(event => event.title)).size, 28);
  assert.equal(new Set(catalog.map(event => event.body.join(""))).size, 28);
  const results = catalog.flatMap(event => event.choices.map(choice => choice.result));
  assert.equal(new Set(results).size, results.length);
  for (const date of activityDates) {
    for (const mode of ["open", "split", "blocked"]) {
      const first = annualActivity(date, false, mode);
      const second = annualActivity(date, true, mode, { resolved: [first.id] });
      assert.equal(first.archive.variantKey, mode);
      assert.equal(second.archive.variantKey, mode);
      assert.notEqual(first.textAlias, second.textAlias);
      assert.equal(entries.get(editorKey(first)).title, first.title);
      assert.equal(entries.get(editorKey(second)).title, second.title);
      assert.equal(annualActivity(date, true, mode, { resolved: [second.id] }), null);
      assert.equal(annualActivity(date, true, mode, { term: 5 }), null);
      assert.equal(annualActivity(date, true, mode, { offCampus: true }), null);
      const copy = {
        [editorKey(first)]: { title: "高一旧稿" },
        [editorKey(second)]: { title: "高二定稿", choices: { [second.choices[0].textAlias]: { result: "新结果" } } },
      };
      assert.equal(engine.applyStoryTextOverride(first, copy).title, "高一旧稿");
      const edited = engine.applyStoryTextOverride(second, copy);
      assert.equal(edited.title, "高二定稿");
      assert.equal(edited.choices[0].result, "新结果");
      assert.deepEqual(edited.choices[0].effects, second.choices[0].effects);
    }
  }
});

test("高二活动仅在高一确实做过对应选择且本年允许时回响，旧档不补造记忆", () => {
  const catalog = campusActivityDeveloperCatalog({ includeSecondYear: true });
  for (const date of activityDates) {
    const early = annualActivity(date, false, date.kind === "newyear" ? "open" : "blocked");
    const pick = early.choices.find(choice => choice.id.endsWith("-" + date.key));
    const other = early.choices.find(choice => choice.id !== pick.id);
    const tags = pick.effects.tags;
    assert.equal(tags.length, 1);
    const resolved = [early.id];
    const later = extra => annualActivity(date, true, date.mode, extra);
    const normal = later({});
    assert.equal(later({ resolved }).title, normal.title);
    assert.equal(later({ tags }).title, normal.title);
    assert.equal(later({ tags: other.effects.tags, resolved }).title, normal.title);
    const recall = later({ tags, resolved });
    assert.notEqual(recall.title, normal.title);
    assert.equal(recall.id, normal.id);
    assert.deepEqual(recall.trigger.requiredTags, tags);
    assert.equal(recall.archive.variantKey, date.mode + "-recall");
    assert.ok(catalog.some(event => event.textAlias === recall.textAlias && event.archive.variantKey === recall.archive.variantKey));
    const different = annualActivity(date, true, date.mode === "open" ? "blocked" : "open", { tags, resolved });
    assert.notEqual(different.title, recall.title);
    assert.equal(later({ tags, resolved: [...resolved, recall.id] }), null);
  }
});

test("四项活动的开场周均可随种子浮动，错过首周可在窗口内补触发", () => {
  const context = { week: 30, inSchoolTerm: true, offCampus: false, retired: true, competitionLeave: false,
    competitionExamWeek: false, schoolSupport: 60, coachFavor: 20, resolved: [] };
  const choose = (weekStart, roll, extra = {}) => campusActivityForWeek({ weekStart, ...context, roll: () => roll, ...extra });
  for (const [group, first, next] of [
    ["校运会", monthMonday(2027, 10, 2), monthMonday(2027, 10, 3)],
    ["元旦晚会", new Date(2027, 11, 20, 12), new Date(2027, 11, 27, 12)],
    ["春季研学", monthMonday(2028, 3, 3), monthMonday(2028, 3, 4)],
    ["春季远足", monthMonday(2028, 4, 2), monthMonday(2028, 4, 3)],
  ]) {
    const early = choose(first, 0);
    assert.equal(early?.archive.group, group);
    assert.equal(choose(first, 0.9), null);
    assert.equal(choose(first, 0, { offCampus: true }), null);
    assert.equal(choose(next, 0.9)?.id, early.id);
    assert.equal(choose(next, 0)?.id, early.id);
    assert.equal(choose(next, 0, { resolved: [early.id] }), null);
  }
});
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

test("两届省队名单当周起停课至国赛当周，独立停课状态仍按原规程处理", () => {
  for (const year of [2022, 2026, 2027, 2033]) {
    const calendar = engine.calendarFor(year, 1);
    for (const [attempt, exam, national] of [[1, calendar.firstExamWeek, calendar.firstNationalWeek], [2, calendar.secondExamWeek, calendar.secondNationalWeek]]) {
      const tags = [`第${attempt}次省赛-进入省队`, `第${attempt}次省赛后-准备退赛`];
      const phase = (week, selectedTags) => engine.getWeekPhase(week, 60, engine.calendarFor(year, week), selectedTags);
      assert.equal(phase(exam + 3, tags).isLeave, false);
      assert.equal(phase(exam + 4, []).isLeave, false);
      for (let week = exam + 4; week <= national; week++) {
        const stopped = phase(week, tags);
        assert(stopped.isLeave && stopped.isTraining);
        assert(!stopped.hasIndependentLeave);
        assert.match(stopped.label, /停课/);
        assert(stopped.fixed.every((item) => !item.assessment || item.assessment.type !== "school"));
        assert(stopped.fixed.every((item) => !/五天常规课程|回班补常规/.test(item.title)));
      }
      assert(phase(national, tags).fixed.some((item) => item.assessment?.id.startsWith("national-theory-")));
      assert.equal(phase(national + 1, tags).isLeave, false);
      if (attempt === 1) assert(phase(calendar.secondSchoolWeek, tags).fixed.some((item) => item.assessment?.type === "school"));
      assert(phase(Math.max(national + 1, calendar.formalLeaveWeek), [...tags, "正式停课"]).hasIndependentLeave);
    }
  }
});

test("NPC 分数随机档位有限，考试序列重排或重读不会改掉已有分数", () => {
  const rolls = [0.1, 0.3, 0.5, 0.7, 0.9];
  const scores = rolls.flatMap((a) => rolls.map((b) => namedProvincialPartialCredit(100, 156, a, b)));
  assert.equal(new Set(scores).size, 9);
  assert.equal(Math.min(...scores), 99.2);
  assert.equal(Math.max(...scores), 100.8);
  assert(Math.abs(scores.reduce((a, b) => a + b, 0) / scores.length - 100) < 1e-9);
  assert.equal(namedProvincialPartialCredit(156, 156, 0.9, 0.1), 156);
  assert.equal(namedProvincialPartialCredit(0, 156, 0.1, 0.9), 0);
});

test("对手卡区分本次联赛并列与旧国赛，评议稿不冒充正式成绩", () => {
  const [first, second] = rivals.filter((rival) => rival.scope === "school-peer");
  const named = [first, second].map((rival) => ({ rivalId: rival.id, score: 120 }));
  const firstMeeting = { attemptNumber: 1, finalScore: 135, finalRank: 2, competitorScores: [140, 120, 120, 110], namedResults: named };
  const secondDraft = { ...firstMeeting, attemptNumber: 2, draftScore: 135, finalScore: undefined, finalRank: undefined };
  const firstNational = { attemptNumber: 1, namedResults: [{ rivalId: first.id, theoryRank: 140, finalRank: 134, medal: "金牌" }] };
  const render = (provincialAttempts, nationalAttempts) => renderToStaticMarkup(createElement(engine.RivalsPage, {
    stats, week: 105, seed: "TIED-RIVALS", remainingTime: 2, storyTags: [], schoolName: "测试中学", relationships: {},
    retiredRivalIds: [], retiredRivalWeeks: {}, memories: [], provincialAttempts, nationalAttempts, onStudy() {}, onBack() {},
  }));
  const draftOnly = render([firstMeeting, secondDraft], [firstNational]);
  assert.match(draftOnly, /第 1 次国赛/);
  assert.match(draftOnly, /第 1 次联赛 · 120\/160 · 全省并列第 3 名/);
  assert.doesNotMatch(draftOnly, /第 2 次联赛/);
  const secondOfficial = render([firstMeeting, { ...secondDraft, finalScore: 135, finalRank: 2 }], [firstNational]);
  assert.equal((secondOfficial.match(/第 2 次联赛 · 120\/160 · 全省并列第 3 名/g) ?? []).length, 2);
  assert.doesNotMatch(secondOfficial, /第 1 次国赛/);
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
    assert(normal.seriousFieldSize >= 58 && normal.seriousFieldSize <= 112);
    assert.equal(normal.competitorScores.length, world.provinceParticipants - 1);
    assert(new Set(normal.namedResults.map((entry) => entry.rank)).size > 1);
    const gains = candidates.map(({ rival }) => engine.rivalSnapshot(rival, seed, 54).level - engine.rivalSnapshot(rival, seed, 22).level);
    assert(new Set(gains.map((gain) => Math.round(gain))).size > 1);
    assert.equal(engine.rivalSnapshot(candidates[0].rival, seed, 25).level, engine.rivalSnapshot(candidates[0].rival, seed, 54, 25).level);
  }
  const acrossSeeds = ["GROW-A", "GROW-B", "GROW-C"].flatMap((seed) =>
    engine.simulateProvincialExam(stats, seed, 50, 1, world, 0, candidates).namedResults.map((item) => item.score));
  assert(acrossSeeds.some((score) => !Number.isInteger(score)), "具名选手的实际成绩不能还只按整题计分");
  assert(acrossSeeds.every((score) => Math.abs(score * 5 - Math.round(score * 5)) < 1e-9));
});

test("长期备赛圈常见六十至百人，强省大届可略超，具名选手不重复占位", () => {
  const smaller = provincialPreparationCohort(1050, 70, 0.9, 0.2);
  const larger = provincialPreparationCohort(1500, 90, 1.1, 0.9);
  assert.equal(smaller.targetSerious, 71);
  assert(larger.targetSerious > 100 && larger.targetSerious <= 112);
  assert.equal(smaller.otherSerious, 0);
  const seasons = Array.from({ length: 101 }, (_, i) => provincialPreparationCohort(1250, 60, 1, i / 100).targetSerious);
  assert(new Set(seasons).size > 15);
  assert(seasons.every(n => n >= 60 && n <= 100));
  assert.equal(larger.otherSerious + 90 + 1, larger.targetSerious);
  assert.equal(provincialPreparationCohort(1500, 100, 1.1, 0.9).targetSerious, larger.targetSerious);
  assert.deepEqual(provincialPreparationCohort(10, 8, 1, 0.999), { targetSerious: 10, otherSerious: 1 });
});

test("同届队友在开局和中期有明确实力梯度，强弱人选随世界种子变化", () => {
  const strongest = new Set();
  const rosterSizes = new Set();
  const base = rivals.filter(({ scope }) => scope === "school-peer");
  for (let i = 0; i < 20; i++) {
    const seed = `TEAM-STRENGTH-${i}`;
    const peers = engine.rivalsForSeed(seed).filter(({ scope }) => scope === "school-peer");
    assert.deepEqual(peers.slice(0, base.length), base);
    assert.deepEqual(engine.rivalsForSeed(seed).filter(({ scope }) => scope === "school-peer"), peers);
    assert.equal(new Set(peers.map(({ id }) => id)).size, peers.length);
    rosterSizes.add(peers.length);
    const opening = peers.map((rival) => engine.rivalSnapshot(rival, seed, 1).level);
    const season = peers.map((rival) => engine.rivalSnapshot(rival, seed, 54).level);
    assert(Math.max(...opening) - Math.min(...opening) >= 15);
    assert(Math.max(...season) - Math.min(...season) >= 15);
    assert(new Set(season.map((value, index) => Math.round(value - opening[index]))).size >= 3);
    strongest.add(peers[opening.indexOf(Math.max(...opening))].id);
  }
  assert.deepEqual([...rosterSizes].sort(), [4, 5, 6]);
  assert(strongest.size >= 3);
});

test("联赛基础学习换算保持单调，在高掌握区不再额外加分", () => {
  const levels = Array.from({ length: 83 }, (_, mastery) => leagueAbilityFromMastery(mastery));
  assert(levels.slice(1).every((value, i) => value > levels[i]));
  assert.equal(levels[0], 0);
  assert(levels[36] > examAbilityFromMastery(36));
  assert.equal(levels[74], examAbilityFromMastery(74));
  assert.equal(levels[82], examAbilityFromMastery(82));
});
