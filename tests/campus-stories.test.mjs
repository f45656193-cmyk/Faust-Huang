import test from "node:test";
import assert from "node:assert/strict";
import { campusStoryDeveloperCatalog, campusStoryEpilogue, campusStoryForWeek } from "../app/campus-stories.ts";
import { regularSchoolWeek } from "../app/regular-school.ts";
import { buildFutureEpilogue } from "../app/future-epilogues.ts";

const catalog = campusStoryDeveloperCatalog();
const initial = catalog.filter((event) => !event.trigger.requiredTags);
const pick = (options = {}) => campusStoryForWeek({
  week: 18, inClass: true, term: 1, resolved: [], tags: [], roll: () => 0, ...options,
});

function choose(event, choice, week) {
  const [tag] = choice.effects.tags;
  return { resolved: [event.id], tags: [tag, `tag-week:${tag}:${week}`] };
}

test("校园连载只在正常上课的学期出现，稳定抽签，不让同一周重复抽开场", () => {
  assert.equal(pick({ inClass: false }), null);
  for (const term of [undefined, 0, 5]) assert.equal(pick({ term }), null);
  assert.equal(pick({ roll: () => 1 }), null);
  const event = pick();
  assert.deepEqual(event, pick());
  assert.equal(event.trigger.earliestWeek, 18);
  assert.equal(event.trigger.latestWeek, 18);
  assert.notEqual(pick({ resolved: [event.id] })?.id, event.id);
  const history = choose(event, event.choices[0], 18);
  for (const week of [18, 19, 20]) assert.equal(pick({ ...history, week }), null);
  assert.equal(pick({ resolved: initial.map((entry) => entry.id) }), null);
  assert.equal(pick({ term: 4 }), null);
});

test("每个校园分支都能从对应选择走到；存档缺周、换路或已经看过均不会串线", () => {
  assert.ok(initial.length >= 3);
  const seen = new Set();
  const scenes = initial.map((event) => ({ event, week: 18, tags: [], resolved: [] }));
  const openings = initial.map((entry) => entry.id);
  const echoes = new Set();
  while (scenes.length) {
    const { event, week, tags, resolved } = scenes.shift();
    assert.ok(!seen.has(event.id), event.id);
    seen.add(event.id);
    for (const choice of event.choices) {
      const latest = choose(event, choice, week);
      const history = { resolved: [...resolved, ...latest.resolved], tags: [...tags, ...latest.tags] };
      const [tag] = latest.tags;
      const expected = catalog.filter((candidate) => candidate.trigger.requiredTags?.includes(tag));
      assert.ok(expected.length <= 1);
      const [child] = expected;
      const echo = campusStoryEpilogue(history.tags);
      assert.equal(echo.length, 1);
      echoes.add(echo[0]);
      const suppressOpenings = [...openings, ...history.resolved];
      const ask = (extra) => pick({ ...history, week: 64, term: child?.archive.order === 3 ? 3 : 1, resolved: suppressOpenings, ...extra });
      if (!child) {
        assert.equal(ask(), null, choice.id);
        assert.equal(ask({ term: 3 }), null, choice.id);
        continue;
      }
      const delay = child.trigger.minimumWeeksAfterTags[tag];
      assert.equal(ask({ inClass: false }), null);
      assert.equal(ask({ tags: [tag] }), null);
      assert.equal(ask({ tags: [`tag-week:${tag}:18`] }), null);
      assert.equal(ask({ tags: [tag, `tag-week:${tag}:NaN`] }), null);
      assert.equal(ask({ resolved: [...suppressOpenings, child.id] }), null);
      const nextYear = child.archive.order === 3;
      if (nextYear) assert.equal(ask({ term: 2, week: 45 }), null);
      else assert.equal(ask({ term: 3 }), null);
      const nextWeek = nextYear ? 64 : week + delay;
      const term = nextYear ? 3 : 1;
      assert.equal(ask({ week: week + delay - 1, term }), null);
      const actual = ask({ week: nextWeek, term });
      assert.equal(actual?.id, child.id);
      assert.deepEqual(actual.body, child.body);
      assert.deepEqual(actual.choices, child.choices);
      scenes.push({ event: child, week: nextWeek, ...history });
    }
  }
  assert.equal(seen.size, catalog.length);
  assert.equal(echoes.size, catalog.flatMap((event) => event.choices).length);
  assert.deepEqual(campusStoryEpilogue(), []);
  assert.deepEqual(campusStoryEpilogue(["学校", "tag-week:campus-fiction:19"]), []);
});

test("真实学期切换后只接跨年章节，停课前的选择也能单独成为后日谈", () => {
  const start = new Date(2026, 6, 6, 12);
  const at = (week, history) => {
    const monday = new Date(start);
    monday.setDate(start.getDate() + (week - 1) * 7);
    return pick({ ...regularSchoolWeek(start, monday), ...history, week });
  };
  const opening = at(18);
  const first = choose(opening, opening.choices[0], 18);
  const middle = at(21, first);
  const next = choose(middle, middle.choices[1], 21);
  const saved = JSON.parse(JSON.stringify({
    tags: [...first.tags, ...next.tags],
    resolved: [...first.resolved, ...next.resolved, ...initial.map((event) => event.id)],
  }));
  const between = campusStoryEpilogue(saved.tags);
  assert.equal(between.length, 1);
  const otherOpening = choose(initial[1], initial[1].choices[0], 25);
  assert.deepEqual(campusStoryEpilogue([...saved.tags, ...otherOpening.tags]), between);
  for (const week of [30, 36, 58]) assert.equal(at(week, saved), null);
  const end = at(64, saved);
  assert.equal(end.archive.order, 3);
  const lifeTags = [...saved.tags, ...choose(end, end.choices[0], 64).tags];
  const final = campusStoryEpilogue(lifeTags);
  assert.equal(final.length, 1);
  assert.notDeepEqual(final, between);
  const player = {
    name: "测试", seed: "RECALL", routeLabel: "常规", originId: "ordinary", school: "学校", major: "中文",
    retired: true, retiredWeek: 21, academics: 500, reasoning: 44, biologyMastery: 25, experiment: 10, social: 39,
    mindset: 60, san: 70, familySupport: 55, medalTier: "无", nationalRank: null,
  };
  const early = buildFutureEpilogue({ ...player, lifeTags: saved.tags, abnormal: "pause" }).paragraphs;
  assert.ok(early.includes(between[0]) && !early.includes(final[0]));
  const late = buildFutureEpilogue({ ...player, lifeTags }).paragraphs;
  assert.ok(late.includes(final[0]) && !late.includes(between[0]));
});

test("校园编辑器收录所有分支，场次、选项和结果各有独立的文本和标识", () => {
  assert.ok(catalog.length >= 12);
  for (const event of catalog) {
    assert.equal(event.archive.category, "常规校园");
    assert.ok(event.archive.group && event.archive.timingNote);
    assert.ok(event.archive.clusterKey);
    assert.ok(event.concealConsequences && event.lowSanOptional);
    assert.ok(event.choices.length >= 2);
    assert.ok(event.choices.every((option) => !option.preview && option.result && option.title));
  }
  const choices = catalog.flatMap((event) => event.choices);
  for (const values of [
    catalog.map((event) => event.id),
    catalog.map((event) => event.body.join("")),
    catalog.map((event) => event.archive.clusterKey + "/" + (event.archive.variantKey ?? "")),
    choices.map((choice) => choice.id),
    choices.map((choice) => choice.result),
    choices.map((choice) => choice.effects.tags[0]),
  ]) assert.equal(new Set(values).size, values.length);
});
