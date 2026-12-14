import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";

const { start } = plannerFixture();
function play(seed = "RACKET-45", storage = new Map()) {
  const r = start({ storage });
  r().setSeed(seed);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  return r;
}

function sit(r, week, real = false) {
  r().setWeek(week);
  r().setRealQuestionMode(real);
  r().setSchedule([{ id: "recovery", title: "休息", cost: r().remainingTime, effects: {} }]);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
}
function select(r, choice) {
  r().setAssessmentChoice(choice);
  r().resolveAssessment();
}

test("两年各六次机构整卷和六次往年卷都有成绩，校考可以同周，阶段小测让位", () => {
  const r = play();
  for (const exam of [r().calendar.firstExamWeek, r().calendar.secondExamWeek]) {
    for (let i = 0; i < 12; i++) {
      const week = exam - 12 + i;
      r().setWeek(week);
      const fixed = r().fixedThisWeek;
      const papers = fixed.filter(f => f.assessment?.type === "competition");
      assert.equal(papers.length, 1);
      assert.equal(papers[0].assessment.id, "provincial-sprint-" + week);
      if (i % 2 === 0) assert.match(papers[0].title, new RegExp("第" + (i / 2 + 1) + "次机构整卷模考"));
      else assert.match(papers[0].title, /联赛真题/);
      assert.ok(!fixed.some(f => f.title.includes("阶段小测")));
    }
  }
});

test("冲刺卷与摸底考撞期仍能答真题，交卷后按实际分数排班级名次，再处理摸底考", () => {
  const r = play();
  sit(r, 32, true);
  assert.equal(r().pendingAssessment.id, "provincial-sprint-32");
  assert.equal(r().deferredAssessment?.id, "baseline-32");
  const session = r().realQuestionSession;
  const before = r().pendingAssessment.totalScore;
  r().setRealQuestionSession({ ...session, index: session.questions.length - 1,
    responses: session.questions.map(q => q.answers) });
  r().finishRealQuestionSession();
  const { totalScore, rank, mockField } = r().pendingAssessment;
  assert.ok(totalScore > before && totalScore - before <= 4);
  assert.equal(rank, 1 + mockField.filter(c => c.score > totalScore).length);
  r().setRealQuestionSession(null);
  select(r, "rank");
  assert.equal(r().pendingAssessment?.id, "baseline-32");
});

test("估分时不结算家庭支持，正式放榜才有一次反馈", () => {
  for (const choice of ["review", "rank", "rest"]) {
    const r = play();
    sit(r, r().calendar.firstExamWeek);
    const before = r().playerStats.familySupport;
    select(r, choice);
    assert.equal(r().playerStats.familySupport, before);
    const [attempt] = r().provincialAttempts;
    const result = r().makeOfficialResultEvent(attempt, []);
    r().setWeek(attempt.examWeek + 4);
    r().setPendingEvent(result);
    r().setEventChoice(result.choices[0].id);
    r().resolvePendingEvent();
    assert.notEqual(r().playerStats.familySupport, before);
  }
});

test("详细复盘收窄估分并显示修订区间，保留真实作答产生的成绩和评议机会", () => {
  for (const choice of ["review", "rank", "rest"]) {
    const r = play();
    sit(r, r().calendar.firstExamWeek, true);
    const session = r().realQuestionSession;
    r().setRealQuestionSession({ ...session, index: session.questions.length - 1, responses: session.questions.map(q => q.answers) });
    r().finishRealQuestionSession();
    r().setRealQuestionSession(null);
    const before = r().pendingAssessment.provincialAttempt;
    select(r, choice);
    const [now] = r().provincialAttempts;
    if (choice !== "review") {
      assert.deepEqual(now, before);
      continue;
    }
    assert.ok(now.estimateHigh - now.estimateLow < before.estimateHigh - before.estimateLow);
    assert.ok(now.estimateLow <= now.rawScore && now.rawScore <= now.estimateHigh);
    const rank = x => 1 + now.competitorScores.filter(s => s > x).length;
    assert.equal(now.estimateRankLow, rank(now.estimateHigh));
    assert.equal(now.estimateRankHigh, rank(now.estimateLow));
    assert.match(r().pendingEvent.body.join(""), /估分.*名/);
    for (const key of ["rawScore", "draftScore", "appealDelta", "competitorScores"]) assert.deepEqual(now[key], before[key]);
    r().saveGame(false, 0);
    r().loadGame(false, 0);
    assert.deepEqual(r().provincialAttempts[0].estimateLow, now.estimateLow);
  }
});

test("同一个判断的复核按部分分计分，不能一题加三四分；读档不重抽", () => {
  const r = play();
  sit(r, r().calendar.firstExamWeek);
  const a = r().pendingAssessment.provincialAttempt;
  assert.ok([0.8, 1].includes(a.appealDelta), a.appealDelta);
  assert.ok(a.appealReview.question >= 1 && a.appealReview.question <= 80);
  assert.equal(a.appealReview.gains.length, a.competitorScores.length);
  assert.ok(a.appealReview.gains.every(x => [0, 0.2, 0.8, 1].includes(x)));
  assert.ok(a.appealReview.gains.some(x => x > 0));
  assert.ok(a.appealReview.gains.includes(0));
  r().saveGame(false, 0);
  r().loadGame(false, 0);
  assert.deepEqual(r().provincialAttempts[0].appealReview, a.appealReview);
  assert.deepEqual(r().pendingAssessment.provincialAttempt.appealReview, a.appealReview);
});

test("申诉获采纳时全省同题重算，临界名次、具名对手、最终名单及读档一致", () => {
  for (const [appealed, accepted] of [[true, true], [true, false], [false, true]]) {
    const r = play();
    const examWeek = r().calendar.firstExamWeek;
    const attempt = { attemptNumber: 1, examWeek, draftScore: 100, rawScore: 100, maxScore: 160,
      estimateLow: 95, estimateHigh: 105, competitorScores: [104, 98, 100], teamPlaces: 2,
      firstPrizeEnd: 3, secondPrizeEnd: 4, thirdPrizeEnd: 5, appealDelta: 0.8,
      appealReview: { question: 27, accepted, gains: [0, 0.2, 1] },
      namedResults: [{ rivalId: "mock-tie", name: "同分同学", school: "本校", score: 100, rank: 2 }] };
    const tags = appealed ? ["第1次省赛-提交申诉"] : [];
    const result = r().makeOfficialResultEvent(attempt, tags);
    const applies = appealed && accepted;
    assert.match(result.body.join(""), applies ? /同分同学 101\/160/ : /同分同学 100\/160/);
    r().setWeek(examWeek + 4);
    r().setProvincialAttempts([attempt]);
    r().setStoryTags(tags);
    r().setPendingEvent(result);
    r().setEventChoice(result.choices[0].id);
    r().resolvePendingEvent();
    const [official] = r().provincialAttempts;
    assert.equal(official.enteredTeam, !applies);
    assert.equal(official.finalRank, applies ? 3 : 2);
    assert.equal(official.finalScore, applies ? 100.8 : 100);
    assert.equal(official.namedResults[0].enteredTeam, applies);
    assert.deepEqual(official.competitorScores, applies ? [104, 98.2, 101] : [104, 98, 100]);
    assert.deepEqual(attempt.competitorScores, [104, 98, 100]);
    r().saveGame(false, 0);
    r().loadGame(false, 0);
    assert.deepEqual(r().provincialAttempts[0].competitorScores, official.competitorScores);
    assert.deepEqual(r().makeOfficialResultEvent(r().provincialAttempts[0], tags).body, result.body);
  }
});

function oldSave() {
  const storage = new Map();
  const r = play("RACKET-45", storage);
  r().saveGame(false, 0);
  const base = JSON.parse(storage.get("shengjing-rensheng-save-v1"));
  const attempt = { attemptNumber: 1, examWeek: 44, maxScore: 160, rawScore: 99, draftScore: 100,
    estimateLow: 94, estimateHigh: 104, draftRank: 2, appealDelta: 3.6, breakdown: [],
    competitorScores: [103, 90], namedResults: [], teamPlaces: 1, firstPrizeEnd: 2, secondPrizeEnd: 3, thirdPrizeEnd: 4 };
  function reopen(fields = {}, a = attempt) {
    window.localStorage.setItem("shengjing-rensheng-save-v1", JSON.stringify({ ...base, week: 48, provincialAttempts: [a], ...fields }));
    r().loadGame(false, 0);
    assert.doesNotMatch(r().saveNotice, /失败|无法|没有找到/);
    return r().provincialAttempts[0];
  }
  return { r, attempt, reopen };
}

test("旧档未放榜的申诉按单题限分，重建等待、排队和结果后的旧名单，不动对手", () => {
  const { r, attempt, reopen } = oldSave();
  const storyTags = ["第1次省赛-提交申诉"];
  const stale = r().makeOfficialResultEvent(attempt, storyTags);
  assert.match(stale.title, /进入省队/);
  const old = { storyTags, queuedEvent: stale, pendingEvent: stale,
    eventResultNotice: { title: "上一步", result: "继续", nextAction: { type: "continue-event", event: stale } } };
  const migrated = reopen(old);
  assert.equal(migrated.appealDelta, 2);
  assert.deepEqual(migrated.competitorScores, attempt.competitorScores);
  for (const scene of [r().pendingEvent, r().queuedEvent, r().eventResultNotice.nextAction.event]) {
    assert.match(scene.title, /第 2 名/);
    assert.match(scene.body.join(""), /102 \/ 160/);
    assert.doesNotMatch(scene.choices[0].effects.tags.join(""), /进入省队/);
  }
  reopen({ storyTags, pendingEvent: stale });
  r().setEventChoice(r().pendingEvent.choices[0].id);
  r().resolvePendingEvent();
  assert.equal(r().provincialAttempts[0].finalScore, 102);
  assert.equal(r().provincialAttempts[0].enteredTeam, false);
  assert.ok(!r().storyTags.includes("第1次省赛-进入省队"));
});

test("读档申诉还未选择时不假称全省改分，复盘副本同样限分，已封榜沿用旧成绩", () => {
  const { r, attempt, reopen } = oldSave();
  const draft = { id: "provincial-1-evaluation-draft", phase: "exam", title: "旧评议", body: ["统一改分"], choices: [] };
  reopen({ pendingEvent: draft, pendingAssessment: { id: "provincial-44", rank: 2, subjects: [], provincialAttempt: attempt } });
  assert.equal(r().pendingAssessment.provincialAttempt.appealDelta, 2);
  assert.doesNotMatch(JSON.stringify(r().pendingEvent), /统一改分/);
  assert.ok(r().pendingEvent.choices.some(c => c.id === "appeal-1"));
  assert.equal(reopen({}, { ...attempt, appealDelta: 1.34 }).appealDelta, 1.4);
  assert.equal(reopen({}, { ...attempt, maxScore: 100, appealDelta: 1.9 }).appealDelta, 2);
  const locked = { ...attempt, finalScore: 103.6, finalRank: 1, enteredTeam: true };
  assert.deepEqual(reopen({}, locked), locked);
  assert.equal(reopen({ storyTags: ["第1次省赛-最终名单确认"] }).appealDelta, 3.6);
  assert.equal(reopen({ resolvedEvents: ["provincial-1-official-result"] }).appealDelta, 3.6);
});
