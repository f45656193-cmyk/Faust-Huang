import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";
import { subjectActions } from "../app/school-study.ts";

const { start } = plannerFixture();
const study = weeklyActions.find(a => a.id === "regular-study");
const rest = weeklyActions.find(a => a.id === "recovery");
const routine = [study, subjectActions[1], rest];

function choose(r, index) {
  const { pendingEvent, week } = r();
  r().setEventChoice(pendingEvent.choices.at(index).id);
  r().resolvePendingEvent();
  assert.equal(r().week, week);
  assert.equal(r().eventResultNotice?.title, pendingEvent.title);
}

function book(r, actions = routine) {
  for (const action of actions) r().addAction(action);
  assert.deepEqual(r().schedule.map(a => a.id), actions.map(a => a.id));
  assert.ok(r().canSettleWeek);
}

// Play through the first school exam. PILOT-2 has two consecutive choices
// before October's exam; no event, exam or week number is injected.
function backInClass(advancePlans = true) {
  const r = start({ advancePlans });
  r().setSeed("PILOT-2");
  r().setSelectedId("top-scorer");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().startRegularReturn(r().playerStats, "退赛回班");
  for (let n = 0; n < 150; n++) {
    const v = r();
    if (v.eventResultNotice) v.continueAfterEventResult();
    else if (v.pendingWeekReview) v.setPendingWeekReview(null);
    else if (v.pendingAssessment) {
      v.setAssessmentChoice("review");
      r().resolveAssessment();
    } else if (v.pendingEvent) choose(r, 0);
    else if (v.week > v.calendar.firstSchoolWeek) return r;
    else if (v.remainingTime) v.addAction(v.remainingTime > 4 ? study : rest);
    else v.settleWeek();
  }
  assert.fail("未能走完开学摸底考");
}

function startRoutine() {
  const r = backInClass();
  book(r);
  r().startPlan("maintain");
  assert.equal(r().pendingEvent?.id, "school-life-reading-room");
  return r;
}

test("维持计划逐次等待玩家选择和确认结果，月考前交回排课，三周汇总与手动结算一致", () => {
  const r = backInClass();
  const before = r().playerStats;
  const first = r().week;
  const stories = ["school-life-reading-room", "school-life-office-hour"];
  book(r);
  r().startPlan("maintain");
  for (const [i, id] of stories.entries()) {
    const v = r();
    assert.equal(v.week, first + i + 1);
    assert.equal(v.pendingEvent?.id, id);
    assert.equal(v.pendingWeekReview, null);
    assert.ok(v.runningPlan && v.waitingForStory);
    assert.ok(!v.eventChoice && !v.resolvedEvents.includes(id));
    assert.deepEqual(v.schedule, []);
    choose(r, -1);
    assert.ok(r().waitingForStory && r().runningPlan);
    assert.ok(r().resolvedEvents.includes(id));
    assert.deepEqual(r().schedule, []);
    r().continueAfterEventResult();
  }
  const end = r();
  assert.equal(end.runningPlan, null);
  assert.equal(end.week, first + 3);
  assert.match(end.ordinaryCalendar.exam.title, /月考/);
  assert.match(end.planPause, /月考/);
  assert.equal(end.pendingWeekReview?.week, end.week - 1);
  assert.equal(end.pendingAssessment, null);
  assert.deepEqual(end.schedule, []);
  assert.equal(end.planReport.from, first);
  assert.equal(end.planReport.until, end.week - 1);

  const manual = backInClass(false);
  for (let i = 0; i < 3; i++) {
    book(manual);
    manual().settleWeek();
    if (i < stories.length) {
      manual().setPendingWeekReview(null);
      assert.equal(manual().pendingEvent.id, stories[i]);
      choose(manual, -1);
      manual().continueAfterEventResult();
    }
  }
  const reference = manual();
  for (const key of ["weekRecords", "playerStats", "storyTags", "rivalRelationships", "lowSanHistory",
    "pendingEvent", "pendingWeekReview", "narrativeMemories", "actionCounts"])
    assert.deepEqual(end[key], reference[key], key);
  for (const stat of ["academics", "san", "mindset", "pocketMoney"]) {
    const delta = Math.round((reference.playerStats[stat] - before[stat]) * 10) / 10;
    assert.equal(end.planReport.changes[stat] ?? 0, delta, stat);
  }
});

test("排满四科补弱，周末或选项触发低 SAN 均不再自动排课", () => {
  for (const san of [47, 50]) {
    const r = backInClass();
    const first = r().week;
    r().setPlayerStats({ ...r().playerStats, san });
    book(r, subjectActions.slice(0, 4));
    r().startPlan("maintain");
    if (san === 47) {
      assert.equal(r().week, first + 1);
      assert.equal(r().pendingWeekReview?.week, first);
      assert.equal(r().pendingEvent?.id, "school-life-reading-room");
    } else {
      choose(r, -1);
      r().continueAfterEventResult();
      assert.ok(r().waitingForStory);
      assert.equal(r().pendingEvent?.id, "school-life-office-hour");
      assert.ok(r().playerStats.san > 46);
      choose(r, 0);
      assert.equal(r().week, first + 2);
      assert.ok(r().eventResultNotice);
      assert.equal(r().runningPlan, null);
      r().continueAfterEventResult();
      assert.equal(r().week, first + 2);
    }
    assert.ok(r().playerStats.san <= 46);
    assert.equal(r().runningPlan, null);
    assert.ok(r().planPause);
    assert.deepEqual(r().schedule, []);
  }
});

test("在选项页或结果页暂停、读档，保留当前剧情且不续跑、不重复发放效果", () => {
  for (const reload of [false, true]) {
    for (const atResult of [false, true]) {
      const r = startRoutine();
      const { week, pendingEvent } = r();
      if (atResult) choose(r, 0);
      const stats = r().playerStats;
      if (reload) {
        r().saveGame(false, 0);
        r().loadGame(false, 0);
      } else r().stopPlan();
      assert.equal(r().runningPlan, null);
      assert.equal(r().playerStats.san, stats.san);
      if (atResult) assert.equal(r().eventResultNotice.title, pendingEvent.title);
      else {
        assert.equal(r().pendingEvent.id, pendingEvent.id);
        assert.ok(!r().eventChoice);
        choose(r, 0);
      }
      const afterChoice = r().playerStats.san;
      r().continueAfterEventResult();
      assert.equal(r().week, week);
      assert.equal(r().playerStats.san, afterChoice);
      assert.equal(r().resolvedEvents.filter(id => id === pendingEvent.id).length, 1);
      assert.equal(r().runningPlan, null);
      assert.deepEqual(r().schedule, []);
    }
  }
});
