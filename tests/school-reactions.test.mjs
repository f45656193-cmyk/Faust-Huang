import assert from "node:assert/strict";
import test from "node:test";
import { homeForWeek } from "../app/home-scenes.ts";
import { schoolStandingFor } from "../app/school-history.ts";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";

const { start } = plannerFixture({ catalog: true });
const families = ["open", "anxious", "results", "longterm"];
const defaultWeek = {
  week: 17, origin: "county-school", firstSchoolWeek: 10, secondSchoolWeek: 62, secondExamWeek: 96,
  inClass: true, onCampus: true, atHome: true, leave: false, returned: false, offCampus: false,
  tags: [], resolved: [], actions: [], roll: key => key.startsWith("school-rank") ? 0 : 1,
};
function exams(from, to, previousSize = 800, size = 800, week = 15) {
  const records = [];
  for (const [date, rank, participants] of [[week - 4, from, previousSize], [week, to, size]]) {
    const moment = { kind: "assessment", assessmentType: "school", title: "学校月考", schoolScores: { 数学: 122 } };
    records.push({ week: date, moments: [moment] });
    moment.schoolStanding = schoolStandingFor({ rank, participants, totalScore: 610 }, records);
  }
  return records;
}
function visit(records, extra = {}, family = "open", san = 73) {
  return homeForWeek({ ...defaultWeek, ...extra }, family, records, { san, mindset: 60, familySupport: 62 });
}

test("状元从第5到第43，只有仍在队才被问及竞赛，见过一次不连着追问", () => {
  const marks = exams(5, 43), scorer = { origin: "top-scorer" };
  const talk = visit(marks, scorer);
  assert.equal(talk?.id, "school-rank-fall-top");
  assert.match(talk.body.join(""), /班主任/);
  assert.match(talk.body.join(""), /竞赛/);
  assert.equal(talk.textVariables.上次名次, "5");
  assert.equal(talk.textVariables.本次名次, "43");
  assert.notEqual(visit(marks, { ...scorer, returned: true })?.id, talk.id);
  assert.notEqual(visit(marks)?.id, talk.id);
  assert.equal(visit(marks, { ...scorer, resolved: [talk.id] }), null);
  assert.equal(visit(exams(5, 7), scorer), null);
  assert.equal(visit(exams(63, 95), scorer), null);
});

test("名次只有一次、人数变化、缺考、旧档断档、停课、外培、危机或过期，不触发名次故事", () => {
  const marks = exams(160, 50);
  for (const records of [[], marks.slice(0, 1), exams(180, 52, 790), exams(160, 0), exams(160, 811),
    [{ week: 15, moments: [{ kind: "absence", assessmentType: "school", title: "月考缺考" }] }],
    [...marks, { week: 16, moments: [{ kind: "assessment", assessmentType: "school", title: "学校月考" }] }]]) {
    assert.equal(visit(records), null);
  }
  for (const extra of [{ leave: true }, { offCampus: true }, { inClass: false }, { onCampus: false },
    { week: 15 }, { week: 19 }, { examPending: true }, { crisis: true }, { roll: () => 1 }]) assert.equal(visit(marks, extra), null);
  assert.equal(visit(marks, {}, "open", 34), null);
  assert.equal(visit(marks, { actions: ["family-time"], atHome: true })?.id, "home-open-talk-plain");
});

test("进步与退步各有四种家长和班主任的不同反应，编辑器保留动态名次", () => {
  const entries = start()().events().filter(e => e.id.startsWith("school-rank-"));
  const reached = new Set(["school-rank-fall-top"]);
  for (const [from, to, direction] of [[170, 62, "rise"], [160, 262, "fall"]]) {
    const marks = exams(from, to);
    for (const family of families) {
      const talk = visit(marks, { returned: true }, family);
      assert.equal(talk?.id, "school-rank-" + direction + "-" + family);
      assert.equal(talk.archive.variantKey, family);
      assert.ok(!talk.choices.some(c => c.effects.familySupport));
      assert.equal(visit(marks, { resolved: [talk.id], atHome: false }, family), null);
      reached.add(talk.id);
    }
    const teacher = visit(marks, { atHome: false });
    assert.equal(teacher?.id, "school-rank-" + direction + "-teacher");
    reached.add(teacher.id);
  }
  assert.deepEqual(new Set(entries.map(e => e.id)), reached);
  assert.equal(new Set(entries.map(e => e.body.join(""))).size, entries.length);
  assert.equal(new Set(entries.flatMap(e => e.choices.map(c => c.result))).size, entries.flatMap(e => e.choices).length);
  for (const scene of entries) {
    assert.match(scene.body.join(""), /\{本次名次\}/);
    assert.match(scene.body.join(""), /\{上次名次\}/);
    assert.ok(scene.choices.length >= 2 && scene.choices.every(c => c.title && c.result && !c.preview));
    assert.ok(scene.lowSanOptional && scene.concealConsequences);
  }
});

test("十月月考后先办运动会，正常上课时再由班主任谈及当局前后名次", () => {
  const rest = weeklyActions.find(a => a.id === "recovery");
  function advance(r) {
    for (let i = 0; i < 12 && r().remainingTime > 0; i++) r().addAction(rest);
    assert.ok(r().canSettleWeek);
    r().settleWeek();
    r().setPendingWeekReview(null);
    if (r().pendingAssessment) {
      r().setAssessmentChoice("rank");
      r().resolveAssessment();
    }
  }
  let hit;
  for (let n = 0; n < 24 && !hit; n++) {
    const r = start();
    r().setSeed("RANK-TALK-" + n);
    r().setSelectedId("top-scorer");
    r().startCareer();
    r().setFirstChoice(r().openingEvent.choices[0].id);
    r().confirmOpening();
    if (r().eventResultNotice) r().continueAfterEventResult();
    const week = r().calendar.firstSchoolWeek + 5;
    const size = r().generated.schoolParticipants;
    r().setWeek(week);
    r().setWeekRecords(exams(5, 43, size, size, week - 1));
    advance(r);
    const sports = r().pendingEvent;
    assert.match(sports.id, /^campus-activity-sports-/);
    r().setEventChoice(sports.choices[0].id);
    r().resolvePendingEvent();
    if (r().eventResultNotice) r().continueAfterEventResult();
    advance(r);
    if (r().pendingEvent?.id === "school-rank-fall-top") hit = r().pendingEvent;
  }
  assert.ok(hit);
  assert.match(hit.body.join(""), /第5名/);
  assert.match(hit.body.join(""), /第43名/);
  assert.doesNotMatch(hit.body.join(""), /\{[^}]+\}/);
});
