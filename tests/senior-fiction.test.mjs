import assert from "node:assert/strict";
import test from "node:test";
import {
  advancePostCareer, createPostCareer, getPostScene, normalizePostCareerSave, postCareerDeveloperCatalog,
} from "../app/post-career.ts";
import { drawSeniorThread, seniorEcho, seniorFictionCatalog, seniorScene } from "../app/senior-fiction.ts";
import { deskEcho } from "../app/treasure-stories.ts";
import { loadGameEngine } from "./load-game-engine.mjs";

const base = {
  seed: "senior-school", name: "试读", originId: "ordinary", originAcademic: 73,
  retired: true, retiredWeek: 103, academics: 220, reasoning: 58, biologyMastery: 53,
  experiment: 34, san: 73, mindset: 65, social: 49, familySupport: 57, coachFavor: 28, peerFavor: 43,
  nationalRank: null,
};
const stages = ["first-review", "application", "admission"];
const catalog = seniorFictionCatalog();

function play(input, branch = 0, customize) {
  let state = createPostCareer(input);
  const choices = [];
  const seen = [];
  for (let n = 0; n < 50 && state.stage !== "ending"; n++) {
    const scene = getPostScene(state, input, customize);
    const isSerial = scene.choices[0]?.id.startsWith("senior-story-");
    if (!isSerial) {
      const button = scene.choices.find(({ id }) => id === "apply-regular") ?? scene.choices[0];
      assert.ok(button, state.stage);
      state = advancePostCareer(state, button.id, input, customize);
      continue;
    }
    const index = choices.length;
    const chapter = seniorScene(input.seniorThread, state.stage, choices);
    const shown = customize ? customize(chapter) : chapter;
    const pick = (branch >> index) & 1;
    const choice = shown.choices[pick];
    assert.equal(state.stage, stages[index]);
    assert.ok(catalog.some(event => event.id === chapter.id));
    assert.equal(scene.title, shown.title);
    assert.equal(scene.lead, shown.body[0]);
    assert.equal(scene.detail, shown.body.slice(1).join("\n\n"));
    assert.equal(scene.choices[pick].title, choice.title);
    assert.equal(scene.choices[pick].id, choice.id);
    assert.equal(scene.choices[pick].hint, "");
    for (const stale of ["apply-regular", "senior-story-invalid", ...choices]) {
      assert.equal(advancePostCareer(state, stale, input, customize), state);
    }
    const next = advancePostCareer(state, choice.id, input, customize);
    assert.equal(next.stage, state.stage);
    assert.equal(next.lastResult, choice.result);
    assert.equal(next.history.at(-1), choice.result);
    for (const key of ["san", "mindset", "social"]) {
      const expected = Math.min(100, state[key] + (choice.effects[key] ?? 0));
      assert.equal(next[key], Math.round(expected * 10) / 10);
    }
    choices.push(choice.id);
    seen.push(chapter.id);
    assert.deepEqual(next.seniorChoices, choices);
    for (const button of scene.choices) {
      assert.equal(advancePostCareer(next, button.id, input, customize), next);
    }
    state = normalizePostCareerSave(JSON.parse(JSON.stringify(next)));
  }
  assert.equal(state.stage, "ending");
  assert.ok(state.admission?.school);
  assert.ok(state.gaokao?.total);
  assert.equal(state.ending.body, state.admission.letter);
  return { state, choices, seen };
}

test("高三两条支线：十个场景全部归档，16 条路径经高考、查分、录取进入真实后日谈", () => {
  const all = postCareerDeveloperCatalog().filter(event => event.id.startsWith("senior-story-"));
  assert.equal(all.length, 10);
  assert.deepEqual(all.map(event => event.id).sort(), catalog.map(event => event.id).sort());
  const seen = new Set();
  const endings = new Set();
  for (const seniorThread of ["spare", "clock"]) {
    for (let branch = 0; branch < 8; branch++) {
      const result = play({ ...base, seniorThread }, branch);
      assert.equal(result.choices.length, 3);
      result.seen.forEach(entry => seen.add(entry));
      const echo = seniorEcho(seniorThread, result.choices);
      assert.ok(echo);
      endings.add(echo);
      assert.equal(result.state.ending.epilogueParagraphs.filter(text => text === echo).length, 1);
    }
  }
  assert.equal(seen.size, 10);
  assert.equal(endings.size, 8);
});

test("排戏与恋爱插入同一局，逐步读档仍能走完原来三章，后日谈各出现一次", () => {
  for (const seniorThread of ["spare", "clock"]) {
    const original = play({ ...base, seniorThread });
    const input = {
      ...base, seniorThread, lifeTags: ["treasure:faust-reader"],
      relationships: [{ id: "rival-xu", name: "小满", personalityKey: "warm", route: "dating",
        bond: 65, trust: 70, conflict: 5 }],
    };
    let state = createPostCareer(input);
    const played = [];
    for (let n = 0; n < 50 && state.stage !== "ending"; n++) {
      const scene = getPostScene(state, input);
      const pick = scene.choices.find(({ id }) => id === "apply-regular") ?? scene.choices[0];
      assert.ok(pick, state.stage);
      if (/^(senior-story-|desk-faust-|couple-senior-)/.test(pick.id)) played.push(pick.id);
      state = normalizePostCareerSave(JSON.parse(JSON.stringify(advancePostCareer(state, pick.id, input))));
    }
    assert.equal(state.stage, "ending");
    assert.deepEqual(played.filter(id => id.startsWith("senior-story-")), original.choices);
    assert.equal(played.filter(id => id.startsWith("desk-faust-")).length, 1);
    assert.equal(played.filter(id => id.startsWith("couple-senior-")).length, 1);
    assert.deepEqual(state.seniorChoices, played);
    const rehearsal = deskEcho(input.lifeTags, played);
    assert.equal(rehearsal.length, 1);
    const story = seniorEcho(seniorThread, original.choices);
    assert.ok(story);
    for (const echo of [story, ...rehearsal]) {
      assert.equal(state.ending.epilogueParagraphs.filter(text => text === echo).length, 1);
    }
  }
});

test("已开始高三的旧存档不补抽，开局偏好仅改变抽中哪一条", () => {
  assert.equal(drawSeniorThread(0.5, []), "clock");
  assert.equal(drawSeniorThread(0.5, ["文艺青年"]), "spare");
  assert.equal(drawSeniorThread(0.97, ["文艺青年"]), undefined);
  const result = play(base);
  assert.deepEqual(result.choices, []);
  assert.equal(result.state.seniorChoices, undefined);
  const old = normalizePostCareerSave({ ...createPostCareer(base), stage: "first-review" });
  const stale = catalog[0].choices[0].id;
  assert.equal(advancePostCareer(old, stale, base), old);
  assert.equal(seniorScene(undefined, "first-review"), null);
  assert.equal(seniorEcho(undefined, [stale]), undefined);
});

test("健康优先；乱序、跨线、缺章、多点一次都不补发结局", () => {
  const input = { ...base, seniorThread: "spare" };
  const old = { ...createPostCareer(input), stage: "first-review", san: 24 };
  const first = seniorScene("spare", old.stage).choices[0].id;
  assert.ok(getPostScene(old, input).choices.every(choice => !choice.id.startsWith("senior-story-")));
  assert.equal(advancePostCareer(old, first, input), old);
  const { choices } = play(input);
  assert.equal(seniorScene("spare", "application", []), null);
  assert.equal(seniorScene("clock", "application", [first]), null);
  assert.equal(seniorScene("spare", "admission", [choices[0], choices[2]]), null);
  assert.equal(seniorEcho("spare", choices.slice(1)), undefined);
  assert.equal(seniorEcho("spare", [...choices, choices[2]]), undefined);
  assert.equal(seniorEcho("clock", choices), undefined);
});

test("编辑器定制正文、按钮及选择结果，三次存读档后分支与数值仍一致", () => {
  const { applyStoryTextOverride } = loadGameEngine();
  const overrides = Object.fromEntries(catalog.map(event => [event.id, {
    title: "改题：" + event.title,
    body: ["开场：" + event.id, "第二段原稿"],
    choices: Object.fromEntries(event.choices.map(choice => [choice.id, {
      title: "改选：" + choice.title, result: "改写：" + choice.id,
    }])),
  }]));
  const customize = event => applyStoryTextOverride(event, overrides);
  for (const seniorThread of ["clock", "spare"]) {
    const input = { ...base, seniorThread };
    const original = play(input, 5);
    const edited = play(input, 5, customize);
    assert.deepEqual(edited.choices, original.choices);
    assert.deepEqual(edited.state.gaokao, original.state.gaokao);
    assert.deepEqual(edited.state.admission, original.state.admission);
    for (const id of edited.choices) assert.ok(edited.state.history.includes("改写：" + id));
  }
});
