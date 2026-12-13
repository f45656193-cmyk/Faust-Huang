import test from "node:test";
import assert from "node:assert/strict";
import { rivals } from "../app/game-data.ts";
import { defaultRelationship, applyRelationshipChoice, nextRelationshipStoryEvent, settleRelationshipWeek } from "../app/relationship-content.ts";
import { nextRelationshipDailyEvent } from "../app/relationship-dailies.ts";
import { nextPersonalityDailyEvent } from "../app/relationship-personality-dailies.ts";
import * as outside from "../app/external-relationships.ts";

const city = "rival-he", distant = "rival-gu";
function start(id, playerGender = "male") {
  const candidate = { rival: { ...rivals.find(r => r.id === id), name: "测试同学" },
    gender: "male", personalityKey: outside.externalRelationshipProfile(id).key };
  return { seed: "friends", week: 27, playerGender, candidates: [candidate], retiredRivalIds: [],
    storyTags: [], resolvedEvents: [], social: 53, familySupport: 55, pocketMoney: 0, san: 70, canGoOut: true,
    relationships: { [id]: defaultRelationship("friends", id) }, roll: () => 0.12 };
}
const next = outside.nextExternalRelationshipEvent;
function answer(ctx, index) {
  const id = ctx.candidates[0].rival.id;
  const event = next(ctx);
  const choice = event.choices[index];
  const changed = applyRelationshipChoice(ctx.relationships[id], choice.id, ctx.week);
  return { ...ctx, resolvedEvents: [...ctx.resolvedEvents, event.id],
    storyTags: [...ctx.storyTags, ...(choice.effects.tags ?? []), "event-week:" + event.id + ":" + ctx.week],
    relationships: { [id]: changed } };
}
function reconnect(ctx, n = 3) {
  const id = ctx.candidates[0].rival.id;
  const week = ctx.week + n;
  return { ...ctx, week, relationships: { [id]: settleRelationshipWeek(ctx.relationships[id], true, week) } };
}
function befriend(id, gender) {
  const talk = reconnect(answer(start(id, gender), 0));
  const index = next(talk).choices.findIndex(c => c.id === "rel-honest-external-talk-friend-" + id);
  assert.ok(index >= 0);
  const selected = answer(talk, index);
  assert.equal(selected.relationships[id].route, "friend");
  assert.equal(selected.relationships[id].romance, 0);
  return selected;
}

test("两地直接做朋友：旧选项接入正式友情，男女都行，见面和电话不把朋友转成恋人", () => {
  for (const id of [city, distant]) for (const gender of ["male", "female"]) {
    const ctx = reconnect(befriend(id, gender));
    assert.ok(next(ctx).id.includes("-external-friend-"));
    assert.equal(nextRelationshipStoryEvent(ctx), null);
    assert.equal(nextRelationshipDailyEvent(ctx), null);
    assert.equal(nextPersonalityDailyEvent(ctx), null);
    for (let i = 0; i < next(ctx).choices.length; i++) {
      const follow = reconnect(answer(ctx, i));
      assert.ok(next(follow).id.includes("-external-friend-"));
      for (let j = 0; j < next(follow).choices.length; j++) {
        const finished = answer(follow, j);
        assert.equal(finished.relationships[id].route, "friend");
        assert.equal(finished.relationships[id].romance, 0);
        assert.equal(next(reconnect(finished)), null);
      }
    }
  }
});

test("同城约线下核对双方放假，异地不查车票；在线支线不会凭空发生见面", () => {
  assert.equal(next({ ...start(city), canGoOut: false }), null);
  assert.match(next({ ...start(distant), canGoOut: false }).id, /external-meet$/);
  const cityFirst = reconnect(befriend(city));
  const planned = answer(cityFirst, 0);
  const reunion = reconnect(planned);
  assert.match(next(reunion).id, /friend-table$/);
  assert.equal(next({ ...reunion, canGoOut: false }), null);
  assert.equal(next({ ...reunion, familySupport: 0 }), null);
  assert.equal(next({ ...reunion, roll: () => 0.98 }), null);
  assert.match(next({ ...reconnect(planned, 6), canGoOut: false }).id, /friend-desk$/);
  assert.match(next(reconnect(answer(cityFirst, 1))).id, /friend-desk$/);
  const remote = { ...reconnect(befriend(distant)), canGoOut: false, familySupport: 0 };
  assert.match(next(reconnect(answer(remote, 0))).id, /friend-sound$/);
  assert.match(next(reconnect(answer(remote, 1))).id, /friend-print$/);
});

test("需要双方确实留过联系方式，间隔够久且之后还联系过；疏远、无前情或误点保持距离不跳剧情", () => {
  for (const id of [city, distant]) {
    const chosen = befriend(id);
    const ctx = reconnect(chosen);
    const relation = ctx.relationships[id];
    assert.equal(next(reconnect(chosen, 2)), null);
    assert.equal(next({ ...chosen, week: chosen.week + 3 }), null);
    assert.equal(next({ ...ctx, week: ctx.week + 7 }), null);
    assert.equal(next({ ...ctx, storyTags: ctx.storyTags.filter(tag => tag !== outside.externalContactTag(id)) }), null);
    assert.equal(next({ ...ctx, relationships: { [id]: { ...relation, estrangement: 85 } } }), null);
    assert.equal(next({ ...ctx, relationships: { [id]: { ...relation, route: "neutral" } } }), null);
    assert.equal(next(reconnect(answer(reconnect(answer(start(id), 0)), 1))), null);
    const missing = reconnect(answer(ctx, 0));
    assert.equal(next({ ...missing, storyTags: missing.storyTags.filter(tag => !tag.startsWith("外校友谊:")) }), null);
  }
});

test("友情目录每场可达且保留姓名变量、实际选择编号和数值", () => {
  const reached = new Map();
  for (const id of [city, distant]) {
    const ctx = reconnect(befriend(id));
    for (const stage of [ctx, reconnect(answer(ctx, 0)), reconnect(answer(ctx, 1))]) {
      const event = next(stage);
      assert.ok(!JSON.stringify(event).includes("{NPC}"));
      assert.ok(event.body.join("").includes("测试同学"));
      reached.set(event.id, event);
    }
  }
  const catalog = outside.externalFriendshipDeveloperEvents([city, distant].flatMap(id => start(id).candidates));
  assert.equal(catalog.length, 6);
  assert.deepEqual([...reached.keys()].sort(), catalog.map(s => s.id).sort());
  assert.equal(new Set(catalog.flatMap(e => e.choices.map(c => c.result))).size, 12);
  for (const template of catalog) {
    assert.ok(template.body.join("").includes("{NPC}"));
    assert.ok(!JSON.stringify(template).includes("测试同学"));
    const shape = e => e.choices.map(c => [c.id, c.effects]);
    assert.deepEqual(shape(reached.get(template.id)), shape(template));
  }
});

test("外校与外省表白都有被拒的可能，标题和选项不预告答案，档案按结果分别编辑", () => {
  for (const id of [city, distant]) {
    const talk = reconnect(answer(start(id, "female"), 0));
    const ready = reconnect(answer(talk, 0));
    const possible = new Map();
    for (let i = 0; i < 300 && possible.size < 2; i++) {
      const context = { ...ready, seed: "answer-" + i,
        relationships: { [id]: { ...ready.relationships[id], bond: 37, trust: 20, romance: 26 } } };
      const scene = next(context);
      assert.match(scene.id, /external-answer$/);
      assert.deepEqual(next(context), scene);
      const route = answer(context, 0).relationships[id].route;
      assert.equal(answer(context, 1).relationships[id].route, "friend");
      possible.set(route, scene);
    }
    assert.ok(possible.has("strained"), "不应全部接受");
    assert.ok(possible.has("dating"), "不应全部拒绝");
    const yes = possible.get("dating"), no = possible.get("strained");
    assert.equal(no.id, yes.id);
    assert.deepEqual(no.body, yes.body);
    assert.deepEqual(no.choices.map(c => c.title), yes.choices.map(c => c.title));
    assert.ok(no.choices.every(c => !c.preview));
    assert.equal(no.choices[0].id, "rel-rejected-external-" + id);
    assert.ok(no.choices[0].effects.tags.includes("关系:" + id + ":表白失败"));
    assert.ok(!no.choices[1].effects.tags.includes("关系:" + id + ":表白失败"));
    assert.notEqual(no.choices[0].result, yes.choices[0].result);
    assert.deepEqual(no.choices[1], yes.choices[1]);
    const [entry] = outside.externalRejectionDeveloperEvents(ready.candidates);
    assert.equal(entry.archive.variantKey, no.archive.variantKey);
    assert.notEqual(entry.archive.variantKey, yes.archive.variantKey);
    assert.ok(entry.choices[0].result.includes("{NPC}"));
    assert.equal(entry.choices[0].result.replaceAll("{NPC}", "测试同学"), no.choices[0].result);
    assert.equal(next({ ...ready, playerGender: "male" }), null);
    assert.equal(next({ ...ready, relationships: { ...ready.relationships, other: { route: "dating" } } }), null);
    const friendly = answer({ ...ready,
      relationships: { [id]: { ...ready.relationships[id], bond: 40, trust: 26, romance: 28 } } }, 1);
    assert.equal(next(reconnect(friendly, 2)), null);
    assert.match(next(reconnect(friendly, 3)).id, /external-friend-/);
  }
});
