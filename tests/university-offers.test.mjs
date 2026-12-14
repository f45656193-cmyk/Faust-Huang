import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadGameEngine } from "./load-game-engine.mjs";
import { createPostCareer, getPostScene, advancePostCareer, normalizePostCareerSave } from "../app/post-career.ts";

const player = {
  seed: "SPRING", name: "林", retired: true, retiredWeek: 65, originId: "county-school", originAcademic: 65,
  academics: 190, reasoning: 64, biologyMastery: 65, experiment: 36, san: 72, mindset: 68, social: 55,
  familySupport: 63, coachFavor: 15, peerFavor: 24, nationalRank: null, modules: [54, 50, 79, 48],
};
const initial = { ...createPostCareer(player), stage: "application", medalTier: "none" };
const score = { total: 671, provinceRank: 100, participants: 10000, subjects: initial.subjects };
const regular = { ...initial, stage: "admission", applicationRoute: "regular", gaokao: score };
const step = (s, id) => advancePostCareer(s, id, player);
const fill = (s, city, major) => step(step(s, "wish-city:" + city), "wish-major:" + major);

test("选定城市后，推荐专业跟随实际学习方向；位次够的考生可主动选特色学校", () => {
  const hangzhou = step(regular, "wish-city:杭州");
  const field = getPostScene(hangzhou, player);
  assert.deepEqual(field.form.schools, ["之江大学"]);
  assert.match(field.choices[0].hint, /之江大学 · 生态学/);
  assert.equal(step(hangzhou, "admission-open").admission.major, "生态学");
  const lab = { ...player, experiment: 88 };
  assert.match(getPostScene(hangzhou, lab).choices[0].hint, /生物工程/);
  assert.equal(advancePostCareer(hangzhou, "admission-open", lab).admission.major, "生物工程");
  const sea = fill(regular, "青岛", "海洋科学");
  assert.equal(step(sea, "admission-open").admission.school, "黄海海洋大学");
  assert.equal(step(sea, "wish-major:基础医学"), sea);
  assert.equal(step(sea, "wish-school:<script>"), sea);
});

test("同一批次只列可选学校，保送不会借强基的专业，填志愿不改变成绩", () => {
  const training = { ...initial, medalTier: "training-team" };
  const hangzhou = step(training, "wish-city:杭州");
  const medicine = step(hangzhou, "wish-major:基础医学");
  const available = getPostScene(medicine, player).choices;
  assert.ok(available.some(c => c.id === "apply-exception-east"));
  assert.ok(!available.some(c => c.id === "apply-recommend-east"));
  assert.equal(step(medicine, "apply-recommend-east"), medicine);
  assert.equal(step(regular, "wish-city:杭州").gaokao, regular.gaokao);
});

test("国集放弃保送走破格，面试和审核至少保留国金待遇", () => {
  const outcomes = ["training-team", "gold"].map(medalTier => {
    const s = { ...initial, medalTier, stage: "strong-interview", applicationRoute: "exceptional",
      applicationTarget: "east-c9", gaokao: { ...score, total: 596 } };
    const after = step(s, "interview-honest");
    return [after.strongResult.interview, step(after, "admission-open").admission.routeLabel];
  });
  assert.deepEqual(outcomes[0], outcomes[1]);
});

test("复交浙同档默认推荐按 4:4:5，选专业不会重复计算一所学校的权重", () => {
  const counts = {};
  for (let i = 0; i < 13000; i++) {
    const { school } = advancePostCareer(regular, "admission-open", { ...player, seed: "OFFER-" + i }).admission;
    counts[school] = (counts[school] ?? 0) + 1;
  }
  assert.deepEqual(Object.keys(counts).sort(), ["沪江大学", "海城交通大学", "之江大学"].sort());
  for (const [name, n] of Object.entries(counts)) assert.ok(Math.abs(n - (name === "之江大学" ? 5000 : 4000)) < 220, JSON.stringify(counts));
});

test("普通志愿按位次开放；院校、真实可选专业、城市可以改，不能绕过位次", () => {
  const wish = fill(regular, "杭州", "生态学");
  const end = step(normalizePostCareerSave(JSON.parse(JSON.stringify(wish))), "admission-open");
  assert.equal(end.admission.school, "之江大学");
  assert.equal(end.admission.major, "生态学");
  assert.equal(end.admission.city, "杭州");
  const other = step(step(wish, "wish-city:上海"), "wish-school:海城交通大学");
  assert.equal(step(other, "admission-open").admission.school, "海城交通大学");
  const low = { ...regular, gaokao: { ...score, provinceRank: 2800 } };
  assert.equal(step(low, "wish-school:之江大学"), low);
  assert.equal(step(low, "admission-open").admission.routeLabel, "普通本科志愿");
});

test("保送和破格先定校；体验高考不改保送，强基失败另按高考位次选", () => {
  const offer = step(fill({ ...initial, medalTier: "training-team" }, "杭州", "生态学"), "apply-recommend-east");
  assert.match(offer.lastResult, /之江大学.*生态学/);
  const pending = { ...offer, stage: "admission" };
  assert.equal(step(pending, "wish-city:上海"), pending);
  assert.equal(step({ ...pending, gaokao: score }, "admission-open").admission.school, "之江大学");
  const strong = step(fill({ ...initial, medalTier: "gold" }, "杭州", "生物育种科学"), "apply-exception-east");
  const ready = { ...strong, stage: "admission", gaokao: score, strongResult: { enteredInterview: true, interview: 91 } };
  const accepted = step(fill(ready, "上海", "生物医学科学"), "admission-open");
  assert.equal(accepted.admission.major, "生物育种科学");
  assert.equal(accepted.admission.school, "之江大学");
  const backup = step({ ...initial, applicationRoute: "ordinary-strong", applicationTarget: "east-c9", stage: "admission",
    gaokao: score, strongResult: { enteredInterview: false } }, "wish-school:沪江大学");
  assert.equal(step(backup, "admission-open").admission.school, "沪江大学");
  assert.equal(step(initial, "apply-recommend-east"), initial);
});

test("只在之江录取通知书下显示一次祝词，保留旧存档", () => {
  const { PostCareerScreen } = loadGameEngine();
  const render = state => renderToStaticMarkup(createElement(PostCareerScreen, {
    state, input: player, name: player.name, seed: player.seed, onAdvance() {}, onRestart() {}, onOpenSaves() {},
  }));
  const wish = fill(regular, "杭州", "生态学");
  const form = render(wish);
  assert.match(form, /<select/);
  assert.doesNotMatch(form, /欢迎报考浙江大学/);
  const end = step(wish, "admission-open");
  const html = render(end);
  assert.equal(html.split("欢迎报考浙江大学").length, 2);
  assert.match(html, /录取通知书[\s\S]*之江大学[\s\S]*欢迎报考浙江大学/);
  const other = step(step(regular, "wish-school:沪江大学"), "admission-open");
  assert.doesNotMatch(render(other), /欢迎报考浙江大学/);
  const legacy = { ...end, admission: { ...end.admission, city: undefined } };
  assert.match(render(normalizePostCareerSave(legacy)), /欢迎报考浙江大学/);
});
