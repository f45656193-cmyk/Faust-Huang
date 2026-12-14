import test from "node:test";
import assert from "node:assert/strict";
import { communityAchievementConditions as check } from "../app/community-achievements.ts";
import { enterRoom, treasureBoard, treasureEvent } from "../app/treasure.ts";
import { syncCollection, mergeBadges } from "../app/collection-sync.ts";
import { plannerFixture } from "./planner-harness.mjs";

const { start } = plannerFixture();
const key = "shengjing-rensheng-achievements-v2";
function view(options) {
  const r = start(options);
  r().setSeed("RACKET-45");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  return r;
}

test("同一浏览器先后翻到两本书，迟写入的页面不覆盖先获得的成就", () => {
  const storage = new Map();
  const a = view({ storage }), wa = window;
  const b = view({ storage }), wb = window;
  function pick(r, tab, seed, index, item) {
    globalThis.window = tab;
    const event = treasureEvent(2);
    const choice = event.id + "-bell";
    const hunt = enterRoom(seed + event.id, choice, []);
    hunt.searched = [index];
    assert.deepEqual(treasureBoard(seed + event.id, hunt).found, [item]);
    r().setSeed(seed);
    r().setWeek(102);
    r().setEventChoice(choice);
    r().setPendingEvent({ ...event, hunt });
    r().resolvePendingEvent();
    r();
  }
  pick(a, wa, "DESK10", 0, "dream");
  const first = JSON.parse(storage.get(key))["desk-book-dream"];
  assert.match(first, /\|102$/);
  pick(b, wb, "DESK3", 3, "faust");
  const both = view({ storage })().unlockedAchievements;
  assert.equal(both["desk-book-dream"], first);
  assert.match(both["desk-book-faust"], /\|102$/);
});
test("两页各完成一个结局，重复同步不复写对方的档案", () => {
  const storage = new Map();
  const a = view({storage}), wa = window;
  const b = view({storage}), wb = window;
  for (const [run,tab,id] of [[a,wa,"first"],[b,wb,"second"]]) {
    globalThis.window = tab;
    run().setEndingArchive([{id,endingTitle:id,recordedAt:id === "first" ? "2026-01-01" : "2026-01-02"}]);
    run();
  }
  assert.deepEqual(view({storage})().endingArchive.map(e=>e.id), ["second","first"]);
});
test("隔天来和另外两种到达方式都能翻完界面显示的次数", () => {
  for (let i = 0; i < 1000; i++) for (const how of ["bell","early","late"]) {
    const seed = "x" + i + "treasure-room-2";
    const hunt = enterRoom(seed,"treasure-room-2-" + how,[]);
    const allowed = treasureBoard(seed,hunt).remaining;
    assert.ok(how === "early" ? [2,4].includes(allowed) : allowed === (how === "late" ? 2 : 3));
    for (let k = 0; k < allowed; k++) {
      const board = treasureBoard(seed,hunt);
      assert.equal(board.remaining, allowed - k, seed + how);
      const index = board.desks.findIndex(d => d.status === "covered");
      assert.ok(index >= 0);
      hunt.searched.push(index);
    }
    assert.equal(treasureBoard(seed,hunt).remaining, 0);
  }
});
function awards(tags = [], history = {}) {
  return check({
    storyTags: tags, stats: { bookStudy: {} }, weekRecords: [], provincialAttempts: [],
    nationalAttempts: [], unlocked: {}, actionCounts: {}, ...history
  });
}
test("国集看颁奖时已拿到的指令是神，不用下一年的成就补上一年的条件", () => {
  const unlocked = { "command-god": "2026-11-22|99" };
  const first = { attemptNumber: 1, finalRank: 35, atAward: { commandGodUnlocked: false } };
  const second = { attemptNumber: 2, finalRank: 50, atAward: { commandGodUnlocked: true } };
  const got = (...nationalAttempts) => awards([], { unlocked, nationalAttempts }).furioso;
  assert.equal(got(first), false);
  assert.equal(got(first, { ...second, finalRank: 51 }), false);
  assert.equal(got(first, second), true);
});

test("两个窗口同时提交时，后拿到锁的窗口能合并前一个窗口刚存的成就", async () => {
  const old = globalThis.window, store = new Map();
  let queue = Promise.resolve();
  globalThis.window = {
    localStorage: { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) },
    navigator: { locks: { request: (name, task) => queue = queue.then(task) } }
  };
  try {
    for (const id of ["dream", "faust"]) {
      syncCollection(key, { [id]: "2026-01-01|102" }, (raw, local) => mergeBadges(raw ?? {}, local), () => {}, assert.fail);
    }
    assert.equal(store.size, 0);
    await queue;
    assert.deepEqual(Object.keys(JSON.parse(store.get(key))), ["dream", "faust"]);
  } finally { globalThis.window = old; }
});

test("四周 SAN 看四次间隔，第一周的起点算进去，不把断档当成连续四周", () => {
  const loss = (values, skip = false) => awards([], {
    weekRecords: values.map((sanAfter,i) => ({ week: 10 + i + (skip && i > 1 ? 2 : 0), sanAfter, changes: [] }))
  })["lobotomy-corp"];
  assert.ok(loss([81,61,49,40,30]));
  assert.ok(loss([81,61,49,40,31]));
  assert.ok(!loss([81,61,49,40,32]));
  assert.ok(!loss([81,80,59,45,27],true));
  assert.ok(!loss([81,80,59,45]));
});
test("先分手再进队；同周按先后顺序，第二年进队仍可达成", () => {
  const split = "关系:分手", team = "第1次省赛-进入省队";
  assert.ok(!awards([team, split]).revival);
  assert.ok(!awards([team, "tag-week:" + team + ":48", split, "tag-week:" + split + ":50"]).revival);
  assert.ok(awards([split, team]).revival);
  assert.ok(awards([team, split, "第2次省赛-进入省队"]).revival);
});
test("劝退、加群不能追溯到之前的金牌和国集", () => {
  const pressure = "曾被家长或教练劝退", join = "幻想乡:加入", medal = "第1次国赛-金牌";
  const results = [{attemptNumber:1, medal:"金牌", finalRank:25}];
  const late = awards([medal,pressure,join], { nationalAttempts: results });
  assert.equal(late["eat-no-pressure"],false);
  assert.equal(late["bio-degree-ability"],false);
  const before = awards([pressure,join,medal], { nationalAttempts: results });
  assert.ok(before["eat-no-pressure"] && before["bio-degree-ability"]);
  const second = awards([medal,pressure,join,"第2次国赛-金牌"], {
    nationalAttempts: [...results, {attemptNumber:2,medal:"金牌",finalRank:35}]
  });
  assert.ok(second["eat-no-pressure"] && second["bio-degree-ability"]);
});
