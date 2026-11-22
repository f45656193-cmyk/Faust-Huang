import test from "node:test";
import assert from "node:assert/strict";
import { loadGameEngine } from "./load-game-engine.mjs";
import { defaultSupplementaryBookStudy } from "../app/supplementary-books.ts";
import { textbooks } from "../app/game-data.ts";
import { advanceTextbookCourse } from "../app/textbook-learning.ts";

const engine = loadGameEngine();
const old = loadGameEngine(true);
const world = { teamPlaces: 17, provinceParticipants: 1300, firstPrizeEnd: 130, secondPrizeEnd: 390, thirdPrizeEnd: 650, competitionStrength: 1 };
const stats = {
  module1: 78, module2: 77, module3: 79, module4: 78,
  reasoning: 70, problemSpeed: 78, san: 65, mindset: 75,
  experiment: 80, experimentModules: { module1: 80, module2: 80, module3: 80, module4: 80 },
  competitionNeglectWeeks: 0, supplementaryBookStudy: defaultSupplementaryBookStudy(),
};

test("实际联赛与国赛评分同种子随 SAN 增加，不靠复制的测试公式证明", () => {
  for (let index = 0; index < 12; index++) {
    const seed = `STATE-${index}`;
    const low = { ...stats, san: 20 };
    const high = { ...stats, san: 80 };
    const a = engine.simulateProvincialExam(low, seed, 44, 1, world);
    const b = engine.simulateProvincialExam(high, seed, 44, 1, world);
    assert.ok(a.rawScore <= b.rawScore);
    assert.equal(b.breakdown.reduce((sum, part) => sum + part.score, 0), b.rawScore);
    const c = engine.simulateNationalExam(low, seed, 57, 1);
    const d = engine.simulateNationalExam(high, seed, 57, 1);
    assert.ok(c.theoryRaw < d.theoryRaw);
    assert.ok(c.experimentScores.every((part, index) => part.score < d.experimentScores[index].score));
    assert.ok(b.rawScore < 160 && d.theoryRaw < 100 && d.experimentScores.every((part) => part.score < 100));
  }
});

test("旧版缺陷可复现，低 SAN 的实际考试损失在修复后明显增加", () => {
  const low = { ...stats, san: 20 };
  const high = { ...stats, san: 80 };
  const oldGap = old.simulateNationalExam(high, "RED-GREEN", 57, 1).theoryRaw - old.simulateNationalExam(low, "RED-GREEN", 57, 1).theoryRaw;
  const gap = engine.simulateNationalExam(high, "RED-GREEN", 57, 1).theoryRaw - engine.simulateNationalExam(low, "RED-GREEN", 57, 1).theoryRaw;
  assert.ok(gap > oldGap * 2);
});

test("教材增长随深度平滑减小，保留低于显示精度的进步和旧档高掌握", () => {
  const gain = (course) => advanceTextbookCourse(course, 5) - course;
  for (let course = 0; course < 79; course += 0.1) assert.ok(gain(course + 0.1) < gain(course));
  assert.ok(gain(79.99) > 0 && gain(79.99) < 0.01);
  assert.equal(advanceTextbookCourse(81.5, 10), 81.5);
  assert.ok(advanceTextbookCourse(79.99, 25) < 80);
});

test("实际周计划里，笔记复习不涨新课程，隔开几周复习比连看更有效", () => {
  const book = textbooks[0];
  const action = engine.makeBookAction(book, "review-notes");
  const state = { course: 51.12345, notes: 70, practice: 0, retention: 70, lectureSessions: 1 };
  const after = (lastStudiedWeek, notes = 70) => engine.updateBookStudy({ [book.id]: { ...state, notes, lastStudiedWeek } }, [action], [], 1, 9, 0).next[book.id];
  assert.equal(after(7).course, state.course);
  assert.ok(after(7).retention > after(8).retention);
  assert.equal(after(8, 0).retention, 70);
  assert.ok(engine.makeBookAction(book, "practice").effects.problemSpeed > action.effects.problemSpeed);
});
