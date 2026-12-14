import assert from "node:assert/strict";
import test from "node:test";
import { traitOptions, traitTags } from "../app/challenge-traits.ts";
import { carryHome, enterRoom, treasureBoard, treasureEvent, treasureTag } from "../app/treasure.ts";
import { badmintonAction, crossings, treasureImpressions } from "../app/treasure-links.ts";
import { deskEcho, treasureMoment, treasurePageCatalog } from "../app/treasure-stories.ts";

const found = item => treasureTag + item;
const stamp = key => "treasure:page:" + key;
const catalog = treasurePageCatalog();
const play = badmintonAction.id;
const study = "regular-study", read = "slack-off", rest = "recovery", company = "peer-time";
const game = (tags, week, action, extra = {}) => ({
  tags, week, actions: [action], study: [study, "regular-focus-0"].includes(action),
  campus: true, inClass: true, resultsOut: false, entomology: false, ...extra,
});

function next(w, key) {
  const m = treasureMoment(w);
  const entry = catalog.find(e => e.id === "treasure-page-" + key);
  assert.ok(entry?.archive?.timingNote && m, key);
  assert.equal(m.title, entry.title, key);
  assert.equal(m.result, entry.body.join("\n"));
  assert.ok(m.effects.tags.includes(stamp(key)));
  const tags = JSON.parse(JSON.stringify([...w.tags, ...m.effects.tags]));
  assert.equal(treasureMoment({ ...w, tags }), undefined, "同周只演一幕");
  return tags;
}

test("七个挑战各有自己的物品插曲，先翻书再遇见，读档不重复", () => {
  const paths = [
    ["duty", "ticket", null, null, "duty-ticket", read],
    ["borrow", "dream", "book-dream", read, "borrow-dream", rest],
    ["focus", "moon", "book-moon", read, "focus-blue", study],
    ["tide", "star", "book-star", read, "tide-star", rest],
    ["bus", "faust", "faust-mark", rest, "bus-faust", read],
    ["pact", "essays", "essays-pen", study, "pact-essays", study],
    ["rush", "chang", "book-chang", read, "rush-chang", rest],
  ];
  assert.deepEqual(new Set(paths.map(([id]) => id)), new Set(traitOptions.map(t => t.id)));
  for (const [id, item, intro, action, key, trigger] of paths) {
    const challenge = traitTags([id]);
    const start = [found(item), ...challenge];
    const tags = intro ? next(game(start, 50, action), intro) : start;
    const w = game(tags, 51, trigger);
    assert.equal(treasureMoment({ ...w, tags: tags.filter(t => !challenge.includes(t)) }), undefined, key);
    assert.equal(treasureMoment({ ...w, tags: tags.filter(t => t !== found(item)) }), undefined, key);
    assert.equal(treasureMoment(game(tags, 51, "family-time")), undefined, key);
    if (["bus", "duty"].includes(id)) assert.equal(treasureMoment({ ...w, inClass: false }), undefined);
    if (id === "pact") {
      assert.equal(treasureMoment({ ...w, regularSchoolOnly: true }), undefined);
      next(game(tags, 51, "regular-focus-0", { regularSchoolOnly: true }), key);
    }
    const done = next(w, key);
    const page = crossings.find(p => p.key === key);
    assert.deepEqual(treasureImpressions(done), [page.impression]);
    assert.equal(treasureMoment(game(done, 52, trigger)), undefined, key);
    if (page.echo) assert.ok(deskEcho(done).includes(page.echo));
  }
});

// Look for an actual room where both desks are still available in succession.
function pair(item, companion) {
  const choice = treasureEvent(1).choices.find(c => c.id.endsWith("-early"));
  for (let n = 0; n < 512; n++) {
    const seed = "pair-" + n;
    const room = enterRoom(seed, choice.id, []);
    if (![item, companion].every(id => room.contents.includes(id))) continue;
    for (const id of [item, companion]) {
      const index = treasureBoard(seed, room).desks.findIndex((desk, i) =>
        desk.status === "covered" && treasureBoard(seed, { ...room, searched: [...room.searched, i] }).lastItem === id);
      if (index < 0) break;
      room.searched.push(index);
    }
    const tags = carryHome(choice, seed, room).effects.tags;
    if (tags.includes(found(companion))) return tags;
  }
  assert.fail("未找到能依次翻出 " + item + "、" + companion + " 的教室");
}

test("五种搭配都能从真实课桌带回；丢了任一件不能触发，地图的后半段和后日谈要等到下次见面", () => {
  const paths = [
    ["map", "pen", "map-roads", company],
    ["paper", "notes", "paper-notes", study],
    ["dictionary", "kite", "kite-fourth", rest, "book-kite"],
    ["butterfly", "moon", "moon-wings", company, "book-moon"],
    ["racket", "calculator", "court-score", play],
  ];
  for (const [item, companion, key, action, intro] of paths) {
    let tags = pair(item, companion);
    if (intro) tags = next(game(tags, 50, read), intro);
    if (item === "racket") {
      tags = next(game(tags, 50, play), "racket-single");
      tags = next(game(tags, 51, play), "racket-yellow");
      assert.deepEqual(treasureImpressions(tags), ["野生球友"]);
      assert.equal(treasureMoment(game(tags.filter(t => t !== "野生球友"), 52, play)), undefined);
    }
    for (const id of [item, companion]) {
      assert.equal(treasureMoment(game([...tags, "treasure:gone:" + id], 52, action)), undefined, key);
    }
    assert.equal(treasureMoment(game(tags, 52, "family-time")), undefined);
    if (item !== "paper") assert.equal(treasureMoment(game(tags, 52, action, { campus: false })), undefined);
    tags = next(game(tags, 52, action), key);
    if (item === "map") {
      assert.deepEqual(deskEcho(tags), []);
      assert.equal(treasureMoment(game(tags, 53, rest)), undefined);
      assert.equal(treasureMoment(game(tags, 53, company, { inClass: false })), undefined);
      tags = next(game(tags, 54, "regular-walk-together", { regularSchoolOnly: true }), "map-detour");
      assert.match(deskEcho(tags).join(""), /高铁站/);
      assert.deepEqual(treasureImpressions(tags), ["给家乡画过地图"]);
    }
    assert.equal(treasureMoment(game(tags, 55, action)), undefined);
  }
});
