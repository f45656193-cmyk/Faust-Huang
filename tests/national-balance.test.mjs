import assert from "node:assert/strict";
import test from "node:test";
import { loadGameEngine } from "./load-game-engine.mjs";
import { advanceMastery } from "../app/textbook-learning.ts";

const engine = loadGameEngine();
const stats = {
  module1: 80, module2: 80, module3: 80, module4: 80,
  reasoning: 85, problemSpeed: 90, san: 80, mindset: 85, competitionNeglectWeeks: 0,
  experiment: 82, experimentModules: { module1: 82, module2: 82, module3: 82, module4: 82 },
};
const play = (seed, changes = {}) => engine.simulateNationalExam({ ...stats, ...changes }, seed, 57, 1);

test("集体实验课和剧情奖励各科只结算一次，强项仍能增长且不挤占弱项", () => {
  const p = { ...stats, experiment: 40, experimentUnlocked: true,
    experimentModules: { module1: 82, module2: 28, module3: 30, module4: 20 } };
  const next = engine.applyEffects(p, { experiment: 5 });
  const values = Object.values(next.experimentModules);
  assert.deepEqual(values, [82, 28, 30, 20].map(value => advanceMastery(value, 5, "lab")));
  assert.ok(values[0] > 82 && values[0] - 82 < values[3] - 20);
  assert.equal(next.experiment, values.reduce((s, v) => s + v, 0) / 4);
  assert.equal(p.experimentModules.module3, 30);
  const old = engine.applyEffects({ ...p, experiment: 82 }, { experiment: 5 });
  assert.ok(old.experimentModules.module4 > 20 && old.experiment === 82);
  assert.ok(engine.applyEffects({ ...p, experimentUnlocked: false }, { experiment: 5 }).experiment === 40);
});

test("同样的有效投入可以拆开，专项能超过八成，分摊到四科则平均更高", () => {
  for (const subject of ["course", "supplement", "lab"]) {
    const train = (level, effort) => advanceMastery(level, effort, subject);
    const specialist = train(55, 600);
    const balanced = train(55, 150);
    assert.ok(specialist > 82 && specialist < 100);
    assert.ok(specialist > balanced && (specialist + 3 * 55) / 4 < balanced);
    assert.ok(train(92, 2) > 92 && train(92, 2) - 92 < train(82, 2) - 82);
    assert.equal(train(88.456, 0), 88.456);
    assert.ok(Math.abs(train(train(55, 200), 400) - specialist) < 1e-7);
  }
});

test("同场只换一科实验，理论、其他三科和同场对手不变", () => {
  const weak = play("SINGLE-LAB", { experimentModules: { ...stats.experimentModules, module3: 45 } });
  const full = play("SINGLE-LAB");
  assert.equal(full.theoryRaw, weak.theoryRaw);
  assert.deepEqual(full.competitorField, weak.competitorField);
  assert.equal(full.experimentScores.length, 4);
  for (const [i, row] of full.experimentScores.entries()) {
    const gain = row.score - weak.experimentScores[i].score;
    if (i === 2) assert.ok(gain > 14);
    else assert.equal(gain, 0);
  }
});

test("顶尖理论仍有失手可能，同样的理论下四科实训能显著改变金牌及国集机会", () => {
  const samples = 100;
  let topGold = 0, weakGold = 0, topCamp = 0, qualified = 0;
  for (let i = 0; i < samples; i++) {
    const seed = "FINAL-REG-" + i;
    const full = play(seed);
    const weak = play(seed, { experiment: 55, experimentModules: { module1: 55, module2: 55, module3: 55, module4: 55 } });
    assert.equal(full.theoryRank, weak.theoryRank);
    assert.ok(full.finalRank <= weak.finalRank);
    topGold += Number(full.medal === "金牌");
    weakGold += Number(weak.medal === "金牌");
    topCamp += Number(full.finalRank <= 50);
    qualified += Number(full.qualifiedForExperiment);
  }
  assert.ok(qualified < samples && qualified > 45, String(qualified));
  assert.ok(topGold > 35 && topGold < 90, String(topGold));
  assert.ok(weakGold < 25 && topGold - weakGold > 30, String(weakGold));
  assert.ok(topCamp > 0 && topCamp < topGold - 10, String(topCamp));
});

function campPlan(cal, year, route, previous = []) {
  const start = (year === 1 ? cal.firstExamWeek : cal.secondExamWeek) + 5;
  const end = year === 1 ? cal.firstNationalWeek : cal.secondNationalWeek;
  const tags = [...previous, "第" + year + "次省赛-进入省队"];
  const event = engine.findMilestoneEvent(start, cal, [], [], [], tags, "CAMP-ROUTES");
  const choice = event.choices.find(c => c.id === "national-camp-" + route + "-" + year);
  tags.push(...choice.effects.tags, ...choice.effects.tags.map(t => "tag-week:" + t + ":" + start));
  const weeks = Array.from({ length: end - start }, (_, i) => engine.getWeekPhase(start + i, 65, cal, tags));
  return { weeks, tags };
}

test("两届集训都保留实验、理论和两种模考，均衡路线留出更多自选时间", () => {
  for (const year of [1, 2]) for (const y of [2025, 2026, 2027, 2030]) {
    const cal = engine.calendarFor(y, 1);
    const tracks = ["experiment", "balanced", "theory"].map(route => {
      const { weeks } = campPlan(cal, year, route);
      const items = weeks.flatMap(w => w.fixed);
      const titles = items.filter(i => i.assessment).map(i => i.assessment.title);
      assert.ok(titles.includes("机构理论全真模考") && titles.includes("机构实验循环模考"), route);
      assert.ok(titles.every(t => t.startsWith("机构")));
      assert.ok(weeks.every(w => w.isLeave && w.isTraining && w.freePoints + w.fixed.reduce((s, i) => s + i.cost, 0) === 10));
      const sum = key => items.reduce((s, a) => s + (a.effects[key] || 0), 0);
      return { lab: sum("experiment"), reasoning: sum("reasoning"), speed: sum("problemSpeed"), free: weeks.reduce((s, w) => s + w.freePoints, 0) };
    });
    const [lab, balanced, theory] = tracks;
    assert.ok(lab.lab > balanced.lab && balanced.lab > theory.lab && theory.lab > 0);
    for (const key of ["reasoning", "speed"]) {
      assert.ok(theory[key] > balanced[key] && balanced[key] > lab[key] && lab[key] > 0, key);
    }
    assert.ok(balanced.free > lab.free && balanced.free > theory.free);
  }
});

test("高一集训方向不覆盖高二的新选择，旧档按选项周次识别", () => {
  const cal = engine.calendarFor(2026, 1);
  const first = campPlan(cal, 1, "experiment");
  for (const route of ["theory", "balanced"]) {
    const second = campPlan(cal, 2, route);
    const mixed = campPlan(cal, 2, route, first.tags);
    assert.deepEqual(mixed.weeks, second.weeks);
    const legacy = ["第1次省赛-进入省队", "第2次省赛-进入省队", "国赛集训-实验强化",
      "tag-week:国赛集训-实验强化:" + (cal.firstExamWeek + 5),
      "tag-week:国赛集训-" + (route === "theory" ? "理论强化" : "均衡路线") + ":" + (cal.secondExamWeek + 5)];
    for (const [i, week] of second.weeks.entries()) {
      assert.deepEqual(engine.getWeekPhase(cal.secondExamWeek + 5 + i, 65, cal, legacy), week);
    }
  }
});

test("估分选实验当周离校，评议周继续；名单公布后无缝续训或恢复原课表", () => {
  for (const year of [2025, 2026, 2027, 2031]) {
    const cal = engine.calendarFor(year, 1);
    for (const [attempt, exam] of [[1, cal.firstExamWeek], [2, cal.secondExamWeek]]) {
      const choice = "第" + attempt + "次省赛后-实验路线";
      const phase = (offset, tags) => engine.getWeekPhase(exam + offset, 65, engine.calendarFor(year, exam + offset), tags);
      assert.deepEqual(phase(0, [choice]), phase(0, []));
      for (const offset of [1, 2, 3]) {
        const w = phase(offset, [choice]);
        assert.ok(w.isTraining && w.isLeave);
        assert.ok(w.fixed.some(i => i.effects.experiment > 0));
        assert.ok(!w.fixed.some(i => i.assessment || i.title.includes("常规课程")));
        assert.equal(w.freePoints + w.fixed.reduce((s, i) => s + i.cost, 0), 10);
        assert.equal(phase(offset, ["第" + attempt + "次省赛后-理论路线"]).isTraining, false);
      }
      const confirmed = "第" + attempt + "次省赛-最终名单确认";
      assert.deepEqual(phase(4, [choice, confirmed]), phase(4, []));
      const team = "第" + attempt + "次省赛-进入省队";
      assert.deepEqual(phase(4, [choice, confirmed, team]), phase(4, [team]));
      assert.ok(phase(4, [team]).fixed.some(i => i.effects.experiment > 0));
      if (attempt === 1) {
        assert.ok(phase(4, [choice, confirmed]).fixed.some(i => i.title === "五天常规课程"));
        assert.equal(engine.getWeekPhase(cal.secondExamWeek + 1, 65, cal, [choice]).isTraining, false);
      }
    }
  }
});
