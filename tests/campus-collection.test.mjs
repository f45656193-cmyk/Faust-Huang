import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { campusStoryDeveloperCatalog } from "../app/campus-stories.ts";
import { allKeepsakes } from "../app/keepsakes.ts";
import { campusAchievementConditions, campusAchievementDefinitions, campusKeepsakes } from "../app/campus-collection.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { engine, start } = plannerFixture();
const compiled = name => createRequire(import.meta.url)(join(engine.testBuildRoot, "app", name + ".js"));
const { DeskDrawer, deskContents } = compiled("desk-drawer");
const catalog = campusStoryDeveloperCatalog();
const rows = r => deskContents(r().shopItems, r().keepsakeContext, r().keepsakes).filter(x => x.id.startsWith("campus-"));
const slot = "shengjing-rensheng-save-v1";

function open() {
  const storage = new Map();
  const r = start({ storage });
  r().setSeed("SCHOOL-ALBUM");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().continueAfterEventResult();
  return { r, storage };
}

function play(r, choice) {
  const id = "campus-story-" + choice;
  const scene = catalog.find(event => event.choices.some(item => item.id === id));
  for (const previous of scene.trigger.requiredTags ?? []) assert.ok(r().storyTags.includes(previous));
  r().setPendingEvent(scene);
  const before = rows(r);
  r().setEventChoice(id);
  assert.deepEqual(rows(r), before, "选中未结算时不发纪念物");
  r().resolvePendingEvent();
  r().continueAfterEventResult();
}

test("校园连载的两到三次实际选择才达成，替代路线和共同结局分别核对", () => {
  const paths = [
    ["slope-ink ink-eat queue-space", "ticket", "两份", /肉包/],
    ["slope-ink ink-eat queue-two", "ticket", "两份", /片姜/],
    ["slope-ink ink-line", null, null],
    ["slope-tell bell-no", null, "五分钟"],
    ["slope-tell bell-stay", null, null],
    ["noon-lock water-hide", "coin", null, /井盖/],
    ["noon-lock water-claim", "coin", null, /左鞋/],
    ["noon-sleep sleep-pose", "dozer", null, /耳朵/],
    ["noon-sleep sleep-see", null, null],
    ["noon-write author-wait", "novel", null, /衣服/],
    ["noon-write author-young stairs-sit", "novel", "原型", /签名/],
    ["noon-write author-young stairs-go", "novel", "原型", /书包/],
    ["recite-copy push-start", "question", null, /问号/],
    ["recite-copy push-turn", null, "八双手"],
    ["recite-which wash-ask shoes-pair", "outline", "回信", /鞋试不坏/],
    ["recite-which wash-ask shoes-read", "outline", "回信", /广告/],
    ["recite-which wash-pay", null, null],
  ];
  const earned = new Set();
  for (const [path, expected, title, description] of paths) {
    const { r } = open();
    const choices = path.split(" ");
    for (const [i, choice] of choices.entries()) {
      play(r, choice);
      if (!i) assert.equal(rows(r).length, 0);
      const achievements = campusAchievementDefinitions.filter(def => r().unlockedAchievements[def.id]);
      const unlock = title && i === choices.length - 1;
      assert.equal(achievements.length, unlock ? 1 : 0, choice);
      if (unlock) {
        assert.ok(achievements[0].title.includes(title));
        earned.add(achievements[0].id);
      }
    }
    assert.deepEqual(rows(r).map(row => row.id), expected ? ["campus-" + expected] : [], path);
    if (description) assert.match(rows(r)[0].description, description);
  }
  assert.deepEqual([...earned].sort(), Object.keys(campusAchievementConditions([])).sort());
});

test("旧档按原周数补发；高二写回原物，读档不复制、不重发零钱或属性", () => {
  const { r, storage } = open();
  r().saveGame();
  const old = JSON.parse(storage.get(slot));
  old.week = 68;
  old.storyTags.push("campus-story:slope-ink", "campus-story:ink-eat", "tag-week:campus-story:ink-eat:22");
  storage.set(slot, JSON.stringify(old));
  r().loadGame(false, 0);
  const [ticket] = rows(r);
  assert.equal(ticket.week, 22);
  assert.equal(ticket.item, undefined);
  assert.equal(r().playerStats.pocketMoney, old.playerStats.pocketMoney);
  play(r, "queue-space");
  assert.notEqual(rows(r)[0].description, ticket.description);
  const updated = rows(r);
  const acquired = r().unlockedAchievements["campus-two-plates"];
  r().saveGame();
  r().loadGame(false, 0);
  assert.deepEqual(rows(r), updated);
  assert.equal(rows(r)[0].week, 22);
  assert.equal(r().unlockedAchievements["campus-two-plates"], acquired);
});

test("六件新物品的抽屉、放大图与通知共用独立像素画，不挤占旧图集", () => {
  const { r } = open();
  const { itemSpriteStyle } = compiled("item-sprites");
  assert.equal(new Set(allKeepsakes.map(def => def.id)).size, allKeepsakes.length);
  const icons = new Set();
  for (const def of campusKeepsakes) {
    assert.equal(def.reward, undefined);
    const entries = deskContents([], r().keepsakeContext, { [def.id]: { acquiredWeek: 28 } });
    const html = renderToStaticMarkup(createElement(DeskDrawer, { entries, initialId: def.id, onClose() {} }));
    assert.ok(html.includes(def.name));
    assert.ok(!html.includes("NaN"));
    const style = itemSpriteStyle(def.atlasIndex);
    assert.equal(style.backgroundSize, "contain");
    assert.equal(html.split(style.backgroundImage.slice(10, -3)).length, 3);
    icons.add(style.backgroundImage);
  }
  assert.equal(icons.size, 6);
});
