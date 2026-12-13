import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { rivals } from "../app/game-data.ts";
import { nextRivalCareerEvent, rivalCareer, rivalCareerCatalog, rivalComposure, rivalWinterDelta } from "../app/rival-career.ts";
import { plannerFixture } from "./planner-harness.mjs";

const fixture = plannerFixture();
const { engine } = fixture;
const peer = rivals.find(r => r.scope === "school-peer");
const year = engine.calendarFor(2026, 1);
const world = { teamPlaces: 17, provinceParticipants: 180, firstPrizeEnd: 75,
  secondPrizeEnd: 110, thirdPrizeEnd: 140, competitionStrength: 1 };
const stats = { module1: 59, module2: 56, module3: 50, module4: 48, reasoning: 54, problemSpeed: 53,
  san: 68, mindset: 56, social: 100, peerFavor: 50, competitionNeglectWeeks: 0, experiment: 34,
  experimentModules: { module1: 35, module2: 35, module3: 33, module4: 33 } };
const result = (rank = 42, enteredTeam = rank <= world.teamPlaces) => ({
  ...world, attemptNumber: 1, examWeek: year.firstExamWeek, finalRank: 1, finalScore: 120,
  competitorScores: Array.from({ length: world.provinceParticipants - 1 }, (_, i) => i < rank - 2 ? 96 : i === rank - 2 ? 88 : 80),
  namedResults: [{ rivalId: peer.id, score: 88, rank, enteredTeam }],
});
const season = (seed, week = year.secondExamWeek, field = result(), personality = "competitive") =>
  rivalCareer(peer, seed, week, personality, field);
const pathSeed = path => {
  for (let i = 0; i < 600; i++) if (season("CAREER-" + i).path === path) return "CAREER-" + i;
  assert.fail("unreachable path " + path);
};

test("只认同届本人的首年正式成绩，旧档缺数据、已离开、首届国赛期间均不改动", () => {
  const field = result();
  for (const patch of [{ finalRank: undefined }, { attemptNumber: 2 }, { examWeek: undefined },
    { namedResults: [] }, { namedResults: [{ rivalId: "other", rank: 4 }] },
    { namedResults: [{ rivalId: peer.id, rank: -1 }] }]) {
    assert.equal(season("A", 90, { ...field, ...patch }), undefined);
  }
  for (const patch of [{ gradeRelation: "上届" }, { gradeRelation: "下届" }, { scope: "national" }])
    assert.equal(rivalCareer({ ...peer, ...patch }, "A", 90, "competitive", field), undefined);
  assert.equal(rivalCareer(peer, "A", 90, "competitive", field, 90), undefined);
  for (let y = 2020; y <= 2040; y++) {
    const calendar = engine.calendarFor(y, 1);
    assert.equal(season("Y" + y, calendar.firstNationalWeek + 1, { ...field, examWeek: calendar.firstExamWeek }), undefined);
  }
});

test("省队线同分时认实际席位，名次和性格只调倾向，换玩家名次不改变生涯", () => {
  const outcomes = new Set();
  let labsIn = 0, labsOut = 0, exitsFar = 0, exitsNear = 0, different = 0;
  for (let i = 0; i < 400; i++) {
    const seed = "FIELD-" + i;
    const field = result(17, true);
    const next = season(seed, 96, field);
    outcomes.add(next.path);
    assert.deepEqual(next, season(seed, 96, { ...field, finalRank: 68, enteredTeam: false }));
    labsIn += next.path === "lab";
    labsOut += season(seed, 96, result(17, false)).path === "lab";
    exitsNear += next.path === "academics";
    exitsFar += season(seed, 96, result(130)).path === "academics";
    different += next.path !== season(seed, 96, field, "warm").path;
  }
  assert.equal(outcomes.size, 5);
  assert(labsIn > labsOut && exitsFar > exitsNear && different > 0);
});

test("成长逐周累计，复起有低谷，练实验要让出理论时间，专攻和补缺不凭空增加总课时", () => {
  for (const path of ["return", "lab", "specialist", "breadth", "academics"]) {
    const seed = pathSeed(path);
    const end = season(seed);
    assert.equal(season(seed, end.startWeek - 1), undefined);
    assert.equal(season(seed, end.startWeek).levelDelta, 0);
    for (let week = end.startWeek; week <= year.secondNationalWeek; week++) {
      const career = season(seed, week);
      assert.equal(career.path, path);
      assert.equal(career.previousLevelDelta, season(seed, week - 3)?.levelDelta ?? 0);
      assert(Math.abs(Object.values(career.moduleDelta).reduce((n, v) => n + v)) < 1e-9);
      assert.equal(career.retiredWeek, path === "academics" ? career.startWeek : undefined);
    }
    if (path === "return") assert(season(seed, end.startWeek + 6).levelDelta < 0 && end.levelDelta > 0);
    if (path === "lab") assert(end.experimentDelta > 0 && end.levelDelta < 0);
    if (path === "specialist") assert(end.moduleDelta[peer.specialty] > 0 && end.moduleDelta.module3 < 0);
    if (path === "breadth") assert(end.moduleDelta[peer.specialty] < 0 && end.moduleDelta.module3 > 0);
  }
});

test("转回班级的同学不再参加校测、次年联赛和国赛，档案保留上一次真成绩及近况", () => {
  const seed = pathSeed("academics");
  const career = season(seed);
  const entry = { rival: peer, name: peer.name, career, retiredWeek: career.retiredWeek, knownAtExam: true };
  const field = result();
  const mock = engine.generateAssessmentRecap({ id: "school-80", title: "竞赛队阶段小测", type: "competition",
    subjects: ["第一模块", "第二模块"] }, stats, seed, 80, undefined, undefined, undefined, .6, 680, 4, [entry]);
  assert(!mock.mockField.some(row => row.rivalId === peer.id));
  const second = engine.simulateProvincialExam(stats, seed, year.secondExamWeek, 2, world, 0, [entry]);
  assert.equal(second.namedResults.length, 0);
  assert.equal(second.competitorScores.length, world.provinceParticipants - 1);
  const national = engine.simulateNationalExam(stats, seed, year.secondNationalWeek, 2, 0, [entry], result(3));
  assert.equal(national.namedResults.length, 0);
  const render = social => renderToStaticMarkup(createElement(engine.RivalsPage, {
    stats: { ...stats, social }, week: 90, seed, remainingTime: 2, storyTags: [], schoolName: "测试中学", relationships: {},
    retiredRivalIds: [], retiredRivalWeeks: {}, memories: [], provincialAttempts: [field], nationalAttempts: [],
    onStudy() {}, onBack() {},
  }));
  const known = render(100);
  assert(known.includes(career.summary));
  assert.match(known, /第 1 次联赛 · 88\/160 · 全省第 42 名/);
  assert(!render(0).includes(career.summary));
});

test("同一国赛试卷上，实际调整的实验训练会体现在本人操作分，不影响玩家原始分", () => {
  const seed = pathSeed("lab");
  const career = season(seed, year.secondNationalWeek);
  const run = c => engine.simulateNationalExam(stats, seed, year.secondNationalWeek, 2, 0,
    [{ rival: peer, name: peer.name, career: c, knownAtExam: true }], { ...result(3), attemptNumber: 2 });
  const after = run(career), before = run({ ...career, experimentDelta: 0 });
  const score = paper => paper.competitorField.find(row => row.rivalId === peer.id).experimentRaw;
  assert(score(after) > score(before));
  assert.deepEqual(after.experimentScores, before.experimentScores);
  assert.equal(after.theoryRaw, before.theoryRaw);
});

test("次年联赛专攻只通过作答影响得分，同一考场的排名仍由卷面分决定", () => {
  let papers = 0, changed = 0;
  for (let i = 0; i < 400 && papers < 16; i++) {
    const seed = "MAJOR-" + i;
    const career = season(seed);
    if (career.path !== "specialist") continue;
    const sit = c => engine.simulateProvincialExam(stats, seed, year.secondExamWeek, 2, world, 0,
      [{ rival: peer, name: peer.name, knownAtExam: true, career: c }]);
    const regular = sit({ ...career, moduleDelta: { module1: 0, module2: 0, module3: 0, module4: 0 } });
    const specialist = sit(career);
    const [row] = specialist.namedResults;
    papers++;
    changed += regular.namedResults[0].score !== row.score;
    assert.equal(regular.rawScore, specialist.rawScore);
    assert.deepEqual(regular.competitorScores.slice(0, -1), specialist.competitorScores.slice(0, -1));
    const scores = [specialist.rawScore, ...specialist.competitorScores];
    assert.equal(row.rank, 1 + scores.filter(n => n > row.score).length);
  }
  assert.equal(papers, 16);
  assert(changed > 0);
});

test("每篇同届近况均能按性格和真实路线触发一次，编辑器保留变量，事件换名不串人", () => {
  const catalog = rivalCareerCatalog();
  const reached = new Set();
  const results = catalog.flatMap(scene => scene.choices.map(choice => choice.result));
  assert.equal(new Set(results).size, results.length);
  assert.equal(new Set(catalog.map(scene => scene.id)).size, catalog.length);
  for (const [personality, specialty] of [["competitive", "module1"], ["playful", "module2"], ["curious", "module3"],
    ["warm", "module2"], ["reserved", "module4"], ["curious", "module1"]]) {
    const rival = { ...peer, specialty };
    const seenPaths = new Set();
    for (let i = 0; i < 500 && seenPaths.size < 5; i++) {
      const seed = "STORY-" + i;
      const path = season(seed, 90, result(), personality).path;
      if (seenPaths.has(path)) continue;
      seenPaths.add(path);
      for (let week = year.secondSchoolWeek; week < year.secondExamWeek; week++) {
        const career = rivalCareer(rival, seed, week, personality, result());
        const run = (name, resolvedEvents = [], patch = {}) => nextRivalCareerEvent({
          seed, week, resolvedEvents, candidates: [{ rival: { ...rival, ...patch }, name, career }],
        });
        const event = run("测试同学甲");
        if (!event) continue;
        reached.add(event.id);
        const template = catalog.find(row => row.id === event.id);
        assert(template.body.join("").includes("{NPC}"));
        assert.equal(template.archive.category, "人物关系");
        assert(!template.title.includes("{NPC}"));
        assert.deepEqual(event.body, template.body.map(text => text.replaceAll("{NPC}", "测试同学甲")));
        assert(!JSON.stringify(event).includes("{NPC}"));
        assert(event.choices.every(choice => !choice.preview && choice.result && Object.keys(choice.effects).length));
        assert(!JSON.stringify(run("测试同学乙")).includes("测试同学甲"));
        assert.equal(run("测试同学甲", [event.id]), null);
        assert.equal(run("外校", [], { scope: "province" }), null);
        assert.equal(run("未解锁", [], { revealWeek: week + 1 }), null);
        assert.equal(run("其他人", [], { id: "other" }), null);
        const custom = engine.applyStoryTextOverride(event, { [event.id]: { body: ["向{NPC}挥手。"] } });
        assert.deepEqual(custom.body, ["向测试同学甲挥手。"]);
        break;
      }
    }
  }
  const junior = rivals.find(r => r.scope === "school-other" && r.gradeRelation === "下届");
  const returning = season("RETURNING", 102, result(3));
  assert(returning.firstTeam && !returning.retiredWeek);
  for (const [attemptNumber, key, student, placed] of [
    [1, "neighbor", peer, true], [1, "missed", peer, false],
    [2, "junior", junior, true], [2, "dropped", peer, false],
  ]) {
    const examWeek = attemptNumber === 1 ? year.firstExamWeek : year.secondExamWeek;
    const record = { rivalId: student.id, rank: world.teamPlaces + Number(!placed), enteredTeam: placed };
    const officialAttempt = { ...world, attemptNumber, examWeek, finalRank: world.teamPlaces + Number(placed),
      enteredTeam: !placed, namedResults: [record] };
    const candidate = { rival: student, name: "放榜同学", career: key === "dropped" ? returning : undefined };
    const ctx = { week: examWeek + 6, seed: "RETURNING", officialAttempt, resolvedEvents: [], candidates: [candidate] };
    const run = patch => nextRivalCareerEvent({ ...ctx, ...patch });
    const scene = run({});
    assert.equal(scene.id, "rival-career-league-" + attemptNumber + "-" + key);
    for (const friendshipBoundary of ["civil", "closed"]) {
      assert.equal(run({ relationships: { [student.id]: {route:"strained", friendshipBoundary} } }), null);
    }
    assert(scene.body.join("").includes("放榜同学"));
    assert(!JSON.stringify(scene).includes("{NPC}"));
    assert.equal(run({ resolvedEvents: [scene.id] }), null);
    assert.equal(run({ candidates: [] }), null);
    assert.equal(run({ candidates: [{ ...candidate, retiredWeek: examWeek + 5 }] }), null);
    assert.equal(run({ week: examWeek + 1 }), null);
    assert.equal(run({ officialAttempt: { ...officialAttempt, finalRank: undefined } }), null);
    assert.equal(run({ officialAttempt: { ...officialAttempt, namedResults: [{ ...record, enteredTeam: undefined }] } }), null);
    if (key === "dropped") assert.equal(run({ candidates: [{ ...candidate, career: undefined }] }), null);
    if (placed) assert.equal(run({ officialAttempt: { ...officialAttempt, finalRank: world.teamPlaces + 2 } }), null);
    reached.add(scene.id);
  }
  for (const personality of ["competitive", "warm", "playful", "reserved", "curious"]) {
    for (const [group, scenario] of Object.entries(turningScenarios(personality))) {
      const event = nextRivalCareerEvent(scenario);
      const id = "rival-career-" + group + "-" + personality;
      assert.equal(event?.id, id);
      reached.add(id);
      const original = catalog.find(scene => scene.id === id);
      assert.ok(original.body.join("").includes("{NPC}"));
      assert.equal(original.archive.category, "人物关系");
      assert.equal(original.archive.clusterKey, "rival-career-" + group);
      assert.ok(original.archive.variantLabel.includes(original.title));
      assert.ok(!original.title.includes("{NPC}"));
      assert.ok(event.body.join("").includes("放榜同学"));
      assert.doesNotMatch(JSON.stringify(event), /\{NPC\}|\{奖牌\}/);
      assert.equal(nextRivalCareerEvent({ ...scenario, resolvedEvents: [id] }), null);
      assert.equal(nextRivalCareerEvent({ ...scenario, candidates: [] }), null);
      for (const [i, choice] of event.choices.entries()) {
        assert.ok(!choice.preview && choice.result && Object.keys(choice.effects).length);
        assert.ok(choice.id.endsWith(scenario.candidates[0].rival.id));
        const alias = original.choices[i].id;
        const custom = engine.applyStoryTextOverride(event, { [id]: {
          choices: { [alias]: { result: "{NPC}收到了。" } },
        } });
        assert.equal(custom.choices[i].result, "放榜同学收到了。");
      }
    }
  }
  assert.deepEqual([...reached].sort(), catalog.map(item => item.id).sort());
});

function turningScenarios(personality) {
  const junior = rivals.find(r => r.scope === "school-other" && r.gradeRelation === "下届");
  const spring = year.springSchoolWeek;
  const seed = Array.from({ length: 1000 }, (_, i) => "WINTER-" + i)
    .find(value => rivalWinterDelta(peer, value, spring) > 0);
  assert.ok(seed);
  const base = { seed, resolvedEvents: [], personalityOf: () => personality };
  const contact = { name: "放榜同学", rival: peer };
  const winter = { ...base, week: spring, springSchoolWeek: spring, candidates: [contact] };
  const mentor = { ...base, week: 78, candidates: [{ ...contact, rival: junior }] };
  const teaching = nextRivalCareerEvent(mentor).choices.find(choice => choice.textAlias === "teach");
  const standing = (attemptNumber, rival, playerGap, rank) => {
    const examWeek = attemptNumber === 1 ? year.firstExamWeek : year.secondExamWeek;
    return { ...base, week: examWeek + 4, candidates: [{ ...contact, rival }],
      officialAttempt: { ...world, attemptNumber, examWeek, finalRank: world.teamPlaces + playerGap, enteredTeam: false,
        namedResults: [{ rivalId: rival.id, rank, enteredTeam: rank <= world.teamPlaces }] } };
  };
  const relationships = { [peer.id]: { route: "dating" } };
  const career = season("RETURNING", year.secondExamWeek, result(3), personality);
  assert.ok(career.firstTeam && !career.retiredWeek);
  return {
    mentor,
    "winter-left": { ...winter, candidates: [{ ...contact, retiredWeek: spring - 2 }] },
    "winter-studied": winter,
    "league-2-taught": { ...standing(2, junior, 1, world.teamPlaces), storyTags: teaching.effects.tags },
    "league-2-medalist": { ...standing(2, peer, 7, 32), candidates: [{ ...contact, career }],
      nationalAttempts: [{ attemptNumber: 1, namedResults: [{ rivalId: peer.id, finalRank: 199, medal: "银牌" }] }] },
    "league-1-partner": { ...standing(1, peer, 2, 7), relationships },
    "league-2-partner": { ...standing(2, peer, 2, 4), relationships },
  };
}

test("只有在校亲自讲题的学弟妹拿到最后席位才回响；同名、借书、同分落选保留原剧情", () => {
  const cases = turningScenarios("reserved");
  const taught = cases["league-2-taught"];
  const junior = taught.candidates[0].rival;
  const choices = nextRivalCareerEvent(cases.mentor).choices;
  const lend = choices.find(choice => choice.textAlias === "lend");
  const run = patch => nextRivalCareerEvent({ ...taught, ...patch })?.id;
  assert.match(run({}), /-taught-reserved$/);
  assert.match(run({ storyTags: lend.effects.tags }), /-junior$/);
  assert.match(run({ storyTags: ["taught:other:reserved"] }), /-junior$/);
  assert.match(run({ personalityOf: () => "warm" }), /-junior$/);
  assert.equal(run({ officialAttempt: { ...taught.officialAttempt,
    namedResults: [{ rivalId: junior.id, rank: world.teamPlaces, enteredTeam: false }] } }), undefined);
  assert.equal(run({ officialAttempt: { ...taught.officialAttempt, finalRank: world.teamPlaces + 2 } }), undefined);
  for (const week of [55, 68, 87, 95])
    assert.equal(nextRivalCareerEvent({ ...cases.mentor, week }), null);
  assert.equal(nextRivalCareerEvent({ ...cases.mentor, candidates: [{ ...taught.candidates[0], retiredWeek: 71 }] }), null);
});

test("差两名看省队线和在交往的本人，去年拿牌看国赛正式名次，不能把进队当作奖牌", () => {
  const cases = turningScenarios("warm");
  for (const attempt of [1, 2]) {
    const partner = cases["league-" + attempt + "-partner"];
    const run = patch => nextRivalCareerEvent({ ...partner, ...patch });
    for (const route of ["broken-up", "friend", "crush", "neutral"])
      assert.equal(run({ relationships: { [peer.id]: { route } } }), null);
    assert.equal(run({ relationships: { other: { route: "dating" } } }), null);
    assert.equal(run({ candidates: [{ ...partner.candidates[0], rival: { ...peer, scope: "national" } }] }), null);
    assert.equal(run({ officialAttempt: { ...partner.officialAttempt, finalRank: world.teamPlaces + 3 } }), null);
    assert.equal(run({ officialAttempt: { ...partner.officialAttempt, enteredTeam: true } }), null);
    assert.equal(run({ officialAttempt: { ...partner.officialAttempt,
      namedResults: [{ rivalId: peer.id, rank: world.teamPlaces, enteredTeam: false }] } }), null);
  }
  const medal = cases["league-2-medalist"];
  const row = medal.nationalAttempts[0].namedResults[0];
  assert.match(nextRivalCareerEvent(medal).body.join(""), /银牌/);
  for (const patch of [{ rivalId: "other" }, { finalRank: undefined }, { medal: undefined }, { finalRank: -1 }]) {
    const event = nextRivalCareerEvent({ ...medal,
      nationalAttempts: [{ attemptNumber: 1, namedResults: [{ ...row, ...patch }] }] });
    assert.equal(event.id, "rival-career-league-2-dropped");
    assert.doesNotMatch(event.body.join(""), /奖牌|金牌|铜牌|银牌/);
  }
  assert.equal(nextRivalCareerEvent({ ...medal, nationalAttempts: [] }).id, "rival-career-league-2-dropped");
});

test("寒假加练和松懈有升有降，统计近零，只有当年寒假真正退赛才在开学回访", () => {
  const winter = turningScenarios("competitive")["winter-studied"];
  const spring = year.springSchoolWeek;
  const values = Array.from({ length: 3000 }, (_, i) => rivalWinterDelta(peer, "WINTER-" + i, spring));
  assert.ok(values.filter(v => v > 0).length > 300 && values.filter(v => v < 0).length > 300);
  assert.ok(Math.abs(values.reduce((sum, v) => sum + v) / values.length) < 0.15);
  const progress = week => rivalWinterDelta(peer, winter.seed, week);
  for (let y = 2000; y < 2050; y++) {
    const back = engine.calendarFor(y, 1).springSchoolWeek;
    assert.equal(progress(back - 5), 0);
    assert.ok(progress(back - 4) < progress(back - 2));
    assert.ok(progress(back) > progress(year.firstExamWeek) && progress(year.firstExamWeek) > progress(year.secondExamWeek));
  }
  assert.equal(rivalWinterDelta({ ...peer, scope: "province" }, winter.seed, spring), 0);
  assert.equal(rivalWinterDelta({ ...peer, gradeRelation: "下届" }, winter.seed, spring), 0);
  const actual = engine.rivalSnapshot(peer, winter.seed, spring);
  const before = engine.rivalSnapshot(peer, winter.seed, spring, undefined,
    { levelDelta: -progress(spring), previousLevelDelta: -progress(spring - 3) });
  assert.ok(actual.level > before.level);
  for (const week of [spring - 1, spring + 7]) assert.equal(nextRivalCareerEvent({ ...winter, week }), null);
  for (const retiredWeek of [spring - 5, spring])
    assert.equal(nextRivalCareerEvent({ ...winter, candidates: [{ ...winter.candidates[0], retiredWeek }] }), null);
});

test("对手临场发挥随时间和生涯改变，读档稳定，不给全体同学统一加减分", () => {
  const samples = [];
  for (let i = 0; i < 400; i++) {
    const seed = "FORM-" + i;
    const career = season(seed);
    const week = year.secondExamWeek;
    const shift = rivalComposure(peer, seed, week, career);
    assert.equal(shift, rivalComposure(peer, seed, week, JSON.parse(JSON.stringify(career))));
    assert.notEqual(shift, rivalComposure(peer, seed, week));
    assert.notEqual(shift, rivalComposure(peer, seed, week - 1, career));
    assert.notEqual(shift, rivalComposure({ ...peer, id: "other" }, seed, week));
    assert.equal(rivalComposure(peer, seed, week - 52), rivalComposure(peer, seed, week - 52, career));
    samples.push(shift);
  }
  assert(Math.min(...samples) < -1 && Math.max(...samples) > 1);
  assert(samples.every(n => Math.abs(n) < 2.6));
  assert(Math.abs(samples.reduce((a, b) => a + b) / samples.length) < 0.15);
});

// Force the actual final seat with shared scores; everything from the official
// event through retirement and re-entry uses the production handlers.
function publish(season, qualified, { known = true, san = 75, resolved = [], retire = false, partner = false, medal = false } = {}) {
  const storage = new Map();
  const game = fixture.start({ storage });
  game().setSeed("RETURNING");
  game().startCareer();
  game().setFirstChoice(game().openingEvent.choices[0].id);
  game().confirmOpening();
  game().continueAfterEventResult();
  game().saveGame();
  const slot = "shengjing-rensheng-save-v1";
  const save = JSON.parse(storage.get(slot));
  const { firstExamWeek, secondExamWeek } = game().calendar;
  const student = season === 2 && !qualified && !partner
    ? rivals.find(r => r.scope === "school-other" && r.gradeRelation === "下届") : peer;
  const examWeek = season === 1 ? firstExamWeek : secondExamWeek;
  const rawScore = qualified ? 90 : 86;
  const ahead = partner ? 17 : 16;
  const attempt = {
    ...world, attemptNumber: season, examWeek, maxScore: 160, rawScore, estimateLow: 82, estimateHigh: 92,
    draftScore: rawScore, appealDelta: 0, breakdown: [],
    competitorScores: [...Array(ahead).fill(92), 88, ...Array(178 - ahead).fill(40)],
    namedResults: [{ rivalId: student.id, score: 88, name: "放榜同学", school: "本校", knownAtExam: known }],
  };
  if (partner) attempt.namedResults[0].score = 92;
  const previous = medal ? { ...attempt, ...result(16), examWeek: firstExamWeek, enteredTeam: true } :
    { ...attempt, attemptNumber: 1, examWeek: firstExamWeek,
    finalRank: 18, finalScore: 86, enteredTeam: false,
    namedResults: [{ ...attempt.namedResults[0], rivalId: peer.id, rank: 17, enteredTeam: true }] };
  const nationalAttempts = medal ? [engine.simulateNationalExam(stats, "RETURNING", game().calendar.firstNationalWeek, 1, 0,
    [{ rival: student, name: "放榜同学", knownAtExam: true }], previous)] : [];
  const reopen = (edit = {}) => {
    storage.set(slot, JSON.stringify({ ...JSON.parse(storage.get(slot)), ...edit }));
    game().loadGame(false, 0);
    assert.doesNotMatch(game().saveNotice, /失败|无法|没有找到/);
  };
  reopen({
    week: examWeek + 4, playerStats: { ...save.playerStats, san, social: known ? 100 : 0 },
    provincialAttempts: season === 1 ? [attempt] : [previous, attempt],
    nationalAttempts,
    pendingEvent: game().makeOfficialResultEvent(attempt, []), eventChoice: null, resolvedEvents: resolved,
    retiredRivalWeeks: retire ? { [student.id]: examWeek + 1 } : {},
  });
  const reload = (edit) => { game().saveGame(); reopen(edit); };
  if (partner) game().setRivalRelationships({ [student.id]: { route: "dating" } });
  game().setEventChoice(game().pendingEvent.choices[0].id);
  game().resolvePendingEvent();
  return { game, reload };
}

test("从真实放榜处理器读恋人和奖牌，读档后能回消息，次年落选仍走原离队流程", () => {
  for (const season of [1, 2]) {
    const { game, reload } = publish(season, false, { partner: true });
    assert.equal(game().provincialAttempts.at(-1).finalRank, world.teamPlaces + 2);
    reload();
    game().continueAfterEventResult();
    const event = game().pendingEvent;
    assert.equal(event.id, "rival-career-league-" + season + "-partner-competitive");
    game().setEventChoice(event.choices[0].id);
    game().resolvePendingEvent();
    game().continueAfterEventResult();
    assert.equal(game().retirementFlow?.stage, season === 2 ? "second-failure" : undefined);
    assert.ok(game().rivalRelationships[peer.id].sharedMemories.includes(event.choices[0].id));
  }
  const { game, reload } = publish(2, true, { medal: true });
  reload();
  game().continueAfterEventResult();
  assert.equal(game().pendingEvent.id, "rival-career-league-2-medalist-competitive");
  const award = game().nationalAttempts[0].namedResults.find(row => row.rivalId === peer.id);
  assert.ok(game().pendingEvent.body.join("").includes("国赛" + award.medal));
  assert.equal(game().retirementFlow, null);
});

test("两次名单确认当周按正式席位接到消息，进队不等集训结束，熟人榜单仍在原周", () => {
  for (const [season, qualified, variant] of [
    [1, false, "neighbor"], [1, true, "missed"], [2, false, "junior"], [2, true, "dropped"],
  ]) {
    const { game, reload } = publish(season, qualified);
    const expected = `rival-career-league-${season}-${variant}`;
    assert.equal(game().eventResultNotice.nextAction?.event?.id, expected);
    assert.equal(game().provincialAttempts.at(-1).enteredTeam, qualified);
    assert.equal(game().weekPhase.isTraining, qualified);
    reload();
    game().continueAfterEventResult();
    assert.equal(game().pendingEvent?.id, expected);
    assert.match(game().pendingEvent.body.join(""), /放榜同学/);
    assert.equal(game().retirementFlow, null);
    game().setEventChoice(game().pendingEvent.choices[0].id);
    game().resolvePendingEvent();
    game().continueAfterEventResult();
    assert.equal(game().resolvedEvents.filter(id => id === expected).length, 1);
    assert.equal(game().retirementFlow?.stage, season === 2 && !qualified ? "second-failure" : undefined);
    const state = game();
    const milestone = offset => engine.findMilestoneEvent(state.week + offset, state.calendar, state.resolvedEvents,
      state.provincialAttempts, state.nationalAttempts, state.storyTags, state.seed);
    if (qualified) assert.equal(milestone(1)?.id, `national-${season}-camp-choice`);
    if (season === 1 || qualified) assert.ok(milestone(2)?.id.startsWith(`provincial-${season}-named-aftermath-`));
  }
});

test("二次落榜读档不跳过待回的消息，离队各步不回到开头，最终回到原周常规班", () => {
  const { game, reload } = publish(2, false);
  const week = game().week;
  reload();
  assert.equal(game().retirementFlow, null);
  game().continueAfterEventResult();
  const message = game().pendingEvent;
  assert.equal(message?.id, "rival-career-league-2-junior");
  game().setEventChoice(message.choices[1].id);
  reload();
  assert.equal(game().retirementFlow, null);
  assert.equal(game().eventChoice, message.choices[1].id);
  game().resolvePendingEvent();
  for (const step of [0, 1, 2]) {
    reload();
    game().continueAfterEventResult();
    const flow = game().retirementFlow;
    assert.equal(flow?.stage, "second-failure");
    assert.equal(flow.step, step);
    assert.equal(flow.resumeWeek, week);
    const choice = game().retirementScene(flow, game().playerStats).choices[0];
    game().setRetirementChoice(choice.id);
    reload();
    assert.equal(game().retirementChoice, choice.id);
    game().resolveRetirementChoice();
  }
  reload();
  game().continueAfterEventResult();
  assert.ok(game().regularSchoolOnly);
  assert.equal(game().week, week);
  assert.equal(game().retirementFlow, null);
  assert.equal(game().resolvedEvents.filter(id => id === message.id).length, 1);
});

test("不向陌生人、已离队者或同届已读者重发消息；低 SAN 与无消息旧档仍保留离队流程", () => {
  for (const options of [{ known: false }, { retire: true }, { san: 18 }, { resolved: ["rival-career-league-2-dropped"] }]) {
    const { game, reload } = publish(2, false, options);
    assert.equal(game().eventResultNotice.nextAction, undefined);
    assert.equal(game().retirementFlow?.stage, "second-failure");
    reload({ retirementFlow: null });
    assert.equal(game().retirementFlow?.step, 0);
  }
});
