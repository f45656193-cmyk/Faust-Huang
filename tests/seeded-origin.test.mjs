import assert from "node:assert/strict";
import test from "node:test";
import { plannerFixture } from "./planner-harness.mjs";

const fixture = plannerFixture();
const seeds = ["梨", "试卷", "末班车", "FE-78", "K9", "暖气片", "集训", "T-15", "冬至", "第三排", "Z6", "石榴树"];

function open(id, seed) {
  const render = fixture.start();
  const menu = render();
  menu.setSelectedId(id);
  menu.setSeed(seed);
  render().startCareer();
  return render;
}

function personal({ san, mindset, social, familyBond, familySupport, schoolStudy }) {
  return { san, mindset, social, familyBond, familySupport, foundation: schoolStudy.foundation };
}

function competition({ module1, module2, module3, module4, reasoning, problemSpeed, experiment,
  experimentModules, experimentUnlocked, bookStudy, supplementaryBookStudy }) {
  return { module1, module2, module3, module4, reasoning, problemSpeed, experiment,
    experimentModules, experimentUnlocked, bookStudy, supplementaryBookStudy };
}

for (const { id, stats } of fixture.engine.origins) {
  test(`${id}：同种子重开一致，换种子小幅浮动，钱和竞赛基础不变`, () => {
    const limits = {
      san: [stats.san - 4, stats.san + 4],
      mindset: [stats.resilience - 5, stats.resilience + 5],
      social: [stats.social - 4, stats.social + 4],
      foundation: [stats.academics - 3, stats.academics + 3],
      familySupport: [stats.familySupport - 8, stats.familySupport + 8],
      familyBond: [50, 80],
    };
    const samples = [];
    let baseline;
    for (const seed of seeds) {
      const p = open(id, seed)().playerStats;
      const sample = personal(p);
      samples.push(sample);
      assert.equal(p.pocketMoney, stats.pocketMoney, seed);
      baseline ??= competition(p);
      assert.deepEqual(competition(p), baseline, seed);
      for (const [key, [low, high]] of Object.entries(limits)) {
        const value = sample[key];
        assert.ok(Number.isFinite(value) && value >= low && value <= high,
          `${seed}：${key} = ${value}，应在 ${low} 至 ${high} 之间`);
      }
    }
    assert.deepEqual(personal(open(id, seeds[0])().playerStats), samples[0]);
    for (const key of Object.keys(limits)) {
      assert.ok(new Set(samples.map(sample => sample[key])).size > 1, `${key} 未随种子变化`);
    }
  });

  test(`${id}：存读档保留已经变化的个人属性，不按开局种子重抽`, () => {
    const render = open(id, seeds[1]);
    const p = render().playerStats;
    const changed = {
      ...p, san: 42.5, mindset: 39.5, social: 31, familyBond: 0, familySupport: 0,
      schoolStudy: { ...p.schoolStudy, foundation: 55 },
    };
    render().setPlayerStats(changed);
    render().saveGame(false, 0);
    render().setPlayerStats(p);
    render().loadGame(false, 0);
    assert.deepEqual(personal(render().playerStats), personal(changed));
  });
}
