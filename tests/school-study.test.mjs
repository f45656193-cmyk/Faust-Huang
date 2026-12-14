import { test } from "node:test";
import assert from "node:assert/strict";
import { schoolSubjects, progressSchoolStudy, schoolExam } from "../app/school-study.ts";
import { createPostCareer } from "../app/post-career.ts";
const assessment = { id: "monthly-14", title: "学校月考", subjects: schoolSubjects };
const input = { assessment, coverage: 1.03, san: 68, composure: 0, biology: 0, participants: 850,
  schoolStrength: 0.64, draw: () => .5 };
const step = (prior, actions, away = false) => progressSchoolStudy(prior, 75, actions, 1, !away, away);
const exam = study => schoolExam({ ...input, study });
test("补弱只提高所练科目的熟练度；关照同一科有边际递减，停课手生", () => {
  const base = step(undefined, []);
  const once = step(undefined, ["regular-focus-3"]);
  const twice = step(undefined, ["regular-focus-3", "regular-focus-3"]);
  const duplicate = structuredClone(once);
  const off = step(once, [], true);
  assert.deepEqual(once, duplicate);
  assert.ok(twice.practice[3] > once.practice[3] && twice.practice[3] < 2 * once.practice[3]);
  assert.ok(off.practice[3] < once.practice[3]);
  assert.ok(exam(once).subjects[3].score > exam(base).subjects[3].score);
  assert.ok(exam(once).rank < exam(base).rank);
  assert.deepEqual(exam(once).subjects[1], exam(base).subjects[1]);
  const transfer = schoolExam({ ...input, biology: 60 });
  assert.deepEqual(transfer.subjects.slice(0, 5), exam().subjects.slice(0, 5));
  assert.ok(transfer.subjects[5].score > exam().subjects[5].score);
});
test("同一张卷子，排名随成绩单调变化；没有分科记录的老档也能出分", () => {
  let previous = input.participants;
  for (let i = 0; i <= 108; i++) {
    const { rank, totalScore, subjects } = schoolExam({ ...input, coverage: i / 100 });
    assert.ok(rank > 0 && rank <= previous);
    assert.equal(totalScore, subjects.reduce((sum, row) => sum + row.score, 0));
    assert.ok(subjects.every(s => Number.isInteger(s.score) && s.score >= 0 && s.score <= s.maxScore));
    previous = rank;
  }
  assert.ok(schoolExam({ ...input, san: 20 }).totalScore < exam().totalScore);
  assert.ok(exam().totalScore < 700);
  assert.ok(schoolExam({ ...input, draw: () => .95, study: { foundation: 94, practice: Array(6).fill(.75) } }).totalScore > 700);
});
test("进入高三延续分科习惯，不复制一次考试的临场发挥", () => {
  const career = { seed: "C", originAcademic: 75, retired: true, retiredWeek: 38, regularSchoolCompleted: true,
    academics: 580, biologyMastery: 42, reasoning: 40, nationalRank: null, san: 60, mindset: 65,
    familySupport: 55, experiment: 30, social: 55 };
  const before = createPostCareer(career).subjects;
  const after = createPostCareer({ ...career, schoolPractice: [.32,.80,.32,.32,.05,.32] }).subjects;
  assert.equal(after.语文, before.语文);
  assert.ok(after.数学 > before.数学);
  assert.ok(after.化学 < before.化学);
});
