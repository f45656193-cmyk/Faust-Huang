import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  advancePostCareer,
  createPostCareer,
  getPostScene,
  INTERNATIONAL_PARTICIPANTS,
  normalizePostCareerSave,
  postCareerDeveloperCatalog,
  postCareerStoryMotion,
} from "../app/post-career.ts";
import { loadGameEngine } from "./load-game-engine.mjs";

function input(seed, overrides = {}) {
  return {
    seed,
    name: "测试选手",
    originId: "elite-school",
    originAcademic: 82,
    retiredWeek: 72,
    retired: true,
    retirementLabel: "回到常规课堂",
    academics: 260,
    reasoning: 52,
    biologyMastery: 58,
    experiment: 35,
    san: 66,
    mindset: 62,
    social: 52,
    familySupport: 58,
    coachFavor: 2,
    peerFavor: 30,
    nationalRank: null,
    ...overrides,
  };
}

test("高考前夜、查分与录取的动效跟随实际选择结果，无重复内容或动效按钮", () => {
  const context = input("POST-MOTION");
  const { PostCareerScreen } = loadGameEngine();
  const initial = createPostCareer(context);
  const render = (state) => renderToStaticMarkup(createElement(PostCareerScreen, {
    state, input: context, seed: context.seed, name: context.name, onAdvance() {}, onRestart() {}, onOpenSaves() {},
  }));
  const before = { ...initial, stage: "gaokao-eve" };
  const eve = render(before);
  assert.match(eve, /<p class="post-scene-lead">[^<]+<\/p>/);
  assert.doesNotMatch(eve, /story-fade-in|显示全文/);
  const advance = (state) => advancePostCareer(state, getPostScene(state, context).choices[0].id, context);
  const exam = advance(before);
  assert.equal(exam.lastResultMotion, "typewriter");
  assert.match(render(exam), /class="post-result"/);
  const released = advance(exam);
  assert.equal(released.stage, "score-release");
  assert.equal(released.lastResultMotion, undefined);
  const results = render(released);
  assert.match(results, /class="post-scene-lead story-fade-in"/);
  assert.doesNotMatch(results, /显示全文/);
  const afterScore = advance({ ...released, resumeStage: "admission" });
  assert.equal(afterScore.stage, "admission");
  assert.equal(afterScore.lastResultMotion, "fade");
  assert.match(render(afterScore), /class="post-result"><span>上一阶段<\/span><p class="story-fade-in">/);
  const ending = advance(afterScore);
  assert.equal(ending.stage, "ending");
  assert.match(render(ending), /class="admission-letter story-fade-in"/);
  assert.doesNotMatch(render(ending), /class="post-result"/);
  const afterSelected = advance({ ...afterScore, nationalSelection: { ...afterScore.nationalSelection, selected: true } });
  assert.equal(afterSelected.stage, "international");
  assert.equal(afterSelected.lastResultMotion, "fade");
  assert.match(render(afterSelected), /class="post-result"><span>上一阶段<\/span><p class="story-fade-in">/);
});

test("高三补拆未来信沿用周事件淡入，拆完回到同一阶段仍播放结果", () => {
  const context = input("POST-LETTER-MOTION", { lifeTags: ["letter:future-self"] });
  const before = { ...createPostCareer(context), stage: "midterm" };
  assert.equal(postCareerStoryMotion(before, context), "fade");
  const choice = getPostScene(before, context).choices[0];
  const after = advancePostCareer(before, choice.id, context);
  assert.equal(after.stage, "midterm");
  assert.equal(after.lastResultMotion, "fade");
  assert.equal(postCareerStoryMotion(after, context), "none");
  assert.equal(advancePostCareer(after, choice.id, context), after);
});

test("退学由玩家先决定，回执三项收下通往同一结局", () => {
  const context = input("DROPOUT-RECEIPT");
  const before = { ...createPostCareer(context), stage: "withdrawal" };
  assert(getPostScene(before, context).choices.some(({ id }) => id === "withdrawal-leave"));
  const receipt = advancePostCareer(before, "withdrawal-dropout", context);
  assert.equal(receipt.stage, "dropout-receipt");
  const choices = getPostScene(receipt, context).choices;
  assert.deepEqual(choices.map(({ title }) => title), ["收下", "收下", "收下"]);
  const endings = choices.map(({ id }) => advancePostCareer(receipt, id, context));
  assert(endings.every(({ stage }) => stage === "ending"));
  assert.deepEqual(endings[0], endings[1]);
  assert.deepEqual(endings[1], endings[2]);
  assert.equal(endings[0].ending.body, receipt.ending.body);
  assert.equal(advancePostCareer(receipt, "withdrawal-dropout", context), receipt);
});

function selectChoice(state, scene, strategy) {
  const preferred = {
    bridge: strategy === "weak" ? "bridge-life" : "bridge-steady",
    return: strategy === "weak" ? "return-rest" : "return-plan",
    "first-review":
      strategy === "strong-focus" ? "review-science" : "review-balanced",
    "selection-theory": "selection-theory-balance",
    midterm: strategy === "weak" ? "midterm-talk" : "midterm-review",
    "selection-experiment": "selection-exp-balance",
    mock1: strategy === "regular" ? "mock1-steady" : "mock1-strong",
    application:
      strategy === "recommend"
        ? "apply-recommend-east"
        : strategy === "exception"
          ? "apply-exception-east"
          : strategy === "regular"
            ? "apply-regular"
            : "apply-ordinary-985",
    "recommendation-choice": "recommendation-focus-team",
    "second-review":
      strategy === "weak" ? "second-health" : "second-strong",
    mock2: strategy === "weak" ? "mock2-accept" : "mock2-calm",
    gaokao: "gaokao-enter",
    "strong-written": "written-normal",
    "strong-interview": "interview-honest",
    admission: "admission-open",
    international: "international-compete",
    crisis: "crisis-leave",
    withdrawal: "withdrawal-leave",
  };
  return (
    scene.choices.find((choice) => choice.id === preferred[state.stage]) ??
    scene.choices[0]
  );
}

test("回班和高三按进度及真实参赛经历分流，普通路线不预写奖牌", () => {
  const early = input("RETURN-EARLY", { retiredWeek: 10 });
  const initial = createPostCareer(early);
  const first = getPostScene(initial, early);
  const following = advancePostCareer(initial, "bridge-life", early);
  const continuing = getPostScene(following, early);
  assert.notEqual(first.title, continuing.title);
  assert.notEqual(following.lastResult, advancePostCareer(following, "bridge-life", early).lastResult);
  const titles = new Set();
  const results = new Set();
  let stage = initial;
  for (let index = 0; index < 4; index++) {
    assert.equal(stage.stage, "bridge");
    titles.add(getPostScene(stage, early).title);
    stage = advancePostCareer(stage, "bridge-life", early);
    results.add(stage.lastResult);
  }
  assert.equal(titles.size, 4);
  assert.equal(results.size, 4);
  assert.equal(stage.stage, "return");
  const ordinary = input("RETURN-NORMAL", { retired: false });
  const national = input("RETURN-NATIONAL", { retired: false, nationalRank: 220 });
  const ordinaryText = getPostScene(createPostCareer(ordinary), ordinary);
  const nationalText = getPostScene(createPostCareer(national), national);
  assert.doesNotMatch(JSON.stringify(ordinaryText), /国赛|奖牌|赛场的证件/);
  assert.match(nationalText.title, /赛场的证件/);
  assert(ordinaryText.choices.every((choice) => choice.hint === ""));
});

test("回班七个实际变体可在编辑器改写且不改变策略收益", () => {
  const { applyStoryTextOverride } = loadGameEngine();
  const events = postCareerDeveloperCatalog().filter((entry) => entry.id.startsWith("post-career-reentry-"));
  assert.equal(events.length, 7);
  assert.equal(new Set(events.flatMap((entry) => entry.choices.map((choice) => choice.result))).size, 21);
  const early = input("RETURN-EDITOR", { retiredWeek: 10 });
  const national = input("RETURN-EDITOR-NATIONAL", { retired: false, nationalRank: 200 });
  const noNational = input("RETURN-EDITOR-ORDINARY", { retired: false });
  const initial = createPostCareer(early);
  const states = [
    [initial, early], [{ ...initial, bridgeRemaining: 3 }, early],
    [{ ...initial, bridgeRemaining: 2 }, early], [{ ...initial, bridgeRemaining: 1 }, early],
    [{ ...initial, stage: "return", bridgeRemaining: 0 }, early],
    [createPostCareer(national), national], [createPostCareer(noNational), noNational],
  ];
  const effects = ({ lastResult, history, ...state }) => state;
  for (const [index, [state, context]] of states.entries()) {
    const entry = events[index];
    const first = entry.choices[0];
    assert.deepEqual(getPostScene(state, context).choices.map((choice) => choice.id), entry.choices.map((choice) => choice.id));
    const customize = (event) => {
      assert.equal(event.id, entry.id);
      return applyStoryTextOverride(event, { [entry.id]: { title: "编辑器标题", body: ["作者自己的正文", "第二段"], choices: { [first.id]: { title: "按作者的说法选", result: "作者自己的结果" } } } });
    };
    const scene = getPostScene(state, context, customize);
    assert.equal(scene.title, "编辑器标题");
    assert.equal(scene.detail, "第二段");
    assert.equal(scene.choices[0].title, "按作者的说法选");
    const savedState = JSON.parse(JSON.stringify(state));
    const edited = advancePostCareer(savedState, first.id, context, customize);
    assert.equal(edited.lastResult, "作者自己的结果");
    assert.deepEqual(effects(edited), effects(advancePostCareer(savedState, first.id, context)));
    assert.deepEqual(advancePostCareer(savedState, "stale-other-choice", context), savedState);
  }
});

test("一轮复习、期中、家长谈话及查分的编辑器文本真正接入游玩", () => {
  const { applyStoryTextOverride } = loadGameEngine();
  const catalog = postCareerDeveloperCatalog();
  const variants = [["first-review", "default"], ["midterm", "default"],
    ...["family-midterm", "score-release"].flatMap((stage) => ["anxious", "results", "longterm", "open"].map((profile) => [stage, profile]))];
  for (const [stage, profile] of variants) {
    const context = input(`ACADEMIC-${stage}-${profile}`, { familyProfileKey: profile === "default" ? undefined : profile });
    const state = { ...createPostCareer(context), stage, gaokao: {
      subjects: { 语文: 102, 数学: 113, 英语: 122, 物理: 78, 化学: 80, 生物: 81 }, total: 576, provinceRank: 12345, participants: 300000,
    } };
    const id = `post-career-editor-${stage}-${profile}`;
    const entry = catalog.find((item) => item.id === id);
    assert(entry, id);
    const runtimeChoices = getPostScene(state, context).choices;
    assert.deepEqual(runtimeChoices.map((item) => `${stage}-${profile}-${item.id}`), entry.choices.map((item) => item.id));
    assert(runtimeChoices.every((item) => item.hint === ""));
    const scoreText = stage === "score-release" ? "总分 {高考总分}，位次 {全省位次}" : "第二段";
    const customize = (event) => applyStoryTextOverride(event, { [`${id}::${profile}`]: {
      title: "作者标题", body: ["作者正文", scoreText], choices: { [entry.choices[0].id]: { title: "作者选项", result: scoreText } },
    } });
    const editedScene = getPostScene(state, context, customize);
    const expected = stage === "score-release" ? "总分 576.0，位次 12345" : scoreText;
    assert.equal(editedScene.title, "作者标题");
    assert.equal(editedScene.lead, "作者正文");
    assert.equal(editedScene.detail, expected);
    assert.equal(editedScene.choices[0].title, "作者选项");
    const actual = advancePostCareer(state, runtimeChoices[0].id, context, customize);
    const before = advancePostCareer(state, runtimeChoices[0].id, context);
    assert.deepEqual({ ...actual, lastResult: undefined, history: [] }, { ...before, lastResult: undefined, history: [] });
    assert.equal(actual.lastResult, expected);
    assert.equal(actual.history.at(-1), expected);
    assert.equal(advancePostCareer(state, entry.choices[0].id, context), state, "编辑用键不能当作玩家选择提交");
  }
});

test("高三旧档不含家长类型和续接阶段也能从实际成绩继续", () => {
  const context = JSON.parse(JSON.stringify(input("OLD-ACADEMIC-SAVE")));
  const state = JSON.parse(JSON.stringify({ ...createPostCareer(context), stage: "family-midterm" }));
  assert.deepEqual(getPostScene(state, context).choices.map((choice) => choice.id), ["family-results-target", "family-results-cost", "family-results-own"]);
  assert.equal(advancePostCareer(state, "family-results-cost", context).stage, "mock1");
  const withResume = { ...state, resumeStage: "selection-experiment" };
  assert.equal(advancePostCareer(withResume, "family-results-cost", context).stage, "selection-experiment");
  const released = { ...state, stage: "score-release", gaokao: { total: 502.3, provinceRank: 8210 } };
  assert.match(getPostScene(released, context).detail, /502\.3.*8210/);
  const second = { ...released, gaokao: { total: 621.2, provinceRank: 1680 }, resumeStage: "strong-written" };
  assert.match(getPostScene(second, context).detail, /621\.2.*1680/);
  assert.equal(advancePostCareer(second, "score-results-plan", context).stage, "strong-written");
  assert.equal(advancePostCareer(released, "score-results-plan", context).stage, "admission");
  for (const [applicationRoute, applicationTarget, expected] of [
    ["ordinary-strong", "east-c9", "strong-written"],
    ["exceptional", "qingbei", "strong-written"],
    ["exceptional", "east-c9", "strong-interview"],
    ["recommendation", "east-c9", "admission"],
  ]) {
    const save = JSON.parse(JSON.stringify({ ...released, applicationRoute, applicationTarget }));
    assert.equal(advancePostCareer(save, "score-results-plan", context).stage, expected);
  }
});

test("模考、二轮和前夜等十二种文案已接入编辑器，选项 ID 和数值保持独立", () => {
  const { applyStoryTextOverride } = loadGameEngine();
  const routes = [
    ["mock1", "default"], ["mock2", "default"],
    ["strong-setback", "written-failure"],
    ["second-review", "regular", { applicationRoute: "regular" }],
    ["second-review", "written", { applicationRoute: "ordinary-strong", applicationTarget: "east-c9" }],
    ["second-review", "interview", { applicationRoute: "exceptional", applicationTarget: "east-c9" }],
    ...["alone", "reserved", "warm", "competitive", "playful", "curious"]
      .map((variant) => ["gaokao-eve", variant]),
  ];
  const catalog = postCareerDeveloperCatalog();
  const results = new Set();
  let choiceCount = 0;
  for (const [stage, variant, patch] of routes) {
    const relation = { name: "换名后的同学", route: "friend", bond: 85, trust: 70, conflict: 5, personalityKey: variant };
    const context = input(`EXAM-${stage}-${variant}`, {
      relationships: stage === "gaokao-eve" && variant !== "alone"
        ? [{ ...relation, name: "失联的旧对象", route: "broken-up", trust: 100 }, relation]
        : [],
    });
    const state = JSON.parse(JSON.stringify({
      ...createPostCareer(context), stage, ...patch,
      strongResult: { written: 56, writtenRank: 176, writtenParticipants: 358, enteredInterview: false },
    }));
    const id = `post-career-editor-${stage}-${variant}`;
    const entry = catalog.find((item) => item.id === id);
    assert(entry, id);
    const scene = getPostScene(state, context);
    assert.deepEqual(scene.choices.map((item) => `${stage}-${variant}-${item.id}`), entry.choices.map((item) => item.id));
    assert(scene.choices.every((item) => item.hint === ""));
    if (entry.body.join("").includes("{关系对象}")) {
      assert.match(scene.lead, /换名后的同学/);
      assert.doesNotMatch(scene.lead, /失联的旧对象|\{关系对象\}/);
      assert.doesNotMatch(entry.title, /\{关系对象\}|换名后的同学/);
    }
    if (stage === "strong-setback") assert.match(scene.lead, /176.*358/);
    for (const [i, option] of scene.choices.entries()) {
      const entryChoice = entry.choices[i];
      choiceCount++;
      results.add(entryChoice.result);
      const authored = "编辑选项结果 {主角}";
      const customize = (event) => applyStoryTextOverride(event, { [`${id}::${variant}`]: {
        body: ["编辑后的正文"], choices: { [entryChoice.id]: { title: "编辑选项", result: authored } },
      } });
      assert.equal(getPostScene(state, context, customize).choices[i].title, "编辑选项");
      assert.equal(getPostScene(state, context, customize).lead, "编辑后的正文");
      const actual = advancePostCareer(state, option.id, context, customize);
      const expected = advancePostCareer(state, option.id, context);
      assert.equal(actual.lastResult, "编辑选项结果 测试选手");
      assert.notEqual(actual.stage, stage);
      assert.deepEqual({ ...actual, lastResult: undefined, history: [] }, { ...expected, lastResult: undefined, history: [] });
      assert.equal(advancePostCareer(state, entryChoice.id, context), state);
    }
  }
  assert.equal(choiceCount, 30);
  assert.equal(results.size, choiceCount);
});

test("按报名路线写二轮和面试，未报名不讲校测，参加笔试不写免试", () => {
  const context = input("EXAM-SCENE-ROUTES");
  const base = createPostCareer(context);
  const second = { ...base, stage: "second-review", applicationRoute: "regular", applicationTarget: "regular" };
  assert.match(getPostScene(second, context).choices[1].title, /数理难题/);
  assert.doesNotMatch(getPostScene(second, context).choices[1].title, /强基|笔试/);
  assert.match(advancePostCareer(second, "second-strong", context).lastResult, /没报校测/);
  const interview = { ...base, stage: "strong-interview", applicationRoute: "exceptional" };
  assert.match(getPostScene({ ...interview, applicationTarget: "qingbei" }, context).lead, /笔试复试名单/);
  assert.match(getPostScene({ ...interview, applicationTarget: "east-c9" }, context).lead, /跳过了笔试/);
});

test("清北破格笔试落选后只剩普通志愿，审核免笔试的路线不受影响", () => {
  const context = input("EXAM-ADMISSION-GATE");
  const base = {
    ...createPostCareer(context), stage: "strong-setback", applicationRoute: "exceptional",
    applicationTarget: "qingbei", medalTier: "gold",
    gaokao: { total: 735, provinceRank: 1, participants: 400000 },
    strongResult: { written: 62, writtenRank: 176, writtenParticipants: 358, enteredInterview: false },
  };
  const fallback = advancePostCareer(JSON.parse(JSON.stringify(base)), "strong-setback-leave", context);
  assert.equal(fallback.stage, "admission");
  const end = advancePostCareer(fallback, "admission-open", context);
  assert.equal(end.stage, "ending");
  assert.match(end.admission.routeLabel, /普通/);
  assert.doesNotMatch(end.admission.letter, /强基计划/);
  const passed = advancePostCareer({
    ...base, stage: "admission", strongResult: { ...base.strongResult, enteredInterview: true, interview: 90 },
  }, "admission-open", context);
  assert.equal(passed.admission.routeLabel, "竞赛破格强基");
  assert.match(passed.admission.letter, /强基计划/);
  const exempt = advancePostCareer({
    ...base, stage: "admission", applicationTarget: "east-c9", strongResult: { interview: 90, enteredInterview: true },
  }, "admission-open", context);
  assert.equal(exempt.admission.routeLabel, "竞赛破格强基");
});

test("普通志愿通知书的专业不带强基后缀，旧档读入时保留学校和分数", () => {
  const context = input("BIO-527184");
  const state = { ...createPostCareer(context), stage: "admission", applicationRoute: "regular",
    gaokao: { total: 704.5, provinceRank: 38, participants: 400000 } };
  const current = advancePostCareer(state, "admission-open", context);
  assert.equal(current.admission.routeLabel, "普通高考志愿");
  assert.doesNotMatch(current.admission.major, /强基/);
  assert.doesNotMatch(current.ending.body, /强基/);
  const old = JSON.parse(JSON.stringify({
    ...current, admission: {
      ...current.admission, major: current.admission.major + "（强基计划）",
      letter: current.admission.letter.replace(current.admission.major, current.admission.major + "（强基计划）"),
    }, ending: {
      ...current.ending, subtitle: current.ending.subtitle + "（强基计划）",
      body: current.ending.body.replace(current.admission.major, current.admission.major + "（强基计划）"),
    },
  }));
  const restored = normalizePostCareerSave(old);
  assert.deepEqual(restored.admission, current.admission);
  assert.deepEqual(restored.ending, current.ending);
  assert.deepEqual(restored.gaokao, state.gaokao);
  assert.equal(normalizePostCareerSave(restored), restored);
});

function play(source, strategy) {
  let state = createPostCareer(source);
  let turns = 0;
  while (state.stage !== "ending" && turns < 40) {
    const scene = getPostScene(state, source);
    const choice = selectChoice(state, scene, strategy);
    assert.ok(choice, `No choice for stage ${state.stage}`);
    state = advancePostCareer(state, choice.id, source);
    turns += 1;
  }
  assert.equal(state.stage, "ending");
  return state;
}

test("期中介入后继续只谈一次，旧档缺少暂停字段也能走到实验选拔", () => {
  const context = input("INTERRUPTED-MIDTERM", { nationalRank: 1 });
  const initial = { ...createPostCareer(context), stage: "midterm", san: 18, mindset: 20,
    nationalSelection: { eligible: true, theoryRank: 3, theoryScore: 89 } };
  const interrupted = advancePostCareer(initial, "midterm-pressure", context);
  assert.equal(interrupted.stage, "crisis");
  assert.equal(interrupted.interventionResumeStage, "family-midterm");
  assert.equal(interrupted.resumeStage, "selection-experiment");
  const old = { ...interrupted, interventionResumeStage: undefined, resumeStage: "family-midterm" };
  for (const saved of [interrupted, old]) {
    const back = advancePostCareer(JSON.parse(JSON.stringify(saved)), "crisis-continue", context);
    assert.equal(back.stage, "family-midterm");
    assert.equal(back.interventionResumeStage, undefined);
    const next = advancePostCareer(back, "family-results-cost", context);
    assert.equal(next.stage, "selection-experiment");
    assert.equal(next.collapseWarnings, 1);
    assert.equal(next.nationalSelection.theoryRank, 3);
    assert.equal(next.resumeStage, undefined);
  }
  const continued = advancePostCareer(interrupted, "crisis-continue", context);
  const second = advancePostCareer(continued, "family-results-target", context);
  assert.equal(second.stage, "withdrawal");
  assert.equal(second.collapseWarnings, 2);
  assert.equal(second.interventionResumeStage, "selection-experiment");
  assert.equal(advancePostCareer(second, "withdrawal-leave", context).ending.futureRouteId, "ordinary-restart");
  assert.equal(advancePostCareer(second, "withdrawal-dropout", context).ending.futureRouteId, "alternative-path");
});

test("休学退学用是否已高考分流，五个收尾场景和九个选项可在编辑器改动", () => {
  const { applyStoryTextOverride } = loadGameEngine();
  const catalog = postCareerDeveloperCatalog();
  const context = input("ENDING-EDITOR", { nationalRank: 1 });
  const base = createPostCareer(context);
  const gaokao = { total: 612.5, provinceRank: 700, participants: 360000 };
  const edits = [];
  for (const [stage, choices] of [["crisis", ["crisis-leave", "crisis-continue"]], ["withdrawal", ["withdrawal-leave", "withdrawal-dropout"]], ["international", ["international-compete"]]]) {
    for (const after of stage === "international" ? [true] : [false, true]) {
      const variant = stage === "international" ? "default" : after ? "after-exam" : "before-exam";
      const state = JSON.parse(JSON.stringify({ ...base, stage, gaokao: after ? gaokao : undefined,
        interventionResumeStage: "admission", nationalSelection: { eligible: true, selected: true } }));
      const key = `post-career-editor-${stage}-${variant}`;
      const entry = catalog.find(({ id }) => id === key);
      assert(entry);
      const scene = getPostScene(state, context);
      assert.deepEqual(scene.choices.map(({ id }) => id), choices);
      assert(scene.choices.every(({ hint }) => hint === ""));
      if (after && stage !== "international") assert.match(scene.lead, /成绩|高考/);
      for (const [i, choiceId] of choices.entries()) {
        const choice = entry.choices[i];
        edits.push(choice.result);
        const customize = (event) => applyStoryTextOverride(event, { [`${key}::${variant}`]: {
          title: "本地编辑标题", choices: { [choice.id]: { title: "本地编辑选项", result: "本地编辑选择结果 {主角}" } },
        } });
        assert.equal(getPostScene(state, context, customize).title, "本地编辑标题");
        assert.equal(getPostScene(state, context, customize).choices[i].title, "本地编辑选项");
        assert.equal(advancePostCareer(state, choice.id, context), state);
        const next = advancePostCareer(state, choiceId, context, customize);
        assert.deepEqual(next.gaokao, after ? gaokao : undefined);
        assert.equal(next.lastResult, "本地编辑选择结果 测试选手");
        if (stage === "international") assert.equal(next.ending.closingScene, next.lastResult);
        else if (choiceId !== "crisis-continue") assert.equal(next.ending.body, next.lastResult);
      }
    }
  }
  assert.equal(edits.length, 9);
  assert.equal(new Set(edits).size, 9);
});

test("国际赛沿用已确认录取，缺失录取字段的老档也不丢保送", () => {
  const context = input("INTERNATIONAL-ADMISSION", { nationalRank: 1 });
  const state = { ...createPostCareer(context), stage: "admission", applicationRoute: "recommendation",
    applicationTarget: "east-c9", nationalSelection: { eligible: true, selected: true } };
  const pending = advancePostCareer(state, "admission-open", context);
  assert.equal(pending.stage, "international");
  assert.equal(pending.admission.routeLabel, "国家集训队保送");
  const completed = advancePostCareer(pending, "international-compete", context);
  assert.deepEqual(completed.admission, pending.admission);
  assert(completed.nationalSelection.internationalRank >= 1 && completed.nationalSelection.internationalRank <= INTERNATIONAL_PARTICIPANTS);
  assert(completed.nationalSelection.internationalMedal);
  assert(completed.ending.epilogueParagraphs.some((paragraph) => /国际赛/.test(paragraph)));
  assert(completed.ending.closingScene.includes("实验卷"));
  const legacy = advancePostCareer(JSON.parse(JSON.stringify({ ...pending, admission: undefined })), "international-compete", context);
  assert.deepEqual(legacy.admission, completed.admission);
  assert.deepEqual(legacy.nationalSelection, completed.nationalSelection);
  const { PostCareerScreen } = loadGameEngine();
  const renderEnding = (state) => renderToStaticMarkup(createElement(PostCareerScreen, {
    state, input: context, seed: context.seed, name: context.name,
    onAdvance() {}, onRestart() {}, onOpenSaves() {},
  }));
  for (const saved of [completed, { ...completed, ending: { ...completed.ending, closingScene: undefined } }]) {
    const html = renderEnding(saved);
    const rank = saved.nationalSelection.internationalRank;
    assert.match(html, new RegExp(`国际生物学竞赛</span><strong>${saved.nationalSelection.internationalMedal}</strong><small>第 ${rank} / ${INTERNATIONAL_PARTICIPANTS} 名`));
    assert.match(html, /国家集训队保送/);
    assert(html.indexOf("国际生物学竞赛") < html.indexOf("多年以后"));
  }
  const paused = advancePostCareer({ ...state, stage: "crisis", gaokao: undefined }, "crisis-leave", context);
  const pausedHtml = renderEnding(paused);
  assert.doesNotMatch(pausedHtml, /报到|录取通知书|国际生物学竞赛/);
});

test("理论、实验和两种保送安排共八个选项可编辑，旧选项 ID 和结算不变", () => {
  const { applyStoryTextOverride } = loadGameEngine();
  const inputState = input("SELECTION-EDITOR", { nationalRank: 17 });
  const base = createPostCareer(inputState);
  const choices = [];
  for (const [stage, variant, flag] of [
    ["selection-theory", "default", undefined],
    ["selection-experiment", "default", undefined],
    ["recommendation-choice", "selected", true],
    ["recommendation-choice", "no-team", false],
  ]) {
    const id = `post-career-editor-${stage}-${variant}`;
    const entry = postCareerDeveloperCatalog().find((item) => item.id === id);
    assert(entry, id);
    const state = { ...base, stage, nationalSelection: {
      eligible: true, theoryScore: 77.1, theoryRank: 12, selected: flag, finalRank: flag == null ? undefined : flag ? 4 : 17,
    } };
    const runtime = getPostScene(state, inputState);
    assert.deepEqual(runtime.choices.map((choice) => `${stage}-${variant}-${choice.id}`), entry.choices.map((choice) => choice.id));
    assert(runtime.choices.every(({ hint }) => hint === ""));
    for (const [i, current] of runtime.choices.entries()) {
      const editorChoice = entry.choices[i];
      choices.push(editorChoice.result);
      const customize = (event) => applyStoryTextOverride(event, { [`${id}::${variant}`]: {
        title: "选拔编辑标题", choices: { [editorChoice.id]: { title: "编辑选项", result: "编辑结果 {主角}" } },
      } });
      assert.equal(getPostScene(state, inputState, customize).title, "选拔编辑标题");
      assert.equal(getPostScene(state, inputState, customize).choices[i].title, "编辑选项");
      const actual = advancePostCareer(state, current.id, inputState, customize);
      const expected = advancePostCareer(state, current.id, inputState);
      assert.equal(actual.lastResult, "编辑结果 测试选手");
      assert.notEqual(actual.stage, stage);
      assert.deepEqual({ ...actual, lastResult: undefined }, { ...expected, lastResult: undefined });
      assert.equal(advancePostCareer(state, editorChoice.id, inputState), state);
    }
  }
  assert.equal(choices.length, 8);
  assert.equal(new Set(choices).size, 8);
});

test("集训队保送和最终国家队独立：未入选不用训练，已入选才参加国际赛", () => {
  const context = input("REC-SELECTION-FORKS", { nationalRank: 7 });
  const { PostCareerScreen } = loadGameEngine();
  const htmlFor = (state) => renderToStaticMarkup(createElement(PostCareerScreen, {
    state, input: context, seed: context.seed, name: context.name, onAdvance() {}, onRestart() {}, onOpenSaves() {},
  }));
  const before = { ...createPostCareer(context), stage: "application" };
  for (const [flag, rank] of [[false, 19], [true, 3]]) {
    const start = { ...before, nationalSelection: { eligible: true, selected: flag, finalRank: rank, experimentScore: 78.2 } };
    const recommended = advancePostCareer(start, "apply-recommend-east", context);
    assert.equal(recommended.stage, "recommendation-choice");
    const scene = getPostScene(recommended, context);
    const skip = advancePostCareer(recommended, "recommendation-focus-team", context);
    assert.match(scene.detail, /保送/);
    if (flag) assert.match(scene.lead, /国家队/);
    else {
      assert.doesNotMatch(scene.lead, /国家队|领队/);
      assert.doesNotMatch(skip.lastResult, /训练|国家队/);
    }
    assert.match(htmlFor(skip), new RegExp(`最终第 ${rank} / 50 · ${flag ? "入选" : "未入选"}`));
    assert.match(htmlFor(skip), /实验 78\.2 分/);
    const played = advancePostCareer(skip, "admission-open", context);
    assert.equal(played.admission.routeLabel, "国家集训队保送");
    assert.equal(played.stage, flag ? "international" : "ending");
    const tookExam = advancePostCareer(recommended, "recommendation-experience-gaokao", context);
    assert.equal(tookExam.stage, "second-review");
    assert.equal(tookExam.gaokaoForExperience, true);
  }
  const theory = advancePostCareer({ ...before, stage: "selection-theory" }, "selection-theory-balance", context);
  const theoryHtml = htmlFor(theory);
  assert.match(theoryHtml, new RegExp(`理论第 ${theory.nationalSelection.theoryRank} / 50`));
  assert.doesNotMatch(theoryHtml, /undefined \/ 50/);
});

test("旧保送档的冲突文本读档时修正，学校、分数与选择不受影响", () => {
  const context = input("LEGACY-SELECTION", { nationalRank: 17 });
  const state = { ...createPostCareer(context), stage: "admission", applicationRoute: "recommendation",
    applicationTarget: "east-c9", gaokaoForExperience: false,
    nationalSelection: { eligible: true, selected: false, finalRank: 22 } };
  const skip = { ...state, lastResult: "你不再准备高考，把剩余时间留给国家队训练、恢复和真正想读的内容。" };
  assert.doesNotMatch(normalizePostCareerSave(skip).lastResult, /国家队训练/);
  const current = advancePostCareer(state, "admission-open", context);
  const major = current.admission.major + "（强基计划）";
  const letter = `${current.admission.school}确认接收你进入${major}专业。高考不再是录取条件，但你的训练仍未结束。`;
  const old = { ...current, lastResult: letter,
    admission: { ...current.admission, major, letter },
    ending: { ...current.ending, body: letter, subtitle: `${current.admission.school} · ${major}` },
  };
  const restored = normalizePostCareerSave(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(restored.admission, current.admission);
  assert.equal(restored.lastResult, current.admission.letter);
  assert.equal(restored.ending.body, current.ending.body);
  assert.deepEqual(restored.nationalSelection, state.nationalSelection);
});

test("two complete hand-play routes reach coherent endings", () => {
  const ordinary = play(
    input("FULL-ROUTE-ORDINARY", {
      retiredWeek: 20,
      originAcademic: 76,
      academics: 245,
      san: 72,
      mindset: 66,
    }),
    "ordinary",
  );
  const trainingTeam = play(
    input("FULL-ROUTE-TRAINING", {
      retired: false,
      retiredWeek: 108,
      academics: 190,
      reasoning: 72,
      biologyMastery: 87,
      experiment: 84,
      san: 70,
      mindset: 72,
      nationalRank: 28,
    }),
    "recommend",
  );

  console.log(
    JSON.stringify(
      {
        ordinary: {
          gaokao: ordinary.gaokao?.total,
          route: ordinary.admission?.routeLabel,
          school: ordinary.admission?.school,
        },
        trainingTeam: {
          gaokao: trainingTeam.gaokao?.total ?? null,
          route: trainingTeam.admission?.routeLabel,
          selectionRank: trainingTeam.nationalSelection.finalRank,
          international: trainingTeam.nationalSelection.internationalMedal,
        },
      },
      null,
      2,
    ),
  );

  assert.ok(ordinary.gaokao);
  assert.ok(ordinary.admission);
  assert.equal(trainingTeam.admission?.routeLabel, "国家集训队保送");
  assert.equal(trainingTeam.gaokao, undefined);
});

test("Monte Carlo keeps 985 and C9 outcomes valuable rather than automatic", () => {
  const count = 180;
  const ordinary = Array.from({ length: count }, (_, index) =>
    play(
      input(`POST-ORD-${index}`, {
        retiredWeek: 38,
        originAcademic: 74,
        academics: 235,
        san: 66,
        mindset: 61,
      }),
      "ordinary",
    ),
  );
  const weak = Array.from({ length: count }, (_, index) =>
    play(
      input(`POST-WEAK-${index}`, {
        retiredWeek: 78,
        originAcademic: 66,
        academics: 150,
        reasoning: 38,
        biologyMastery: 35,
        san: 58,
        mindset: 52,
      }),
      "weak",
    ),
  );
  const gold = Array.from({ length: count }, (_, index) =>
    play(
      input(`POST-GOLD-${index}`, {
        retired: false,
        retiredWeek: 108,
        originAcademic: 78,
        academics: 185,
        reasoning: 66,
        biologyMastery: 84,
        experiment: 76,
        san: 66,
        mindset: 66,
        nationalRank: 121,
      }),
      "exception",
    ),
  );
  const trueSilver = Array.from({ length: count }, (_, index) =>
    play(
      input(`POST-SILVER-${index}`, {
        retired: false,
        retiredWeek: 108,
        originAcademic: 76,
        academics: 180,
        reasoning: 62,
        biologyMastery: 80,
        experiment: 70,
        san: 64,
        mindset: 63,
        nationalRank: 205,
      }),
      "exception",
    ),
  );
  const ordinarySilver = Array.from({ length: count }, (_, index) =>
    play(
      input(`POST-ORDINARY-SILVER-${index}`, {
        retired: false,
        retiredWeek: 108,
        originAcademic: 75,
        academics: 178,
        reasoning: 60,
        biologyMastery: 78,
        experiment: 67,
        san: 63,
        mindset: 62,
        nationalRank: 325,
      }),
      "exception",
    ),
  );
  const bronze = Array.from({ length: count }, (_, index) =>
    play(
      input(`POST-BRONZE-${index}`, {
        retired: false,
        retiredWeek: 108,
        originAcademic: 74,
        academics: 175,
        reasoning: 58,
        biologyMastery: 76,
        experiment: 64,
        san: 62,
        mindset: 61,
        nationalRank: 465,
      }),
      "exception",
    ),
  );

  const is985 = (result) =>
    result.admission &&
    !["临江师范大学", "青岚理工大学", "云泽医科大学"].includes(
      result.admission.school,
    );
  const ordinary985Rate =
    ordinary.filter(is985).length / ordinary.length;
  const weak985Rate = weak.filter(is985).length / weak.length;
  const goldC9Rate =
    gold.filter((result) => result.admission?.routeLabel === "竞赛破格强基")
      .length / gold.length;
  const trueSilverC9Rate =
    trueSilver.filter(
      (result) => result.admission?.routeLabel === "竞赛破格强基",
    ).length / trueSilver.length;
  const ordinarySilverC9Rate =
    ordinarySilver.filter(
      (result) => result.admission?.routeLabel === "竞赛破格强基",
    ).length / ordinarySilver.length;
  const bronzeC9Rate =
    bronze.filter(
      (result) => result.admission?.routeLabel === "竞赛破格强基",
    ).length / bronze.length;
  const average = (values) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;

  console.log(
    JSON.stringify(
      {
        ordinary985Rate: Math.round(ordinary985Rate * 1000) / 10,
        ordinaryGaokaoAverage: Math.round(
          average(ordinary.map((result) => result.gaokao.total)) * 10,
        ) / 10,
        weak985Rate: Math.round(weak985Rate * 1000) / 10,
        weakGaokaoAverage: Math.round(
          average(weak.map((result) => result.gaokao.total)) * 10,
        ) / 10,
        goldC9Rate: Math.round(goldC9Rate * 1000) / 10,
        trueSilverC9Rate: Math.round(trueSilverC9Rate * 1000) / 10,
        ordinarySilverC9Rate:
          Math.round(ordinarySilverC9Rate * 1000) / 10,
        bronzeC9Rate: Math.round(bronzeC9Rate * 1000) / 10,
      },
      null,
      2,
    ),
  );

  assert.ok(ordinary985Rate >= 0.25);
  assert.ok(ordinary985Rate <= 0.85);
  assert.ok(weak985Rate < ordinary985Rate);
  assert.ok(weak985Rate <= 0.3);
  assert.ok(goldC9Rate >= 0.95);
  assert.ok(goldC9Rate < 1);
  assert.ok(trueSilverC9Rate >= 0.5);
  assert.ok(trueSilverC9Rate <= 0.9);
  assert.ok(ordinarySilverC9Rate < trueSilverC9Rate);
  assert.ok(ordinarySilverC9Rate <= 0.2);
  assert.ok(bronzeC9Rate <= 0.12);
});
