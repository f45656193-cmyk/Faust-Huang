import assert from "node:assert/strict";
import { loadGameEngine } from "../tests/load-game-engine.mjs";

// Only the scoring distribution is under test. No extra province is generated.
const engine = loadGameEngine();
const bands = new Map(), samples = [];
const count = 4000;
for (let i = 0; i < count; i++) {
  const level = 12 + i % 16 * 4.5;
  const stats = {
    module1: level, module2: level, module3: level, module4: level,
    reasoning: Math.min(90, level * (0.85 + (i % 7) * 0.04)),
    problemSpeed: level + 10, san: 65, mindset: 70, competitionNeglectWeeks: 0,
  };
  const paper = engine.simulateProvincialExam(stats, "BOX-" + i, 44, 1,
    { provinceParticipants: 1, competitionStrength: 1, teamPlaces: 1 });
  const read = paper.breakdown.find(row => row.name === "文献阅读");
  const sum = key => paper.breakdown.reduce((s, row) => s + row[key], 0);
  assert.equal(sum("total"), 80);
  assert.equal(10 * sum("correct") + 5 * sum("three") + sum("two"), paper.rawScore * 5);
  for (const row of paper.difficultyBreakdown) {
    const band = bands.get(row.name) ?? { total: 0, full: 0, units: 0 };
    for (const key of Object.keys(band)) band[key] += row[key];
    bands.set(row.name, band);
  }
  if (Math.abs(paper.rawScore - 104) <= 2) {
    samples.push({ score: paper.rawScore, full: sum("correct"), three: sum("three"), two: sum("two"),
      reading: read.total, fullReading: read.correct, threeReading: read.three, twoReading: read.two });
  }
}
const means = Object.fromEntries(Object.keys(samples[0]).map(key =>
  [key, samples.reduce((sum, row) => sum + row[key], 0) / samples.length]));
const result = [...bands].map(([name, row]) => ({
  name, total: row.total, fullRate: row.full / row.total, average: row.units / row.total / 10,
}));
console.log(JSON.stringify({ count, bands: result, near104: { count: samples.length, means } }, null, 2));
