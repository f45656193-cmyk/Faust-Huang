import test from "node:test";
import assert from "node:assert/strict";
import { shortSchoolCatalog, shortSchoolForWeek } from "../app/short-school.ts";

const catalog = shortSchoolCatalog();
const openings = catalog.filter(e => e.archive.order === 1);
const input = {
  week: 23, inClass: true, tags: [], resolved: [],
  roll: key => key === "visit" ? 0.16999 : 0,
};

function afterChoice(event, choice, week = 23) {
  const { tags } = choice.effects;
  return {
    ...input, week: week + 1, resolved: [event.id],
    tags: [...tags, ...tags.map(tag => "tag-week:" + tag + ":" + week)],
    roll: () => 1,
  };
}

test("每个首篇都能开场，选择决定次周续篇；续篇不再掷骰", () => {
  assert.ok(openings.length >= 6);
  const reached = new Set();
  for (const [index, opening] of openings.entries()) {
    const first = shortSchoolForWeek({
      ...input, roll: key => key === "visit" ? 0 : (index + 0.5) / openings.length,
    });
    assert.equal(first.id, opening.id);
    assert.deepEqual(first.choices, opening.choices);
    reached.add(first.id);
    const variants = new Set();
    for (const choice of first.choices) {
      const next = afterChoice(first, choice);
      const reply = shortSchoolForWeek({ ...next, roll: () => assert.fail("续篇不应再抽一次") });
      assert.ok(reply);
      assert.equal(reply.archive.group, first.archive.group);
      assert.equal(reply.archive.order, 2);
      assert.ok(reply.archive.variantLabel && reply.archive.variantKey);
      const [tag] = choice.effects.tags;
      assert.deepEqual(reply.trigger, {
        earliestWeek: next.week, latestWeek: next.week,
        requiredTags: [tag], minimumWeeksAfterTags: { [tag]: 1 }, maximumWeeksAfterTags: { [tag]: 1 },
      });
      assert.deepEqual(reply.choices, catalog.find(e => e.id === reply.id).choices);
      assert.equal(shortSchoolForWeek({ ...next, resolved: [first.id, reply.id] }), null);
      variants.add(reply.id);
      reached.add(reply.id);
    }
    assert.equal(variants.size, first.choices.length);
  }
  assert.equal(reached.size, catalog.length);
});

test("校外、当周、过期、未存日期与只存日期均不续写，其他未读短线仍然可以开场", () => {
  const first = openings[0];
  const next = afterChoice(first, first.choices[0]);
  const [tag, dated] = next.tags;
  assert.equal(shortSchoolForWeek({ ...next, inClass: false, roll: () => 0 }), null);
  for (const patch of [{ week: 23 }, { week: 25 }, { tags: [tag] }, { tags: [dated] }, { tags: [tag, dated + "0"] }]) {
    assert.equal(shortSchoolForWeek({ ...next, ...patch }), null);
  }
  const later = shortSchoolForWeek({ ...next, week: 25, roll: () => 0 });
  assert.notEqual(later.archive.group, first.archive.group);
  assert.equal(later.archive.order, 1);
  assert.equal(shortSchoolForWeek({ ...next, week: 26 }), null);
});

test("首次触发率 17%，校外不开篇，不重抽已见组，读完后停止", () => {
  assert.equal(shortSchoolForWeek({ ...input, inClass: false }), null);
  assert.equal(shortSchoolForWeek({ ...input, roll: () => 0.17 }), null);
  const resolved = [];
  for (const opening of openings) {
    const event = shortSchoolForWeek({ ...input, resolved: Object.freeze([...resolved]) });
    assert.equal(event.id, opening.id);
    resolved.push(event.id);
  }
  assert.equal(shortSchoolForWeek({ ...input, resolved }), null);
});

test("每个选择有独立结果与可结算效果，编辑器和本局数据互不污染", () => {
  const ids = new Set();
  const results = new Set();
  for (const event of catalog) {
    assert.equal(event.archive.category, "常规校园");
    assert.ok(event.lowSanOptional && event.concealConsequences && event.body.length >= 2);
    assert.ok(event.choices.length >= 2);
    for (const choice of event.choices) {
      assert.ok(!ids.has(choice.id) && !results.has(choice.result));
      ids.add(choice.id);
      results.add(choice.result);
      const { tags, ...effects } = choice.effects;
      assert.ok(Object.keys(effects).length);
      assert.ok(Object.values(effects).every(Number.isFinite));
      assert.equal(tags?.length ?? 0, event.archive.order === 1 ? 1 : 0);
    }
  }
  const edited = shortSchoolForWeek(input);
  edited.body[0] = "改写";
  edited.choices[0].effects.tags.push("测试");
  assert.deepEqual(shortSchoolCatalog(), catalog);
});
