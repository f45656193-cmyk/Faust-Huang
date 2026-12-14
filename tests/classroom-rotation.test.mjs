import assert from "node:assert/strict";
import test from "node:test";
import { classroomRotation, classroomRotationCatalog } from "../app/classroom-rotation.ts";

const catalog = classroomRotationCatalog();

test("十六件小事在编辑器各占一条，正文、结局、选项 ID 不复用", () => {
  assert.equal(catalog.length, 16);
  assert.equal(new Set(catalog.map(event => event.id)).size, catalog.length);
  assert.equal(new Set(catalog.map(event => event.body.join(""))).size, catalog.length);
  const choices = catalog.flatMap(event => event.choices);
  assert.equal(new Set(choices.map(choice => choice.id)).size, choices.length);
  assert.equal(new Set(choices.map(choice => choice.result)).size, choices.length);
  for (const event of catalog) {
    assert.equal(event.archive.category, "日常生活");
    assert.equal(event.archive.group, "普通上课日");
    assert.equal(event.lowSanOptional, true);
    assert.equal(event.concealConsequences, true);
    assert.ok([2, 3].includes(event.choices.length));
    for (const choice of event.choices) {
      assert.equal(choice.preview, "");
      assert.ok(choice.title.trim() && choice.result.trim());
      assert.ok(Object.values(choice.effects).every(Number.isFinite));
    }
  }
});

test("只轮换剩余条目；全部看过后让回普通事件位", () => {
  const resolved = ["origin-serial-coach-family-start"];
  for (let i = 0; i < catalog.length; i++) {
    const week = 14 + i;
    const event = classroomRotation(week, resolved, i % 2 ? 0 : 0.999999);
    assert.equal(resolved.includes(event.id), false);
    assert.deepEqual(event.trigger, { earliestWeek: week, latestWeek: week });
    const stored = catalog.find(entry => entry.id === event.id);
    assert.deepEqual(stored.choices, event.choices);
    assert.deepEqual(stored.archive, event.archive);
    resolved.push(event.id);
  }
  assert.equal(classroomRotation(71, resolved, 0.5), null);
});

test("抽签覆盖每个未读条目，目录不记录运行周数", () => {
  const all = catalog.map(({ id }) => id);
  const resolved = all.filter((_, index) => index % 3 === 0);
  const remaining = all.filter(id => !resolved.includes(id));
  const rolls = remaining.map((_, index) => (index + 0.5) / remaining.length);
  assert.deepEqual(rolls.map(roll => classroomRotation(88, resolved, roll).id), remaining);
  assert.deepEqual(classroomRotationCatalog(), catalog);
  assert.equal(classroomRotation(0, [], 0.5), null);
  for (const roll of [-1, 1, NaN]) assert.equal(classroomRotation(12, [], roll), null);
});
