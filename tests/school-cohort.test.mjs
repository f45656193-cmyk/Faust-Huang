import { test } from "node:test";
import assert from "node:assert/strict";
import * as school from "../app/school-study.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { start, engine } = plannerFixture();
const input = {
  assessment: { id: "monthly-14", title: "学校月考", subjects: school.schoolSubjects },
  study: { foundation: 80, practice: Array(6).fill(.27) },
  coverage: 1, san: 70, composure: 0, biology: 15, participants: 850,
  schoolStrength: .72, draw: () => .5, week: 14,
};

test("同种子进同一所高中，切换主角不换同届考生", () => {
  const r = start();
  r().setSeed("XIAO-2");
  const profiles = ["coach-family", "elite-school"].map(id => {
    r().setSelectedId(id);
    return r().generated;
  });
  assert.equal(profiles[0].school, "栖川实验中学");
  assert.equal(profiles[1].school, profiles[0].school);
  assert.equal(profiles[0].schoolParticipants, profiles[1].schoolParticipants);
  assert.deepEqual(profiles[0].schoolCohort, profiles[1].schoolCohort);
  assert.ok(profiles[1].schoolCohort);
});

test("校考复盘的人数和名次都来自本届名单，不能再拼进另一次抽取的人数", () => {
  const cohort = school.schoolCohort(0, 78);
  const result = engine.generateAssessmentRecap({ ...input.assessment, type: "school" }, {
    academics: 335, san: 70, mindset: 70, module1: 9, module2: 9, module3: 9, module4: 9
  }, "RANK", 14, undefined, undefined, undefined, cohort, 600);
  assert.equal(result.participants, cohort.participants);
  assert.ok(result.rank >= 1 && result.rank <= cohort.participants);
  assert.equal(result.peerScores, undefined);
});

test("逐人计算年级总分，相同分数并列，满分必然第一", () => {
  const sheet = school.schoolExam(input);
  assert.equal(sheet.peerScores?.length, 849);
  const { peerScores } = sheet;
  assert.ok(peerScores.every(n => Number.isInteger(n) && n >= 0 && n <= 750));
  assert.equal(sheet.rank, 1 + peerScores.filter(s => s > sheet.totalScore).length);
  assert.equal(school.schoolRank(750, peerScores), 1);
  assert.equal(school.schoolRank(600, [630, 600, 600, 597]), 2);
  assert.equal(school.schoolRank(0, [630,600,600,597]), 5);
  assert.equal(school.schoolRank(550, []), 1);
});

test("改主角的学习和临场状态不重抽别人，跨周可重放", () => {
  const a = school.schoolExam(input);
  assert.ok(a.peerScores);
  const b = school.schoolExam({ ...input, coverage: .7, san: 23, biology: 60 });
  assert.deepEqual(a.peerScores, b.peerScores);
  assert.ok(b.rank > a.rank);
  const later = school.schoolExam({ ...input, week: 93, assessment: { ...input.assessment, id: "monthly-93" } });
  assert.notDeepEqual(a.peerScores, later.peerScores);
  assert.deepEqual(school.schoolExam(input), a);
});
