import test from "node:test";
import assert from "node:assert/strict";
import { advancePostCareer, createPostCareer, getPostScene } from "../app/post-career.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { start, engine } = plannerFixture();

function sit(r, week) {
  r().setWeek(week);
  r().setSchedule([{ id: "recovery", title: "休息", cost: r().remainingTime, effects: {} }]);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  r().setPendingWeekReview(null);
}

function withClassmates(origin) {
  const r = start();
  r().setSeed("RACKET-45");
  r().setSelectedId(origin);
  const { schoolCohort } = r().generated;
  // Changing the actual origin also redraws the province. Swap only the
  // classmates, keeping the player, school resources, province and paper fixed.
  r().setSelectedId("county-school");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  r().setPlayerStats({ ...r().playerStats, academics: 270 });
  r().setWeek(14);
  const paper = r().fixedThisWeek.find(f => f.assessment?.type === "school").assessment;
  sit(r, 14);
  const pendingAssessment = engine.generateAssessmentRecap(paper, r().playerStats, r().seed, 14,
    undefined, undefined, undefined, schoolCohort);
  window.localStorage.setItem("shengjing-rensheng-save-v1", JSON.stringify({ ...r(), pendingAssessment }));
  r().loadGame(false, 0);
  assert.equal(r().pendingAssessment.type, "school");
  r().setAssessmentChoice("rank");
  r().resolveAssessment();
  const school = r().weekRecords.at(-1).moments.find(m => m.assessmentType === "school");
  const { examMemory, schoolStudy } = r().playerStats;

  sit(r, r().calendar.firstExamWeek);
  const [attempt] = r().provincialAttempts;
  r().setAssessmentChoice("rank");
  r().resolveAssessment();
  const event = r().makeOfficialResultEvent(attempt, []);
  r().setWeek(attempt.examWeek + 4);
  r().setPendingEvent(event);
  r().setEventChoice(event.choices[0].id);
  r().resolvePendingEvent();
  const [league] = r().provincialAttempts;

  r().startRegularReturn(r().playerStats, "回班");
  r().enterPostCareer(r().playerStats, true, "回班", true);
  const { postCareerInput: input, postCareerState: initial } = r();
  const exam = { ...initial, stage: "gaokao", applicationRoute: "regular" };
  const released = advancePostCareer(exam, getPostScene(exam, input).choices[0].id, input);
  const admission = getPostScene({ ...released, stage: "admission" }, input);
  return { school, examMemory, schoolStudy, league, gaokao: released.gaokao, admission };
}

test("同卷同分换同学：校内名次和校考记忆不同，不会把校榜折算成联赛省榜、高考位次或志愿", () => {
  const county = withClassmates("county-school");
  const elite = withClassmates("elite-school");
  assert.deepEqual(county.school.schoolScores, elite.school.schoolScores);
  const c = county.school.schoolStanding;
  const e = elite.school.schoolStanding;
  assert.equal(c.totalScore, e.totalScore);
  assert.ok(c.rank < e.rank && c.rank / c.participants < e.rank / e.participants);
  assert.notDeepEqual(county.examMemory.school, elite.examMemory.school);
  assert.deepEqual(county.schoolStudy, elite.schoolStudy);
  for (const run of [county, elite]) {
    assert.equal(run.examMemory.mocks, 0);
    assert.equal(run.examMemory.mockForm, 0);
    const { finalRank, finalScore, competitorScores } = run.league;
    assert.equal(finalRank, 1 + competitorScores.filter(score => score > finalScore).length);
    assert.ok(run.gaokao.provinceRank >= 1 && run.gaokao.provinceRank <= run.gaokao.participants);
    assert.ok(run.admission.form);
  }
  assert.equal(county.league.finalScore, elite.league.finalScore);
  assert.equal(county.league.finalRank, elite.league.finalRank);
  assert.deepEqual(county.gaokao, elite.gaokao);
  assert.deepEqual(county.admission.form, elite.admission.form);
});

test("高考位次在 700 分以上和 300 分以下仍能拉开，整条曲线同省同分同位次", () => {
  const input = { seed: "RANK", name: "测试选手", originId: "elite-school", originAcademic: 82,
    retiredWeek: 72, retired: true, academics: 260, reasoning: 52, biologyMastery: 58, experiment: 35,
    san: 60, mindset: 60, social: 50, familySupport: 50, coachFavor: 2, peerFavor: 30, nationalRank: null };
  const initial = { ...createPostCareer(input), stage: "gaokao", applicationRoute: "regular" };
  const exam = fraction => {
    const main = 150 * fraction;
    const minor = 100 * fraction;
    const subjects = { 语文: main, 数学: main, 英语: main, 物理: minor, 化学: minor, 生物: minor };
    return advancePostCareer({ ...initial, subjects }, "gaokao", input).gaokao;
  };
  const results = Array.from({ length: 751 }, (_, i) => exam(i / 750));
  for (const [i, current] of results.entries()) {
    assert.ok(current.provinceRank >= 1 && current.provinceRank <= current.participants);
    if (!i) continue;
    const prior = results[i - 1];
    assert.ok(current.provinceRank <= prior.provinceRank);
    if (current.total === prior.total) assert.equal(current.provinceRank, prior.provinceRank);
  }
  const [low, middle] = [0.2, 0.3].map(exam);
  const high = results.find(r => r.total > 700);
  const higher = results.find(r => r.total > high.total && r.provinceRank < high.provinceRank);
  assert.ok(low.total < middle.total && middle.total < 300 && low.provinceRank > middle.provinceRank);
  assert.ok(higher.total > high.total && high.total > 700 && higher.provinceRank < high.provinceRank);
  assert.equal(results.at(-1).provinceRank, 1);
});
