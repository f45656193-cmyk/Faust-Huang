import assert from "node:assert/strict";
import test from "node:test";
import { plannerFixture } from "./planner-harness.mjs";
import { countySceneForWeek } from "../app/county-scenes.ts";
import { weeklyActions } from "../app/game-data.ts";

const { start } = plannerFixture({ catalog: true });
const paths = ["compare", "redo", "keep"];
const base = {
  origin: "county-school", week: 17, secondSchoolWeek: 62,
  inClass: true, offCampus: false, leave: false, returned: false,
  tags: [], resolved: [], roll: () => 0,
};
const mock = { kind: "assessment", title: "圆阶生科国庆模考", assessmentType: "competition" };
const records = (moment = mock, week = 14) => [{ week, moments: [moment] }];
const study = mode => [{ bookEffect: { mode, bookId: "genetics" } }];
const visit = (overrides = {}, evidence = {}) => countySceneForWeek({ ...base, ...overrides },
  { records: records(), studyWeeks: 4, schedule: [], blocked: false, ...evidence });
const tried = path => ({
  week: 20, resolved: ["county-method-return"],
  tags: ["county:try:" + path, "tag-week:county:try:" + path + ":17"],
});

test("编辑器保留三条学法的独立文本、分支条件和同届的动态姓名", () => {
  const scenes = start()().events().filter(event => event.id.startsWith("county-method-"));
  const first = scenes.find(event => event.id === "county-method-return");
  assert.ok(first, "县中首次外培返校事件未入册");
  assert.equal(first.choices.length, 3);
  for (const path of paths) {
    assert.ok(first.choices.some(choice => choice.effects.tags.includes("county:try:" + path)));
    const follow = scenes.find(event => event.archive.variantKey === path);
    assert.equal(follow.archive.order, 2);
    assert.ok(follow.choices.some(choice => choice.effects.tags.includes("county:used:" + path)));
  }
  assert.equal(new Set(scenes.map(scene => scene.body.join(""))).size, scenes.length);
  const later = scenes.find(event => event.id === "county-method-reply");
  assert.equal(later.archive.order, 3);
  assert.match(later.body.join(""), /\{NPC\}/);
});

test("报名、缺考、在校刷模拟卷都不能当作参加外培；旧模考不会在几个月后补弹", () => {
  assert.equal(visit()?.id, "county-method-return");
  assert.equal(visit({ week: 33 }, { records: records({ ...mock, title: "南辰学社寒假第二次模考" }, 31) })?.id,
    "county-method-return");
  assert.equal(visit({ tags: ["国庆外培-圆阶"] }, { records: [] }), null);
  for (const moment of [{ ...mock, kind: "absence" }, { ...mock, assessmentType: "school" },
    { ...mock, title: "省赛冲刺机构模考" }]) assert.equal(visit({}, { records: records(moment) }), null);
  assert.equal(visit({}, { studyWeeks: 0 }), null);
  assert.equal(visit({ week: 29 }), null);
  assert.equal(visit({ roll: () => .99 }), null);
});

test("选学法不送成长：后面要真刷题或回看笔记，同周动作不能倒算", () => {
  for (const path of paths) {
    const w = tried(path);
    const schedule = study(path === "keep" ? "review-notes" : "practice");
    assert.equal(visit(w), null);
    assert.equal(visit(w, { schedule: study("lecture") }), null);
    assert.equal(visit({ ...w, week: 18 }, { schedule }), null);
    const trial = visit(w, { schedule });
    assert.equal(trial?.id, "county-method-" + path);
    assert.deepEqual(trial.choices[0].effects.tags, ["county:used:" + path]);
    assert.ok(!trial.choices[1].effects.tags.some(t => t.startsWith("county:used:")));
    assert.equal(visit({ ...w, resolved: [...w.resolved, trial.id] }, { schedule }), null);
  }
});

test("高二找你讲题要有学法和能联系的同届，三幕都得给停课、外培、退赛、考试和危机让路", () => {
  const trial = tried("redo");
  const last = { week: 64, resolved: [...trial.resolved, "county-method-redo"],
    tags: [...trial.tags, "county:used:redo", "tag-week:county:used:redo:20"] };
  const contact = { classmate: { name: "测试同学", school: "测试高中" } };
  const reply = visit(last, contact);
  assert.equal(reply?.id, "county-method-reply");
  assert.deepEqual(reply.textVariables, { NPC: "测试同学", 学校: "测试高中" });
  assert.equal(visit(last), null);
  assert.equal(visit({ ...last, week: 61 }, contact), null);
  assert.equal(visit({ ...last, tags: [...trial.tags, "county:set-aside"] }, contact), null);
  assert.equal(visit({ ...last, resolved: [...last.resolved, reply.id] }, contact), null);
  for (const w of [base, trial, last]) {
    for (const block of [{ origin: "top-scorer" }, { returned: true }, { leave: true }, { inClass: false },
      { offCampus: true }, { tags: [...w.tags, "已退赛"] }]) {
      assert.equal(visit({ ...w, ...block }, { ...contact, schedule: study("practice") }), null);
    }
    assert.equal(visit(w, { ...contact, schedule: study("practice"), blocked: true }), null);
  }
});

function open(seed) {
  const r = start();
  r().setSeed(seed);
  r().setSelectedId("county-school");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  return r;
}
function advance(r) {
  const rest = weeklyActions.find(action => action.id === "recovery");
  for (let i = 0; i < 12 && r().remainingTime > 0; i++) r().addAction(rest);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  r().setPendingWeekReview(null);
  return r().pendingEvent;
}

test("周结算会递送返校剧情，点选后保留方法和选择周", () => {
  const r = open("BIRD-1");
  const week = r().calendar.firstSchoolWeek + 9;
  r().setWeek(week);
  r().setWeekRecords(records(mock, r().calendar.octoberTrainingWeek));
  r().setPlayerStats(stats => ({ ...stats, countyMethod: { ...stats.countyMethod, studyWeeks: 4 } }));
  const event = advance(r);
  assert.equal(event?.id, "county-method-return");
  r().setEventChoice(event.choices[0].id);
  r().resolvePendingEvent();
  assert.ok(r().storyTags.includes("county:try:compare"));
  assert.ok(r().storyTags.includes("tag-week:county:try:compare:" + (week + 1)));
});

test("高二求助沿用本局认识的外校同学，只有榜上见过名字、关系已断或刚结识均不算", () => {
  function message(seed, metWeek, boundary) {
    const r = open(seed);
    r().setWeek(r().calendar.secondSchoolWeek + 2);
    r().setResolvedEvents(["county-method-return", "county-method-redo"]);
    r().setStoryTags(["county:try:redo", "tag-week:county:try:redo:20",
      "county:used:redo", "tag-week:county:used:redo:35",
      ...(metWeek ? ["外校联系:rival-he", "tag-week:外校联系:rival-he:" + metWeek] : [])]);
    if (boundary) r().setRivalRelationships({ "rival-he": { friendshipBoundary: boundary } });
    return advance(r);
  }
  const peers = ["BIRD-7", "BIRD-8"].map(seed => message(seed, 31));
  for (const event of peers) {
    assert.equal(event?.id, "county-method-reply");
    assert.ok(event.body[0].includes(event.textVariables.NPC));
    assert.ok(event.body[0].includes(event.textVariables.学校));
    assert.doesNotMatch(event.body.join(""), /\{[^}]+\}/);
  }
  assert.notEqual(peers[0].textVariables.NPC, peers[1].textVariables.NPC);
  for (const args of [[], [63], [31, "closed"], [31, "civil"]]) {
    assert.notEqual(message("BIRD-7", ...args)?.id, "county-method-reply");
  }
});
