import assert from "node:assert/strict";
import test from "node:test";
import { rivals } from "../app/game-data.ts";
import { loadGameEngine } from "./load-game-engine.mjs";

const engine = loadGameEngine();
const calendar = engine.calendarFor(2026, 1);
const start = calendar.firstExamWeek + 5;
const schedule = Array.from({ length: calendar.firstNationalWeek - start }, (_, i) =>
  engine.getWeekPhase(start + i, 65, calendar, ["第1次省赛-进入省队"]).fixed
    .flatMap(item => item.assessment ? [{ week: start + i, exam: item.assessment }] : [])
).flat();
const theory = schedule.find(item => item.exam.title === "机构理论全真模考");
const lab = schedule.find(item => item.exam.title === "机构实验循环模考");
const stats = {
  module1: 52, module2: 52, module3: 52, module4: 52,
  san: 65, mindset: 68, reasoning: 70, problemSpeed: 81,
  experiment: 42, experimentModules: { module1: 40, module2: 43, module3: 48, module4: 37 },
};
const run = (seed, changes = {}, item = theory, roster = []) => engine.generateAssessmentRecap(
  item.exam, { ...stats, ...changes }, seed, item.week, undefined, undefined, undefined, 0.6, 680, 7,
  roster, 1, new Set(roster.map(row => row.rival.id)), calendar.firstNationalWeek,
);

test("国赛集训理论模考同场同卷，换强项只影响自己；阅读两篇各45%，基础10%", () => {
  assert.ok(theory);
  const styles = new Set();
  for (let i = 0; i < 24; i++) {
    const seed = "CAMP-PAPER-" + i;
    const { mockPaper: paper } = run(seed);
    assert.ok(paper);
    styles.add(paper.style);
    assert.equal(paper.reading, 90);
    assert.equal(paper.counts.reduce((a, b) => a + b), 100);
    const least = paper.counts.indexOf(Math.min(...paper.counts));
    const strong = run(seed, { ["module" + (paper.focus + 1)]: 84 });
    const weak = run(seed, { ["module" + (least + 1)]: 84 });
    assert.deepEqual(strong.mockPaper, weak.mockPaper);
    assert.deepEqual(strong.mockField, weak.mockField);
    assert.ok(strong.mockRate > weak.mockRate);
    for (const result of [strong, weak]) {
      const [first, second, foundation] = result.subjects.map(row => row.score * 5);
      assert.equal(result.mockRate, Math.round((45 * first + 45 * second + 10 * foundation) / 100) / 5);
      assert.equal(result.rank, 1 + result.mockField.filter(row => row.score > result.mockRate).length);
      assert.ok(result.mockField.every(row => row.score <= 100 && Number.isInteger(row.score * 5)));
      assert.notEqual(result.maxScore, 160);
    }
  }
  assert.ok(styles.size > 1);
});

test("同场只改阅读习惯或速度，影响文献而不改变基础题和同场对手", () => {
  const seed = "CAMP-PACE";
  const careful = run(seed, { temperament: { haste: 0 } });
  for (const changes of [{ temperament: { haste: 1 } }, { problemSpeed: 42, temperament: { haste: 0 } }]) {
    const other = run(seed, changes);
    assert.deepEqual(other.mockField, careful.mockField);
    assert.equal(other.subjects[2].score, careful.subjects[2].score);
    assert.ok(other.mockRate < careful.mockRate);
  }
});

test("具名对手也受卷面偏重影响，不改动玩家及其余同场选手", () => {
  const seed = "CAMP-RIVAL";
  const { mockPaper: paper } = run(seed);
  const least = paper.counts.indexOf(Math.min(...paper.counts));
  const profile = i => [{ rival: { ...rivals[0], specialty: "module" + (i + 1) }, knownAtExam: true }];
  const strong = run(seed, {}, theory, profile(paper.focus));
  const weak = run(seed, {}, theory, profile(least));
  assert.equal(strong.mockRate, weak.mockRate);
  assert.equal(strong.mockField[0].rivalId, rivals[0].id);
  assert.ok(strong.mockField[0].score > weak.mockField[0].score);
  assert.deepEqual(strong.mockField.slice(1), weak.mockField.slice(1));
});

test("实验轮训、校内小测不套理论卷；联赛冲刺仍是160分", () => {
  assert.ok(lab);
  const school = { week: 38, exam: { id: "school-38", title: "竞赛队阶段小测", type: "competition",
    subjects: ["第一模块", "第二模块", "第三模块", "第四模块"] } };
  for (const item of [lab, school]) {
    const result = run("CAMP-SEPARATE", {}, item);
    assert.equal(result.mockPaper, undefined);
    assert.equal(result.mockRate, Math.round(result.subjects.reduce((sum, part) => sum + part.score * 5, 0) / 4) / 5);
  }
  const league = run("CAMP-SEPARATE", {}, { ...school, exam: { ...school.exam, title: "省赛冲刺机构模考" } });
  assert.equal(league.maxScore, 160);
  assert.equal(league.mockPaper.counts.reduce((a, b) => a + b), 80);
});
