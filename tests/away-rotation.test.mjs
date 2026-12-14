import test from "node:test";
import assert from "node:assert/strict";
import { awayRotation, awayRotationCatalog } from "../app/away-rotation.ts";

const groups = [
  ["training", 14, "训练与外培"],
  ["leave", 71, "训练与外培"],
  ["holiday", 54, "日常生活"],
  ["summer", 4, "日常生活"],
];

test("外培、留校、寒暑假和军训前各自轮换；抽到尽头返回空，不借用别的场景", () => {
  const catalog = awayRotationCatalog();
  const used = [];
  for (const [kind, week, category] of groups) {
    const prefix = "away-" + kind + "-";
    const pool = catalog.filter(e => e.id.startsWith(prefix));
    assert.ok(pool.length >= 4);
    assert.equal(awayRotation(kind, week, used, 0).id, pool[0].id);
    assert.equal(awayRotation(kind, week, used, 1).id, pool.at(-1).id);
    for (let i = 0; i < pool.length; i++) {
      const event = awayRotation(kind, week, Object.freeze([...used]), 0.68);
      assert.ok(event.id.startsWith(prefix));
      assert.ok(!used.includes(event.id));
      assert.equal(event.phase, kind === "training" ? "training" : "weekly");
      assert.equal(event.trigger.externalTraining, kind === "training" ? "any" : undefined);
      assert.equal(event.archive.category, category);
      assert.equal(event.trigger.earliestWeek, week);
      assert.equal(event.trigger.latestWeek, week);
      const source = pool.find(e => e.id === event.id);
      assert.deepEqual(event, { ...source, trigger: event.trigger });
      used.push(event.id);
    }
    assert.equal(awayRotation(kind, week, used, 0.5), null);
  }
  assert.equal(used.length, catalog.length);
});

test("编辑器和实机共用稳定选项，不复用结果或保留运行中的改动", () => {
  const catalog = awayRotationCatalog();
  const ids = new Set();
  const results = new Set();
  for (const event of catalog) {
    assert.ok(event.body.length && event.choices.length >= 2);
    assert.ok(event.lowSanOptional && event.concealConsequences);
    assert.ok(event.archive.group && event.archive.timingNote);
    for (const c of event.choices) {
      assert.ok(!ids.has(c.id) && !results.has(c.result));
      assert.equal(c.preview, "");
      assert.ok(Object.values(c.effects).length && Object.values(c.effects).every(Number.isFinite));
      ids.add(c.id);
      results.add(c.result);
    }
  }
  const sample = awayRotation("training", 14, [], 0);
  sample.body[0] = "改";
  sample.choices[0].effects.san = 100;
  assert.deepEqual(awayRotationCatalog(), catalog);
  assert.equal(awayRotation("summer", 0, [], 0), null);
  assert.equal(awayRotation("leave", 78, [], NaN), null);
});
