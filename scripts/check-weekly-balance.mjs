import fs from "node:fs";
import { loadGameEngine } from "../tests/load-game-engine.mjs";
import { textbooks, weeklyActions } from "../app/game-data.ts";
import { defaultSupplementaryBookStudy } from "../app/supplementary-books.ts";
import { isOrdinarySchoolHealthWeek, normalizeMentalDevelopment, ordinarySchoolSanCost, settleMentalWeek, stressCostMultiplier } from "../app/mental-state.ts";
import { freshLowSanHistory, lowSanStudyLoads, observeLowSan, recordLowSanChoice } from "../app/low-san.ts";
import { makeLowSanEvent } from "../app/low-san-text.ts";

const engine = loadGameEngine();
const rows = [];
const baseline = process.argv.includes("--baseline");
for (const origin of engine.origins) {
  for (const strategy of ["steady", "overwork", "rest-only"]) {
    let stats = {
      module1: 0, module2: 0, module3: 0, module4: 0, reasoning: 4, problemSpeed: 16,
      experiment: 0, san: origin.stats.san, mindset: origin.stats.resilience, mental: normalizeMentalDevelopment(undefined, origin.stats.resilience),
      social: origin.stats.social, academics: 0, familySupport: origin.stats.familySupport,
      coachFavor: 0, peerFavor: 10, pocketMoney: 100, regularNeglectWeeks: 0, competitionNeglectWeeks: 0,
      bookStudy: Object.fromEntries(textbooks.map((book) => [book.id, { course: 0, notes: 0, practice: 0, retention: 100, lectureSessions: 0, lastStudiedWeek: 0 }])),
      supplementaryBookStudy: defaultSupplementaryBookStudy(),
    };
    let lowWeeks = 0;
    let recoveryActions = 0;
    let allActions = 0;
    let cursor = 0;
    let sanTotal = 0;
    let history = freshLowSanHistory();
    const healthEvents = [];
    for (let week = 1; week <= 104; week++) {
      const calendar = engine.calendarFor(2026, week);
      const phase = engine.getWeekPhase(week, origin.stats.schoolSupport, calendar, ["正式停课", "寒假外培-南辰", "国庆外培-南辰"]);
      const schedule = [];
      let remaining = phase.freePoints;
      const add = (action) => { if (action.cost > remaining) return false; schedule.push(action); remaining -= action.cost; return true; };
      if (strategy === "rest-only" || (!baseline && stats.san <= 8)) {
        while (remaining > 0) add(weeklyActions.find((action) => action.id === "recovery"));
      } else {
        if (strategy === "steady" && (stats.san < 65 || week % 3 === 0)) add(weeklyActions.find((action) => action.id === "recovery"));
        if (strategy === "steady" && remaining >= 2) add(weeklyActions.find((action) => action.id === "regular-study"));
        while (remaining > 0) {
          const book = textbooks[cursor++ % textbooks.length];
          const state = stats.bookStudy[book.id];
          const mode = strategy === "overwork" ? "practice" : state.lectureSessions < book.maxLectureSessions ? "lecture" : state.notes < 60 && remaining >= 2 ? "notes" : "review-notes";
          add(engine.makeBookAction(book, mode));
        }
      }
      const adjusted = engine.adjustedWeeklyEffects(schedule, stats, `WEEKLY-${origin.id}`, week, 0, origin.id);
      const effects = { ...adjusted.effects };
      for (const item of phase.fixed) for (const [key, amount] of Object.entries(item.effects)) {
        if (typeof amount !== "number") continue;
        effects[key] = (effects[key] ?? 0) + (key === "san" && amount < 0 ? amount * stressCostMultiplier(stats.mindset, stats.mental) : amount);
      }
      const studyLoad = schedule.filter(({ category }) => category === "study").reduce((sum, action) => sum + action.cost, 0);
      const load = studyLoad + schedule.filter(({ id }) => id === "regular-study").reduce((sum, action) => sum + action.cost, 0);
      const rested = schedule.some((action) => action.id === "recovery");
      const ordinarySchool = !baseline && isOrdinarySchoolHealthWeek(week, calendar.firstSchoolWeek, phase);
      if (ordinarySchool) {
        effects.san = (effects.san ?? 0) - ordinarySchoolSanCost(stats.mental, load, rested);
      }
      const assessment = phase.fixed.find((item) => item.assessment?.type === "competition") ?? phase.fixed.find((item) => item.assessment);
      const examPressure = Math.min(0, assessment?.effects.san ?? 0) * stressCostMultiplier(stats.mindset, stats.mental);
      const beforeExam = { ...effects, san: (effects.san ?? 0) - examPressure };
      let next = engine.applyEffects(stats, beforeExam, true);
      const development = settleMentalWeek({ san: next.san, mindset: next.mindset, mental: stats.mental, netSanChange: beforeExam.san, rested, studyActions: schedule.filter((action) => action.category === "study").length, assessment: Boolean(assessment), onLeave: phase.isLeave, ordinarySchool });
      next.san = Math.max(0, development.san + examPressure);
      next.mental = development.mental;
      next.bookStudy = engine.updateBookStudy(stats.bookStudy, schedule, phase.fixed, adjusted.learningFactor, week, stats.competitionNeglectWeeks).next;
      for (const moduleKey of ["module1", "module2", "module3", "module4"]) next[moduleKey] = engine.weightedModuleProgress(next.bookStudy, moduleKey);
      next.competitionNeglectWeeks = schedule.some((action) => action.category === "study") ? 0 : stats.competitionNeglectWeeks + 1;
      if (next.san < 45) next.mindset = Math.max(0, next.mindset - (45 - next.san) / 14 - (next.san < 25 ? 1.5 : 0));
      if (!baseline) {
        const { history: observed, scene } = observeLowSan(history, { week: week + 1,
          seed: `WEEKLY-${origin.id}`, san: next.san, sanChange: next.san - stats.san, mindset: next.mindset,
          ...lowSanStudyLoads(load, studyLoad, phase.freePoints),
          rested, calendarBusy: Boolean(assessment?.assessment?.type === "competition"), offCampus: phase.isTraining,
          inSchool: week + 1 >= calendar.firstSchoolWeek, coachFavor: next.coachFavor, family: "longterm", hasLabExperience: false });
        history = observed;
        if (scene) {
          const event = makeLowSanEvent(scene, week + 1, history);
          const priority = strategy === "overwork" ? ["hide", "later", "persist", "silence", "push", "protest"] : ["pause", "tell", "appointment", "care", "reduce", "keep"];
          const choice = priority.map((id) => event.choices.find((item) => item.id === id)).find(Boolean) ?? event.choices[0];
          history = recordLowSanChoice(history, scene, choice.id, week + 1);
          healthEvents.push(`${week + 1}:${scene.stage}-${scene.variant}`);
          next = engine.applyEffects(next, choice.effects);
        }
      }
      if (next.san < 30) lowWeeks++;
      recoveryActions += schedule.filter((action) => action.id === "recovery").length;
      allActions += schedule.length;
      sanTotal += next.san;
      stats = next;
    }
    rows.push({ origin: origin.id, strategy, lowWeeks, averageSan: +(sanTotal / 104).toFixed(1), endingSan: stats.san, startingResilience: origin.stats.resilience, endingResilience: stats.mental.resilience, strain: stats.mental.strain, averageMastery: +((stats.module1 + stats.module2 + stats.module3 + stats.module4) / 4).toFixed(1), recoveryShare: +(recoveryActions / allActions).toFixed(3), healthEvents, healthExit: history.exit });
  }
}
const issues = rows.filter((row) => row.strategy === "steady" && row.lowWeeks > 15);
fs.writeFileSync(baseline ? "work/weekly-balance-before-low-san.json" : "work/weekly-balance-report.json", JSON.stringify({ rows, issues, baseline, scope: "实际周计划与学习函数及低 SAN 单线；同周简化处理，不含其他剧情、道具、复盘和关系额外收益；标记离队后仍用原计划统计以便比较" }, null, 2));
console.log(JSON.stringify({ rows, issues }, null, 2));
if (issues.length) process.exitCode = 1;
