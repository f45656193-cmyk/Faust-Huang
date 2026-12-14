import assert from "node:assert/strict";
import test from "node:test";
import { weeklyActions } from "../app/game-data.ts";
import { consultationCost } from "../app/low-san.ts";
import { getPostScene } from "../app/post-career.ts";
import { supplies, treasureBoard } from "../app/treasure.ts";
import { badmintonAction } from "../app/treasure-links.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { start, engine } = plannerFixture();
const rest = weeklyActions.find(a => a.id === "recovery");
const racket = "treasure:found:racket";
const page = name => "treasure:page:racket-" + name;

function returnToPlan(r, stopAt) {
  for (let i = 0; i < 20; i++) {
    const v = r();
    if (v.eventResultNotice) v.continueAfterEventResult();
    else if (v.pendingWeekReview) v.setPendingWeekReview(null);
    else if (v.pendingAssessment) {
      v.setAssessmentChoice("review");
      r().resolveAssessment();
    } else if (v.pendingEvent) {
      if (v.pendingEvent.id === stopAt) return;
      v.setEventChoice(v.pendingEvent.choices[0].id);
      r().resolvePendingEvent();
    } else return;
  }
  assert.fail("未能回到周计划");
}

function planner({ origin = "county-school", week = 50, returned = false, tags = [racket], storage, seed = "PILOT-2" } = {}) {
  const r = start({ storage });
  r().setSeed(seed);
  r().setSelectedId(origin);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  returnToPlan(r);
  const v = r();
  v.setWeek(week);
  v.setStoryTags([...v.storyTags, ...tags]);
  if (returned) r().startRegularReturn(r().playerStats, "退赛回班");
  returnToPlan(r);
  assert.equal(r().regularSchoolOnly, returned);
  assert.ok(r().storyTags.includes("origin:" + origin));
  return r;
}

function settle(r) {
  const points = r().remainingTime;
  for (let i = 0; i < points; i++) r().addAction(rest);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  return r().pendingWeekReview;
}

function blocked(r, reason) {
  const before = r();
  assert.ok(before.remainingTime >= 1, reason);
  before.addAction(badmintonAction);
  assert.deepEqual(r().schedule, [], reason);
  assert.equal(r().remainingTime, before.remainingTime, reason);
}

test("五种出身按实际周计划打两次球，竞赛测验周不抢进度，回班后也能打完", () => {
  assert.equal(badmintonAction.id, "badminton");
  assert.equal(badmintonAction.category, "recovery");
  assert.equal(badmintonAction.cost, 1);
  const stories = new Set();
  for (const origin of engine.origins) {
    const path = origin.id === "wealthy-family" ? ["tube", "share"] : ["single", "yellow"];
    for (const returned of [false, true]) {
      const r = planner({ origin: origin.id, returned, week: returned ? 103 : 50 });
      for (const [i, part] of path.entries()) {
        const before = r();
        assert.equal(before.week, returned ? 103 + i : 50 + i * 2);
        assert.ok(before.remainingTime >= 2);
        before.addAction(badmintonAction);
        r().addAction(badmintonAction);
        assert.deepEqual(r().schedule.map(a => a.id), ["badminton"]);
        assert.equal(r().remainingTime, before.remainingTime - 1);
        const review = settle(r);
        const income = before.week % 4 === 0 ? origin.stats.monthlyPocketMoney : 0;
        assert.equal(r().playerStats.pocketMoney, before.playerStats.pocketMoney + income);
        assert.equal(review.findStory?.item, "racket");
        stories.add(review.findStory.result);
        assert.equal(r().actionCounts.badminton, i + 1);
        assert.deepEqual(r().storyTags.filter(t => t.startsWith("treasure:page:racket-")), path.slice(0, i + 1).map(page));
        assert.equal(r().storyTags.includes("野生球友"), i === 1);
        assert.ok(review.findStory.effects.tags.includes(page(part)));
        if (i === 1) break;
        r().saveGame(false, 0);
        r().loadGame(false, 0);
        returnToPlan(r);
        if (returned) {
          assert.equal(r().previousPlan?.filter(a => a.id === "badminton").length, 1);
        } else {
          assert.equal(r().week, 51);
          assert.ok(r().fixedThisWeek.some(a => a.assessment?.type === "competition"));
          blocked(r, "竞赛队阶段小测");
          assert.equal(settle(r).findStory, undefined);
          returnToPlan(r);
        }
      }
    }
  }
  assert.equal(stories.size, 4);
});

test("球拍不会把普通休息变成打球；无球拍、暑假、期末、停课、集训和低 SAN 均不可安排", () => {
  assert.equal(settle(planner()).findStory, undefined);
  blocked(planner({ tags: [] }), "还没捡到球拍");
  blocked(planner({ tags: [racket, "treasure:gone:racket"] }), "球拍已经不在手里");
  const summer = planner({ week: 55 });
  assert.ok(!summer().ordinaryCalendar.inClass);
  blocked(summer, "暑假");
  const exam = planner({ week: 105, returned: true });
  assert.ok(exam().fixedThisWeek.some(a => a.assessment?.type === "school"));
  blocked(exam, "回班期末");
  const leave = planner({ week: 64, tags: [racket, "正式停课"] });
  assert.ok(leave().weekPhase.isLeave && !leave().weekPhase.isTraining);
  blocked(leave, "正式停课");
  const camp = planner({ tags: [racket, "第1次省赛-进入省队"] });
  assert.ok(camp().weekPhase.isTraining);
  blocked(camp, "省队集训");
  for (const san of [34, 35]) {
    const r = planner();
    r().setPlayerStats({ ...r().playerStats, san });
    if (san === 34) blocked(r, "SAN 34");
    else {
      r().addAction(badmintonAction);
      assert.deepEqual(r().schedule.map(a => a.id), ["badminton"]);
    }
  }
});

test("读档有校方预约时，即使还有空余行动点也不能安排打球", () => {
  const storage = new Map();
  const r = planner({ storage });
  const available = r().remainingTime;
  r().saveGame(false, 0);
  const slot = "shengjing-rensheng-save-v1";
  const data = JSON.parse(storage.get(slot));
  data.lowSanHistory.appointment = { week: data.week, by: "school" };
  storage.set(slot, JSON.stringify(data));
  r().loadGame(false, 0);
  assert.equal(r().remainingTime, available - consultationCost);
  blocked(r, "校方预约");
});

test("高二回班从寻宝前一周走到高三：实际翻到球拍，两次约球都发生在期末前", () => {
  // 两种校历的六月月考分别在寻宝当周、寻宝前一周。只从可见的拍柄提示选桌。
  for (const [seed, huntWeek] of [["RACKET-0", 101], ["RACKET-7", 102]]) {
    const r = planner({ seed, returned: true, week: huntWeek - 1, tags: [] });
    blocked(r, "还没上高三楼");
    settle(r);
    returnToPlan(r, "treasure-room-2");
    const arriving = r();
    assert.equal(arriving.week, huntWeek);
    assert.equal(arriving.pendingEvent?.id, "treasure-room-2");
    arriving.setEventChoice(arriving.pendingEvent.choices.find(c => c.id.endsWith("-bell")).id);
    r().resolvePendingEvent();
    const event = r().pendingEvent;
    const key = seed + event.id;
    const board = treasureBoard(key, event.hunt);
    const index = board.desks.findIndex(d => d.status === "covered" && d.hint === supplies.racket.hint);
    assert.ok(index >= 0, seed);
    r().setPendingEvent({ ...event, hunt: { ...event.hunt, searched: [index] } });
    assert.deepEqual(treasureBoard(key, r().pendingEvent.hunt).found, ["racket"]);
    assert.ok(!r().storyTags.includes(racket));
    r().resolvePendingEvent();
    returnToPlan(r);
    assert.ok(r().storyTags.includes(racket));
    assert.ok(r().resolvedEvents.includes(event.id));
    if (huntWeek === 101) {
      blocked(r, "六月月考");
      settle(r);
      returnToPlan(r);
    }
    for (const [week, part] of [[102, "single"], [103, "yellow"]]) {
      assert.equal(r().week, week);
      assert.ok(r().ordinaryCalendar.inClass && !r().ordinaryCalendar.gradeThree);
      r().addAction(badmintonAction);
      assert.ok(settle(r).findStory?.effects.tags.includes(page(part)));
      returnToPlan(r);
    }
    assert.ok(r().storyTags.includes("野生球友"));
    for (let week = 104; week < 114; week++) {
      assert.equal(r().week, week);
      assert.equal(r().screen, "week");
      assert.ok(!r().ordinaryCalendar.gradeThree);
      if (week >= 105) blocked(r, week === 105 ? "七月期末" : "暑假");
      settle(r);
      returnToPlan(r);
    }
    const senior = r();
    assert.equal(senior.week, 114);
    assert.ok(senior.ordinaryCalendar.gradeThree);
    assert.equal(senior.senior?.state.stage, "return");
    const { state, input } = senior.senior;
    senior.advanceSenior(getPostScene(state, input).choices[0].id);
    returnToPlan(r);
    assert.equal(r().screen, "week");
    assert.ok(r().postCareerInput.regularSchoolCompleted);
    assert.ok(r().postCareerInput.lifeTags.includes("野生球友"));
    blocked(r, "高三开学摸底考");
    settle(r);
    returnToPlan(r);
    assert.equal(r().week, 115);
    assert.ok(r().ordinaryCalendar.gradeThree && r().ordinaryCalendar.inClass);
    r().addAction(badmintonAction);
    assert.deepEqual(r().schedule.map(a => a.id), ["badminton"]);
    const third = settle(r);
    assert.notEqual(third.findStory?.item, "racket");
    assert.equal(r().actionCounts.badminton, 3);
    assert.deepEqual(r().storyTags.filter(t => t.startsWith("treasure:page:racket-")), [page("single"), page("yellow")]);
    assert.equal(r().storyTags.filter(t => t === "野生球友").length, 1);
  }
});

