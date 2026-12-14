import test from "node:test";
import assert from "node:assert/strict";
import { regularTier } from "../app/university.ts";
import { schoolCohort, progressSchoolStudy } from "../app/school-study.ts";

test("普通批分层按省位次，不能把千分之二全算作清北、前十分之一全算作985", () => {
  const tier = rank => regularTier(rank, 400000);
  assert.equal(tier(35), "qingbei");
  assert.equal(tier(800), "east-c9");
  assert.equal(tier(6500), "other-c9");
  assert.equal(tier(15000), "upper-985");
  assert.equal(tier(35000), "regular");
});

test("云泽县中不同生源年有薄弱届和强届，生源与教学条件分别浮动", () => {
  const classes = Array.from({length: 400}, (_, i) => schoolCohort(4, i));
  assert.ok(classes.some(c => c.advanced < .005));
  assert.ok(classes.some(c => c.advanced > .02));
  assert.ok(new Set(classes.map(c => c.teaching)).size > 30);
  assert.ok(classes.every(c => c.teaching < schoolCohort(0, 0).teaching));
  assert.deepEqual(classes[9], schoolCohort(4, 9));
});

test("自学方法靠检验、复盘后再练和交流长出来，独自学习也能追上", async () => {
  const path = await import("../app/study-path.ts");
  const initial = path.countyMethod();
  const factor = m => path.competitionSelfStudyFactor("county-school", m);
  const top = path.competitionSelfStudyFactor("top-scorer");
  assert.ok(factor(initial) < 1 && top > 1);
  const action = { bookEffect: { bookId: "a", mode: "practice" } };
  const practice = (m, week, mode, source = {}) => path.learnMethod(m, week,
    [{bookEffect:{...action.bookEffect,mode}}], {a:{lastStudiedWeek:week-1}}, {a:{lastStudiedWeek:week,notes:50}}, source);
  const idle = path.learnMethod(initial, 90, [], {}, {}, {outside:true, training:true});
  assert.deepEqual(idle, initial);
  assert.deepEqual(path.learnMethod(initial, 3, [action], {}, {}, {}), initial);
  const once = practice(initial, 2, "practice", {outside:true});
  assert.equal(once.exchange, 1);
  assert.equal(initial.exchange, 0);
  assert.ok(factor(once) > factor(practice(initial, 2, "practice")));
  let self = initial, passive = initial;
  for (let w=2; w<50; w++) {
    self = practice(self, w, w%2 ? "review-notes" : "practice");
    passive = practice(passive, w, "lecture");
  }
  assert.ok(factor(self) > top);
  assert.ok(factor(passive) < top);
  assert.ok(factor({...self,review:4}) > factor(self));
  assert.equal(path.keptRecall(self, {spacedChecks:0,notes:80}), 0);
  assert.equal(path.keptRecall(initial, {spacedChecks:6,notes:90}), 0);
  assert.ok(path.keptRecall(self, {spacedChecks:6,notes:90}) > path.keptRecall(self, {spacedChecks:1,notes:40}));
  assert.ok(path.keptRecall(self, {spacedChecks:6,notes:90}) < .25);
  assert.deepEqual(path.countyMethod(JSON.parse(JSON.stringify(self))), self);
  assert.ok(factor(path.countyMethod(undefined, {a:{practice:4,notes:60,lastStudiedWeek:30}})) > factor(initial));
});

test("基础薄弱时，随班听课和主动补缺的收益不同", async () => {
  const { regularLearning } = await import("../app/study-path.ts");
  const school = schoolCohort(4, 100), elite = schoolCohort(0, 100);
  const start = {foundation:70,practice:[]};
  const practiced = progressSchoolStudy(start,70,["regular-study","regular-focus-0"],1,true,false);
  assert.ok(regularLearning(start,school) < regularLearning(start,elite));
  assert.ok(regularLearning(practiced,school) > regularLearning(start,school));
  assert.ok(regularLearning({foundation:94,practice:[]},school) > regularLearning(start,school));
});
