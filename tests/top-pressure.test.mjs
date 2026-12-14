import assert from "node:assert/strict";
import test from "node:test";
import { examNerves, rememberExam, settleExamWeek } from "../app/exam-memory.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { start } = plannerFixture();
const exam = (memory, week, previousRank, rank, choice = "rank") => rememberExam(memory, {
  week, assessment: "school", choice, outcome: 1 - 2 * (rank - 1) / 799,
  topStanding: { rank, participants: 800, totalScore: 650, previousRank, previousWeek: week - 4 },
});

test("状元连跌两次，压力累积；休息能缓和，持平不算翻盘，回升才算", () => {
  const first = exam(undefined, 11, undefined, 5);
  const miss = exam(first, 15, 5, 43);
  const slide = exam(miss, 19, 43, 101);
  assert.equal(miss.school.streak, 1);
  assert.equal(slide.school.streak, 2);
  assert.ok(slide.school.trust < miss.school.trust && miss.school.trust < first.school.trust);
  assert.ok(slide.school.burden > miss.school.burden && miss.school.burden > 0);
  assert.ok(exam(first, 15, 5, 43, "rest").school.burden < miss.school.burden);
  assert.ok(settleExamWeek(slide, true, false, 30).school.burden < slide.school.burden);
  const flat = exam(slide, 23, 101, 101);
  assert.equal(flat.school.comebacks, 0);
  const recovered = exam(slide, 23, 101, 18);
  assert.equal(recovered.school.comebacks, 1);
  assert.ok(recovered.school.burden < flat.school.burden);
  assert.ok(recovered.school.trust > slide.school.trust);
});

function settle(previousRank, origin = "top-scorer", previousSize = 800, previousWeek) {
  const r = start();
  r().setSeed("RACKET-45");
  r().setSelectedId(origin);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  r().setWeek(r().calendar.springSchoolWeek);
  r().setSchedule([{ id: "recovery", title: "休息", cost: r().remainingTime, effects: {} }]);
  r().settleWeek();
  r().setPendingWeekReview(null);
  if (r().pendingAssessment?.type === "competition") {
    r().setAssessmentChoice("rank");
    r().resolveAssessment();
  }
  assert.equal(r().pendingAssessment.type, "school");
  const current = r().weekRecords.at(-1);
  r().setWeekRecords([{ week: previousWeek ?? current.week - 5, moments: [{ kind: "assessment", assessmentType: "school",
    schoolStanding: { rank: previousRank, participants: previousSize, totalScore: 670 } }] }, current]);
  Object.assign(r().pendingAssessment, { rank: 43, participants: 800 });
  r().setAssessmentChoice("rank");
  r().resolveAssessment();
  const { examMemory, san, mindset } = r().playerStats;
  return { examMemory, san, mindset };
}

test("同为第43，状元大幅失位只影响校考记忆，不多扣 SAN 和心态，不带进省赛", () => {
  const drop = settle(5), stable = settle(43);
  assert.equal(drop.examMemory.school.streak, 1);
  assert.equal(drop.san, stable.san);
  assert.equal(drop.mindset, stable.mindset);
  const nerves = (result, school) => examNerves(result.examMemory, result.mindset, .5, .7, !school, school);
  assert.ok(nerves(drop, true) < nerves(stable, true));
  assert.equal(nerves(drop, false), nerves(stable, false));
  assert.deepEqual(settle(40), stable);
  assert.deepEqual(settle(5, "top-scorer", 900), stable);
  assert.deepEqual(settle(5, "top-scorer", 800, 11), stable);
  assert.deepEqual(settle(5, "county-school"), settle(43, "county-school"));
});
