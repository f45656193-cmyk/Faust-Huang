import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";

const { engine, start } = plannerFixture();
const drawer = () => createRequire(import.meta.url)(join(engine.testBuildRoot, "app", "desk-drawer.js"));
function open(cash = 5000) {
  const r = start();
  r().setSeed("SHOP-21");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().setPlayerStats({ ...r().playerStats, pocketMoney: cash });
  return r;
}
const contents = v => drawer().deskContents(v.shopItems, v.keepsakeContext, v.keepsakes);
const view = (v, id, active = true) => renderToStaticMarkup(createElement(drawer().DeskDrawer, {
  entries: contents(v), initialId: id, onClose() {}, onUse: active ? v.consumeItem : undefined, itemUseBlockReason: () => "",
}));

test("全店逐件购买，抽屉实物、图标和商品相符，旧收藏不重复占格", () => {
  const r = open();
  for (const item of r().shopItems) {
    r().purchaseShopItem(item);
    assert.equal(r().inventory[item.id], 1);
  }
  const rows = contents(r()).filter(entry => entry.item);
  assert.equal(rows.length, 21);
  assert.deepEqual(new Set(rows.map(e => e.name)), new Set(r().shopItems.map(item => item.name)));
  assert.equal(new Set(rows.map(e => e.id)).size, 21);
  const html = view(r(), "shop-instant-camera");
  assert.ok(html.includes("一次性胶片相机") && html.includes("causal-keepsakes.png"));
  assert.equal((html.match(/data-product=/g) ?? []).length, 21);
  assert.ok(view(r(), "shop-coffee").includes("冰美式"));
  assert.doesNotMatch(html, /<button[^>]*>使用</);
  r().saveGame();
  r().loadGame(false, 0);
  assert.equal(contents(r()).filter(entry => entry.item).length, 21);
});

test("同款补给叠放，使用后同步减少，已用完只留纪念，读档不能重领", () => {
  const r = open();
  const coffee = r().shopItems.find(x => x.id === "coffee");
  const chocolate = r().shopItems.find(x => x.id === "chocolate");
  for (const item of [coffee, coffee, chocolate]) r().purchaseShopItem(item);
  assert.equal(contents(r()).find(row => row.item?.id === "coffee").count, 2);
  assert.match(view(r(), "shop-coffee"), />使用</);
  assert.doesNotMatch(view(r(), "shop-coffee", false), />使用</);
  r().consumeItem(coffee);
  r().consumeItem(chocolate);
  r().saveGame();
  r().loadGame(false, 0);
  r().consumeItem(coffee);
  assert.equal(r().inventory.coffee, 1);
  assert.equal(r().weeklyBonusPoints, 1);
  assert.match(view(r(), "shop-chocolate"), /已用完/);
  assert.equal(contents(r()).filter(e => e.item?.id === "chocolate").length, 1);
});

test("小卖部不能花掉已经排给本周活动的钱，清空安排后可购买", () => {
  const r = open(21);
  const item = r().shopItems.find(x => x.id === "coffee");
  r().setSchedule([{ id: "peer-time", cost: 1, effects: { pocketMoney: -18 } }]);
  r().purchaseShopItem(item);
  assert.equal(r().playerStats.pocketMoney, 21);
  assert.equal(r().inventory.coffee, undefined);
  r().setSchedule([]);
  r().purchaseShopItem(item);
  assert.equal(r().inventory.coffee, 1);
});

test("冰美式加时间，蓝罐按最终计划减负，先后使用次序不影响结算", () => {
  function play(ids, study = true) {
    const r = open();
    const coffee = r().shopItems.find(i => i.id === "coffee");
    const energy = r().shopItems.find(i => i.id === "energy-drink");
    assert.deepEqual([coffee.price, energy.price], [8, 10]);
    const initial = r().remainingTime;
    r().purchaseShopItem(coffee);
    r().purchaseShopItem(energy);
    r().purchaseShopItem(energy);
    for (const id of ids) r().consumeItem(id === "c" ? coffee : energy);
    assert.equal(r().remainingTime, initial + 1);
    assert.equal(r().inventory["energy-drink"], 2);
    r().saveGame(false, 0); r().loadGame(false, 0);
    if (ids.includes("e")) r().consumeItem(energy);
    r().addAction(weeklyActions.find(a => a.id === "wrong-questions"));
    r().setSchedule([]);
    const action = weeklyActions.find(a => a.id === (study ? "wrong-questions" : "recovery"));
    while (r().remainingTime > 0) r().addAction(action);
    assert.equal(r().canSettleWeek, true);
    r().settleWeek();
    const result = r();
    return [result.playerStats.san, result.inventory["energy-drink"], result.actionCounts["use:energy-drink"] ?? 0];
  }
  const [alone] = play("c");
  const both = play("ce");
  assert.deepEqual(both, play("ec"));
  assert.deepEqual(both.slice(1), [1, 1]);
  assert.ok(both[0] > alone && both[0] - alone <= 4.1);
  assert.deepEqual(play("ce", false), play("c", false));
  assert.deepEqual(play("ce", false).slice(1), [2, 0]);
});

test("巧克力立即回血但不加心态；隔周、连续九周、半途读档的效果与成就分别结算", () => {
  const r = open();
  const bar = r().shopItems.find(i => i.id === "chocolate");
  assert.equal(bar.price, 14);
  for (let i = 0; i < 11; i++) r().purchaseShopItem(bar);
  const eat = (week, recovery) => {
    r().setWeek(week);
    r().setPlayerStats({ ...r().playerStats, san: 43, mindset: 60 });
    r().consumeItem(bar);
    const left = r().inventory.chocolate;
    r().consumeItem(bar);
    assert.equal(r().inventory.chocolate, left);
    assert.equal(r().playerStats.san, 43 + recovery);
    assert.equal(r().playerStats.mindset, 60);
  };
  eat(1, 2);
  eat(2, 1.5);
  r().saveGame(false, 0); r().loadGame(false, 0);
  for (let week = 3; week <= 9; week++) eat(week, 1);
  assert.equal(r().chocolateStreak, 9);
  eat(11, 2);
  assert.equal(r().chocolateStreak, 1);
});

test("耳塞不回血，从使用周起四周只消除负向波动，跨周读档不叠加，也不抵掉低 SAN", () => {
  function study(week, quiet) {
    const r = open();
    const item = r().shopItems.find(i => i.id === "earplugs");
    r().purchaseShopItem(item); r().purchaseShopItem(item);
    const before = r().playerStats;
    if (quiet) r().consumeItem(item);
    assert.equal(r().playerStats.san, before.san);
    assert.equal(r().playerStats.mindset, before.mindset);
    r().setWeek(week);
    r().saveGame(false, 0); r().loadGame(false, 0);
    if (quiet && week <= 4) {
      r().consumeItem(item);
      assert.equal(r().inventory.earplugs, 1);
      assert.equal(r().playerStats.earplugsUntil, 4);
    }
    r().setPlayerStats({ ...r().playerStats, san: 43 });
    const study = weeklyActions.find(a => a.id === "wrong-questions");
    while (r().remainingTime > 0) r().addAction(study);
    r().settleWeek();
    return r().weekRecords.at(-1);
  }
  for (let week = 1; week <= 5; week++) {
    const ordinary = study(week, false);
    const quiet = study(week, true);
    assert.equal(quiet.fluctuation, week <= 4 ? Math.max(1, ordinary.fluctuation) : ordinary.fluctuation);
    assert.equal(quiet.efficiency, ordinary.efficiency);
    assert.ok(quiet.efficiency < 1);
  }
});
