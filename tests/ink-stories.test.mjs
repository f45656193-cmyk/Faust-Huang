import assert from "node:assert/strict";
import test from "node:test";
import { inkForWeek, inkCatalog, inkEpilogue, columnScene, columnEcho, storyImpressions } from "../app/ink-stories.ts";
import { advancePostCareer, createPostCareer, getPostScene, normalizePostCareerSave, postCareerDeveloperCatalog } from "../app/post-career.ts";
import { habitChoice } from "../app/temperament.ts";

function session() {
  const tags = [], resolved = [];
  function scene(week, inClass = true, roll = 0) {
    return inkForWeek({ week, inClass, secondSchoolWeek: 62, tags, resolved, roll: () => roll });
  }
  function take(week, key) {
    const item = scene(week);
    const choice = item.choices.find(c => c.id === item.id + "-" + key);
    assert.ok(choice);
    tags.push(...choice.effects.tags.flatMap(tag => [tag, "tag-week:" + tag + ":" + week]));
    resolved.push(item.id);
    return choice;
  }
  return { tags, scene, take };
}

test("迟到单上算入标点正好十二格，小馆子的委托不用上课看手机", () => {
  const slip = session().scene(17);
  const reason = slip.body.join("").match(/你写「([^」]+)」/)?.[1];
  assert.equal(Array.from(reason ?? "").length, 12);
  assert.doesNotMatch(columnScene.body.join(""), /手机|班群/);
});

test("迟到单有时就到此为止，原事件与真实时间缺一不可", () => {
  const { scene, take, tags } = session();
  assert.equal(scene(12, false), null);
  assert.equal(scene(12, true, 0.9), null);
  assert.equal(scene(62), null);
  take(12, "run");
  assert.equal(scene(13), null);
  assert.equal(scene(64), null);
  assert.deepEqual(storyImpressions(tags), []);
  assert.equal(inkEpilogue(tags), undefined);
  const other = session();
  other.take(12, "borrow");
  other.tags.splice(1);
  assert.equal(other.scene(50), null);
});

test("取材、动笔、跨年再选，作品和性格分别留下痕迹", () => {
  const collected = new Set(), echoes = new Set();
  for (const start of ["borrow", "list"]) for (const middle of ["told", "kept"]) {
    for (const end of middle === "told" ? ["print", "private"] : ["script", "draw"]) {
      const { scene, take, tags } = session();
      collected.add(scene(17).id);
      take(17, start);
      assert.equal(scene(21), null);
      assert.equal(scene(22, false), null);
      assert.equal(scene(22).id, start === "borrow" ? "ink-dryer" : "ink-sister");
      collected.add(scene(22).id);
      take(22, middle);
      assert.equal(scene(61), null);
      assert.equal(scene(62).id, middle === "told" ? "ink-page" : "ink-flip");
      collected.add(scene(62).id);
      const final = take(62, end);
      assert.equal(scene(68), null);
      assert.deepEqual(storyImpressions(tags), [end === "draw" ? "页边画手" : "文艺青年"]);
      echoes.add(inkEpilogue(tags));
      const before = { haste: 0.5, company: 0.5, sensitivity: 0.5 };
      assert.notEqual(habitChoice(before, final.id).company, before.company);
    }
  }
  assert.deepEqual(collected, new Set(inkCatalog().map(x => x.id)));
  assert.equal(echoes.size, 4);
});

test("文艺青年可以接下小馆子的委托，旧按钮不会推进考试，毕业只记得自己的选择", () => {
  const input = {
    seed: "closing-day", name: "试读", originId: "county-school", originAcademic: 73, retired: true,
    retiredWeek: 104, academics: 215, reasoning: 53, biologyMastery: 55, experiment: 32, san: 76, mindset: 65,
    social: 51, familySupport: 58, coachFavor: 31, peerFavor: 42, nationalRank: null,
    seniorThread: "clock", lifeTags: ["文艺青年", "ink:private", "letter:future-self"],
  };
  assert.ok(postCareerDeveloperCatalog().some(x => x.id === columnScene.id));
  for (const choice of columnScene.choices) {
    let state = createPostCareer(input), count = 0;
    for (let turns = 0; turns < 60 && !state.ending; turns++) {
      const scene = getPostScene(state, input);
      const isColumn = scene.title === columnScene.title;
      const next = isColumn ? choice.id : (scene.choices.find(c => c.id === "apply-regular") ?? scene.choices[0]).id;
      if (isColumn) {
        count++;
        assert.ok(state.futureLetterChoice);
        assert.notEqual(getPostScene(state, { ...input, lifeTags: ["页边画手"] }).title, scene.title);
      }
      state = advancePostCareer(state, next, input);
      if (isColumn) {
        state = normalizePostCareerSave(JSON.parse(JSON.stringify(state)));
        assert.equal(state.lastResult, choice.result);
        assert.equal(advancePostCareer(state, next, input), state);
      }
    }
    assert.equal(count, 1);
    assert.equal(state.seniorChoices.length, 3);
    assert.ok(state.ending.epilogueParagraphs.includes(columnEcho(choice.id)));
    assert.ok(state.ending.epilogueParagraphs.includes(inkEpilogue(input.lifeTags)));
  }
});
