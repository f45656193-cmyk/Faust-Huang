import test from "node:test";
import assert from "node:assert/strict";
import { afterConfessionCatalog, afterConfessionEvent } from "../app/after-confession.ts";
import { applyRelationshipChoice, defaultRelationship } from "../app/relationship-content.ts";
import { rivals } from "../app/game-data.ts";

const variants = ["reserved", "warm", "competitive", "playful", "curious", "province", "national"];
function candidate(variant, name = "闻星回") {
  const id = variant === "province" ? "rival-he" : variant === "national" ? "rival-gu" : "rival-shen";
  const personalityKey = variant === "province" ? "playful" : variant === "national" ? "reserved" : variant;
  return { rival: { ...rivals.find(r => r.id === id), name }, gender: "male", personalityKey };
}

test("拒绝后的七种重逢各有场景，改名与改周不影响编辑器键", () => {
  const scenes = variants.map(key => afterConfessionEvent(candidate(key), 31));
  assert.equal(new Set(scenes.map(s => s.archive.clusterKey)).size, 1);
  assert.equal(new Set(scenes.map(s => s.textAlias + "::" + s.archive.variantKey)).size, 7);
  assert.equal(new Set(scenes.map(s => s.title)).size, 7);
  assert.equal(new Set(scenes.map(s => s.body.join(""))).size, 7);
  const choices = scenes.flatMap(s => s.choices);
  assert.equal(new Set(choices.map(c => c.title)).size, 14);
  assert.equal(new Set(choices.map(c => c.result)).size, 14);
  for (const [i, scene] of scenes.entries()) {
    const changed = afterConfessionEvent(candidate(variants[i], "桑也"), 65);
    assert.equal(changed.textAlias, scene.textAlias);
    assert.deepEqual(changed.archive, scene.archive);
    assert.equal(changed.trigger.earliestWeek, 65);
    assert.equal(changed.trigger.latestWeek, 65);
    assert.match(changed.body.join(""), /桑也/);
    assert.doesNotMatch(JSON.stringify(changed), /闻星回|\{NPC\}/);
    assert.doesNotMatch(scene.title, /闻星回/);
    assert.equal(scene.concealConsequences, true);
    assert.ok(scene.choices.every(c => c.preview === ""));
    assert.deepEqual(scene.choices.map(c => c.textAlias), ["friend", "distance"]);
  }
  assert.match(scenes[5].body.join(""), /旧书摊/);
  assert.match(scenes[6].body.join(""), /街拍群/);
});

test("回到朋友或保留距离都不重新追求，也不冒充分手复合", () => {
  for (const key of variants) {
    const npc = candidate(key);
    const id = npc.rival.id;
    const rejected = applyRelationshipChoice({ ...defaultRelationship("SEED", id), route: "crush", romance: 40 },
      "rel-rejected-" + id, 18);
    const event = afterConfessionEvent(npc, 31);
    assert.equal(event.id, "bondstory-" + id + "-after-rejection");
    assert.deepEqual(event.choices.map(c => c.id), ["relationship-friend-" + id, "rel-distance-" + id]);
    const [friend, distance] = event.choices.map(c => applyRelationshipChoice(rejected, c.id, 31));
    assert.equal(friend.route, "friend");
    assert.equal(friend.romance, 0);
    assert.equal(distance.route, "strained");
    assert.ok(distance.romance <= rejected.romance);
    assert.notDeepEqual(event.choices[0].effects.tags, event.choices[1].effects.tags);
    assert.ok(event.choices.every(c => c.effects.tags.every(tag => tag.includes(id))));
    for (const result of [friend, distance]) {
      assert.equal(result.reunionUsed, false);
      assert.equal(result.breakupCount, 0);
    }
  }
});

test("同一次重逢接同一句话，对方可以只当同学或不再联系；主动离开不受对方答复影响", () => {
  const replies = new Set();
  for (const variant of variants) {
    const npc = candidate(variant);
    const id = npc.rival.id;
    const original = afterConfessionEvent(npc, 31);
    assert.deepEqual(afterConfessionEvent(npc, 31, "friend"), original);
    const tags = new Set(original.choices.flatMap(c => c.effects.tags));
    for (const answer of ["civil", "closed"]) {
      const event = afterConfessionEvent(npc, 31, answer);
      const [approach, distance] = event.choices;
      assert.equal(event.id, original.id);
      assert.equal(event.textAlias, original.textAlias);
      assert.equal(event.archive.variantKey, variant + "-" + answer);
      assert.equal(event.title, original.title);
      assert.deepEqual(event.body, original.body);
      assert.equal(event.concealConsequences, true);
      assert.equal(approach.title, original.choices[0].title);
      assert.equal(approach.preview, "");
      assert.equal(approach.id, "rel-" + answer + "-" + id);
      assert.equal(approach.textAlias, answer);
      assert.ok(approach.effects.tags.some(t => t.includes(id) && !tags.has(t)));
      for (const tag of approach.effects.tags) tags.add(tag);
      assert.match(approach.result, /闻星回/);
      assert.doesNotMatch(approach.result, /\{NPC\}/);
      assert.notEqual(approach.result, original.choices[0].result);
      assert.ok(Math.abs(approach.effects.san ?? 0) <= 3);
      assert.deepEqual(distance, original.choices[1]);
      replies.add(approach.result);
    }
  }
  assert.equal(replies.size, 14);
});

test("编辑器七种重逢各含三种回应，模板键、姓名和结果按实机对应", () => {
  const catalog = afterConfessionCatalog();
  assert.equal(catalog.length, 21);
  assert.equal(new Set(catalog.map(e => e.archive.variantLabel)).size, 21);
  const index = new Map(catalog.map(e => [e.textAlias + "::" + e.archive.variantKey, e]));
  for (const variant of variants) {
    for (const answer of ["friend", "civil", "closed"]) {
      const live = afterConfessionEvent(candidate(variant), 47, answer);
      const template = index.get(live.textAlias + "::" + live.archive.variantKey);
      assert.ok(template);
      assert.match(template.archive.variantLabel, /\p{Script=Han}/u);
      assert.equal(template.textVariables.NPC, "{NPC}");
      assert.deepEqual(template.body.map(line => line.replaceAll("{NPC}", "闻星回")), live.body);
      assert.deepEqual(template.choices.map(c => [c.textAlias, c.title, c.result.replaceAll("{NPC}", "闻星回")]),
        live.choices.map(c => [c.textAlias, c.title, c.result]));
    }
  }
});
