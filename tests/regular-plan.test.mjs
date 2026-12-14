import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";
import { pauseReason, relationshipTurn, repeatPlan } from "../app/regular-plan.ts";
import { subjectActions } from "../app/school-study.ts";

const { start } = plannerFixture();
const rest = weeklyActions.find(a => a.id === "recovery");
const study = weeklyActions.find(a => a.id === "regular-study");
function newRun(advancePlans, storage = new Map()) {
  const r = start({ advancePlans, storage });
  r().setSeed("PILOT-2");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().startRegularReturn(r().playerStats, "退赛回班");
  if (r().eventResultNotice) r().continueAfterEventResult();
  r().setPlayerStats({ ...r().playerStats, san: 85, mindset: 65 });
  return r;
}
function fill(r) {
  while (r().remainingTime > 0) {
    const before = r().remainingTime;
    r().addAction(before > 2 ? study : before === 2 ? subjectActions[1] : rest);
    assert.ok(r().remainingTime < before);
  }
}

test("沿用上周拒绝过期、局部、动态或不再允许的计划", () => {
  const catalog = [...weeklyActions, ...subjectActions];
  const copy = (ids, points = 2) => repeatPlan(ids, catalog, points, () => false);
  assert.deepEqual(copy(["regular-focus-1", "recovery"]), [subjectActions[1], rest]);
  assert.equal(copy(undefined), null);
  assert.equal(copy(["regular-study"], 1), null);
  assert.equal(copy(["regular-study"], 4), null);
  for (const id of ["slack-off", "rival-study-someone", "psychology-consultation", "regular-office-hour", "coach-talk"])
    assert.equal(copy([id], 1), null);
  assert.equal(repeatPlan(["regular-study"], catalog, 2, () => true), null);
});

test("自动执行和逐周手动结算一致；保留回顾，到回班事件和考试前停下", () => {
  const r = newRun(true);
  fill(r);
  assert.equal(r().planBlock, "");
  r().startPlan();
  const result = r();
  assert.ok(result.week > 2);
  assert.ok(result.pendingWeekReview);
  assert.equal(result.runningPlan, null);
  assert.equal(result.weekRecords.length, result.week - 1);
  assert.deepEqual(result.schedule, []);
  assert.match(result.planPause, /八周|处理|状态|安排|作息|试|考/);
  if (!result.pendingEvent && !result.ordinaryCalendar.inClass) {
    result.setPendingWeekReview(null);
    assert.ok(r().previousPlan);
    r().setSchedule(r().previousPlan);
    r().startPlan();
  }
  const stop = r();
  assert.equal(stop.pendingEvent?.id, "school-life-return-desk");
  assert.ok(stop.ordinaryCalendar.exam);
  assert.equal(stop.previousPlan, null);
  assert.equal(stop.runningPlan, null);
  assert.deepEqual(stop.schedule, []);
  const manual = newRun(false);
  for (let w = 1; w < stop.week; w++) {
    assert.ok(!manual().pendingEvent);
    fill(manual);
    manual().settleWeek();
    if (w < stop.week - 1) manual().setPendingWeekReview(null);
  }
  for (const key of ["weekRecords", "playerStats", "pendingEvent", "rivalRelationships", "lowSanHistory", "storyTags"])
    assert.deepEqual(stop[key], manual()[key], key);
});

test("健康、考试、作息与重要关系变化都是停点，普通波动不会天天停", () => {
  const ok = { san: 70, mindset: 60, sanChange: -1, replayable: true, elapsed: 2 };
  assert.equal(pauseReason(ok), "");
  for (const state of [{ busy: true }, { san: 45 }, { mindset: 30 }, { sanChange: -9 }, { exam: "月考" },
    { gradeThree: true }, { appointment: true }, { calendarChange: true }, { contact: "同学" }, { hasNews: true }])
    assert.ok(pauseReason({ ...ok, ...state }));
  const a = { route: "friend", bond: 62, trust: 61, lastInteractionWeek: 12 };
  const check = (changes, week) => relationshipTurn({ r: a }, { r: { ...a, ...changes } }, week);
  assert.equal(check({ bond: 61 }, 14), undefined);
  assert.equal(check({ bond: 59 }, 14), "r");
  assert.equal(check({}, 15), "r");
  assert.equal(check({ route: "neutral" }, 14), "r");
});

test("停止和读档都不会偷偷继续自动执行", () => {
  const r = newRun(false);
  fill(r);
  r().startPlan();
  assert.ok(r().runningPlan);
  r().setRunningPlan(null);
  assert.equal(r().week, 1);
  r().settleWeek();
  r().saveGame(false, 0);
  r().setPendingWeekReview(null);
  r().setSchedule(r().previousPlan);
  r().startPlan();
  assert.ok(r().runningPlan);
  r().loadGame(false, 0);
  assert.equal(r().runningPlan, null);
  assert.equal(r().week, 2);
  assert.ok(r().previousPlan);
});

