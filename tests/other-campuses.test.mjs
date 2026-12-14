import assert from "node:assert/strict";
import test from "node:test";
import {
  advancePostCareer, createPostCareer, getPostScene, normalizePostCareerSave, postCareerDeveloperCatalog,
} from "../app/post-career.ts";
import { fileUK, receiveReplies } from "../app/other-campuses.ts";

const player = {
  originId: "wealthy-family", seed: "CAMPUS-3", name: "小张", retired: true, retiredWeek: 10,
  regularSchoolCompleted: true, originAcademic: 94, academics: 660, reasoning: 90,
  biologyMastery: 80, experiment: 70, san: 95, mindset: 90, social: 75, familySupport: 90,
  coachFavor: 40, peerFavor: 40, nationalRank: null, lifeTags: ["horizon:talk"],
};

// Start in the normal post-career entry point, with no hand-authored offers or scores.
function play(input, decisions, until = "ending") {
  let state = createPostCareer(input);
  const seen = [];
  for (let i = 0; i < 45 && state.stage !== until; i++) {
    const { choices } = getPostScene(state, input);
    const wanted = decisions[state.stage] ?? choices[0]?.id;
    assert.ok(choices.some(c => c.id === wanted), state.stage + " lacks " + wanted);
    seen.push(state.stage);
    state = advancePostCareer(state, wanted, input);
    if (state.stage.startsWith("horizon-")) {
      const restored = normalizePostCareerSave(JSON.parse(JSON.stringify(state)));
      assert.deepEqual(getPostScene(restored, input), getPostScene(state, input));
      state = restored;
    }
  }
  assert.equal(state.stage, until);
  return { state, seen };
}

const triple = {
  "first-review": "horizon-uk", "horizon-draft": "horizon-language", application: "horizon-plan",
  "horizon-plans": "horizon-several", "horizon-hk-answer": "horizon-pass-hk", "horizon-compare": "horizon-go",
};

test("香港确认即定校，不提前揭晓内地录取；面试考察个人经历，低分不保进面", () => {
  const { state: reply, seen } = play(player, triple, "horizon-hk-answer");
  assert.ok(seen.indexOf("admission") < seen.indexOf("horizon-interview"));
  assert.equal(reply.admission, undefined);
  assert.equal(reply.horizon.domestic, undefined);
  assert.doesNotMatch(getPostScene(reply, player).detail, /莲岛大学|榆河大学/);
  assert.equal(advancePostCareer(reply, "horizon-hold-mo", player), reply);
  const hk = advancePostCareer(reply, "horizon-accept-hk", player);
  assert.equal(hk.stage, "ending");
  assert.equal(hk.admission.city, "香港");
  assert.match(hk.admission.letter, /生态与生物多样性/);
  assert.match(hk.ending.closingScene, /签回确认书/);
  assert.match(hk.ending.epilogue, /泥滩/);
  assert.equal(hk.horizon.domestic, undefined);

  const { state } = play(player, triple, "admission");
  const low = { ...state, gaokao: { ...state.gaokao, total: 540, subjects: { ...state.gaokao.subjects, 英语: 105 } } };
  const refused = advancePostCareer(low, "admission-open", player);
  assert.equal(refused.stage, "horizon-hk-answer");
  assert.ok(refused.horizon.replies.every(r => r.due === undefined));
  assert.equal(advancePostCareer(refused, "horizon-accept-hk", player), refused);
  const waiting = advancePostCareer(refused, "horizon-pass-hk", player);
  assert.deepEqual(getPostScene(waiting, player).choices.map(c => c.id), ["horizon-pass"]);
  assert.match(advancePostCareer(waiting, "horizon-pass", player).admission.routeLabel, /普通/);
});

test("澳门和英国按时留位才能比选，放弃后不能反选，内地与境外通知书互斥", () => {
  for (const [id, city, memory] of [["mo", "澳门", /晾衣夹/], ["uk", "英国·莱斯特", /平底锅/]]) {
    const { state, seen } = play(player, { ...triple, "horizon-hold": "horizon-hold-" + id }, "horizon-compare");
    assert.deepEqual(state.horizon.applications, ["hk", "mo", "uk"]);
    assert.ok(!seen.includes("horizon-aid"), "家庭预算足够，不必申请补助");
    assert.equal(state.admission, undefined);
    const overseas = advancePostCareer(state, "horizon-go", player);
    const domestic = advancePostCareer(state, "horizon-stay", player);
    assert.equal(overseas.admission.city, city);
    assert.match(overseas.ending.epilogue, memory);
    assert.deepEqual(domestic.admission, state.horizon.domestic);
    assert.match(domestic.ending.epilogue, /退位回执/);
    assert.equal(advancePostCareer(domestic, "horizon-go", player), domestic);
    assert.deepEqual(domestic.gaokao, overseas.gaokao);
  }
});

test("升学预算只看家境与本局积蓄，改变父母的竞赛支持度不影响预算", () => {
  const budgets = {};
  for (const originId of ["wealthy-family", "county-school", "elite-school", "coach-family", "top-scorer"]) {
    const p = { ...player, originId };
    const { state } = play(p, {}, "application");
    const budgetAt = familySupport => advancePostCareer(
      { ...state, familySupport }, "horizon-plan", { ...p, familySupport },
    ).horizon.budget;
    budgets[originId] = budgetAt(50);
    assert.equal(budgetAt(0), budgets[originId]);
    assert.equal(budgetAt(100), budgets[originId]);
  }
  assert.ok(budgets["wealthy-family"] > budgets["county-school"]);
});

test("五种开局都能申请，县中可以靠奖助赴英，收到录取也可能凑不齐费用", () => {
  for (const originId of ["wealthy-family", "county-school", "elite-school", "coach-family", "top-scorer"]) {
    const p = { ...player, originId, lifeTags: [] };
    const { state } = play(p, { application: "horizon-plan" }, "horizon-plans");
    const options = getPostScene(state, p).choices.map(c => c.id);
    assert.ok(options.includes("horizon-mo") && options.includes("horizon-hk"));
    assert.equal(options.includes("horizon-several"), originId === "wealthy-family");
    assert.equal(advancePostCareer(state, "horizon-uk-only", p), state);
    if (originId !== "wealthy-family") assert.equal(advancePostCareer(state, "horizon-several", p), state);
    const { state: admitted } = play(p, { application: "horizon-plan", "horizon-plans": "horizon-mo",
      "horizon-hold": "horizon-hold-mo", "horizon-compare": "horizon-go" });
    assert.equal(admitted.admission.city, "澳门");
  }
  const county = { ...player, originId: "county-school", lifeTags: ["horizon:aid"] };
  const uk = { ...triple, "horizon-plans": "horizon-uk-only", "horizon-aid": "horizon-fund" };
  const { state: gap } = play(county, uk, "horizon-hold");
  assert.match(getPostScene(gap, county).detail, /还差/);
  assert.equal(advancePostCareer(gap, "horizon-hold-uk", county), gap);
  assert.match(advancePostCareer(gap, "horizon-pass", county).ending.epilogue, /凑不齐/);
  const { state: funded } = play({ ...county, seed: "CAMPUS-21" }, { ...uk, "horizon-hold": "horizon-hold-uk" });
  assert.match(funded.horizon.replies[0].note, /免学费，校友补助/);
  assert.ok(funded.horizon.replies[0].due <= funded.horizon.budget);
  assert.equal(funded.admission.city, "英国·莱斯特");
});

test("文书、口语与主动争取资助分别影响审理、语言证明与到手资助，校内英语不能替代语言证明", () => {
  const base = createPostCareer(player);
  const state = { ...base, subjects: { ...base.subjects, 英语: 110, 化学: 75, 生物: 75 },
    gaokao: { total: 703, subjects: { 英语: 140, 化学: 95, 生物: 98 } },
    horizon: { uk: "language", applications: ["uk"], budget: 8, conditional: true, requestedAid: true } };
  const p = { ...player, originId: "top-scorer", lifeTags: [] };
  assert.equal(fileUK(p, state, "language", () => 0.7).conditional, false);
  assert.equal(fileUK({ ...p, lifeTags: ["horizon:writing"] }, state, "language", () => 0.7).conditional, true);
  const result = (lifeTags, language) => receiveReplies(state, { ...p, lifeTags },
    key => ({ language, award: 0.1, alumni: 0.4 })[key]).horizon.replies[0];
  assert.match(result([], 0.6).note, /语言考试/);
  assert.equal(result(["horizon:talk"], 0.6).due, 13);
  assert.equal(result(["horizon:aid"], 0.2).due, 8);
  assert.equal(result([], 0.2).due, 13);
});

test("旧档不强插申请；放弃英国可回原路线；编辑器七章与秋季入口可改，低 SAN 暂停优先", () => {
  const { state, seen } = play(player, { application: "apply-regular" });
  assert.ok(seen.every(step => !step.startsWith("horizon-")));
  assert.equal(state.horizon, undefined);
  const { state: spring } = play(player, triple, "application");
  const ordinary = advancePostCareer(spring, "apply-ordinary-east", player);
  assert.equal(ordinary.horizon, undefined);
  assert.equal(ordinary.applicationRoute, "ordinary-strong");
  const catalog = postCareerDeveloperCatalog();
  const chapters = catalog.filter(e => e.id.startsWith("post-horizon-"));
  assert.equal(new Set(chapters.map(e => e.archive.clusterKey)).size, 7);
  const plans = advancePostCareer(spring, "horizon-plan", player);
  const familyScenes = ["anxious", "results", "longterm", "open"].map(familyProfileKey => {
    const scene = getPostScene(plans, { ...player, familyProfileKey });
    const inEditor = chapters.find(e => e.archive.variantKey === familyProfileKey);
    assert.equal(scene.lead, inEditor.body[0]);
    return scene.lead;
  });
  assert.equal(new Set(familyScenes).size, 4);
  const edit = e => ({ ...e, choices: e.choices.map(c => ({ ...c, title: "新选项", result: "新的结果" })) });
  const { state: first } = play(player, {}, "first-review");
  assert.equal(getPostScene(first, player, edit).choices.at(-1).title, "新选项");
  const draft = advancePostCareer(first, "horizon-uk", player, edit);
  assert.equal(draft.lastResult, "新的结果");
  assert.equal(advancePostCareer(draft, "horizon-back", player, edit).stage, "first-review");
  assert.equal(advancePostCareer(draft, "horizon-writing", player, edit).lastResult, "新的结果");
  const paused = { ...draft, san: 0 };
  assert.equal(advancePostCareer(paused, "horizon-writing", player), paused);
  assert.ok(!getPostScene(paused, player).choices.some(c => c.id.startsWith("horizon-")));
});

test("听读、口语写作和文书三个方向各结算一次雅思总分，重绘和读档不重考", () => {
  const { state: draft } = play(player, triple, "horizon-draft");
  for (const id of ["horizon-language", "horizon-speaking", "horizon-writing"]) {
    assert.ok(getPostScene(draft, player).choices.some(c => c.id === id), id);
    const next = advancePostCareer(draft, id, player);
    const score = next.horizon.ielts;
    assert.ok(Number.isInteger(score * 2) && score >= 0 && score <= 9, id);
    assert.match(next.lastResult, /雅思|IELTS/i);
    assert.ok(next.lastResult.match(/\d+(?:\.\d+)?/g)?.map(Number).includes(score), next.lastResult);
    const restored = normalizePostCareerSave(JSON.parse(JSON.stringify(next)));
    assert.equal(restored.lastResult, next.lastResult);
    assert.deepEqual(getPostScene(restored, player), getPostScene(next, player));
    assert.equal(advancePostCareer(restored, id, player), restored);
    assert.equal(restored.horizon.ielts, score);
  }
});

test("英国按已保存的雅思总分区分 6 和 6.5，不重抽语言结果，也不影响港澳", () => {
  const { state } = play(player, triple, "admission");
  const repliesAt = ielts => receiveReplies({ ...state, horizon: { ...state.horizon, ielts } }, player, key => {
    assert.notEqual(key, "language", "已出分，不应再判一次语言");
    return 0.5;
  }, "horizon-map").horizon.replies;
  const below = repliesAt(6);
  const met = repliesAt(6.5);
  assert.equal(below.find(r => r.place === "uk").due, undefined);
  assert.ok(Number.isFinite(met.find(r => r.place === "uk").due));
  for (const place of ["hk", "mo"]) {
    const offer = below.find(r => r.place === place);
    assert.ok(offer);
    assert.deepEqual(met.find(r => r.place === place), offer);
  }
});
