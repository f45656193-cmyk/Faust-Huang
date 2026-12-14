import assert from "node:assert/strict";
import test from "node:test";
import { peerOpportunity, peerOpportunityCatalog } from "../app/opportunity-voices.ts";

test("跨校讲题 · 同行：熟不熟与懂不懂门路分开判断，编辑器不带入姓名", () => {
  for (const [close, informed, key] of [
    [false, true, "known-sample"], [false, false, "known-letter"],
    [true, true, "friend-screen"], [true, false, "friend-draft"],
  ]) {
    const visit = name => peerOpportunity({ name, close, informed });
    const event = visit("甲同学");
    assert.equal(event.id, "access-peer-" + key);
    assert.match(event.body.join(""), /\{NPC\}/);
    assert.equal(visit("乙同学").textVariables.NPC, "乙同学");
    assert.equal(event.textVariables.NPC, "甲同学");
  }
  const scenes = peerOpportunityCatalog();
  assert.equal(scenes.length, 5);
  assert.equal(new Set(scenes.map(event => event.id)).size, scenes.length);
  assert.equal(new Set(scenes.map(event => event.body.join(""))).size, scenes.length);
  for (const event of scenes) {
    assert.equal(event.textVariables, undefined);
    assert.equal(event.archive.category, "开局与路线");
    assert.equal(event.archive.group, "跨校讲题 · 同行");
    assert.equal(event.archive.order, 2);
    assert.equal(event.id, "access-peer-" + event.archive.variantKey);
  }
});

test("没人同行也能备好问题；有人同行仍可独自交卷，选择只记一条路", () => {
  const alone = peerOpportunity();
  assert.doesNotMatch(JSON.stringify(alone), /\{NPC\}/);
  assert.deepEqual(peerOpportunity({ name: " ", close: true, informed: true }), alone);
  const choices = peerOpportunityCatalog().flatMap(event => {
    assert.equal(event.choices.length, 2);
    assert.ok(event.concealConsequences);
    const routes = event.choices.map(choice => {
      assert.equal(choice.preview, "");
      assert.equal(choice.effects.tags.length, 1);
      return choice.effects.tags[0];
    });
    assert.deepEqual(routes.sort(), [event.id === alone.id ? "access:solo" : "access:paired", "access:solo"]);
    return event.choices;
  });
  assert.equal(new Set(choices.map(choice => choice.id)).size, choices.length);
  assert.equal(new Set(choices.map(choice => choice.result)).size, choices.length);
});
