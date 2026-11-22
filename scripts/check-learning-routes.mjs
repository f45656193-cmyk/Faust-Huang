import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { loadGameEngine } from "../tests/load-game-engine.mjs";
import * as gameData from "../app/game-data.ts";
import { defaultSupplementaryBookStudy } from "../app/supplementary-books.ts";
import * as mentalState from "../app/mental-state.ts";

const keys = ["module1", "module2", "module3", "module4"];
const studyKeys = [...keys, "reasoning", "problemSpeed", "academics", "experiment"];
const mastery = (stats) => keys.reduce((total, key) => total + stats[key], 0) / keys.length;
const round = (n) => +n.toFixed(1);

function run({ engine, data, mentalState }, origin, strategy, seed) {
  const base = fieldEngine.hashSeed(`${seed}-${origin.id}`);
  const year = 2027 + base % 2;
  const world = fieldEngine.provinceFieldProfile(base);
  const { textbooks, weeklyActions } = data;
  const { normalizeMentalDevelopment, settleMentalWeek, stressCostMultiplier } = mentalState;
  const action = (id) => weeklyActions.find((entry) => entry.id === id);
  const stages = ["国庆外培-南辰", "寒假外培-南辰"];
  let stats = {
    ...Object.fromEntries(keys.map((key) => [key, 0])),
    reasoning: 4, problemSpeed: 16, experiment: 0, san: origin.stats.san,
    mindset: origin.stats.resilience,
    mental: normalizeMentalDevelopment(undefined, origin.stats.resilience),
    familySupport: origin.stats.familySupport, social: origin.stats.social,
    coachFavor: 0, peerFavor: 10, academics: 0, pocketMoney: 100,
    regularNeglectWeeks: 0, competitionNeglectWeeks: 0,
    experimentModules: Object.fromEntries(keys.map((key) => [key, 0])),
    bookStudy: Object.fromEntries(textbooks.map((book) => [book.id, { course: 0, notes: 0, practice: 0, retention: 100, lectureSessions: 0, lastStudiedWeek: 0 }])),
    supplementaryBookStudy: defaultSupplementaryBookStudy(),
  };
  let lowWeeks = 0;
  let cursor = 0;
  const league = [];
  const national = [];
  const lastNationalWeek = engine.calendarFor(year, 1).secondNationalWeek;
  let yearTwoEnd;
  for (let week = 1; week <= 104 || league[1]?.enters && week <= lastNationalWeek; week++) {
    const date = engine.calendarFor(year, week);
    const phase = engine.getWeekPhase(week, origin.stats.schoolSupport, date, stages);
    const plan = [];
    let free = phase.freePoints;
    const add = (item) => {
      if (!item || free < item.cost) return;
      free -= item.cost;
      plan.push(item);
    };
    const weeksToExam = Math.min(...[date.firstExamWeek, date.secondExamWeek].filter((value) => value >= week)) - week;
    const aggressive = strategy === "overwork" || strategy === "sprint" && weeksToExam <= 2 || strategy === "rebuild" && week <= 18;
    if (!aggressive && (stats.san < 67 || week % 3 === 0)) add(action("recovery"));
    if (!aggressive && stats.san < 60) add(action("recovery"));
    if (!aggressive && !phase.isTraining && !phase.isLeave &&
      (strategy !== "focused" || week % 2 === 0)) add(action("regular-study"));
    while (free > 0) {
      const book = textbooks[cursor++ % textbooks.length];
      const state = stats.bookStudy[book.id];
      const lectures = state.lectureSessions + [...phase.fixed, ...plan].filter((item) => item.bookEffect?.bookId === book.id).reduce((sum, item) => sum + (item.bookEffect.lectureSession ?? 0), 0);
      const practiceUnlocked = state.course >= 30 || state.notes >= 30 || state.course * state.retention / 100 >= 18;
      const mode = aggressive && practiceUnlocked ? "practice"
        : !aggressive && state.retention < 88 && state.notes >= 25 && week - state.lastStudiedWeek >= 2 ? "review-notes"
        : lectures < book.maxLectureSessions ? "lecture"
        : free >= 2 && state.notes < (aggressive ? 30 : 55) ? "notes"
        : practiceUnlocked ? "practice" : state.notes >= 25 ? "review-notes" : null;
      add(mode ? engine.makeBookAction(book, mode) : action("recovery"));
    }
    const adjusted = engine.adjustedWeeklyEffects(plan, stats, seed, week, 0, origin.id);
    const effects = { ...adjusted.effects };
    const exam = phase.fixed.find((item) => item.assessment?.type === "competition")
      ?? phase.fixed.find((item) => item.assessment);
    const stressCost = stressCostMultiplier(stats.mindset, stats.mental);
    const examPressure = Math.min(0, exam?.effects.san ?? 0) * stressCost;
    for (const item of phase.fixed) for (const [key, amount] of Object.entries(item.effects)) {
      if (typeof amount !== "number") continue;
      const gain = key === "san" && amount < 0 ? amount * stressCost
        : amount > 0 && studyKeys.includes(key) ? amount * adjusted.learningFactor * (item.coachBonus ?? 1) : amount;
      effects[key] = (effects[key] ?? 0) + gain;
    }
    effects.san = (effects.san ?? 0) - examPressure;
    const next = engine.applyEffects(stats, effects, true);
    const studyActions = plan.filter((item) => item.category === "study").length;
    const { san, mental } = settleMentalWeek({ san: next.san, mindset: next.mindset, mental: stats.mental, netSanChange: effects.san, rested: plan.some((item) => item.id === "recovery"), studyActions, assessment: Boolean(exam), onLeave: phase.isLeave });
    next.competitionNeglectWeeks = studyActions ? 0 : stats.competitionNeglectWeeks + 1;
    next.bookStudy = engine.updateBookStudy(stats.bookStudy, plan, phase.fixed, adjusted.learningFactor, week, next.competitionNeglectWeeks).next;
    for (const key of keys) next[key] = engine.weightedModuleProgress(next.bookStudy, key);
    next.mental = mental;
    next.san = san;
    if (week === date.firstExamWeek || week === date.secondExamWeek) {
      const number = week === date.firstExamWeek ? 1 : 2;
      const named = [
        ...textbookAndStoryRivals.map((rival) => ({ rival, name: rival.name, knownAtExam: true })),
        ...fieldEngine.generatedCoreRivalContexts(seed, week, next.social, {
          同届: world.coreSameGrade, 上届: world.coreUpperGrade, 下届: world.coreLowerGrade,
        }),
      ];
      const attempt = engine.simulateProvincialExam(next, seed, week, number, world, 0, named);
      league.push({ score: attempt.rawScore, rank: attempt.draftRank, field: attempt.seriousFieldSize,
        participants: attempt.participants, teamPlaces: world.teamPlaces,
        enters: attempt.draftRank <= world.teamPlaces, san, mastery: round(mastery(next)) });
      if (league.at(-1).enters) stages.push(`第${number}次省赛-进入省队`);
      if (shortRun) {
        yearTwoEnd = { lowWeeks, finalSan: round(san), mastery: round(mastery(next)) };
        break;
      }
    }
    if (week === date.firstNationalWeek || week === date.secondNationalWeek) {
      const number = week === date.firstNationalWeek ? 1 : 2;
      if (league[number - 1]?.enters) {
        const attempt = engine.simulateNationalExam(next, seed, week, number);
        national.push({ score: attempt.theoryRaw, experiment: attempt.qualifiedForExperiment, medal: attempt.medal });
      }
    }
    next.san = Math.max(0, san + examPressure);
    if (next.san < 30) lowWeeks++;
    stats = next;
    if (week === 104) yearTwoEnd = { lowWeeks, finalSan: round(stats.san), mastery: round(mastery(stats)) };
  }
  return { league, national, ...yearTwoEnd };
}

const engines = [{ version: "current", engine: loadGameEngine(), data: gameData, mentalState }];
const fieldEngine = engines[0].engine;
const textbookAndStoryRivals = gameData.rivals;
const shortRun = process.argv.includes("--only-first");
const baselineIndex = process.argv.indexOf("--baseline");
if (baselineIndex >= 0) {
  const require = createRequire(import.meta.url);
  const base = path.resolve(process.argv[baselineIndex + 1], "app");
  engines.unshift({ version: "baseline", engine: require(path.join(base, "page.js")).gameEngine, data: require(path.join(base, "game-data.js")), mentalState: require(path.join(base, "mental-state.js")) });
}
const strategies = ["steady", "focused", "sprint", "overwork", "rebuild"];
const samples = engines.flatMap((variant) => variant.engine.origins.flatMap((origin) =>
  Array.from({ length: 5 }, (_, index) => `LEARNING-ROUTE-${origin.id}-${index}`).flatMap((seed) =>
    strategies.map((strategy) => ({ version: variant.version, seed, origin: origin.id, strategy, ...run(variant, origin, strategy, seed) })))));
const avg = (values) => values.length ? round(values.reduce((sum, n) => sum + n, 0) / values.length) : null;
const mid = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null;
};
const results = engines.flatMap(({ version }) => strategies.map((strategy) => {
  const routes = samples.filter((sample) => sample.strategy === strategy && sample.version === version);
  const exams = routes.flatMap((route) => route.league);
  const national = routes.flatMap((route) => route.national);
  const firstYear = routes.map((route) => route.league[0]).filter(Boolean);
  return { version, strategy, routes: routes.length, lowWeeks: avg(routes.map((route) => route.lowWeeks)), finalSan: avg(routes.map((route) => route.finalSan)), mastery: avg(routes.map((route) => route.mastery)), firstYearMastery: avg(firstYear.map(({ mastery }) => mastery)), firstYearRankMedian: mid(firstYear.map(({ rank }) => rank)), firstYearTop80: firstYear.filter(({ rank }) => rank <= 80).length, firstYearTeam: firstYear.filter(({ enters }) => enters).length, leagueMean: avg(exams.map(({ score }) => score)), provinceTeamCount: exams.filter(({ enters }) => enters).length, nationalEntries: national.length, nationalTheoryMean: avg(national.map(({ score }) => score)), nationalExperimentCount: national.filter(({ experiment }) => experiment).length, medals: Object.fromEntries(["金牌", "银牌", "铜牌"].map((medal) => [medal, national.filter((entry) => entry.medal === medal).length])) };
}));
fs.writeFileSync(shortRun ? "work/learning-route-first-year.json" : "work/learning-route-balance.json", JSON.stringify({
  scope: "周计划、教材、心理和正式考试函数串联。联赛包括具名和无名对手，按评议不申诉；未加入随机剧情、道具、实验自主行动及玩家临场选择，晋级率不能外推。", results, samples }, null, 2));
console.table(results.map(({ medals, ...row }) => ({ ...row, ...medals })));
