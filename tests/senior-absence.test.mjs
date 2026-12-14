import test from "node:test";
import assert from "node:assert/strict";
import {
  advancePostCareer, createPostCareer, getPostScene, normalizePostCareerSave, postCareerDeveloperCatalog,
} from "../app/post-career.ts";

const input = {
  seed: "senior-absence", name: "同学", originId: "ordinary", originAcademic: 76, retired: false,
  regularSchoolCompleted: true, retiredWeek: 104, academics: 550, reasoning: 75, biologyMastery: 77,
  experiment: 71, san: 66, mindset: 61, social: 56, familySupport: 60, coachFavor: 65, peerFavor: 55,
  nationalRank: 17, nationalMedal: "金牌",
};
const reload = state => normalizePostCareerSave(JSON.parse(JSON.stringify(state)));
const absent = { ...input, seniorMidtermAbsent: true };
const missed = { ...input, selectionAbsent: true };

test("正常升入高三不写成退赛，未进国赛时也不虚构名次", () => {
  for (const regularSchoolCompleted of [true, false]) {
    for (const nationalRank of [17, null]) {
      const context = { ...input, regularSchoolCompleted, nationalRank };
      const state = createPostCareer(context);
      const words = JSON.stringify([state.history, getPostScene(state, context)]);
      assert.doesNotMatch(words, /退赛|第—名/);
      if (!nationalRank) assert.doesNotMatch(words, /全国决赛|全国第|国赛/);
    }
  }
});

test("缺考期中仍能先拆信、再接专栏，回到缺考后的课堂；普通期中不受选拔缺席影响", () => {
  const context = { ...absent, lifeTags: ["letter:future-self", "文艺青年"] };
  let state = { ...createPostCareer(context), stage: "midterm" };
  assert.match(getPostScene(state, missed).title, /答题卡/);
  for (const pattern of [/^letter-future-/, /^ink-column-/]) {
    const id = getPostScene(state, context).choices[0].id;
    assert.match(id, pattern);
    state = reload(advancePostCareer(state, id, context));
    assert.equal(state.stage, "midterm");
    assert.equal(advancePostCareer(state, id, context), state);
  }
  assert.match(getPostScene(state, context).kicker, /缺考/);
  assert.equal(advancePostCareer(state, "midterm-talk", context).stage, "family-midterm");
});

test("期中缺考后的三种选择与四家各三种反应，沿用正常阶段的数值和后续去向", () => {
  const titles = new Set();
  const start = { ...createPostCareer(input), stage: "midterm" };
  const scene = getPostScene(start, absent);
  assert.equal(scene.choices.length, 3);
  const stats = state => ({ ...state, history: undefined, lastResult: undefined });
  for (const choice of scene.choices) {
    const mid = advancePostCareer(start, choice.id, absent);
    assert.equal(mid.stage, "family-midterm");
    assert.deepEqual(stats(mid), stats(advancePostCareer(start, choice.id, input)));
    for (const familyProfileKey of ["anxious", "results", "longterm", "open"]) {
      const context = { ...absent, familyProfileKey };
      const family = getPostScene(mid, context);
      titles.add(family.title);
      assert.equal(family.choices.length, 3);
      for (const response of family.choices) {
        const next = advancePostCareer(mid, response.id, context);
        assert.equal(next.stage, "selection-experiment");
        assert.deepEqual(stats(next), stats(advancePostCareer(mid, response.id, { ...input, familyProfileKey })));
        assert.doesNotMatch(JSON.stringify([scene, mid.lastResult, family, next.lastResult]), /答题卡|成绩单|名次|排名|分数/);
      }
    }
  }
  assert.equal(titles.size, 4);
});

for (const theory of [true, false]) {
  test(`${theory ? "理论" : "实验"}缺席不模拟成绩、不丢已有成绩和保送，也不误写成参赛后落选`, () => {
    const start = { ...createPostCareer(input), stage: "selection-theory" };
    const written = advancePostCareer(start, "selection-theory-balance", input);
    const before = theory ? start : { ...written, stage: "selection-experiment" };
    const scene = getPostScene(before, missed);
    assert.match(scene.kicker, /缺考/);
    assert.equal(scene.choices.length, 1);
    assert.equal(advancePostCareer(before, getPostScene(before, absent).choices[0].id, missed), before);
    let state = reload(advancePostCareer(before, scene.choices[0].id, missed));
    assert.deepEqual(state.nationalSelection, { ...before.nationalSelection, eligible: false });
    assert.deepEqual(state.subjects, before.subjects);
    assert.equal(state.san, before.san);
    assert.equal(state.medalTier, "training-team");
    if (theory) {
      assert.equal(state.stage, "midterm");
      state = advancePostCareer(state, "midterm-review", absent);
      state = advancePostCareer(state, "family-results-cost", absent);
    }
    assert.equal(state.stage, "mock1");
    state = advancePostCareer(state, "mock1-recover", input);
    state = advancePostCareer(state, "apply-recommend-east", input);
    assert.equal(state.stage, "recommendation-choice");
    state = advancePostCareer(state, "recommendation-focus-team", input);
    state = advancePostCareer(state, "admission-open", input);
    assert.equal(state.admission.routeLabel, "国家集训队保送");
    assert.doesNotMatch(JSON.stringify(state.ending), /换台时画的号码|名单里没有你的名字/);
  });
}

test("缺考各版本在编辑器单独归档，修改能传到选项和结算", () => {
  const catalog = postCareerDeveloperCatalog().filter(e => e.id.startsWith("post-career-editor-") && e.archive?.variantKey?.startsWith("absent"));
  assert.equal(new Set(catalog.map(e => e.id)).size, 7);
  for (const entry of catalog) {
    const stage = entry.archive.clusterKey.slice("post-career-".length);
    const familyProfileKey = stage === "family-midterm" ? entry.archive.variantKey.slice("absent-".length) : "results";
    const context = { ...missed, seniorMidtermAbsent: true, familyProfileKey };
    const state = { ...createPostCareer(context), stage };
    const edit = event => event.id === entry.id ? {
      ...event, choices: event.choices.map(c => ({ ...c, title: "测试选择", result: "测试结果" })),
    } : event;
    const [choice] = getPostScene(state, context, edit).choices;
    assert.equal(choice.title, "测试选择");
    assert.equal(advancePostCareer(state, choice.id, context, edit).lastResult, "测试结果");
  }
});
