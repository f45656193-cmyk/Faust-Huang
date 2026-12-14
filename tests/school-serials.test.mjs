import assert from "node:assert/strict";
import test from "node:test";
import { schoolSerialCatalog, schoolSerialEpilogue, schoolSerialForWeek } from "../app/school-serials.ts";

const catalog = schoolSerialCatalog();
const roots = catalog.filter(scene => scene.archive.order === 1);

test("校服认领处：值班室补口袋用得上值班室里的物件，不靠学生带手机", () => {
  const scene = catalog.find(entry => entry.id === "school-serial-needle");
  const text = [...scene.body, ...scene.choices.map(option => option.result)].join("");
  assert.doesNotMatch(text, /手机/);
});

const visit = (overrides = {}) => schoolSerialForWeek({
  origin: "school", week: 12, firstSchoolWeek: 10, secondSchoolWeek: 62, firstExamWeek: 44, secondExamWeek: 96,
  term: 1, inClass: true, leave: false, offCampus: false, returned: false, actions: [], tags: [], resolved: [],
  roll: () => 0, ...overrides,
});

function played(event, option, week, previous = {}) {
  const [tag] = option.effects.tags;
  return {
    resolved: [...(previous.resolved ?? []), event.id],
    tags: [...(previous.tags ?? []), tag, "tag-week:" + tag + ":" + week],
  };
}

test("校内连载：每种开头、分支、收尾实走，归档与结局互相对应", () => {
  const seen = new Set();
  const tags = catalog.flatMap(scene => scene.choices.map(choice => choice.effects.tags[0]));
  assert.equal(tags.length, new Set(tags).size);
  assert.equal(roots.length, 4);
  for (const [index, root] of roots.entries()) {
    const first = visit({ roll: key => key === "visit" ? 0.19 : (index + 0.5) / roots.length });
    assert.equal(first.id, root.id);
    seen.add(first.id);
    for (const choice of first.choices) {
      const beginning = played(first, choice, 12);
      const middle = visit({ ...beginning, week: 19 });
      assert.equal(middle.archive.group, first.archive.group);
      assert.deepEqual(middle.trigger.requiredTags, choice.effects.tags);
      seen.add(middle.id);
      for (const option of middle.choices) {
        const state = played(middle, option, 19, beginning);
        const finale = visit({ ...state, week: 63, term: 3, returned: true, roll: () => 0.4 });
        const echo = schoolSerialEpilogue(state.tags);
        if (echo.length) {
          assert.equal(finale, null);
          continue;
        }
        assert.equal(finale.archive.order, 3);
        assert.equal(finale.archive.group, first.archive.group);
        assert.deepEqual(finale.trigger.requiredTags, option.effects.tags);
        seen.add(finale.id);
        for (const ending of finale.choices) {
          const end = played(finale, ending, 63, state);
          assert.equal(schoolSerialEpilogue(end.tags).length, 1);
          assert.equal(visit({ ...end, week: 85, term: 4 }), null);
        }
      }
    }
  }
  assert.equal(seen.size, catalog.length);
});

test("假期、停课、离校、考试周不抢剧情；缺少带周数的选择不续写", () => {
  const state = played(roots[0], roots[0].choices[0], 12);
  for (const overrides of [{ term: 0 }, { term: 5 }, { leave: true }, { offCampus: true }, { inClass: false }, { week: 44 }, { week: 96 }]) {
    assert.equal(visit({ week: 21, ...state, ...overrides }), null);
  }
  assert.equal(visit({ ...state, week: 14 }), null);
  assert.equal(visit({ ...state, week: 16, roll: () => 0.21 }), null);
  assert.equal(visit({ ...state, week: 17, roll: () => 0.21 }).archive.order, 2);
  assert.equal(visit({ ...state, week: 21, tags: state.tags.slice(0, 1), roll: () => 0.3 }), null);
  assert.equal(visit({ ...state, week: 21, tags: state.tags.slice(1), roll: () => 0.3 }), null);
});

test("长线隔学期回收，至多开两条，同一开篇不会再次抽到", () => {
  const first = played(roots[0], roots[0].choices[0], 11);
  const other = visit({ ...first, week: 14 });
  assert.notEqual(other.id, roots[0].id);
  const two = played(other, other.choices[0], 14, first);
  const middle = visit({ ...two, week: 17 });
  const both = played(middle, middle.choices[0], 17, two);
  const secondMiddle = visit({ ...both, week: 20 });
  const final = played(secondMiddle, secondMiddle.choices[1], 20, both);
  assert.equal(visit({ ...final, week: 27 }), null);
  assert.equal(visit({ ...final, week: 33, term: 2 }).archive.order, 3);
});
