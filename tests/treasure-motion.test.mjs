import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { enterRoom, treasureBoard, treasureEvent } from "../app/treasure.ts";
import { loadGameEngine } from "./load-game-engine.mjs";

const require = createRequire(import.meta.url);
const react = require("react");
const { TreasureRoom } = require(join(loadGameEngine().testBuildRoot, "app", "TreasureRoom.js"));
const arrival = treasureEvent(1).choices.find(c => c.id.endsWith("-bell")).id;
const gift = { gift: "《浮士德》", words: "翻到这页，抬头看看窗外。", book: "faust" };
const seat = { currentTarget: { getBoundingClientRect: () => ({ left: 50, top: 60, width: 40, height: 18 }) } };

// Keep only the controlled room's hooks between renders. React renders the real
// bag and dialog on the server, without requiring a browser or a real delay.
function classroom(t, item, { motion, reduced = false } = {}) {
  let seed, hunt, index;
  for (let n = 0; n < 40; n++) {
    seed = "pickup-" + n;
    hunt = enterRoom(seed, arrival, [], item === "faust" ? gift : undefined);
    index = treasureBoard(seed, hunt).desks.findIndex((desk, i) => desk.status === "covered" &&
      treasureBoard(seed, { ...hunt, searched: [i] }).lastItem === item);
    if (index >= 0) break;
  }
  assert.ok(index >= 0);
  const timers = new Map(), slots = [], previous = globalThis.window;
  const clicks = { searches: 0, exits: 0 };
  globalThis.window = {
    matchMedia: () => ({ matches: reduced }),
    setTimeout(fn, ms) { timers.set(fn, ms); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  };
  t.after(() => { if (previous === undefined) delete globalThis.window; else globalThis.window = previous; });
  let cursor = null;
  const hooks = {
    useState(i, initial) {
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], v => { slots[i] = typeof v === "function" ? v(slots[i]) : v; }];
    },
    useRef(i, initial) { return slots[i] ??= { current: initial }; },
    useLayoutEffect(i, fn) { fn(); },
    useEffect(i, fn, deps) {
      if (slots[i] && deps.every((v, j) => v === slots[i].deps[j])) return;
      slots[i]?.cleanup?.();
      slots[i] = { deps, cleanup: fn() };
    },
  };
  for (const [name, hook] of Object.entries(hooks)) {
    const original = react[name];
    t.mock.method(react, name, (...args) => cursor === null ? original(...args) : hook(cursor++, ...args));
  }
  function view() {
    const root = TreasureRoom({ ...treasureBoard(seed, hunt), motion,
      onSearch(i) { clicks.searches++; hunt.searched.push(i); },
      onFinish() { clicks.exits++; },
    });
    cursor = 0;
    const [scene, ledger, dialog] = root.type(root.props).props.children;
    cursor = null;
    return { seat: scene.props.children[1].props.children[index].props, exit: ledger.props.children[1].props,
      popup: renderToStaticMarkup(dialog), close: dialog?.props.dismiss, bag: renderToStaticMarkup(ledger) };
  }
  function reload() {
    for (const slot of slots) slot?.cleanup?.();
    slots.length = 0;
    hunt = JSON.parse(JSON.stringify(hunt));
    return view();
  }
  return { clicks, timers, view, reload };
}

test("连点只翻一张，读条后揭晓留言与成就，收好才可下楼", t => {
  const { view, timers, clicks } = classroom(t, "faust");
  const first = view();
  first.seat.onClick(seat);
  first.seat.onClick(seat);
  first.exit.onClick();
  const pending = view();
  assert.match(pending.popup, /正在寻宝中/);
  assert.match(pending.popup, /--tr-x:70px;--tr-y:69px/);
  assert.ok(!pending.bag.includes(gift.words) && !pending.popup.includes(gift.words));
  assert.ok(pending.exit.disabled);
  assert.deepEqual([...timers.values()], [900]);
  timers.keys().next().value();
  const result = view();
  assert.match(result.popup, /data-fly="true"/);
  assert.match(result.popup, /世象俄顷/);
  assert.ok(result.popup.includes(gift.words) && result.popup.includes("收好"));
  result.exit.onClick();
  assert.deepEqual(clicks, { searches: 1, exits: 0 });
  result.close();
  const after = view();
  assert.ok(!after.popup && after.seat.disabled && !after.exit.disabled);
  assert.ok(after.bag.includes(gift.words) && after.bag.includes("翻书包"));
  after.exit.onClick();
  assert.deepEqual(clicks, { searches: 1, exits: 1 });
});

for (const [name, setting] of [["游戏画面关闭", { motion: false }], ["系统减少动态效果", { reduced: true }]]) {
  test(name + "时直接展示空袋子，不启动计时器", t => {
    const { view, timers } = classroom(t, "empty", setting);
    view().seat.onClick(seat);
    const result = view();
    assert.match(result.popup, /data-fly="false"/);
    assert.match(result.popup, /空袋子/);
    assert.match(result.popup, /知道了/);
    assert.equal(timers.size, 0);
    assert.doesNotMatch(result.bag, /翻书包/);
  });
}

test("读条中卸载会清掉计时器，读档保留物品，不重播也不重扣", t => {
  const { view, reload, timers, clicks } = classroom(t, "faust");
  view().seat.onClick(seat);
  view();
  assert.equal(timers.size, 1);
  const restored = reload();
  assert.equal(timers.size, 0);
  assert.ok(restored.seat.disabled && restored.bag.includes(gift.words) && !restored.popup);
  assert.equal(clicks.searches, 1);
});
