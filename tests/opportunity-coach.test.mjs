import assert from "node:assert/strict";
import test from "node:test";
import { coachOpportunity, coachOpportunityCatalog } from "../app/opportunity-coach.ts";

const styles = ["strict", "balanced", "hands-off"];
const catalog = coachOpportunityCatalog();

test("教练性格与资源独立，三种教练都能遇到两种连线条件和纸质回信", () => {
  const active = new Set();
  for (const style of styles) {
    const paper = coachOpportunity(style, false, false);
    assert.deepEqual(paper, coachOpportunity(style, true, false));
    assert.match(paper.body.join(""), /回信/);
    assert.doesNotMatch(JSON.stringify(paper), /屏幕|大屏|开麦|麦克风|连线|视频|摄像头/);
    active.add(paper.id);
    for (const resources of [true, false]) {
      const live = coachOpportunity(style, resources, true);
      assert.match(live.body.join(""), /大屏|屏幕/);
      assert.match(live.body.join(""), /晚自习/);
      active.add(live.id);
    }
  }
  assert.equal(active.size, 9);
  assert.deepEqual(new Set(catalog.map(e => e.id)), active);
});

test("答疑各版本可分别编辑，回应选择独立，结果只留一个去向，不替玩家设定出身", () => {
  assert.equal(catalog.length, 9);
  assert.equal(new Set(catalog.map(e => e.archive.variantKey)).size, catalog.length);
  assert.equal(new Set(catalog.map(e => e.archive.variantLabel)).size, catalog.length);
  assert.equal(new Set(catalog.map(e => e.archive.clusterKey)).size, 1);
  const bodies = new Set(), outcomes = new Set(), ids = new Set();
  for (const event of catalog) {
    const { archive } = event;
    assert.match(event.id, /^access-coach-/);
    assert.equal(event.phase, "weekly");
    assert.equal(event.concealConsequences, true);
    assert.equal(archive.category, "开局与路线");
    assert.equal(archive.group, "跨校讲题 · 答疑");
    assert.equal(archive.order, 4);
    assert.ok(archive.timingNote && archive.clusterKey);
    assert.doesNotMatch(JSON.stringify(event), /公办|民办|外培|县中|状元|名校|富裕/);
    bodies.add(event.body.join(""));
    assert.equal(event.choices.length, 2);
    assert.deepEqual(event.choices.map(c => c.effects.tags[0]).sort(), ["access:notes", "access:practice"]);
    for (const { id, effects, preview, result } of event.choices) {
      assert.equal(effects.tags.length, 1);
      assert.equal(preview, "");
      assert.ok(result.trim());
      for (const [key,value] of Object.entries(effects)) {
        if (key === "tags") continue;
        assert.ok(["san","mindset","reasoning","peerFavor","coachFavor","social","problemSpeed"].includes(key));
        assert.ok(Math.abs(value) <= 1);
      }
      ids.add(id);
      outcomes.add(result);
    }
  }
  assert.equal(bodies.size, catalog.length);
  assert.equal(ids.size, catalog.length * 2);
  assert.equal(outcomes.size, ids.size);
});
