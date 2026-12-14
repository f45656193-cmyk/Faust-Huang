import test from "node:test";
import assert from "node:assert/strict";
import { weeklyActions } from "../app/game-data.ts";
import { subjectActions } from "../app/school-study.ts";
import { getPostScene } from "../app/post-career.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { start } = plannerFixture();
const rest = weeklyActions.find(a => a.id === "recovery");

function clearQueue(r) {
  for (let i = 0; i < 30; i++) {
    const v = r();
    if (v.eventResultNotice) v.continueAfterEventResult();
    else if (v.pendingWeekReview) v.setPendingWeekReview(null);
    else if (v.pendingAssessment) {
      v.setAssessmentChoice("review");
      r().resolveAssessment();
    } else if (v.pendingEvent) {
      v.setEventChoice(v.pendingEvent.choices[0].id);
      r().resolvePendingEvent();
    } else return;
  }
  assert.fail("本周剧情未收尾");
}

function play(national, focus) {
  const r = start();
  r().setSeed("HIGH3-FALL");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  clearQueue(r);
  r().setStoryTags([...r().storyTags, "treasure:found:essays"]);
  if (national) {
    r().setNationalAttempts([{ attemptNumber: 2, finalRank: 10, theoryRank: 21, theoryRaw: 81.2, qualifiedForExperiment: true, medal: "金牌" }]);
    r().startSeniorFall();
    assert.ok(!r().storyTags.includes("已退赛"));
  } else {
    r().setWeek(101);
    r().startRegularReturn(r().playerStats, "回班");
    while (!r().ordinaryCalendar.gradeThree) r().setWeek(r().week + 1);
  }
  const stages = new Map(), examMonths = [];
  const first = r().week;
  let loaded = false;
  for (let i = 0; i < 55; i++) {
    clearQueue(r);
    const v = r();
    assert.equal(v.screen, "week");
    const month = v.calendar.weekStart.getMonth() + 1;
    if (v.ordinaryCalendar.fastTrack) {
      assert.equal(month, 2);
      assert.equal(v.senior.state.stage, "mock1");
      assert.ok(!v.canSettleWeek);
      assert.equal(v.weekRecords.length, v.week - first);
      v.startFastTerm();
      break;
    }
    if (v.senior) {
      assert.ok(!v.canSettleWeek);
      const { state, input } = v.senior;
      assert.equal(input.retired, !national);
      stages.set(state.stage, month);
      const scene = getPostScene(state, input);
      assert.ok(scene.choices.length > 0, scene.title);
      v.advanceSenior(scene.choices[0].id);
      assert.equal(r().week, v.week);
      if (state.stage === "midterm" && !loaded) {
        r().saveGame(false, 1);
        const saved = r().postCareerState;
        r().loadGame(false, 1);
        assert.match(r().saveNotice, /已读取/);
        assert.deepEqual(r().postCareerState, JSON.parse(JSON.stringify(saved)));
        loaded = true;
      }
      continue;
    }
    if (v.fixedThisWeek.some(a => a.assessment?.type === "school")) examMonths.push(month);
    if (v.remainingTime > 1) v.addAction(subjectActions[focus]);
    for (let j = 0; j < 10 && r().remainingTime; j++) r().addAction(rest);
    assert.ok(r().canSettleWeek, "无法结算：" + v.week);
    r().settleWeek();
  }
  assert.equal(r().screen, "postcareer");
  assert.equal(r().postCareerState.stage, "mock1");
  assert.equal(r().postCareerState.lastResult, undefined);
  assert.deepEqual(examMonths, [9, 10, 11, 12, 1]);
  assert.equal(stages.get("return"), 9);
  assert.equal(stages.get("first-review"), 9);
  assert.equal(stages.get("midterm"), 11);
  assert.equal(stages.get("family-midterm"), 11);
  assert.equal(stages.get("selection-theory"), national ? 10 : undefined);
  assert.equal(stages.get("selection-experiment"), national ? 12 : undefined);
  assert.ok(loaded);
  return r();
}

test("回班读完高三上：旧作文能续读，单科投入保留到一模，期中读档不重开学", () => {
  const chinese = play(false, 0);
  const math = play(false, 1);
  assert.ok(chinese.postCareerInput.lifeTags.includes("treasure:page:essays-poet"));
  assert.ok(!math.postCareerInput.lifeTags.includes("treasure:page:essays-poet"));
  assert.ok(chinese.postCareerState.subjects.语文 > math.postCareerState.subjects.语文);
  assert.ok(chinese.postCareerState.subjects.数学 < math.postCareerState.subjects.数学);
});

test("国赛结束直接回周：选拔分两次、期中谈话在中间、寒假之后才交接一模", () => {
  const v = play(true, 0);
  assert.equal(v.postCareerState.nationalRank, 10);
  assert.ok(v.postCareerState.nationalSelection.finalRank > 0);
});
