import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { loadGameEngine } from "./load-game-engine.mjs";

// Execute the production handlers in a disposable compilation. No game state
// or random rolls are reimplemented here. Layout and browser timing are not tested.
export function plannerFixture({ catalog = false } = {}) {
  const engine = loadGameEngine(false, source => source
    .replace("export default function Home() {", `export default function Home(hooks) {
      const { useState, useRef, useEffect, useMemo, useEffectEvent } = hooks;`)
    .replace("  const saveDialog =", `  return { ...makeSaveData(), startCareer, confirmOpening, setFirstChoice, setSeed, setSelectedId,
      setSelectedTraits, weeklyChallenge, setWeek, setWeekRecords, setRetirementCooldownUntil,
      allowanceProjection, allowanceOptions, setAllowanceRequestOpen, setAllowanceChoice, resolveAllowanceRequest,
      setPendingWeekReview, setPlayerStats, setStoryTags, setRetirementFlow, setRetirementChoice, setRivalRelationships,
      setPendingEvent, setProvincialAttempts, setNationalAttempts, setResolvedEvents, setRealQuestionMode,
      setEventChoice, resolvePendingEvent, continueAfterEventResult, setAssessmentChoice, resolveAssessment,
      setPendingHealthAbsences, setRealQuestionSession, finishRealQuestionSession, setSchedule,
      addAction, settleWeek, retirementScene, resolveRetirementChoice, healthAwareEventChoices, regularSchoolOnly,
      remainingTime, totalFreePoints, canSettleWeek, fixedThisWeek, weekPhase, calendar, generated, openingEvent,
      retirementStageFor, startRegularReturn, lowSanCollapseScene, realQuestionSession, mayBookConsultation, consultationAction,
    ordinaryCalendar, enterPostCareer, startSeniorFall, senior, advanceSenior, startFastTerm, previousPlan, startPlan, runningPlan, setRunningPlan, planPause, planBlock,
      planReport, stopPlan, waitingForStory, achievementToast, endingArchive, setEndingArchive,
      ${catalog ? "events: () => (" + readFileSync(new URL("./scene-list.fixture", import.meta.url), "utf8") + ")," : ""}
      saveGame, loadGame, saveNotice, setUnlockedAchievements, purchaseShopItem, shopItems,
      consumeItem: ${source.includes("const useShopItem =") ? "useShopItem" : "consumeShopItem"}, makeExperimentAction,
      makeOfficialResultEvent, makeSupplementaryBookAction, keepsakeContext };
      const saveDialog =`));
  const home = createRequire(import.meta.url)(join(engine.testBuildRoot, "app", "page.js")).default;
  function start({ storage = new Map(), blocked = false, advancePlans = false, holdToasts = false } = {}) {
    let index, dirty, effects;
    const values = [], memo = [], timers = new Map();
    const changed = (i, deps) => !deps || !memo[i] || deps.some((dep, j) => !Object.is(dep, memo[i][j]));
    globalThis.window = {
      localStorage: {
        getItem(key) { if (blocked) throw new Error("storage unavailable"); return storage.get(key) ?? null; },
        setItem(key, value) { if (blocked) throw new Error("storage unavailable"); storage.set(key, value); },
      },
      setTimeout(fn, ms) { timers.set(fn, advancePlans && (ms === 180 || ms === 380) ? 0 : ms); return fn; }, clearTimeout(fn) { timers.delete(fn); },
      queueMicrotask(fn) { timers.set(fn, 0); },
      addEventListener() {}, removeEventListener() {},
    };
    storage.set("bio-life-low-san-effects", "off");
    const hooks = {
      useState(initial) {
        const i = index++;
        if (!(i in values)) values[i] = typeof initial === "function" ? initial() : initial;
        return [values[i], value => {
          const next = typeof value === "function" ? value(values[i]) : value;
          if (!Object.is(values[i], next)) dirty = true;
          values[i] = next;
        }];
      },
      useRef(initial) { return values[index++] ??= { current: initial }; },
      useEffectEvent(fn) { return fn; },
      useMemo(fn, deps) {
        const i = index++;
        if (changed(i, deps)) values[i] = fn();
        memo[i] = deps;
        return values[i];
      },
      useEffect(fn, deps) {
        const i = index++;
        if (changed(i, deps)) effects.push(() => { values[i]?.(); values[i] = fn(); });
        memo[i] = deps;
      },
    };
    return function render() {
      for (let count = 0; count < 60; count++) {
        index = 0; dirty = false; effects = [];
        const view = home(hooks);
        for (const run of effects) run();
        for (const [fn, ms] of timers) if (!ms || (ms >= 2000 && !(holdToasts && ms === 2800))) { timers.delete(fn); fn(); }
        if (!dirty) return view;
      }
      throw new Error("Planner did not settle after 60 renders");
    };
  }
  return { engine, start };
}
