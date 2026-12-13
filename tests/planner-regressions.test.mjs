import assert from "node:assert/strict";
import test from "node:test";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";

const fixture = plannerFixture();
function open(options) {
  const r = fixture.start(options);
  r().setSeed("AUDIT");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  return r;
}

test("浏览器拒绝存储时可以开局，并明确告知保存失败", () => {
  const r = open({ blocked: true });
  r().saveGame();
  assert.match(r().saveNotice, /失败/);
  assert.equal(r().week, 1);
});

test("读回旧档不会撤销后来取得的全局成就", () => {
  const r = open();
  r().saveGame();
  r().setUnlockedAchievements({ later: "2026-12-01|20" });
  r().loadGame(false, 0);
  assert.equal(r().unlockedAchievements.later, "2026-12-01|20");
});

test("超过八成的教材、扩充书和实验在存读档后保留小数进度", () => {
  const r = open();
  const p = r().playerStats;
  const level = 88.123456;
  const bookStudy = { ...p.bookStudy, cell: { ...p.bookStudy.cell, course: level } };
  const supplementaryBookStudy = { ...p.supplementaryBookStudy,
    entomology: { unlocked: true, mastery: level, retention: 100, lastStudiedWeek: 1 } };
  r().setPlayerStats({ ...p, bookStudy, supplementaryBookStudy, experiment: level,
    experimentModules: { ...p.experimentModules, module3: level } });
  r().saveGame();
  r().setPlayerStats(p);
  r().loadGame(false, 0);
  const saved = r().playerStats;
  assert.equal(saved.bookStudy.cell.course, level);
  assert.equal(saved.supplementaryBookStudy.entomology.mastery, level);
  assert.equal(saved.experiment, level);
  assert.equal(saved.experimentModules.module3, level);
});

test("较新的自动档缺少种子或人物数值时，继续游戏仍能打开完整手动档", () => {
  const storage = new Map();
  const r = open({ storage });
  r().saveGame();
  storage.set("shengjing-rensheng-autosave-v1", JSON.stringify({
    version: 1, week: 71, savedAt: "2099-01-01", playerStats: { san: 45 },
  }));
  r().loadGame(true);
  assert.equal(r().seed, "AUDIT");
  assert.equal(r().week, 1);
});

test("周回顾只记实际生效的变化，休息溢出不计入 SAN", () => {
  const r = open();
  r().setPlayerStats({ ...r().playerStats, san: 99 });
  for (let i = 0; i < 12 && r().remainingTime > 0; i++) r().addAction(weeklyActions.find(a => a.id === "recovery"));
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  const record = r().weekRecords.at(-1);
  assert.equal(record.changes.find(row => /san/i.test(row.label))?.value ?? 0, record.sanAfter - 99);
});

test("动物学专项只带动相关教材，不会去复习生态学或植物学", () => {
  const r = open();
  r().setPlayerStats({ ...r().playerStats, experimentUnlocked: true });
  r().addAction(r().makeExperimentAction("module3"));
  const rest = weeklyActions.find(a => a.id === "recovery");
  for (let i = 0; i < 12 && r().remainingTime; i++) r().addAction(rest);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  const { bookStudy, experimentModules } = r().playerStats;
  assert.equal(bookStudy.zoology.lastStudiedWeek, 1);
  assert.equal(bookStudy["animal-physiology"].lastStudiedWeek, 1);
  assert.equal(bookStudy.ecology.lastStudiedWeek, 0);
  assert.equal(bookStudy.botany.lastStudiedWeek, 0);
  assert.ok(experimentModules.module3 > 0);
  assert.equal(experimentModules.module1 + experimentModules.module2 + experimentModules.module4, 0);
});

test("反复刷题在高段逐渐放缓，不抹掉旧档速度", () => {
  const train = v => fixture.engine.applyEffects({ problemSpeed: v }, { problemSpeed: 15 }).problemSpeed;
  let speed = 82;
  for (let i = 0; i < 45; i++) speed = train(speed);
  assert.ok(speed > 82 && speed < 100);
  assert.equal(train(100), 100);
  assert.ok(train(83) - 83 > train(94) - 94);
});
