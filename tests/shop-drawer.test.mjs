import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { plannerFixture } from "./planner-harness.mjs";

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
