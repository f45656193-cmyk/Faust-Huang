import test from "node:test";
import assert from "node:assert/strict";
import { familiarity, practiceWeek } from "../app/practice-season.ts";
import { advanceMastery } from "../app/textbook-learning.ts";
import { scoreNationalEntrant } from "../app/national-performance.ts";
import { plannerFixture } from "./planner-harness.mjs";
import { competitionDraw } from "../app/competition-sampling.ts";
import { weeklyActions } from "../app/game-data.ts";

const four = n => ({ module1: n, module2: n, module3: n, module4: n });
const keys = Object.keys(four(0));
const options = {
  week: 53, support: 60, away: false, rotation: 0, modules: four(40), aptitude: () => 0.5,
};
const recent = state => Object.fromEntries(keys.map(key => [key,
  familiarity(state.lastPractice[key], 54, state.practiceRust[key]),
]));

test("同量轮训因人而异，但不重复发放总收益；专项偏好可以落在四站中任一站", () => {
  const neutral = practiceWeek({ ...options, rotation: 5 });
  for (const key of keys) assert.equal(neutral.modules[key], advanceMastery(40, 5, "lab"));
  for (const favorite of keys) {
    const result = practiceWeek({ ...options, rotation: 5, aptitude: key => key === favorite ? 0.95 : 0.35 });
    for (const other of keys.filter(key => key !== favorite)) {
      assert.ok(result.modules[favorite] > result.modules[other]);
    }
    const sum = Object.values(result.modules).reduce((sum, value) => sum + value, 0);
    assert.ok(Math.abs(sum / 4 - neutral.modules.module1) < .01);
  }
  assert.deepEqual(options.modules, four(40));
});

test("学校条件只影响校内练习，设备依赖和反复练同一站的代价因专项而异", () => {
  const grow = (support, away = false, repeats = 1) => {
    const p = practiceWeek({ ...options, support, away });
    for (const key of keys) for (let i = 0; i < repeats; i++) p.train(key, 7);
    return p.modules;
  };
  const high = grow(95), low = grow(25);
  for (const key of keys) assert.ok(high[key] > low[key]);
  assert.ok(high.module1 - low.module1 > high.module2 - low.module2);
  assert.deepEqual(grow(95, true), grow(25, true));
  const twice = grow(60, false, 2);
  assert.equal(new Set(Object.values(twice)).size, 4);
  for (const key of keys) assert.ok(twice[key] > grow(60)[key] && twice[key] < advanceMastery(40, 14, "lab"));
});

test("长期停练后轮训部分找回手感，自选加练只补对应站，旧档不凭空掉手感", () => {
  const lastPractice = four(12);
  const stale = practiceWeek({ ...options, lastPractice, rotation: 3 });
  const pre = recent(stale);
  for (const k of keys) assert.ok(pre[k] > familiarity(12, 53) && pre[k] < 1);
  assert.equal(new Set(Object.values(pre)).size, 4);
  stale.train("module3", 7);
  const post = recent(stale);
  assert.ok(post.module3 > pre.module3 && post.module3 < 1);
  assert.equal(post.module2, pre.module2);
  const next = practiceWeek({ ...options, ...stale, week: 54, rotation: 5 });
  assert.ok(familiarity(54, 55, next.practiceRust.module3) > post.module3);
  assert.deepEqual(lastPractice, four(12));
  assert.deepEqual(recent(practiceWeek(options)), four(1));
  assert.deepEqual(recent(practiceWeek({ ...options, rotation: 2 })), four(1));
});

test("国赛仅一站偶失不改变理论或另三站，强项失误更轻", () => {
  const entry = {
    knowledge: 75, reasoning: 75, speed: 75, san: 75, mindset: 75, luck: 0,
    practical: [50, 75, 80, 60], labKnowledge: [75, 75, 75, 75],
  };
  const flat = scoreNationalEntrant(entry, 88, () => 0.5);
  const losses = [];
  for (let i = 0; i < 4; i++) {
    const slip = scoreNationalEntrant(entry, 88, label => label === "slip-" + i ? 0.01 : 0.5);
    losses.push(slip.slips[i]);
    assert.equal(slip.theoryRaw, flat.theoryRaw);
    for (let j = 0; j < 4; j++) {
      if (i === j) assert.ok(slip.labs[j] < flat.labs[j]);
      else assert.equal(slip.labs[j], flat.labs[j]);
    }
  }
  assert.ok(losses[2] < losses[0]);
});

const { engine, start } = plannerFixture();

test("机构模考与国赛都只折损对应站手感，不重抽理论和参赛者", () => {
  const stats = {
    ...four(75), san: 80, mindset: 80, reasoning: 73, problemSpeed: 80,
    experiment: 73, experimentModules: four(73), lastPractice: four(55),
  };
  const rusty = { ...stats, practiceRust: { module3: .12 } };
  const mock = {
    id: "national-camp-mock-57", type: "competition", title: "机构实验循环模考",
    subjects: ["生物化学实验", "植物学实验", "动物学实验", "分子与遗传实验"],
  };
  const run = p => engine.generateAssessmentRecap(mock, p, "LAB", 57).subjects;
  const national = p => engine.simulateNationalExam(p, "LAB", 57, 1);
  const a = national(stats), b = national(rusty);
  assert.deepEqual(a.competitorField, b.competitorField);
  assert.equal(a.theoryRaw, b.theoryRaw);
  for (const [fresh, stale] of [[run(stats), run(rusty)], [a.experimentScores, b.experimentScores]]) {
    fresh.forEach(({ score }, i) => {
      if (i === 2) assert.ok(score > stale[i].score);
      else assert.equal(score, stale[i].score);
    });
  }
});

test("联赛等榜周固定轮训只结算一次，剩余手生和练习日期能跨档保留", () => {
  const storage = new Map();
  const r = start({ storage });
  r().setSeed("LAB-SEED");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().continueAfterEventResult();
  r().saveGame();
  const slot = "shengjing-rensheng-save-v1";
  const save = JSON.parse(storage.get(slot));
  const week = r().calendar.firstExamWeek + 1;
  const modules = four(40), lastPractice = four(12);
  storage.set(slot, JSON.stringify({
    ...save, week, storyTags: ["第1次省赛后-实验路线"],
    playerStats: { ...save.playerStats, experimentUnlocked: true, experiment: 40, experimentModules: modules, lastPractice },
  }));
  r().loadGame(false, 0);
  const rest = weeklyActions.find(a => a.id === "recovery");
  for (let i = 0; i < 12 && r().remainingTime; i++) r().addAction(rest);
  const view = r();
  assert.equal(view.week, week);
  assert.ok(view.canSettleWeek && view.weekPhase.isTraining);
  const { learningFactor } = engine.adjustedWeeklyEffects(view.schedule, view.playerStats, view.seed, week);
  const amount = view.fixedThisWeek.find(item => item.effects.experiment > 0).effects.experiment;
  const expected = practiceWeek({
    // Restoring the fixture can award the four-color notebook before the week begins.
    ...options, week, modules: view.playerStats.experimentModules, lastPractice,
    away: true, rotation: Math.round(amount * learningFactor * 10) / 10,
    aptitude: key => competitionDraw(engine.hashSeed(view.seed + "-hands-" + key)),
  });
  view.settleWeek();
  assert.deepEqual(r().playerStats.experimentModules, expected.modules);
  r().saveGame();
  r().loadGame(false, 0);
  assert.deepEqual(r().playerStats.practiceRust, expected.practiceRust);
  assert.deepEqual(r().playerStats.lastPractice, four(week));
});
