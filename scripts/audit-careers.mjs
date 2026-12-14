import assert from "node:assert/strict";
import { plannerFixture } from "../tests/planner-harness.mjs";
import { weeklyActions, textbooks } from "../app/game-data.ts";
import { parseCareerSave } from "../app/save-slots.ts";
import { requiresLoan, traitOptions } from "../app/challenge-traits.ts";
import { treasureBoard } from "../app/treasure.ts";

const actions = Object.fromEntries(weeklyActions.map(a => [a.id, a]));
const modes = ["steady", "overwork", "recover", "return", "real"];
const args = process.argv.slice(2);
const [count = "1", routes, campFocus] = args.filter(arg => !arg.startsWith("--"));
const plan = args.find(a => a.startsWith("--plan="))?.slice(7) ?? "balanced";
assert.ok(["balanced", "specialist", "lab", "theory", "single", "focused"].includes(plan));
const traits = [...new Set(args.filter(arg => arg.startsWith("--traits=")).flatMap(arg => arg.slice(9).split(",")))];
assert.ok(!args.includes("--traits"), "Use --traits=bus,pact,duty,borrow.");
for (const id of traits) assert(traitOptions.some(option => option.id === id), "Unknown trait: " + id);
const { engine, start } = plannerFixture();

// The live plan also contains a progress function, rebuilt on each render.
function checkTraitReload(before, after, location) {
  if (traits.length) assert.equal(JSON.stringify(after.weeklyChallenge), JSON.stringify(before.weeklyChallenge), location);
}

function play(seed, origin, mode, focus, firstYearOnly) {
  const r = start();
  r().setSeed(seed);
  r().setSelectedId(origin);
  if (traits.length) r().setSelectedTraits(traits);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().setRealQuestionMode(mode === "real");
  const events = [], exams = [], checks = [];
  const camps = [], earlyLabs = [];
  const traitUsage = { fixedWeeks: 0, cost: 0, blockedWeeks: 0, bookChanges: 0 };
  const training = [], time = { study: 0, labs: 0, rest: 0, other: 0, firstModule: 0 };
  const progress = p => ({
    knowledge: (p.module1 + p.module2 + p.module3 + p.module4) / 4,
    reasoning: p.reasoning, speed: p.problemSpeed, san: p.san, mindset: p.mindset,
    lab: Object.values(p.experimentModules).reduce((s, v) => s + v, 0) / 4,
  });
  let last = 1, requested = false, minSan = 100, settled = 0;
  for (let step = 0; step < 3000; step++) {
    const x = r(), p = x.playerStats, week = x.week;
    const location = [seed, origin, mode, week, x.pendingEvent?.id, x.retirementFlow?.stage].join("/");
    for (const id of traits) assert(x.storyTags.includes("challenge:" + id), location + " missing trait " + id);
    assert.ok(week >= last && (week <= last + 1 || x.postCareerState), location);
    last = week;
    for (const [key, value] of Object.entries(p)) {
      if (typeof value === "number") assert.ok(Number.isFinite(value), location + key);
    }
    minSan = Math.min(p.san, minSan);
    assert.ok(p.san >= 0 && p.san <= 100 && p.pocketMoney >= 0, location);
    if (x.postCareerState || (firstYearOnly && week > x.calendar.firstNationalWeek + 1)) {
      return { seed, origin, mode, plan, training, focus, camps, earlyLabs, week, settled, minSan, eventCount: events.length, health: events.filter(id => id.includes("low-san")),
        ...(traits.length ? { traits, traitUsage } : {}),
        exams: exams.length, mocks: exams.filter(e => e.mock), saves: checks.length,
        ...(process.argv.includes("--stories") ? {
          scenes: events.filter(id => /:(breath-|campus-story-|rival-career-|challenge-)/.test(id)),
          years: x.provincialAttempts.map(a => [a.paper?.style, a.response, a.paper?.focus]),
        } : {}),
        league: x.provincialAttempts.map(a => [a.finalRank, a.enteredTeam]), nationals: x.nationalAttempts.map(a => a.finalRank),
        finals: x.nationalAttempts.map(a => ({
          year: a.attemptNumber, theory: a.theoryRaw, theoryRank: a.theoryRank, san: a.sanAtExam,
          lab: a.qualifiedForExperiment && a.experimentScores.length
            ? a.experimentScores.reduce((s, row) => s + row.score, 0) / a.experimentScores.length : null,
          rank: a.finalRank, medal: a.medal,
        })),
        fields: x.provincialAttempts.map(a => {
          const score = a.finalScore ?? a.draftScore;
          const serious = a.seriousFieldSize, named = a.namedResults.length;
          const split = Math.max(0, serious - 1 - named);
          const casualAhead = a.competitorScores.slice(split, a.participants - 1 - named).filter(s => s > score).length;
          const rank = 1 + a.competitorScores.filter(s => s > score).length;
          if (a.finalRank != null) {
            assert.equal(a.finalRank, rank, location);
            assert.equal(a.enteredTeam, rank <= a.teamPlaces, location);
            assert.equal(a.finalAward === "省一等奖", rank <= a.firstPrizeEnd, location);
          }
          return { score, rank, serious, named, casualAhead, mastery: a.masteryAtExam,
            firstPrizeEnd: a.firstPrizeEnd, teamPlaces: a.teamPlaces, award: a.finalAward };
        }),
        stage: x.postCareerState?.stage ?? "first-year-complete" };
    }
    if (x.eventResultNotice) { x.continueAfterEventResult(); continue; }
    if (x.pendingWeekReview) {
      const record = x.pendingWeekReview;
      if (record.findStory && !record.findStoryRead) {
        events.push(record.week + ":treasure-page-" + record.findStory.item);
        x.setPendingWeekReview({ ...record, findStoryRead: true });
      } else x.setPendingWeekReview(null);
      continue;
    }
    if (x.realQuestionSession) {
      const q = x.realQuestionSession;
      if (q.finished) x.setRealQuestionSession(null);
      else {
        x.setRealQuestionSession({ ...q, responses: q.questions.map((a, i) => i === 1 ? "abandoned" : a.answers) });
        r().finishRealQuestionSession();
      }
      continue;
    }
    if (x.pendingAssessment) {
      const a = x.pendingAssessment;
      assert.ok(a.rank >= 1 && a.rank <= a.participants, location + " " + a.title);
      if (a.mockField) {
        const score = a.totalScore ?? a.mockRate;
        assert.equal(a.rank, 1 + a.mockField.filter(row => row.score > score).length, location);
        assert.equal(a.mockField.length + 1, a.participants);
        const ids = a.mockField.map(row => row.rivalId).filter(Boolean);
        assert.equal(new Set(ids).size, ids.length);
        if (checks.length < 2) {
          x.saveGame(); r().loadGame(false, 0);
          assert.match(r().saveNotice, /已读取/, location);
          assert.deepEqual(r().pendingAssessment.mockField, a.mockField);
          checkTraitReload(x, r(), location);
          checks.push(week);
        }
      }
      exams.push({ week: week - 1, title: a.title, rank: a.rank, n: a.participants, mock: !!a.mockField });
      r().setAssessmentChoice(p.san < 47 && mode !== "overwork" ? "rest" : mode === "return" ? "rank" : "review");
      r().resolveAssessment(); continue;
    }
    if (x.pendingHealthAbsences.length) {
      const final = x.pendingHealthAbsences.some(a => a.id === "provincial-" + x.calendar.secondExamWeek || /^national-(theory|experiment)-2-/.test(a.id));
      x.setPendingHealthAbsences([]);
      if (final && p.san > 0 && !x.lowSanCollapseScene(x.lowSanHistory, p.san)) x.startRegularReturn(p, "最后一次竞赛因状态缺席");
      continue;
    }
    if (x.pendingEvent) {
      const e = x.pendingEvent;
      if (e.hunt) {
        assert.ok(x.regularSchoolOnly || !x.weekPhase.isTraining, location + " away from school");
        const board = treasureBoard(seed + e.id, e.hunt);
        if (board.remaining > 0) {
          const index = board.desks.findIndex(d => d.status === "covered");
          assert.ok(index >= 0, location + " no searchable desks");
          x.setPendingEvent({ ...e, hunt: { ...e.hunt, searched: [...e.hunt.searched, index] } });
        } else x.resolvePendingEvent();
        continue;
      }
      const choices = x.healthAwareEventChoices(e, p, week).filter(c => (c.effects.pocketMoney ?? 0) + p.pocketMoney >= 0);
      const camp = e.id.match(/^national-([12])-camp-choice$/);
      const routes = focus?.split("+");
      const route = camp && (routes?.[Number(camp[1]) - 1] ?? routes?.[0]);
      const choice = camp && route ? choices.find(c => c.id === "national-camp-" + route + "-" + camp[1])
        : mode === "overwork" ? choices.at(-1) : mode === "recover" ? choices.slice().sort((a,b) => (b.effects.san ?? 0) - (a.effects.san ?? 0))[0] : choices[0];
      assert.ok(choice, location);
      if (camp) camps.push({ year: Number(camp[1]), choice: choice.id, start: progress(p), theoryWeeks: 0, labWeeks: 0 });
      events.push(week + ":" + e.id);
      x.setEventChoice(choice.id); r().resolvePendingEvent();
      const post = choice.id.match(/^post-experiment-([12])$/);
      if (post) {
        const year = Number(post[1]);
        const paper = x.provincialAttempts.find(a => a.attemptNumber === year);
        assert.equal(week, paper.examWeek + 1, location);
        assert.equal(paper.finalRank == null, true, location);
        assert.ok(r().weekPhase.isTraining && r().weekPhase.isLeave, location);
        earlyLabs.push({ year, start: week, before: progress(p).lab });
      }
      if (e.id.endsWith("-official-result")) {
        const row = earlyLabs.find(a => e.id === "provincial-" + a.year + "-official-result");
        if (row) {
          const paper = r().provincialAttempts.find(a => a.attemptNumber === row.year);
          assert.equal(week, row.start + 3, location);
          assert.equal(r().weekPhase.isTraining, paper.enteredTeam, location);
          assert.ok(!r().fixedThisWeek.some(a => a.title.includes("校外实验集训")), location);
          if (!paper.enteredTeam && row.year === 1) assert.ok(r().fixedThisWeek.some(a => a.title === "五天常规课程"), location);
          Object.assign(row, { after: progress(r().playerStats).lab, end: week, qualified: paper.enteredTeam });
        }
      }
      continue;
    }
    if (x.retirementFlow) {
      const choices = x.retirementScene(x.retirementFlow, p).choices;
      const choice = choices.find(c => c.action === (mode === "return" || mode === "recover" ? "retire" : "cancel"))
        ?? choices.find(c => c.action === "advance") ?? choices[0];
      x.setRetirementChoice(choice.id); r().resolveRetirementChoice(); continue;
    }
    if (x.screen === "complete") { x.enterPostCareer(p, false); continue; }
    if (x.screen === "retired") { x.startRegularReturn(p, "退赛回班"); continue; }
    if (x.regularSchoolOnly && x.ordinaryCalendar.gradeThree) { x.enterPostCareer(p, true, "退赛回班", true); continue; }
    if (!requested && mode === "return" && week >= 12 && !x.regularSchoolOnly) {
      requested = true;
      x.setRetirementFlow({ stage: x.retirementStageFor(week, x.storyTags, x.nationalAttempts), step: 0, initiatedBy: "self" });
      continue;
    }
    if (x.canSettleWeek) {
      if (traits.length) {
        const { fixed, cost, blockedModules } = x.weeklyChallenge;
        assert.equal(x.remainingTime, 0, location);
        assert.equal(cost, fixed.reduce((sum, item) => sum + item.cost, 0), location + " trait hours");
        assert(x.schedule.every(action => !requiresLoan(action, blockedModules)), location + " unavailable book");
        for (const item of fixed) assert(x.fixedThisWeek.some(row =>
          row.title === item.title && row.cost === item.cost), location + " missing " + item.title);
        if (fixed.length) traitUsage.fixedWeeks++;
        if (blockedModules.length) traitUsage.blockedWeeks++;
        traitUsage.cost += cost;
      }
      for (const a of x.schedule) {
        time[a.experimentModule ? "labs" : a.bookEffect ? "study" : a.id === "recovery" ? "rest" : "other"] += a.cost;
        if (a.bookEffect && textbooks.find(b => b.id === a.bookEffect.bookId)?.module === "module1") time.firstModule += a.cost;
      }
      if ([x.calendar.firstExamWeek, x.calendar.secondExamWeek].includes(week)) {
        const books = Object.values(p.bookStudy).map(state => state.course);
        assert.ok(books.every(v => v >= 0 && v < 100), location);
        training.push({ week, ...progress(p), time: { ...time }, modules: [p.module1, p.module2, p.module3, p.module4],
          peak: Math.max(...books), weakest: Math.min(...books), cell: p.bookStudy.cell.course });
      }
      const early = earlyLabs.find(a => week === a.start + 1);
      if (early && process.argv.includes("--check-save")) {
        x.saveGame();
        r().loadGame(false, 0);
        assert.match(r().saveNotice, /已读取/, location);
        assert.deepEqual(r().fixedThisWeek, x.fixedThisWeek, location);
        checkTraitReload(x, r(), location);
        assert.deepEqual(r().playerStats.experimentModules, p.experimentModules, location);
        assert.equal(r().canSettleWeek, true, location);
        early.reloaded = true;
        r().settleWeek(); settled++;
        continue;
      }
      const camp = camps.at(-1);
      if (camp && !camp.end) {
        if (x.fixedThisWeek.some(a => a.title.includes("机构实验培训"))) camp.labWeeks++;
        if (x.fixedThisWeek.some(a => a.title.includes("机构理论培训"))) camp.theoryWeeks++;
        if (week === (camp.year === 1 ? x.calendar.firstNationalWeek : x.calendar.secondNationalWeek)) camp.end = progress(p);
      }
      assert.ok(parseCareerSave(JSON.stringify(x)), location + " invalid weekly save");
      x.settleWeek(); settled++;
      assert.ok(r().week > week || r().postCareerState, location + " stalled");
      continue;
    }
    const planned = x.schedule, free = x.remainingTime;
    const recovery = planned.filter(a => a.id === "recovery").length;
    const rest = mode === "overwork" ? 0 : mode === "recover" ? 3 : 1;
    const need = rest ? Math.max(rest, Math.ceil((57 - p.san) / 4)) : 0;
    let action;
    if (x.mayBookConsultation && mode === "recover" && !planned.some(a => a.id === x.consultationAction.id)) action = x.consultationAction;
    else if (recovery < need) action = actions.recovery;
    else if (x.regularSchoolOnly || (!x.weekPhase.isTraining && week % 3 === 1 && mode !== "overwork" && !planned.some(a => a.id === "regular-study"))) action = actions["regular-study"];
    else if (plan !== "theory" && p.experimentUnlocked && free >= 2 && (plan === "lab" || week % 3 === 0) && !planned.some(a => a.experimentModule)) {
      action = x.makeExperimentAction(Object.keys(p.experimentModules).sort((a,b) => p.experimentModules[a]-p.experimentModules[b])[0]);
    } else {
      const progress = book => p.bookStudy[book.id].course + p.bookStudy[book.id].notes + p.bookStudy[book.id].practice * 4 +
        planned.filter(a => a.bookEffect?.bookId === book.id).length * 13;
      const pool = week % 2 === 0 && plan === "single" ? textbooks.filter(b => b.id === "cell")
        : week % 2 === 0 && plan === "specialist" ? textbooks.filter(b => b.module === "module1") : textbooks.slice();
      pool.sort((a,b) => progress(a) - progress(b));
      if (plan === "focused" && x.weeklyChallenge.focus) {
        const topic = "module" + x.weeklyChallenge.focus;
        pool.sort((a,b) => Number(b.module === topic) - Number(a.module === topic));
      }
      const study = book => {
        const b = p.bookStudy[book.id];
        return engine.makeBookAction(book, b.lectureSessions < book.maxLectureSessions && b.course < book.lectureCap
          ? "lecture" : b.notes < 65 ? "notes" : "practice");
      };
      action = study(pool[0]);
      if (traits.length && requiresLoan(action, x.weeklyChallenge.blockedModules)) {
        // Stay within the selected study plan. Practice needs no loan.
        const practice = pool.find(b => p.bookStudy[b.id].course >= 30 || p.bookStudy[b.id].notes >= 30);
        action = pool.slice(1).map(study).find(a => !requiresLoan(a, x.weeklyChallenge.blockedModules))
          ?? (practice ? engine.makeBookAction(practice, "practice") : actions.recovery);
        traitUsage.bookChanges++;
      }
    }
    x.addAction(action);
    if (r().remainingTime === free) r().addAction(actions.recovery);
    assert.ok(r().remainingTime < free, location + " blocked: " + free + "/" + action.id);
  }
  throw new Error(mode + " exhausted guard at " + last + " " + events.slice(-5));
}

for (let i = 0; i < Number(count); i++) {
  for (const [n, mode] of modes.entries()) {
    if (routes && !routes.split(",").includes(mode)) continue;
    const origin = engine.origins[(i + n) % engine.origins.length].id;
    const result = play("CAMPUS-" + i, origin, mode, campFocus, args.includes("--year-one"));
    if (process.argv.includes("--compact")) delete result.mocks;
    console.log(JSON.stringify(result));
  }
}
