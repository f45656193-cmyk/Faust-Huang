import assert from "node:assert/strict";
import test from "node:test";
import { regularSchoolWeek } from "../app/regular-school.ts";
import { monthMonday, schoolExamForWeek } from "../app/school-calendar.ts";

function shift(date, weeks) {
  const next = new Date(date);
  next.setDate(next.getDate() + weeks * 7);
  return next;
}

test("九月首个周一开始第五学期，跨年后仍只在一月第一周考期末", () => {
  // Include September 1 and 7, a leap year, and a Monday New Year's Day.
  for (const [fall, dates] of [
    [2025, [1, 6, 3, 1, 5]], [2026, [7, 5, 2, 7, 4]], [2028, [4, 2, 6, 4, 1]],
  ]) {
    const start = monthMonday(fall - 2, 7);
    const first = new Date(fall, 8, dates[0]);
    const last = new Date(fall + 1, 0, dates[4]);
    const before = regularSchoolWeek(start, shift(first, -1));
    assert.equal(before.label, "高二结束后的暑假");
    assert.equal(before.gradeThree, false);
    assert.equal(before.fastTrack, false);
    const exams = [];
    for (let date = first; date <= last; date = shift(date, 1)) {
      const phase = regularSchoolWeek(start, date);
      assert.equal(phase.label, "高三上学期");
      assert.equal(phase.gradeThree, true);
      assert.equal(phase.fastTrack, false);
      assert.equal(phase.inClass, true);
      assert.equal(phase.term, 5);
      assert.equal(phase.nearSummerFinal, false);
      assert.deepEqual(phase, regularSchoolWeek(start, new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)));
      assert.equal(phase.exam, schoolExamForWeek(fall - 2, date));
      if (phase.exam) exams.push([date.getMonth() + 1, date.getDate(), phase.exam.key]);
    }
    assert.deepEqual(exams, [[9, dates[0], "baseline"], [10, dates[1], "monthly"],
      [11, dates[2], "midterm"], [12, dates[3], "monthly"], [1, dates[4], "final"]]);
  }
});

test("高三期末下一周开始寒假；二月第二个周一交给一模，不另排摸底或春季校考", () => {
  for (const [spring, finalDay, openingDay, weeks] of [[2027, 4, 8, 4], [2028, 3, 14, 5], [2029, 1, 12, 5]]) {
    const start = monthMonday(spring - 3, 7);
    const final = new Date(spring, 0, finalDay);
    assert.equal(regularSchoolWeek(start, final).exam.key, "final");
    for (let i = 1; i <= weeks; i++) {
      const date = shift(final, i);
      const phase = regularSchoolWeek(start, date);
      assert.deepEqual(phase, { label: "高三寒假", inClass: false, gradeThree: true, fastTrack: false });
      assert.equal(schoolExamForWeek(spring - 3, date), undefined);
    }
    const opening = new Date(spring, 1, openingDay);
    assert.equal(+shift(final, weeks + 1), +opening);
    for (let i = 0; i < 54; i++) {
      const date = shift(opening, i);
      const phase = regularSchoolWeek(start, date);
      assert.equal(phase.gradeThree, true);
      assert.equal(phase.fastTrack, true);
      assert.equal(phase.inClass, false);
      assert.equal(phase.exam, undefined);
      assert.equal(schoolExamForWeek(spring - 3, date), undefined);
    }
  }
});

test("高一高二仍各有四周寒假、两次开学摸底和两次期末，不提前进快速模式", () => {
  for (let year = 2022; year <= 2035; year++) {
    const start = monthMonday(year, 7);
    const end = monthMonday(year + 2, 9);
    const exams = [[], [], [], []];
    const holidays = [];
    for (let date = start; date < end; date = shift(date, 1)) {
      const phase = regularSchoolWeek(start, date);
      assert.equal(phase.gradeThree, false);
      assert.equal(phase.fastTrack, false);
      if (phase.label.endsWith("寒假")) holidays.push(phase.label);
      if (phase.exam) exams[phase.term - 1].push(phase.exam.key);
    }
    assert.deepEqual(holidays, [...Array(4).fill("高一寒假"), ...Array(4).fill("高二寒假")]);
    assert.deepEqual(exams, Array(4).fill(["baseline", "monthly", "midterm", "monthly", "final"]));
  }
});
