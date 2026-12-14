import test from "node:test";
import assert from "node:assert/strict";
import { originSerialForWeek, originSerialEpilogue, originSerialCatalog } from "../app/origin-serials.ts";

const origins = ["coach-family", "top-scorer", "elite-school", "county-school", "wealthy-family"];
const catalog = originSerialCatalog();
const initial = origin => ({
  origin, firstSchoolWeek: 10, secondSchoolWeek: 62, firstExamWeek: 44, secondExamWeek: 97,
  inClass: true, offCampus: false, leave: false, returned: false,
  tags: ["origin:" + origin], actions: [], resolved: [], roll: () => 0,
});
const visit = (state, week, fields = {}) => originSerialForWeek({ ...state, week, ...fields });

test("县中找人和宣传片补录都有校内联络手段，不靠学生当场刷群或随身带手机", () => {
  for (const key of ["county-school-turn", "elite-school-branch-book", "elite-school-branch-water", "elite-school-turn"]) {
    const scene = catalog.find(e => e.id === "origin-serial-" + key);
    const text = [...scene.body, ...scene.choices.map(choice => choice.result)].join("");
    assert.doesNotMatch(text, /往年级群里一问|把脑袋和手机|把手机递给值班老师|对着手机喊/);
  }
});

test("五个出身各四幕，编辑器收全独立分支", () => {
  assert.equal(new Set(catalog.map(e => e.id)).size, 30);
  assert.equal(new Set(catalog.flatMap(e => e.choices.map(c => c.result))).size, 60);
  for (const e of catalog) {
    assert.equal(e.archive.category, "开局与路线");
    assert.equal(e.concealConsequences, true);
    assert.ok(e.choices.every(c => !c.preview && c.effects.tags.length === 1));
  }
});

for (const origin of origins) {
  test(origin + " 所有可选路线、时间间隔与片尾", () => {
    const scenes = new Set();
    const echoes = new Set();
    function walk(state, stage) {
      if (stage === 4) {
        assert.equal(visit(state, 82), null);
        const echo = originSerialEpilogue(state.tags);
        assert.equal(echo.length, 1);
        echoes.add(echo[0]);
        return;
      }
      assert.deepEqual(originSerialEpilogue(state.tags), []);
      const week = [10, 13, 34, 62][stage];
      const fields = {
        term: [1, 1, 2, 3][stage], returned: stage === 1, leave: stage > 1, inClass: stage < 2,
      };
      if (stage >= 2 && origin === "county-school") {
        assert.equal(visit(state, week, { ...fields, term: undefined }), null);
      }
      assert.equal(visit(state, week - 1, fields), null);
      assert.equal(visit(state, week, { ...fields, offCampus: true }), null);
      assert.equal(visit(state, week, { ...fields, roll: () => 0.99 }), null);
      const event = visit(state, week, fields);
      assert.equal(event.archive.order, stage + 1);
      assert.ok(event.trigger.requiredTags.every(tag => state.tags.includes(tag)));
      assert.equal(event.trigger.earliestWeek, week);
      assert.ok(catalog.some(entry => entry.id === event.id));
      scenes.add(event.id);
      const resolved = [...state.resolved, event.id];
      assert.equal(visit({ ...state, resolved }, week + 1), null);
      for (const choice of event.choices) {
        const [tag] = choice.effects.tags;
        const tags = [...state.tags, tag];
        assert.equal(visit({ ...state, tags, resolved }, 77), null);
        walk({ ...state, tags: [...tags, `tag-week:${tag}:${week}`], resolved }, stage + 1);
      }
    }
    walk(initial(origin), 0);
    assert.equal(scenes.size, 6);
    assert.equal(echoes.size, 4);
  });
}

test("停课和假期不开校园场，旧存档不补演开场", () => {
  const state = initial("elite-school");
  assert.equal(visit(state, 12, { leave: true }), null);
  assert.equal(visit(state, 12, { inClass: false }), null);
  assert.equal(visit(state, 12, { origin: "missing" }), null);
  for (const week of [38, 44, 62, 97, 119]) assert.equal(visit(state, week), null);
});
