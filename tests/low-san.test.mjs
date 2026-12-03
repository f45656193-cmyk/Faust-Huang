import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { advanceLowSanAftercare, atRiskOfLowSanExit, earlyLowSanScene, filterLowSanOptionalEvent, freshLowSanHistory, healthExamAbsences, healthExamAttendance, lowSanAllowsAction, lowSanCheckIn, lowSanCollapseScene, lowSanConsultationTime, lowSanCrowdsOutRoutine, lowSanFogIndices, lowSanFogTier, lowSanOutcome, lowSanProbationAllowed, lowSanStudyLoads, lowSanVisualLevel, observeLowSan, recordLowSanChoice } from "../app/low-san.ts";
import { watchLowSanVisual } from "../app/low-san-visual.ts";
import { lowSanDeveloperCatalog, lowSanExitEvent, makeLowSanEvent, readLowSanScene } from "../app/low-san-text.ts";
import { advancePostCareer, createPostCareer, getPostScene } from "../app/post-career.ts";
import { normalizeMentalDevelopment, ordinarySchoolSanCost, settleMentalWeek } from "../app/mental-state.ts";
import { bestCompletedNationalRank } from "../app/national-rules.ts";

const context = {
  san: 8, mindset: 23, sanChange: -4, heavy: true, competitionHeavy: true, rested: false, calendarBusy: false,
  offCampus: false, inSchool: true, coachFavor: 14, family: "open", hasLabExperience: false, seed: "LOW-SAN-TEST",
};
const check = (history, week, extra = {}) => observeLowSan(history, { ...context, ...extra, week });
const choose = (week, stage, history = freshLowSanHistory(), variant = "teacher", choice = "tell", support) =>
  recordLowSanChoice(history, { stage, variant }, choice, week, support);

test("教练和家长在 SAN 仍有三十上下时介入，恢复后的中等疲劳不会升级", () => {
  const immediate = check(freshLowSanHistory(), 5, { san: 34, mindset: 63 });
  assert.equal(immediate.scene?.stage, "school");
  assert.equal(check(freshLowSanHistory(), 5, { san: 34.1, mindset: 63 }).scene, undefined);
  const first = check(freshLowSanHistory(), 8, { san: 41, mindset: 63 });
  assert.equal(first.scene, undefined);
  const second = check(first.history, 9, { san: 38, mindset: 63 });
  assert.equal(second.scene?.stage, "school");
  const noted = choose(9, "school", second.history, "teacher", "tell");
  assert.equal(check(noted, 10, { san: 28 }).scene?.stage, "family");
  assert.equal(check(noted, 11, { san: 35 }).scene?.stage, "family");
  assert.equal(check(noted, 10, { san: 51, sanChange: 13, heavy: false, rested: true }).scene, undefined);
});

test("第13周读档可在当前周补预警；固定场景结束后复查，不凭空增加周数", () => {
  const sameWeek = { ...context, week: 13, san: 3, mindset: 19.6 };
  const history = check(freshLowSanHistory(), 13, { ...sameWeek, calendarBusy: true }).history;
  assert.equal(history.lastWeek, 13);
  assert.equal(earlyLowSanScene(history, { ...sameWeek, calendarBusy: true }), undefined);
  assert.equal(earlyLowSanScene(history, { ...sameWeek, offCampus: true }), undefined);
  const first = earlyLowSanScene(history, sameWeek);
  assert.equal(first.stage, "school");
  const answered = recordLowSanChoice(history, first, "tell", 13);
  assert.equal(earlyLowSanScene(answered, sameWeek), undefined);
  assert.equal(earlyLowSanScene(answered, { ...sameWeek, week: 14, san: 28 })?.stage, "family");
  assert.equal(history.criticalWeeks, 1);
});

test("就医、缺勤和冲突都能在归零前发生；极低但仍非零可排休息或社交", () => {
  const afterFamily = { ...freshLowSanHistory(), next: "clinic", lastScene: 9 };
  const first = check(afterFamily, 10, { san: 23, mindset: 35 });
  assert.equal(first.scene, undefined);
  assert.equal(check(first.history, 11, { san: 23, mindset: 35 }).scene?.stage, "clinic");
  assert.equal(check(first.history, 11, { san: 15, mindset: 22 }).scene?.variant, "absence");
  const pressured = { ...freshLowSanHistory(), next: "conflict", pressure: 6, defied: true, lastScene: 10 };
  assert.equal(check(pressured, 12, { san: 31 }).scene?.stage, "conflict");
  assert.ok(!lowSanAllowsAction(0, "study") && !lowSanAllowsAction(0, "regular"));
  assert.ok(lowSanAllowsAction(3, "relationship") && lowSanAllowsAction(3, "recovery"));
  assert.ok(!lowSanAllowsAction(8, "study") && lowSanAllowsAction(9, "study"));
});

test("原本热闹的随机事件在持续低状态让位，恢复后重新按常规排队", () => {
  const history = freshLowSanHistory();
  assert.ok(!lowSanCrowdsOutRoutine({ ...history, lowWeeks: 1 }, 33));
  assert.ok(lowSanCrowdsOutRoutine({ ...history, lowWeeks: 2 }, 33));
  assert.ok(lowSanCrowdsOutRoutine(history, 16));
  assert.ok(!lowSanCrowdsOutRoutine({ ...history, lowWeeks: 4 }, 54));
});

test("正常上课只有两点时，全部拿去刷题也会累积坚持加练的后果", () => {
  assert.deepEqual(lowSanStudyLoads(2, 2, 2), { heavy: true, competitionHeavy: true });
  assert.deepEqual(lowSanStudyLoads(2, 1, 3), { heavy: true, competitionHeavy: false });
  assert.deepEqual(lowSanStudyLoads(0, 0, 2), { heavy: false, competitionHeavy: false });
  let history = { ...freshLowSanHistory(), next: "conflict", defied: true, lastScene: 14, pressure: 2 };
  const choice = { ...lowSanStudyLoads(2, 2, 2), san: 10 };
  history = check(history, 15, choice).history;
  const next = check(history, 16, choice);
  assert.equal(next.scene?.stage, "conflict");
});

test("复盘后跌回低状态会撤下已排的日常，去留协商不被普通劝退抢先", () => {
  const history = { ...freshLowSanHistory(), lowWeeks: 2, next: "conference", lastWeek: 35, lastScene: 34, conflict: "argument" };
  const chat = { lowSanOptional: true, title: "食堂剩下的一份夜宵" };
  const milestone = { title: "校内考试", lowSanOptional: undefined };
  assert.strictEqual(filterLowSanOptionalEvent(chat, history, 39.9), chat);
  assert.equal(filterLowSanOptionalEvent(chat, history, 31.4), null);
  assert.strictEqual(filterLowSanOptionalEvent(milestone, history, 0), milestone);
  assert.ok(atRiskOfLowSanExit(history, 39.9));
  assert.ok(!atRiskOfLowSanExit({ ...history, lastWeek: 42 }, 54));
});

test("SAN 低直接引出提醒；日程冲突会让位，同周重复结算不增加计数", () => {
  let flow = check(freshLowSanHistory(), 2, { san: 3, mindset: 64, inSchool: false });
  assert.deepEqual(flow.scene, { stage: "school", variant: "coach" });
  let history = choose(2, "school", flow.history, "coach", "hide");
  flow = check(history, 3, { calendarBusy: true, san: 3 });
  assert.equal(flow.scene, undefined);
  assert.strictEqual(check(flow.history, 3).history, flow.history);
  flow = check(flow.history, 4, { offCampus: true });
  assert.equal(flow.scene, undefined);
  flow = check(flow.history, 5);
  assert.deepEqual(flow.scene, { stage: "family", variant: "open" });
  assert.equal(flow.history.lowWeeks, 4);
});

test("要连续双低才有门诊；连续缺勤不等于诊断", () => {
  let history = { ...freshLowSanHistory(), next: "clinic", lastScene: 9, familyHelp: true };
  let flow = check(history, 10, { san: 3, mindset: 56 });
  assert.notEqual(flow.scene?.stage, "clinic");
  flow = check(flow.history, 11, { san: 3, mindset: 11 });
  assert.notEqual(flow.scene?.stage, "clinic");
  flow = check(flow.history, 12, { san: 3, mindset: 11 });
  assert.deepEqual(flow.scene, { stage: "clinic", variant: "absence" });
  history = choose(12, "clinic", flow.history, "absence", "teacher");
  assert.equal(history.diagnosisWeek, undefined);
  assert.equal(history.next, "clinic");
  flow = check(history, 13, { san: 3, mindset: 11 });
  assert.deepEqual(flow.scene, { stage: "clinic", variant: "family" });
  const contact = { id: "friend-example", role: "friend", name: "测试同学" };
  const live = makeLowSanEvent(flow.scene, 13, flow.history, [contact]);
  assert.ok(live.choices.some(({ title }) => title.includes(contact.name)));
  assert.ok(!live.choices.some(({ id }) => id === "share-partner"));
  history = choose(13, "clinic", flow.history, "family", "share-friend", contact);
  assert.equal(history.diagnosisWeek, 13);
  assert.equal(history.next, "coach");
  assert.deepEqual(history.support, contact);
  const remote = { id: "distance", name: "另一个城市", role: "partner", remote: true };
  const remoteChoices = makeLowSanEvent(flow.scene, 13, flow.history, [remote]).choices;
  assert.ok(remoteChoices.some(({ id, title }) => id === "share-partner-remote" && title.includes(remote.name)));
  assert.ok(!remoteChoices.some(({ id }) => id === "share-partner"));
});

test("没有实验经历标记时，一批种子只走理论或关系事件；肢体冲突需要前因", () => {
  const prepared = { ...freshLowSanHistory(), next: "conflict", diagnosisWeek: 7, lastScene: 10, defied: true, pressure: 6 };
  const variants = Array.from({ length: 80 }, (_, index) => check(prepared, 13, { seed: `hazard-${index}`, san: 7 }).scene.variant);
  assert.ok(variants.includes("theory"));
  assert.ok(variants.includes("cry"));
  assert.ok(variants.includes("broken-item"));
  assert.ok(!variants.includes("incident"));
  assert.ok(!variants.includes("shove"));
  const offered = Array.from({ length: 80 }, (_, index) => check(prepared, 13, { seed: `hazard-${index}`, san: 7, hasLabExperience: true }).scene.variant);
  assert.ok(offered.includes("incident"));
  const argument = choose(13, "conflict", { ...prepared, pressure: 9 }, "argument", "push");
  assert.ok(Array.from({ length: 80 }, (_, index) => check(argument, 16, { seed: `shove-${index}`, san: 7 }).scene?.variant).includes("shove"));
  assert.notEqual(check(prepared, 13, { competitionHeavy: false }).scene?.stage, "conflict");
});

test("哭泣没有好感处罚，减训和修补能缓冲；严重事件必须完成交接", () => {
  const tracking = { ...freshLowSanHistory(), next: "conflict", diagnosisWeek: 7, lastScene: 10, pressure: 8, defied: true };
  const cry = makeLowSanEvent({ stage: "conflict", variant: "cry" }, 12);
  assert.ok(cry.choices.every(({ effects }) => !effects.peerFavor && !effects.coachFavor));
  const calmed = choose(12, "conflict", tracking, "cry", "pause");
  assert.equal(calmed.next, "conflict");
  assert.ok(calmed.pressure < tracking.pressure);
  const incident = choose(12, "conflict", { ...tracking, careWeeks: 6, stableWeeks: 4 }, "theory", "repair");
  const flow = check(incident, 15, { san: 55, mindset: 55, heavy: false, competitionHeavy: false });
  assert.deepEqual(flow.scene, { stage: "conference", variant: "theory" });
  assert.equal(lowSanProbationAllowed(flow.history), false);
  const departed = choose(15, "conference", flow.history, "theory", "care");
  assert.equal(departed.exit, "incident");
  assert.equal(lowSanExitEvent(departed.exit, departed.incidentKind).id, "health-later-exit-theory");
});

test("只有已有修补记录且后果有限才给一次试行，照常加练不能磨掉已退出", () => {
  const conflict = choose(18, "conflict", { ...freshLowSanHistory(), pressure: 6 }, "argument", "repair");
  const agreement = check(conflict, 20, { san: 21, seed: "REPAIR" });
  assert.notEqual(agreement.scene?.stage, "conference", "当前压力仍未到去留协商门槛");
  const nearLimit = { ...conflict, pressure: 5 };
  const next = check(nearLimit, 20, { san: 21 });
  assert.equal(next.scene.variant, "agreement");
  assert.ok(makeLowSanEvent(next.scene, 20, next.history).choices.some(({ id }) => id === "trial"));
  const trial = choose(20, "conference", next.history, "agreement", "trial");
  assert.equal(trial.exit, undefined);
  assert.equal(lowSanProbationAllowed(trial), false);
  assert.ok(!makeLowSanEvent(next.scene, 20, trial).choices.some(({ id }) => id === "trial"));
});

test("连续重负荷掉 SAN 或缺休息才扣疲劳；稳定的周会重置，避免连周弹出", () => {
  let history = freshLowSanHistory();
  for (let week = 2; week <= 4; week++) {
    const flow = check(history, week, { san: 49, sanChange: -4, rested: true });
    if (week < 4) assert.equal(flow.scene, undefined);
    else {
      assert.equal(flow.scene.stage, "overwork");
      assert.ok(makeLowSanEvent(flow.scene, week).choices.every(({ effects }) => effects.san < 0 && effects.mindset < 0));
    }
    history = flow.history;
  }
  history = choose(4, "overwork", history, "bus", "push");
  assert.equal(history.next, "school");
  for (let week = 5; week <= 9; week++) {
    const flow = check(history, week, { san: 49, sanChange: -4 });
    assert.equal(flow.scene, undefined);
    history = flow.history;
  }
  const rested = check(history, 10, { san: 62, sanChange: 6, heavy: false, competitionHeavy: false, rested: true });
  assert.equal(rested.history.lossWeeks, 0);
  assert.equal(rested.history.unrestedWeeks, 0);
});

const profile = {
  seed: "recovery-6", name: "试读", originId: "ordinary", originAcademic: 60, retiredWeek: 20, retired: true,
  academics: 102, reasoning: 50, biologyMastery: 42, experiment: 0, san: 4, mindset: 18,
  social: 35, familySupport: 42, coachFavor: -8, peerFavor: 16, nationalRank: null,
};

test("归零优先于其他排期进暂停结局；就医前归零不会补写一份诊断", () => {
  const original = { ...freshLowSanHistory(), next: "clinic", lastScene: 7, criticalWeeks: 2 };
  const flow = check(original, 9, { san: 0, calendarBusy: true });
  assert.deepEqual(flow.scene, { stage: "collapse", variant: "departure" });
  assert.equal(lowSanCollapseScene(original, 0, true).variant, "training");
  assert.equal(lowSanCollapseScene({ ...original, diagnosisWeek: 6 }, 0).variant, "known");
  assert.equal(lowSanCollapseScene(original, 0.1), undefined);
  const ended = recordLowSanChoice(flow.history, flow.scene, "handover", 9);
  assert.equal(ended.exit, "depleted");
  assert.equal(ended.diagnosisWeek, undefined);
  const input = { ...profile, san: 0, lowSanHistory: ended };
  let state = createPostCareer(input);
  assert.match(getPostScene(state, input).title, /家里又问起那次预约/);
  for (const choice of ["wait", "visit", "wait"]) state = advancePostCareer(state, choice, input);
  assert.equal(state.stage, "ending");
  assert.match(state.ending.subtitle, /暂停到校/);
  assert.match(state.ending.epilogue, /过校门|门卫室/);
  assert.equal(state.gaokao, undefined);
});

test("持续低状态有学校和家庭跟进，预约切时间，回升后不继续骚扰", () => {
  let history = { ...freshLowSanHistory(), next: "conflict", lastScene: 14, diagnosisWeek: 13 };
  const situations = { san: 20, mindset: 28, heavy: false, competitionHeavy: false };
  assert.equal(check(history, 15, situations).scene, undefined);
  const follow = check(history, 16, situations);
  assert.deepEqual(follow.scene, { stage: "followup", variant: "teacher" });
  history = recordLowSanChoice(follow.history, follow.scene, "boundary", 16);
  assert.equal(history.next, "conflict");
  assert.deepEqual(lowSanConsultationTime(history, 17, 1), { by: "school", points: 1, classTime: 1 });
  assert.deepEqual(lowSanConsultationTime(history, 17, 4), { by: "school", points: 2, classTime: 0 });
  assert.equal(lowSanConsultationTime(history, 16, 4), undefined);
  assert.equal(check(history, 17, situations).scene, undefined);
  const completed = check(history, 18, { ...situations, consulted: true });
  assert.equal(completed.history.lastConsultation, 17);
  assert.equal(completed.history.consultations, 1);
  assert.equal(completed.history.appointment, undefined);
  assert.equal(completed.scene?.stage, "followup");
  assert.equal(lowSanCheckIn(completed.history, { ...context, week: 20, san: 52 }), undefined);
  const parental = recordLowSanChoice(completed.history, { stage: "followup", variant: "family" }, "boundary", 20);
  assert.equal(parental.appointment.by, "family");
  const self = recordLowSanChoice(completed.history, { stage: "followup", variant: "self" }, "book", 20);
  assert.equal(self.appointment.by, "self");
});

test("同周两种考试能分别参加、请假或无法到场，不造分数或名次", () => {
  const league = { id: "provincial-45", title: "联赛", type: "competition" };
  const school = { id: "midterm", title: "期中", type: "school" };
  assert.equal(healthExamAttendance(8, 22, league), "unable");
  assert.equal(healthExamAttendance(8, 22, school), "optional");
  assert.deepEqual(healthExamAbsences([league, school], 45, 8, 22, []), [{ ...league, week: 45, reason: "unable" }]);
  assert.deepEqual(healthExamAbsences([league, school], 45, 20, 38, ["45:midterm"]), [{ ...school, week: 45, reason: "excused" }]);
  assert.ok(healthExamAbsences([league, school], 45, 4, 17, []).every(({ reason }) => reason === "unable"));
  assert.deepEqual(healthExamAbsences([league, school], 45, 52, 40, ["45:midterm"]), []);
  assert.equal(bestCompletedNationalRank([{ finalRank: 3, theoryRank: 5, qualifiedForExperiment: true, experimentAbsent: true }]), null);
  assert.equal(bestCompletedNationalRank([{ finalRank: 55, theoryRank: 30, qualifiedForExperiment: true },
    { finalRank: 3, theoryRank: 5, qualifiedForExperiment: true, experimentAbsent: true }]), 55);
});

test("高三缺考不产生模拟分，已确认的保送不因缺席高考体验而取消", () => {
  const base = createPostCareer(profile);
  const mock = { ...base, stage: "mock1", san: 6, mindset: 15 };
  assert.match(getPostScene(mock, profile).kicker, /缺考.*一模/);
  assert.strictEqual(advancePostCareer(mock, "mock1-strong", profile), mock);
  const afterMock = advancePostCareer(mock, "health-post-absence", profile);
  assert.equal(afterMock.stage, "crisis");
  assert.match(afterMock.lastResult, /一模登记为缺考/);
  assert.deepEqual(afterMock.subjects, mock.subjects);
  const gaokao = { ...base, stage: "gaokao", san: 17, mindset: 40 };
  assert.ok(getPostScene(gaokao, profile).choices.some(({ id }) => id === "health-post-absence"));
  const ended = advancePostCareer(gaokao, "health-post-absence", profile);
  assert.equal(ended.stage, "ending");
  assert.equal(ended.gaokao, undefined);
  const admitted = advancePostCareer({ ...gaokao, applicationRoute: "recommendation" }, "health-post-absence", profile);
  assert.equal(admitted.stage, "admission");
  const paused = { ...gaokao, san: 0 };
  assert.deepEqual(getPostScene(paused, profile).choices.map(({ id }) => id), ["health-post-pause"]);
  assert.equal(advancePostCareer(paused, "health-post-pause", profile).stage, "ending");
});

test("离队后几个月有选择，走到对应结局和真实陪伴后日谈；治疗不保证缓解", () => {
  const support = { id: "partner-one", name: "测试恋人", role: "partner" };
  const history = { ...freshLowSanHistory(), diagnosisWeek: 10, next: "conference", exit: "incident", incidentKind: "theory", support };
  const input = { ...profile, lowSanHistory: history };
  let state = createPostCareer(input);
  assert.equal(state.stage, "low-san-aftercare");
  assert.ok(getPostScene(state, input).title.includes("第三周"));
  assert.strictEqual(advancePostCareer(state, "bad-choice", input), state);
  for (let index = 0; index < 3; index++) {
    state = advancePostCareer(JSON.parse(JSON.stringify(state)), "wait", input);
  }
  assert.equal(state.stage, "ending");
  assert.equal(state.gaokao, undefined);
  assert.match(state.ending.title, /旧稿/);
  assert.match(state.ending.futureTitle, /没说出口/);
  assert.match(state.ending.epilogueParagraphs[1], /测试恋人/);
  const outcomes = new Set(Array.from({ length: 80 }, (_, index) => {
    let newer = history;
    for (let step = 0; step < 3; step++) newer = advanceLowSanAftercare(newer, true, `follow-up-${index}`, step);
    return lowSanOutcome(newer);
  }));
  assert.deepEqual([...outcomes].sort(), ["ongoing", "recovered"]);
});

test("留队、随访回稳和普通录取仍可共存，恢复场景不会吞掉需处理的事故", () => {
  const clinical = { ...freshLowSanHistory(), diagnosisWeek: 9, next: "conflict", lastScene: 10, followThrough: true, familyHelp: true };
  let history = clinical;
  let offered;
  for (let week = 11; week <= 18; week++) {
    const flow = check(history, week, { san: 49, mindset: 46, heavy: false, competitionHeavy: false, rested: true });
    history = flow.history;
    if (flow.scene) { offered = flow.scene; break; }
  }
  assert.deepEqual(offered, { stage: "recovery", variant: "family" });
  assert.equal(lowSanOutcome(history), "recovered");
  const input = { ...profile, lowSanHistory: history };
  const state = advancePostCareer({ ...createPostCareer(input), stage: "admission" }, "admission-open", input);
  assert.equal(state.stage, "ending");
  assert.ok(state.admission);
  assert.ok(state.ending.epilogueParagraphs.some((paragraph) => paragraph.includes("隔了几个学期")));
});

test("档案齐全且人物名可替换，正常投入不用一直透支，视觉只选择性模糊正文", () => {
  const catalog = lowSanDeveloperCatalog();
  assert.equal(new Set(catalog.map(({ id }) => id)).size, catalog.length);
  for (const entry of catalog) {
    if (entry.phase === "weekly") assert.ok(readLowSanScene(entry.id));
    assert.ok(entry.archive?.clusterKey);
  }
  const mental = normalizeMentalDevelopment({ resilience: 60 });
  assert.ok(ordinarySchoolSanCost(mental, 8, false) > ordinarySchoolSanCost(mental, 3, true));
  let san = 70;
  for (let week = 0; week < 16; week++) {
    const cost = ordinarySchoolSanCost(mental, 4, true) + 4.4;
    san = settleMentalWeek({ san: san - cost, mindset: 60, mental, netSanChange: -cost, rested: true, studyActions: 3, assessment: false }).san;
  }
  assert.ok(san > 48 && san < 85);
  assert.deepEqual([25, 24, 12, 0].map(lowSanVisualLevel), [undefined, "low", "critical", "critical"]);
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /data-san-atmosphere\] \[data-san-fog\] \{\s*filter: blur/);
  assert.match(css, /mask-image: radial-gradient\(circle at var\(--san-focus-x/);
  assert.match(css, /prefers-contrast: more/);
  const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /milestone \?\? healthEvent/);
  assert.match(page, /milestone \?\? healthEvent \?\? filterLowSanOptionalEvent/);
  assert.match(page, /filterLowSanOptionalEvent\(queuedEvent, lowSanHistory, reviewedStats.san\)/);
  assert.match(page, /filterLowSanOptionalEvent\(queuedEvent, lowSanHistory, nextStats.san\)/);
  assert.match(page, /const ordinaryScene = earlyLowSanScene\(history, context\) \?\? lowSanCheckIn\(history, context\)/);
  assert.match(page, /const scene = urgent \?\? \(regularSchoolOnly \? regularSchoolHealthScene\(ordinaryScene, ordinaryCalendar\.inClass\) : ordinaryScene\)[\s\S]*?setPendingEvent\(\(current\) => urgent \? event : current \?\? event\)/);
  assert.match(page, /hasLabExperience: nextStats\.experimentUnlocked &&/);
  assert.match(page, /const assessmentItem = fixedThisWeek\.find/);
  assert.match(page, /className="shell week-shell exam-shell health-absence-shell"/);
  assert.match(page, /experimentAbsent: true, finalRank: null, experimentScores: \[\]/);
  assert.match(page, /setLowSanHistory\(\{ \.\.\.freshLowSanHistory\(\), \.\.\.data\.lowSanHistory/);
});

test("SAN 越低每次挑的字段越多，每次脉冲重新抽取", () => {
  assert.deepEqual([25, 24, 20, 17, 14, 12, 11.9, 6, 0].map(lowSanFogTier), [0, 1, 2, 3, 4, 4, 5, 5, 5]);
  const sets = [1, 2, 3, 4, 5].map((tier) => lowSanFogIndices(20, "same", tier));
  assert.deepEqual(sets.map((set) => set.length), [2, 3, 4, 5, 6]);
  assert.ok(new Set(Array.from({ length: 15 }, (_, index) => lowSanFogIndices(11, `pulse-${index}`, 3).join(","))).size > 4);
});

test("周回顾按结算时 SAN 显示，周回顾及考试的数值各自参与失焦", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const visual = readFileSync(new URL("../app/low-san-visual.ts", import.meta.url), "utf8");
  assert.match(page, /screen === "week" \? pendingWeekReview\?\.sanAfter \?\? playerStats\?\.san/);
  assert.match(css, /html\[data-san-atmosphere\] :is\(body, \.week-review-shell, \.assessment-shell,[^)]+\) \{\s*background: var\(--san-page-background\)/);
  assert.match(css, /html\[data-san-atmosphere\] :is\(\.week-review-content > section, \.assessment-card,[^)]+\) \{\s*background: var\(--san-recap-card\)/);
  assert.match(visual, /closest\("\.week-review-san,\.week-review-changes,\.moment-effects,\.assessment-summary,\.assessment-card"\) \? "recap"/);
});

test("极低 SAN 的整屏失焦随指针移动，下一轮可变成字段失焦，关闭时清干净", () => {
  const originals = { window: globalThis.window, document: globalThis.document, MutationObserver: globalThis.MutationObserver,
    requestAnimationFrame: globalThis.requestAnimationFrame, cancelAnimationFrame: globalThis.cancelAnimationFrame,
    HTMLElement: globalThis.HTMLElement, SVGElement: globalThis.SVGElement, random: Math.random };
  const targets = () => ({ listeners: new Map(), addEventListener(type, cb) { this.listeners.set(type, cb); }, removeEventListener(type) { this.listeners.delete(type); } });
  const timers = new Map(), frames = new Map(), styles = new Map();
  let id = 0;
  const nextTimer = () => { const [[key, cb]] = timers; timers.delete(key); cb(); };
  const render = () => { const tasks = [...frames.values()]; frames.clear(); tasks.forEach((fn) => fn()); };
  class TestTextField {
    dataset = {};
    childNodes = [{ nodeType: 3, textContent: "任意可见字段" }];
    matches = () => false;
    closest = () => null;
    contains = (other) => other === this;
    getBoundingClientRect = () => ({ width: 180, height: 24, bottom: 120, right: 300, left: 120, top: 96 });
  }
  const fields = Array.from({ length: 14 }, () => new TestTextField());
  const root = { dataset: {}, style: { setProperty: (key, value) => styles.set(key, value), removeProperty: (key) => styles.delete(key) },
    querySelector: () => ({ className: "shell" }), querySelectorAll: () => fields };
  try {
    globalThis.HTMLElement = TestTextField;
    globalThis.SVGElement = class {};
    globalThis.window = { ...targets(), innerWidth: 800, innerHeight: 600, matchMedia: () => ({ ...targets(), matches: false }),
      getComputedStyle: () => ({ visibility: "visible", opacity: "1" }),
      setTimeout(cb) { timers.set(++id, cb); return id; }, clearTimeout: (key) => timers.delete(key) };
    globalThis.document = { ...targets(), hidden: false };
    globalThis.MutationObserver = class { observe() {} disconnect() {} };
    globalThis.requestAnimationFrame = (cb) => { frames.set(++id, cb); return id; };
    globalThis.cancelAnimationFrame = (key) => frames.delete(key);
    const draws = [0.1, 0.9, 0.4, 0.1, 0.1];
    Math.random = () => draws.shift() ?? 0.9;
    const stop = watchLowSanVisual(root, "critical", 5, "test");
    render();
    assert.equal(root.dataset.sanPulse, "wash");
    window.listeners.get("pointermove")({ clientX: 115, clientY: 80 });
    render();
    assert.equal(styles.get("--san-focus-x"), "115px");
    assert.equal(styles.get("--san-focus-y"), "80px");
    nextTimer(); render();
    assert.equal(root.dataset.sanPulse, "fields");
    assert.ok(fields.some((field) => "sanFog" in field.dataset));
    nextTimer(); render();
    assert.equal(root.dataset.sanPulse, "wash");
    assert.ok(fields.some((field) => "sanFog" in field.dataset), "整屏层淡入前仍有上一阵局部失焦");
    nextTimer(); render();
    assert.ok(fields.every((field) => !("sanFog" in field.dataset)), "整屏层接管后清晰区不再和字段失焦叠加");
    stop();
    assert.deepEqual(root.dataset, {});
    assert.equal(styles.size + timers.size + frames.size, 0);
    assert.ok(fields.every((field) => !("sanFog" in field.dataset)));
  } finally {
    Math.random = originals.random;
    for (const key of Object.keys(originals).filter((key) => key !== "random")) {
      if (originals[key] === undefined) delete globalThis[key];
      else globalThis[key] = originals[key];
    }
  }
});
