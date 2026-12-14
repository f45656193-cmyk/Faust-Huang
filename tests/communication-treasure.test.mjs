import test from "node:test";
import assert from "node:assert/strict";
import { phoneProfile, contactWindow } from "../app/communication.ts";
import { communicationScene, communicationCatalog, messageAfterBreak } from "../app/communication-events.ts";
import { defaultRelationship, settleRelationshipWeek, availableSilence, breakupRelationship } from "../app/relationship-content.ts";
import { treasureWeek, treasureEvent, treasureBoard, carryHome, readGift } from "../app/treasure.ts";

const time = { week: 25, inClass: true, leave: false, training: false, nationals: false, returned: false, tags: [] };
const own = { ...phoneProfile("A", "elite-school", "open"), boarding: true, own: true, breaks: 2,
  school: "loose", coachStrict: true, studyDevice: true, offset: 0 };
const far = { scope: "national", id: "rival-gu", name: "何洋" };
const partner = { ...defaultRelationship(), route: "dating", bond: 75, lastInteractionWeek: 20, lastMeaningfulWeek: 20 };
const school = (tags, week, inClass = true) => ({ tags, week, inClass, resolved: [], roll: () => 0 });

test("家境不决定校规；严教练可借平板，限用的周末不过度扣分", () => {
  for (const id of ["county-school", "coach-family", "top-scorer", "elite-school", "wealthy-family"]) {
    const samples = Array.from({ length: 60 }, (_, i) => phoneProfile("U" + i, id, "results"));
    assert.equal(new Set(samples.map(p => p.school)).size, 3);
    assert.ok(samples.some(p => p.boarding) && samples.some(p => !p.boarding));
    assert.ok(samples.some(p => p.coachStrict && p.school === "loose"));
  }
  const blocked = contactWindow(own, { ...time, leave: true });
  assert.equal(blocked.device, true);
  assert.equal(blocked.channel(far), "closed");
  assert.equal(blocked.channel({ ...far, scope: "school-peer" }), "face");
  assert.equal(communicationScene(own, blocked, { ...school([], 25, false), resolved: ["comm-desk"] }).id, "comm-library");
  assert.equal(communicationScene(own, contactWindow(own, { ...time, training: true }), school([], 25)), null);
  assert.equal(contactWindow(own, { ...time, leave: true, returned: true }).device, false);
});
test("一次主动带入才会被收走，领回后不再触发；校规松但教练单独追究", () => {
  const access = contactWindow(own, time);
  const first = communicationScene(own, access, school([], 25));
  assert.equal(first.id, "comm-alarm");
  assert.equal(communicationScene(own, access, school(["tag-week:comm:carry:24"], 25)).id, "comm-confiscated");
  const tags = ["comm:confiscated", "tag-week:comm:confiscated:24"];
  const held = contactWindow(own, { ...time, tags });
  assert.equal(held.online, false);
  assert.equal(communicationScene(own, held, school(tags, 25)).id, "comm-returned");
  assert.equal(contactWindow(own, { ...time, tags: [...tags, "comm:weekend"] }).canSneak, false);
  const study = contactWindow(own, { ...time, leave: true });
  const after = school(["tag-week:comm:replay:24"], 25, false);
  assert.equal(communicationScene(own, study, after).id, "comm-coach");
  assert.equal(communicationScene({ ...own, coachStrict: false }, study, after).id, "comm-nod");
  const catalog = communicationCatalog();
  assert.equal(new Set(catalog.map(c => c.id)).size, catalog.length);
});

test("错过六周不算六次冷落；恢复当周不补扣，只有真正谈过才更新日期", () => {
  let r = partner, cold = partner;
  for (let i = 21; i <= 26; ++i) {
    r = settleRelationshipWeek(r, false, i, false);
    cold = settleRelationshipWeek(cold, false, i);
  }
  assert.equal(availableSilence(r, 26), 0);
  assert.equal(r.lastInteractionWeek, 20);
  assert.equal(r.bond, 75);
  assert.ok(cold.conflict > r.conflict && cold.bond < r.bond);
  assert.equal(breakupRelationship(r, "painful", 26).peaceful, false);
  assert.equal(breakupRelationship(cold, "painful", 26).peaceful, true);
  const restored = JSON.parse(JSON.stringify(r));
  const inbox = messageAfterBreak(school([], 26), { campus: true, weekend: true, channel: () => "online" }, { rival: far }, restored);
  assert.match(inbox.body.join(""), /何洋/);
  assert.equal(messageAfterBreak(school([], 26), { campus: true, weekend: true, channel: () => "closed" }, { rival: far }, restored), null);
  const first = settleRelationshipWeek(restored, false, 27);
  assert.equal(first.bond, r.bond);
  assert.equal(first.conflict, 0);
  const talked = settleRelationshipWeek(first, true, 28);
  assert.equal(talked.lastInteractionWeek, 28);
  assert.equal(talked.missedWindows, undefined);
});
test("高考腾楼只在当周，外培、错过、已经去过和下一届高三不重开", () => {
  const monday = new Date(2026, 5, 8);
  assert.equal(treasureWeek(monday, 2026, true, []).id, "treasure-room-1");
  assert.equal(treasureWeek(monday, 2025, true, []).id, "treasure-room-2");
  assert.equal(treasureWeek(monday, 2024, true, []), null);
  assert.equal(treasureWeek(monday, 2026, false, []), null);
  assert.equal(treasureWeek(monday, 2026, true, ["treasure-room-1"]), null);
  assert.equal(treasureWeek(new Date(2026, 5, 15), 2026, true, []), null);
});

test("桌子不可重复翻，别人会抢先，进度可读档，上一届的留言和词典一起传下来", () => {
  const choice = treasureEvent(1).choices[1];
  const legacy = readGift(JSON.stringify({ gift: "一本红皮词典", words: "第四个名字写这里。" }));
  let seen = 0;
  for (let i = 0; i < 60; ++i) {
    const key = "ROOM-" + i;
    const hunt = { arrival: choice.id, searched: [], legacy };
    const start = treasureBoard(key, hunt);
    const desk = start.desks.findIndex(d => d.hint === "写着你的班");
    if (desk < 0) continue;
    ++seen;
    hunt.searched.push(desk);
    const result = treasureBoard(key, hunt);
    assert.match(result.note, /第四个名字/);
    assert.equal(result.finds.length, 1);
    assert.equal(result.desks.filter(d => d.status === "taken").length, 3);
    assert.deepEqual(treasureBoard(key, JSON.parse(JSON.stringify(hunt))), result);
    hunt.searched.push(desk, -1, 11, start.desks.findIndex(d => d.status === "reserved"));
    assert.deepEqual(treasureBoard(key, hunt), result);
    assert.ok(carryHome(choice, key, hunt).effects.tags.includes("treasure:found:dictionary"));
  }
  assert.ok(seen > 0 && seen < 60);
  assert.equal(readGift("{"), undefined);
});
