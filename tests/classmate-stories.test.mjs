import test from "node:test";
import assert from "node:assert/strict";
import { classmateStoryCatalog, classmateStoryEpilogue, classmateStoryForWeek } from "../app/classmate-stories.ts";
import { regularSchoolActions, regularSchoolWeek } from "../app/regular-school.ts";

const catalog = classmateStoryCatalog();
const returning = ["school-life-return-desk"];
const walk = "regular-walk-together";
const office = "regular-office-hour";
const start = new Date(2026, 6, 6, 12);

function pick(week, options = {}) {
  const monday = new Date(start);
  monday.setDate(start.getDate() + (week - 1) * 7);
  return classmateStoryForWeek({
    ...regularSchoolWeek(start, monday), week, returningSince: 12, firstSchoolWeek: 10, secondSchoolWeek: 62,
    tags: [], resolved: returning, actions: [], roll: () => 0, ...options,
  });
}

function choose(event, choice) {
  const [tag] = choice.effects.tags;
  return { resolved: [...returning, event.id], tags: [tag, `tag-week:${tag}:${event.trigger.earliestWeek}`] };
}

test("回班后按实际行动遇见同学，两种行动共用一次抽签，连续重复同一行动也不多抽", () => {
  for (const [action, id] of [[walk, "classmate-walk"], [office, "classmate-office"]]) {
    assert.ok(regularSchoolActions.some(entry => entry.id === action));
    const actions = [action];
    assert.equal(pick(19, { actions, returningSince: undefined }), null);
    assert.equal(pick(19, { actions, returningSince: 18 }), null);
    assert.equal(pick(19, { actions, term: undefined }), null);
    assert.equal(pick(19, { actions, resolved: [id] }), null);
    assert.equal(pick(19, { actions })?.id, id);
    assert.equal(pick(94, { actions, returningSince: 91 })?.id, id);
    assert.deepEqual(pick(94, { actions }), pick(94, { actions: [action, action] }));
  }
  assert.equal(pick(19), null);
  const actions = [walk, office];
  assert.equal(pick(19, { actions, roll: () => 1 }), null);
  assert.equal(pick(19, { actions })?.id, "classmate-walk");
  assert.equal(pick(19, { actions, roll: key => key === "story" ? 0.9 : 0 })?.id, "classmate-office");
});

test("四条分支各自接续，存档不能只靠标题或周数冒出另一段往事", () => {
  const visited = new Set();
  for (const action of [walk, office]) {
    const first = pick(20, { actions: [action] });
    for (const choice of first.choices) {
      const history = choose(first, choice);
      const [tag, dated] = history.tags;
      const target = catalog.find(event => event.trigger.requiredTags?.includes(tag));
      assert.ok(target, choice.id);
      assert.equal(pick(22, { ...history, actions: [walk, office] }), null);
      for (const tags of [[tag], [dated], [tag, `tag-week:${tag}:NaN`], [tag, `tag-week:${tag}:24`]]) {
        assert.equal(pick(23, { ...history, tags }), null);
      }
      const next = pick(23, { ...JSON.parse(JSON.stringify(history)), actions: [walk, office] });
      assert.equal(next.id, target.id);
      assert.deepEqual(next.body, target.body);
      assert.deepEqual(next.choices, target.choices);
      assert.equal(next.trigger.earliestWeek, 23);
      assert.equal(next.trigger.latestWeek, 23);
      visited.add(next.id);
      assert.equal(pick(26, { ...history, resolved: [...history.resolved, next.id] }), null);
      assert.equal(pick(32, history), null);
      const openingEcho = classmateStoryEpilogue(history.tags);
      assert.equal(openingEcho.length, 1);
      for (const answer of next.choices) {
        const tags = [...history.tags, ...choose(next, answer).tags];
        const echo = classmateStoryEpilogue(tags);
        assert.equal(echo.length, 1);
        assert.notDeepEqual(echo, openingEcho);
        assert.deepEqual(classmateStoryEpilogue([...tags, tag]), echo);
      }
    }
  }
  assert.equal(visited.size, 4);
});

test("寒暑假只接班群小事，开学若还来得及才接旧事，高三不追补", () => {
  const actions = [walk, office];
  const first = pick(24, { actions });
  const history = choose(first, first.choices[0]);
  assert.equal(pick(8, { actions, returningSince: 2, resolved: [] }), null);
  assert.equal(pick(56, { firstSchoolWeek: undefined, actions, returningSince: 54, resolved: [] }), null);
  const holiday = pick(28, { ...history, actions });
  assert.equal(holiday.id, "classmate-sheet");
  assert.equal(pick(56, { actions, returningSince: 54, resolved: [] })?.id, holiday.id);
  for (const week of [28, 31, 54, 61, 81, 84, 106, 113]) {
    assert.equal(pick(week, { actions })?.id, holiday.id);
    assert.equal(pick(week, { actions, resolved: [...returning, holiday.id] }), null);
  }
  const during = choose(holiday, holiday.choices[0]);
  assert.equal(pick(32, { resolved: [...during.resolved, first.id], tags: [...history.tags, ...during.tags] })?.id, "classmate-chess");
  assert.equal(pick(106, { returningSince: 106, actions, resolved: [] }), null);
  assert.equal(pick(108, { returningSince: 106, actions, resolved: [] })?.id, holiday.id);
  assert.equal(pick(113, { returningSince: 111, actions, resolved: [] })?.id, holiday.id);
  assert.equal(pick(114, { actions }), null);
});

test("归档、选择、结果和后日谈互不顶替，小事件不直接加考试能力或竞赛关系", () => {
  const choices = catalog.flatMap(event => event.choices);
  assert.equal(catalog.length, 7);
  assert.deepEqual(classmateStoryEpilogue([]), []);
  for (const event of catalog) {
    assert.equal(event.archive.category, "常规校园");
    assert.ok(event.archive.timingNote && event.archive.clusterKey && event.archive.group);
    assert.ok(event.lowSanOptional && event.concealConsequences && event.choices.length >= 2);
  }
  for (const choice of choices) {
    assert.equal(choice.preview, "");
    assert.equal(classmateStoryEpilogue(choice.effects.tags).length, 1);
    for (const key of ["coachFavor", "peerFavor", "academics", "module1", "module2", "module3", "module4", "experiment"]) {
      assert.equal(choice.effects[key], undefined);
    }
  }
  for (const values of [
    catalog.map(event => event.id),
    catalog.map(event => event.archive.clusterKey + "/" + (event.archive.variantKey ?? "")),
    choices.map(choice => choice.id),
    choices.map(choice => choice.result),
    choices.map(choice => choice.effects.tags[0]),
    choices.map(choice => classmateStoryEpilogue(choice.effects.tags)[0]),
  ]) assert.equal(new Set(values).size, values.length);
});
