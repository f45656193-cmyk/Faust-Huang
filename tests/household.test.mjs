import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";
const { start } = plannerFixture();
function arrange(seed, week, tags = []) {
  const r = start();
  r().setSeed(seed);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().setWeek(week);
  r().setStoryTags([...r().storyTags, ...tags]);
  r().setPlayerStats({ ...r().playerStats, familySupport: 13, coachFavor: 12, san: 85 });
  return r;
}
function settle(r) {
  while (r().remainingTime > 0) r().addAction(weeklyActions.find(a => a.id === "recovery"));
  r().settleWeek();
  return r();
}

test("refusing the family meeting isn't a second argument with the coach", () => {
  const r = arrange("P-0", 19);
  const x = settle(r);
  assert.equal(x.retirementFlow?.initiatedBy, "family");
  x.setRetirementChoice("forced-retire-refuse");
  r().resolveRetirementChoice();
  assert.equal(r().playerStats.coachFavor, x.playerStats.coachFavor);
});

test("the first family intervention cannot repeat after the four week cooldown", () => {
  const r = arrange("P-0", 19);
  const x = settle(r);
  assert.equal(x.retirementFlow?.initiatedBy, "family");
  x.setRetirementChoice("forced-retire-refuse");
  r().resolveRetirementChoice();
  const replay = arrange("P-0", 24, r().storyTags);
  assert.equal(settle(replay).retirementFlow, null);
});

test("old saves that already had an intervention don't get the first talk again", () => {
  const r = arrange("P-0", 19, ["曾被家长或教练劝退"]);
  assert.equal(settle(r).retirementFlow, null);
});

test("a weekly conversation costs a slot, works when trust is low, and cannot be spammed", () => {
  const r = arrange("P-0", 19);
  const action = weeklyActions.find(a => a.id === "family-time");
  assert.ok(action);
  const free = r().remainingTime;
  r().addAction(action);
  r().addAction(action);
  assert.equal(r().remainingTime, free - 1);
  assert.ok(settle(r).playerStats.familySupport > 13);
});

test("no family pressure about schoolwork or mounting neglect on approved leave", () => {
  const r = arrange("P-0", 66, ["正式停课"]);
  r().setPlayerStats({...r().playerStats, regularNeglectWeeks: 8});
  assert.equal(r().weekPhase.isLeave, true);
  const x = settle(r);
  assert.equal(x.retirementFlow, null);
  assert.equal(x.playerStats.familySupport, 13);
});

test("request frequency follows the last six weeks, including same-week requests, not lifetime count", () => {
  const r = arrange("P-0", 19);
  const before = r().playerStats;
  const quote = () => r().allowanceProjection(r().allowanceOptions[0], before);
  const normal = quote();
  for (let i = 0; i < 10; i++) {
    r().setAllowanceRequestOpen(true);
    r().setAllowanceChoice("small");
    r().resolveAllowanceRequest();
    r().setEventChoice(r().pendingEvent.choices[0].id);
    r().resolvePendingEvent();
    r().continueAfterEventResult();
  }
  assert.equal(r().allowanceRequestCount, 10);
  assert.ok(quote().successChance < normal.successChance);
  assert.equal(quote().supportCost, normal.supportCost * 1.8);
  r().setWeek(25);
  assert.deepEqual(quote(), normal);
});

test("each parent remembers their own promise, coach waits for a new competition result", async () => {
  const { dueVisit, promiseTag, hasIntervened, interventionTag } = await import("../app/household.ts");
  const tags = ["曾被家长或教练劝退", interventionTag("family"), promiseTag("family", 20)];
  assert.equal(hasIntervened(tags, "coach"), false);
  const record = (week, assessmentType) => ({week, moments: [{kind: "assessment", assessmentType}]});
  const old = record(19, "competition");
  const school = record(22, "school");
  assert.equal(dueVisit("open", tags, [], [old], 24, false), null);
  assert.equal(dueVisit("open", tags, [], [school], 24, true), null);
  const variants = ["open","results","longterm","anxious"].map(key => dueVisit(key, tags, [], [school], 24, false));
  assert.equal(new Set(variants.map(v => v.body[0])).size, 4);
  assert.equal(dueVisit("open", tags, [variants[0].id], [school], 25, false), null);
  const coach = [promiseTag("coach", 20)];
  assert.equal(dueVisit("open", coach, [], [school, old], 25, false), null);
  assert.equal(dueVisit("open", coach, [], [record(21, "competition")], 25, true).id, "intervention-revisit-coach");
});
