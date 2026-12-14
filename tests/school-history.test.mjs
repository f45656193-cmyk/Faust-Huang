import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { schoolRankText, schoolStandingFor } from "../app/school-history.ts";

const { start } = plannerFixture();
function openExam(returned = false, records = []) {
  const r = start();
  r().setSeed("RACKET-45");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (returned) r().startRegularReturn(r().playerStats, "退赛回班");
  if (r().eventResultNotice) r().continueAfterEventResult();
  r().setWeekRecords(records);
  r().setWeek(32);
  r().setSchedule([{ id: "recovery", title: "休息", cost: r().remainingTime, effects: {} }]);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  r().setPendingWeekReview(null);
  return r;
}

function review(r, choice) {
  r().setAssessmentChoice(choice);
  r().resolveAssessment();
}

const last = r => r().weekRecords.at(-1).moments.at(-1);
const record = (week, schoolStanding) => ({ week, moments: [{ kind: "assessment", assessmentType: "school",
  title: "学校月考", schoolScores: { 语文: 117 }, schoolStanding }] });

test("冲刺和校考同周，成绩只记在校考上，存读档不重算", () => {
  const r = openExam();
  assert.equal(r().pendingAssessment.type, "competition");
  review(r, "rank");
  assert.equal(last(r).schoolStanding, undefined);
  const { rank, participants, subjects, totalScore, type } = r().pendingAssessment;
  assert.equal(type, "school");
  review(r, "review");
  assert.deepEqual(last(r).schoolStanding, { rank, participants, totalScore });
  assert.deepEqual(last(r).schoolScores, Object.fromEntries(subjects.map(s => [s.name, s.score])));
  r().saveGame(false, 0);
  r().setWeekRecords([]);
  r().loadGame(false, 0);
  assert.deepEqual(last(r).schoolStanding, { rank, participants, totalScore });
});

test("退赛回班后先休息也留成绩；比较最近实考，跨过缺考和竞赛，注明原周次", () => {
  const { participants } = openExam(true)().pendingAssessment;
  const r = openExam(true, [
    record(7, { rank: 32, participants, totalScore: 651 }),
    record(11, { rank: 61, participants, totalScore: 630 }),
    { week: 16, moments: [{ kind: "absence", assessmentType: "school", title: "学校月考 · 缺考" }] },
    { week: 21, moments: [{ kind: "assessment", assessmentType: "competition", title: "模拟赛" }] },
  ]);
  const { rank, totalScore } = r().pendingAssessment;
  review(r, "rest");
  assert.deepEqual(last(r).schoolStanding, { rank, participants, totalScore, previousRank: 61, previousWeek: 11 });
});

test("没有名次的旧档、不同参考人数和越界名次不产生虚假的进退", () => {
  const { participants } = openExam(true)().pendingAssessment;
  for (const prior of [undefined, { rank: 1, participants: participants + 10, totalScore: 700 },
    { rank: participants + 1, participants, totalScore: 240 }]) {
    const r = openExam(true, [
      ...(prior ? [] : [record(8, { rank: 81, participants, totalScore: 618 })]),
      record(12, prior),
    ]);
    const { rank, totalScore } = r().pendingAssessment;
    review(r, "rank");
    assert.deepEqual(last(r).schoolStanding, { rank, participants, totalScore });
  }
});

test("校内名次前进、后退和持平的方向正确，不比较同周或未来的成绩", () => {
  const result = { rank: 10, participants: 800, totalScore: 650 };
  const current = { week: 40, moments: [] };
  for (const [rank, text] of [[32, "比第 8 周前进 22 名"], [1, "比第 8 周后退 9 名"], [10, "与第 8 周持平"]]) {
    const standing = schoolStandingFor(result, [record(8, { ...result, rank }), record(40, result), record(42, result), current]);
    assert.equal(schoolRankText(standing), "校内第 10 / 800 · " + text);
  }
  assert.equal(schoolRankText(schoolStandingFor(result, [])), "校内第 10 / 800");
  assert.equal(schoolStandingFor({ ...result, rank: 0 }, []), undefined);
  assert.equal(schoolStandingFor({ ...result, totalScore: undefined }, []), undefined);
});
