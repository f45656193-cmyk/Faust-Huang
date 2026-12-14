import assert from "node:assert/strict";
import test from "node:test";
import { homeOpportunity, homeOpportunityCatalog } from "../app/opportunity-home.ts";

const families = ["anxious", "results", "longterm", "open"];

test("四类家庭的两种消息来源各自归档，编辑器与游玩用同一版回执", () => {
  const events = homeOpportunityCatalog();
  assert.equal(events.length, 8);
  for (const values of [events.map(e => e.id), events.map(e => e.title), events.map(e => e.archive.variantKey),
    events.map(e => e.archive.variantLabel), events.flatMap(e => e.body), events.flatMap(e => e.choices.map(c => c.result))]) {
    assert.equal(new Set(values).size, values.length);
  }
  for (const family of families) {
    for (const informed of [false, true]) {
      const e = homeOpportunity(family, informed);
      assert.match(e.id, new RegExp("^access-home-" + family + "-"));
      assert.equal(e.archive.category, "开局与路线");
      assert.equal(e.archive.group, "跨校讲题 · 家里的回执");
      assert.equal(e.archive.order, 3);
      assert.deepEqual(e, events.find(item => item.id === e.id));
    }
    assert.notEqual(homeOpportunity(family, true).id, homeOpportunity(family, false).id);
  }
});

test("有无门路都能选择教室连线或只收纸质答复，签回执不预发听课收益", () => {
  for (const event of homeOpportunityCatalog()) {
    assert.equal(event.phase, "weekly");
    assert.equal(event.concealConsequences, true);
    assert.equal(event.lowSanOptional, true);
    assert.ok(event.choices.length >= 2 && event.choices.length <= 3);
    assert.equal(new Set(event.choices.map(c => c.id)).size, event.choices.length);
    assert.deepEqual(new Set(event.choices.flatMap(c => c.effects.tags)), new Set(["access:live", "access:paper"]));
    for (const { title, preview, result, effects } of event.choices) {
      assert.equal(preview, "");
      assert.equal(effects.tags.length, 1);
      assert.match(title + result, effects.tags[0] === "access:live" ? /连线/ : /回信|纸质/);
      for (const key of Object.keys(effects).filter(k => k !== "tags")) {
        assert.ok(["san", "mindset", "familySupport", "familyBond"].includes(key));
        assert.ok(Math.abs(effects[key]) <= 2);
      }
    }
  }
});

test("一次预览修改不会改写下一局的正文和选择", () => {
  const event = homeOpportunity("open", true);
  event.body[0] = "改写";
  event.choices[0].effects.tags[0] = "改写";
  assert.doesNotMatch(JSON.stringify(homeOpportunityCatalog()), /改写/);
});
