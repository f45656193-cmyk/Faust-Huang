// node scripts/check-school-scores.mjs --seeds=3 --weeks=12,35,64 --plans=study,rest
// --plans=study,rest,pace,focus-1: broad study, no extra study, broad study
// with spare points used for rest, or one subject (0=Chinese … 5=biology).
// --raw: emit individual post-return exams for paired comparisons.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { plannerFixture } from "../tests/planner-harness.mjs";

const args = process.argv.slice(2);
const option = (key, fallback) => args.find(a => a.startsWith("--" + key + "="))?.split("=")[1] ?? fallback;
const samples = Number(option("seeds", "2"));
const weeks = option("weeks", "12,35,64").split(",").map(Number);
const plans = option("plans", "study,rest").split(",");
assert(args.every(a => /^(--raw|--(?:seeds|weeks|plans)=.+)$/.test(a)), "Unknown option");
assert(Number.isInteger(samples) && samples > 0);
assert(weeks.every(w => Number.isInteger(w) && w >= 1 && w <= 104));
assert(plans.every(p => /^(study|rest|pace|focus-[0-5])$/.test(p)));
assert(new Set(weeks).size === weeks.length && new Set(plans).size === plans.length, "Duplicate week or plan");

const { engine, start } = plannerFixture();
const compiled = file => createRequire(import.meta.url)(join(engine.testBuildRoot, "app", file));
const { weeklyActions, textbooks } = compiled("game-data.js");
const { regularSchoolActions } = compiled("regular-school.js");
const subjectActions = existsSync(join(engine.testBuildRoot, "app/school-study.js"))
  ? compiled("school-study.js").subjectActions : [];
const actions = new Map([...weeklyActions, ...regularSchoolActions, ...subjectActions].map(a => [a.id, a]));
for (const plan of plans.filter(p => p.startsWith("focus-"))) {
  assert(actions.has("regular-" + plan), "No action for " + plan);
}

function nextAction(x, plan) {
  const { schedule, remainingTime, week, playerStats: p } = x;
  const rest = actions.get("recovery");
  const recovery = schedule.filter(a => a.id === "recovery").length;
  // Always reserve a break, and take extra breaks when SAN is low.
  if (recovery < Math.max(1, Math.ceil((58 - p.san) / 4))) return rest;
  if (x.regularSchoolOnly) {
    if (plan === "rest") return rest;
    const core = actions.get("regular-" + (plan === "pace" ? "study" : plan));
    if (remainingTime >= core.cost) return core;
    return plan === "pace" || !x.ordinaryCalendar.inClass ? rest : actions.get("regular-office-hour");
  }
  // Same competition preparation for every route up to the withdrawal.
  if (!x.weekPhase.isTraining && week % 3 === 1 && remainingTime >= 2 &&
      !schedule.some(a => a.id === "regular-study")) return actions.get("regular-study");
  const progress = b => p.bookStudy[b.id].course + p.bookStudy[b.id].notes +
    p.bookStudy[b.id].practice * 4 + schedule.filter(a => a.bookEffect?.bookId === b.id).length * 13;
  const book = [...textbooks].sort((a, b) => progress(a) - progress(b))[0];
  const b = p.bookStudy[book.id];
  return engine.makeBookAction(book, b.lectureSessions < book.maxLectureSessions && b.course < book.lectureCap
    ? "lecture" : remainingTime >= 2 && b.notes < 65 ? "notes" : "practice");
}

function play(seed, origin, target, plan) {
  const r = start();
  r().setSeed(seed);
  r().setSelectedId(origin);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  const exams = [];
  let returned, written, requested = false, studyPoints = 0, absences = 0;
  const run = { seed, origin, target, plan };
  for (let step = 0; step < 3000; step++) {
    const x = r(), p = x.playerStats;
    const where = [seed, origin, target, plan, x.week].join("/");
    if (x.regularSchoolOnly) returned ??= x.week;
    if (x.eventResultNotice) { x.continueAfterEventResult(); continue; }
    if (x.pendingWeekReview) { x.setPendingWeekReview(null); continue; }
    if (x.pendingAssessment) {
      const a = x.pendingAssessment;
      if (a.type === "school" && returned) {
        assert(written && written.week === x.week - 1, where + " unexpected exam");
        assert.deepEqual(a.subjects.map(row => row.name), ["语文", "数学", "英语", "物理", "化学", "生物"], where);
        assert.deepEqual(a.subjects.map(row => row.maxScore), [150, 150, 150, 100, 100, 100], where);
        assert.equal(a.maxScore, 750, where);
        let total = 0;
        for (const row of a.subjects) {
          assert(Number.isInteger(2 * row.score) && row.score >= 0 && row.score <= row.maxScore, where);
          total += row.score;
        }
        assert.equal(a.totalScore, total, where);
        assert(Number.isInteger(a.rank) && a.rank >= 1 && a.rank <= a.participants, where);
        if (subjectActions.length) {
          assert.equal(p.schoolStudy?.practice.length, 6, where + " missing subject practice");
          assert(p.schoolStudy.practice.every(v => Number.isFinite(v) && v >= 0 && v <= 1), where);
        }
        exams.push({ ...run, returned, ...written, total, rank: a.rank, practice: p.schoolStudy?.practice,
          scores: Object.fromEntries(a.subjects.map(row => [row.name, row.score])) });
        written = undefined;
      }
      x.setAssessmentChoice(p.san < 47 ? "rest" : "review");
      r().resolveAssessment();
      continue;
    }
    if (x.pendingHealthAbsences.length) {
      if (returned && written) { absences++; written = undefined; }
      x.setPendingHealthAbsences([]);
      continue;
    }
    if (x.pendingEvent) {
      const choice = x.healthAwareEventChoices(x.pendingEvent, p, x.week)
        .find(c => (c.effects.pocketMoney ?? 0) + p.pocketMoney >= 0);
      assert(choice, where);
      x.setEventChoice(choice.id); r().resolvePendingEvent(); continue;
    }
    if (x.retirementFlow) {
      const choices = x.retirementScene(x.retirementFlow, p).choices;
      const choice = choices.find(c => c.action === (x.week >= target ? "retire" : "cancel"))
        ?? choices.find(c => c.action === "advance") ?? choices[0];
      x.setRetirementChoice(choice.id); r().resolveRetirementChoice(); continue;
    }
    if (x.postCareerState || x.screen === "complete" || x.ordinaryCalendar.gradeThree) {
      assert(returned && exams.length && !written, where + " incomplete route");
      return { ...run, returned, exams, studyPoints, absences };
    }
    if (x.screen === "retired") { x.startRegularReturn(p, "退赛回班"); continue; }
    if (!requested && x.week >= target && x.week >= x.retirementCooldownUntil && !x.regularSchoolOnly) {
      requested = true;
      x.setRetirementFlow({ stage: x.retirementStageFor(x.week, x.storyTags, x.nationalAttempts),
        step: 0, initiatedBy: "self" });
      continue;
    }
    if (x.canSettleWeek) {
      if (returned) {
        studyPoints += x.schedule.filter(a => a.category === "regular").reduce((n, a) => n + a.cost, 0);
        assert(!written, where + " missing school result");
        const { exam, term } = x.ordinaryCalendar;
        if (exam) written = { week: x.week, year: Math.ceil(term / 2), kind: exam.key, sanBefore: p.san, studyPoints };
      }
      x.settleWeek();
      continue;
    }
    const action = nextAction(x, plan);
    x.addAction(action);
    if (r().remainingTime === x.remainingTime) r().addAction(actions.get("recovery"));
    assert(r().remainingTime < x.remainingTime, where + " blocked " + action.id);
  }
  throw Error("Stalled " + JSON.stringify(run));
}

function stats(rows) {
  const sorted = rows.map(row => row.total).sort((a, b) => a - b);
  const n = sorted.length;
  const p = q => sorted[Math.ceil(n * q) - 1];
  const high = sorted.filter(score => score >= 700).length;
  return { n, mean: +(sorted.reduce((a, b) => a + b) / n).toFixed(1),
    p10: p(.1), p50: p(.5), p90: p(.9), max: p(1), high, pct700: +(100 * high / n).toFixed(1) };
}
const runs = [];
for (let i = 0; i < samples; i++) for (const origin of engine.origins) {
  for (const target of weeks) for (const plan of plans) {
    runs.push(play("SCHOOL-" + i, origin.id, target, plan));
  }
}
const rows = runs.flatMap(r => r.exams);
const monthly = rows.filter(r => r.kind === "monthly");
const bySubject = Object.fromEntries(plans.map(plan => {
  const subset = monthly.filter(r => r.plan === plan);
  return [plan, Object.fromEntries(Object.keys(subset[0]?.scores ?? {}).map(k =>
    [k, +(subset.reduce((n, r) => n + r.scores[k], 0) / subset.length).toFixed(1)]))];
}));
const by = (list, ...keys) => Object.fromEntries(Object.entries(
  Object.groupBy(list, r => keys.map(k => r[k]).join("/"))).map(([k, subset]) => [k, stats(subset)]));
console.log(JSON.stringify({
  version: "current", runs: runs.length, samples, weeks, plans,
  absences: runs.reduce((s, r) => s + r.absences, 0),
  returns: [...new Set(runs.map(r => r.target + "->" + r.returned))],
  monthly: by(monthly, "plan"), subjects: bySubject, monthlyByReturn: by(monthly, "plan", "returned"),
  monthlyByOrigin: by(monthly, "plan", "origin"),
  assessments: by(rows, "plan", "year", "kind"), ...(args.includes("--raw") ? { rows } : {}),
}, null, 2));
