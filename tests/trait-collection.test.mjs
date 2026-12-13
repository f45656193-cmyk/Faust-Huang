import test from "node:test";
import assert from "node:assert/strict";
import { traitOptions, traitPlan, traitTags } from "../app/challenge-traits.ts";
import { traitStories } from "../app/trait-stories.ts";
import { displayKeepsake, newlyUnlockedKeepsakes } from "../app/keepsakes.ts";
import { traitAchievementConditions, traitAchievementDefinitions, traitKeepsakes } from "../app/trait-collection.ts";
import { plannerFixture } from "./planner-harness.mjs";

const routes = [
  ["bus", "bus-ticket", "儿童票"],
  ["pact", "real-half-credit", "分到半只雁"],
  ["duty", "duty-hungry", "卷子里的馒头"],
  ["borrow", "real-slow-answer", "校训书签"],
  ["focus", "focus-draw", "纸背的蛾子"],
  ["tide", "tide-shoes", "瓶盖里的鱼"],
  ["rush", "rush-word", "拼起来的单词"],
];
const all = traitTags(traitOptions.map(t => t.id));
const fixture = plannerFixture();
const choices = traitStories.flatMap(event => event.choices.map(choice => ({ event, choice })));
const tagsFor = (...ids) => ids.flatMap(id => {
  const matches = choices.filter(row => row.choice.id === id);
  assert.equal(matches.length, 1, id);
  return matches[0].choice.effects.tags;
});
const unlocks = storyTags => traitKeepsakes.filter(item => item.unlock({ storyTags }));
const earned = storyTags => Object.entries(traitAchievementConditions(storyTags)).filter(([, ok]) => ok).map(([id]) => id);

test("勾选任意开局、排队和时间戳都不发奖；每件实物只来自对应选项", () => {
  assert.deepEqual(routes.map(row => row[0]).sort(), traitOptions.map(t => t.id).sort());
  assert.deepEqual(traitKeepsakes.map(item => item.atlasIndex), [70, 71, 72, 73, 74, 75, 76]);
  assert.equal(new Set(traitKeepsakes.map(item => item.id)).size, routes.length);
  for (const tags of [[], all, traitStories.map(event => event.id),
    choices.flatMap(({ choice }) => choice.effects.tags.map(tag => "tag-week:" + tag + ":20"))]) {
    assert.deepEqual(unlocks(tags), []);
    assert.deepEqual(earned(tags), []);
  }
  for (const { event, choice } of choices) {
    const route = routes.find(([, id]) => id === choice.id);
    const hits = unlocks([...all, ...choice.effects.tags]);
    assert.deepEqual(hits.map(item => item.name), route ? [route[2]] : [], choice.id);
    if (route) assert.ok(event.trigger.requiredTags.includes("challenge:" + route[0]));
  }
});

test("奖励只在第一次拾取结算，不碰学力、考试和关系", () => {
  const total = { san: 0, mindset: 0, pocketMoney: 0 };
  for (const item of traitKeepsakes) {
    assert.equal(item.category, "trait");
    assert.equal(Object.keys(item.reward).length, 1);
    for (const [stat, delta] of Object.entries(item.reward)) {
      assert.ok(Object.hasOwn(total, stat) && delta > 0);
      total[stat] += delta;
    }
  }
  assert.ok(total.san <= 1 && total.mindset <= 1 && total.pocketMoney <= 3);
  const storyTags = routes.flatMap(([, id]) => tagsFor(id, id));
  const context = { storyTags, week: 68, resolvedEvents: [], inventory: {}, actionCounts: {},
    relationships: [], experimentModules: [], provincialAttempts: [], nationalAttempts: [] };
  const fresh = owned => newlyUnlockedKeepsakes(context, owned).filter(item => item.category === "trait");
  assert.equal(fresh({}).length, 7);
  assert.deepEqual(fresh(Object.fromEntries(traitKeepsakes.map(item => [item.id, { acquiredWeek: 22 }]))), []);
});

test("旧档取原选择的首个有效周数，书签上的新字不另发一枚", () => {
  for (const [, id] of routes) {
    const [tag] = tagsFor(id);
    const [item] = unlocks([tag]);
    const date = (...values) => item.acquiredWeek({ week: 68, storyTags: [tag, ...values.map(v => "tag-week:" + tag + ":" + v)] });
    assert.equal(date(), 68);
    assert.equal(date("x", -1, 0, 12.5, 99), 68);
    assert.equal(date(88, 27, 18, 48), 18);
  }
  const first = tagsFor("real-slow-answer");
  const [bookmark] = unlocks(first);
  for (const id of ["real-reply-soup", "real-reply-card"]) {
    const storyTags = [...first, ...tagsFor(id)];
    assert.deepEqual(unlocks(storyTags), [bookmark]);
    assert.notEqual(displayKeepsake(bookmark, { storyTags }).description, bookmark.description);
  }
});

test("现实、奇遇及双三词条成就按实际分支判定，借掉的自习还清才算", () => {
  const paths = [
    ["trait-two-lessons", "seat", "admit"],
    ["trait-reading", "detail", "unread"],
    ["trait-airtime", "real-bell-record", "real-tape-wait"],
    ["trait-upside-down", "real-slow-answer", "real-reply-card"],
    ["trait-half-word", "rush-word"],
    ["trait-saturday", "real-drift-cross", "real-drift-film"],
    ["trait-saturday", "real-drift-cross", "real-drift-home"],
    ["trait-witnesses", "real-lost-owner"],
  ];
  for (const [id, ...path] of paths) {
    assert.deepEqual(earned(tagsFor(...path)), [id]);
    for (const step of path) assert.deepEqual(earned(tagsFor(...path.filter(key => key !== step))), []);
  }
  const tags = [...all, ...tagsFor("owed-sunday"), "tag-week:challenge-choice:owed-sunday:18"];
  const phase = { fixed: [{ title: "五天常规课程" }], isTraining: false, isLeave: false };
  const pay = count => traitPlan(tags, phase, count, [], false, 19, "SUNDAY").paid;
  assert.deepEqual(earned([...tags, ...pay(1)]), []);
  assert.deepEqual(earned(pay(4)), []);
  assert.deepEqual(earned([...tags, ...pay(4)]), ["trait-repaid"]);
  assert.deepEqual(earned(tagsFor("stand", "ride", "food", "real-tape-court", "real-lost-music", "real-drift-wait")), []);
  const ids = traitAchievementDefinitions.map(item => item.id).sort();
  assert.deepEqual(ids, Object.keys(traitAchievementConditions([])).sort());
  assert.deepEqual(ids, [...new Set(["trait-repaid", ...paths.map(([id]) => id)])].sort());
});

test("逐件实测选择本身的代价与首次奖励叠加，重开不沿用上一局的物品", () => {
  const game = fixture.start();
  game().setSeed("TRAIT-RESTART");
  const keys = ["san", "mindset", "pocketMoney"];
  for (const [trait, id] of routes) {
    game().setSelectedTraits([trait]);
    game().startCareer();
    game().setFirstChoice(game().openingEvent.choices[0].id);
    game().confirmOpening();
    game().continueAfterEventResult();
    assert.ok(traitKeepsakes.every(item => !game().keepsakes[item.id]));
    const { event, choice } = choices.find(row => row.choice.id === id);
    const [item] = unlocks(choice.effects.tags);
    const before = { ...game().playerStats, san: 55, mindset: 50, pocketMoney: 70 };
    game().setPlayerStats(before);
    game().setPendingEvent(event);
    game().setEventChoice(id);
    const afterChoice = fixture.engine.applyEffects(before, choice.effects);
    const expected = fixture.engine.applyEffects(afterChoice, item.reward);
    game().resolvePendingEvent();
    game().continueAfterEventResult();
    assert.ok(game().keepsakes[item.id]);
    for (const key of keys) assert.equal(game().playerStats[key], expected[key], id + ":" + key);
    const [reward] = Object.keys(item.reward);
    assert.ok(expected[reward] > afterChoice[reward]);
  }
});

test("正式事件点选不提前发奖；老存档按原周叙事补发，二次读档不加钱或属性", () => {
  const storage = new Map();
  const game = fixture.start({ storage });
  const key = "shengjing-rensheng-save-v1";
  const owned = () => traitKeepsakes.filter(item => game().keepsakes[item.id]);
  game().setSeed("TRAIT-DRAWER");
  game().setSelectedTraits(traitOptions.map(item => item.id));
  game().startCareer();
  game().setFirstChoice(game().openingEvent.choices[0].id);
  game().confirmOpening();
  game().continueAfterEventResult();
  assert.deepEqual(owned(), []);
  assert.ok(all.every(tag => game().storyTags.includes(tag)));
  game().saveGame();
  const legacy = JSON.parse(storage.get(key));
  legacy.week = 35;
  const [rush] = tagsFor("rush-word");
  legacy.storyTags.push(rush, "tag-week:" + rush + ":16");
  storage.set(key, JSON.stringify(legacy));
  game().loadGame(false, 0);
  assert.equal(game().keepsakes["trait-rush-word"].acquiredWeek, 16);
  assert.ok(game().unlockedAchievements["trait-half-word"]);
  const { event, choice } = choices.find(row => row.choice.id === "bus-ticket");
  const before = game().playerStats.pocketMoney;
  game().setPendingEvent(event);
  game().setEventChoice(choice.id);
  assert.equal(owned().length, 1);
  assert.equal(game().playerStats.pocketMoney, before);
  game().resolvePendingEvent();
  game().continueAfterEventResult();
  assert.equal(game().keepsakes["trait-bus-ticket"].acquiredWeek, 35);
  assert.equal(game().playerStats.pocketMoney, before + 1);
  const { san, mindset, pocketMoney } = game().playerStats;
  game().saveGame();
  for (let i = 0; i < 2; i++) {
    game().loadGame(false, 0);
    assert.equal(owned().length, 2);
    assert.equal(game().playerStats.san, san);
    assert.equal(game().playerStats.mindset, mindset);
    assert.equal(game().playerStats.pocketMoney, pocketMoney);
    assert.equal(game().keepsakes["trait-rush-word"].acquiredWeek, 16);
  }
});
