import test from "node:test";
import assert from "node:assert/strict";
import { loadGameEngine } from "./load-game-engine.mjs";

const game = loadGameEngine();
const stats = { module1: 64, module2: 64, module3: 64, module4: 64,
  reasoning: 68, problemSpeed: 75, san: 70, mindset: 74, competitionNeglectWeeks: 0,
  experiment: 60, experimentModules: { module1: 65, module2: 58, module3: 62, module4: 55 },
  supplementaryBookStudy: {} };
const world = { provinceParticipants: 8, competitionStrength: 1, teamPlaces: 2, firstPrizeEnd: 3, secondPrizeEnd: 4, thirdPrizeEnd: 5 };

test("同场卷面固定，模块倾向会换，联赛四档部分分仍可对账", () => {
  const styles = new Set();
  for (let i = 0; i < 24; i++) {
    const play = patch => game.simulateProvincialExam({ ...stats, ...patch }, "P" + i, 44, 1, world);
    const a = play({}), b = play({ module2: 15, problemSpeed: 95 });
    assert.ok(a.paper);
    assert.deepEqual(a.paper, b.paper);
    assert.deepEqual(a.competitorScores, b.competitorScores);
    assert.equal(a.paper.counts.reduce((x, y) => x + y), 80);
    assert.equal(a.breakdown.at(-1).total, a.paper.reading);
    assert.equal(a.breakdown.reduce((s, v) => s + 10 * v.correct + 5 * v.three + v.two, 0), a.rawScore * 5);
    styles.add(a.paper.focus);
  }
  assert.equal(styles.size, 4);
});

test("国赛同一场换长短板不会改变任何对手；四种主攻方向都能从对路的卷子受益", () => {
  const winners = new Set();
  for (let i = 0; i < 22; i++) {
    const play = patch => game.simulateNationalExam({ ...stats, ...patch }, "N" + i, 57, 1);
    const a = play({});
    assert.ok(a.paper);
    const m = a.paper.focus + 1, n = a.paper.counts.indexOf(Math.min(...a.paper.counts)) + 1;
    const b = play({ ["module" + m]: 82, ["module" + n]: 46 });
    const c = play({ ["module" + m]: 46, ["module" + n]: 82 });
    assert.deepEqual(b.competitorField, c.competitorField);
    assert.ok(b.theoryRaw > c.theoryRaw);
    winners.add(m);
  }
  assert.equal(winners.size, 4);
});
