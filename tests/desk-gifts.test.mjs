import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { deskGifts, passFaustId, passOnId } from "../app/desk-gifts.ts";
import { carryHome, enterRoom, giftKey, readGift, supplies, treasureBoard, treasureEvent, treasureTag } from "../app/treasure.ts";
import { treasureMoment } from "../app/treasure-stories.ts";
import { loadGameEngine } from "./load-game-engine.mjs";

// Exercise the production drawer filter, including a partially filled gift card.
const { testBuildRoot } = loadGameEngine(false, source => {
  const from = source.indexOf("  const gift = postCareerState?.classGift;");
  const to = source.indexOf("  const keepsakeLauncher =", from);
  assert.ok(from >= 0 && to > from);
  return source + "\nexport function giftDrawer(postCareerState, keepsakeContext) {\n" +
    "  const shopItems = [], keepsakes = {};\n" + source.slice(from, to) + "\nreturn drawerEntries;\n}\n";
});
const compiled = name => createRequire(import.meta.url)(join(testBuildRoot, "app", name + ".js"));
const { LeavingDesk } = compiled("LeavingDesk");
const { deskContents } = compiled("desk-drawer");
const { TreasureRoom } = compiled("TreasureRoom");
const { giftDrawer } = compiled("page");
const bell = treasureEvent(1).choices.find(c => c.id.endsWith("-bell"));
const words = "翻到最后，先别合上。\n看一眼窗外。";

function handOver(id, owns, event = deskGifts) {
  const values = new Map();
  const previous = globalThis.window;
  let finished;
  try {
    globalThis.window = { localStorage: { setItem: (key, text) => values.set(key, text) } };
    const tree = LeavingDesk({ event, draft: { id, words }, ...owns, edit: draft => { finished = draft; } });
    const button = tree.props.children.props.children.at(-1).props.children.at(-1);
    assert.equal(button.type, "button");
    button.props.onClick();
    assert.equal(button.props.disabled, !finished);
    return { html: renderToStaticMarkup(tree), gift: readGift(values.get(giftKey)), finished };
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
}

test("没捡到的书不列出，旧草稿也不能绕过；两本书各凭实物传递", () => {
  const missing = handOver(passFaustId, { dictionary: true });
  assert.doesNotMatch(missing.html, /浮士德/);
  assert.equal(missing.gift, undefined);
  assert.equal(handOver(passOnId, { faust: true }).gift, undefined);
  assert.equal(handOver(passOnId, { dictionary: true }).gift.book, "dictionary");
  const edited = { ...deskGifts, choices: deskGifts.choices.map(c =>
    c.id === passFaustId ? { ...c, title: "把那本书放进纸箱" } : c) };
  const gift = handOver(passFaustId, { faust: true }, edited);
  assert.ok(gift.finished.result);
  assert.deepEqual(gift.gift, { book: "faust", gift: "把那本书放进纸箱", words });
  const ordinary = deskGifts.choices[0];
  const renamed = { ...deskGifts, choices: [{ ...ordinary, title: supplies.faust.name }] };
  const note = handOver(ordinary.id, {}, renamed).gift;
  assert.equal(treasureBoard("rename", enterRoom("rename", bell.id, [], note)).legacyItem, "legacy");
});

test("选择赠书尚未确认时不移除，确认并读档后只移除送出的那一本", () => {
  const context = { storyTags: [treasureTag + "dictionary", treasureTag + "faust"] };
  for (const [id, kept] of [[passFaustId, "dictionary"], [passOnId, "faust"]]) {
    assert.equal(giftDrawer({ classGift: { id, words } }, context).length, 2);
    const { finished } = handOver(id, { dictionary: true, faust: true });
    const state = JSON.parse(JSON.stringify({ classGift: finished }));
    assert.deepEqual(giftDrawer(state, context).map(r => r.treasure), [kept]);
  }
});

test("上一届的留言必须亲手翻到，书包、抽屉、阅读和再次赠书用同一本书", () => {
  const note = handOver(passFaustId, { faust: true }).gift;
  let missed = 0, found = 0;
  for (let n = 0; n < 64; n++) {
    const seed = "pass-" + n;
    const hunt = enterRoom(seed, bell.id, [], note);
    assert.ok(!hunt.contents.includes("faust"));
    assert.deepEqual(carryHome(bell, seed, hunt).effects.tags, []);
    const index = treasureBoard(seed, hunt).desks.findIndex(d => d.hint === "写着你的班");
    if (index === -1) { missed++; continue; }
    found++;
    const opened = { ...hunt, searched: [index] };
    const board = treasureBoard(seed, opened);
    assert.deepEqual(board.found, ["faust"]);
    assert.deepEqual(board.finds, [supplies.faust.name]);
    assert.ok(board.note.includes(words));
    assert.deepEqual(treasureBoard(seed, JSON.parse(JSON.stringify(opened))), board);
    const { tags, mindset } = carryHome(bell, seed, opened).effects;
    assert.equal(mindset, 1);
    assert.ok(tags.includes(treasureTag + "legacy"));
    assert.ok(tags.includes(treasureTag + "faust"));
    const next = enterRoom(seed, "treasure-room-2-bell", tags, note);
    assert.equal(next.legacy, undefined);
    assert.ok(!next.contents.includes("faust"));
    if (found !== 1) continue;
    assert.match(renderToStaticMarkup(TreasureRoom(board)), /世象俄顷/);
    const rows = deskContents([], { storyTags: JSON.parse(JSON.stringify(tags)) }, {});
    assert.deepEqual(rows.map(r => r.treasure), ["faust"]);
    assert.ok(rows[0].description.includes(words));
    const read = treasureMoment({ tags, week: 49, actions: ["recovery"] });
    assert.equal(read.item, "faust");
    assert.ok(read.effects.tags.includes("treasure:page:faust-mark"));
    assert.equal(handOver(passFaustId, { faust: rows[0].treasure === "faust" }).gift.book, "faust");
  }
  assert.ok(missed > 0 && found > 0);
});

test("旧词典留言可用；高一已捡到的书不重复投放，两本都捡过也不重抽", () => {
  const legacy = readGift(JSON.stringify({ gift: "一本红皮词典", words }));
  for (const id of ["faust", "dictionary"]) {
    const note = id === "dictionary" ? legacy : { gift: supplies.faust.name, words, book: id };
    const tags = [treasureTag + id];
    const second = enterRoom("again", bell.id, tags, note);
    assert.equal(second.legacy, undefined);
    assert.ok(!second.contents.includes(id));
    const both = enterRoom("both", bell.id, [treasureTag + "faust", treasureTag + "dictionary"], note);
    assert.equal(both.legacy, undefined);
    assert.equal(both.contents.length, 9);
    assert.ok(!both.contents.includes("faust") && !both.contents.includes("dictionary"));
  }
});
