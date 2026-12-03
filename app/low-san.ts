export const lowSanStages = ["school", "family", "clinic", "coach", "conflict", "conference", "recovery", "overwork", "followup", "collapse"] as const;
export type LowSanStage = typeof lowSanStages[number];
export type LowSanExit = "voluntary" | "argument" | "agreement" | "incident" | "depleted";
export type LowSanAppointment = { week: number; by: "family" | "school" | "self" };
export const consultationCost = 2;
export type HealthExam = { id: string; title: string; type: "school" | "competition" };
export type HealthExamAbsence = HealthExam & { reason: "unable" | "excused"; week: number };
export type LowSanFamily = "anxious" | "results" | "longterm" | "open";
export type LowSanSupport = { id: string; name: string; role: "partner" | "friend"; remote?: boolean };
export type LowSanHistory = {
  next: LowSanStage | "done";
  lastWeek: number;
  lastScene: number;
  lowWeeks: number;
  criticalWeeks: number;
  stableWeeks: number;
  pressure: number;
  diagnosisWeek?: number;
  followThrough: boolean;
  careWeeks: number;
  aftercareVisits: number;
  aftercareProgress: number;
  adultHelp: boolean;
  familyHelp: boolean;
  support?: LowSanSupport;
  disclosureContext?: "family" | "school" | "private";
  defied: boolean;
  conflict?: "argument" | "incident";
  incidentKind?: "lab" | "theory" | "shove" | "broken-item";
  crySeen?: boolean;
  absenceSeen?: boolean;
  unrestedWeeks: number;
  lossWeeks: number;
  lastOverwork?: number;
  repairAttempt: boolean;
  probationUsed: boolean;
  appointment?: LowSanAppointment;
  lastCheckIn?: number;
  checkIns?: number;
  consultations?: number;
  lastConsultation?: number;
  exit?: LowSanExit;
};

export const freshLowSanHistory = (): LowSanHistory => ({
  next: "school", lastWeek: 0, lastScene: 0, lowWeeks: 0, criticalWeeks: 0, stableWeeks: 0,
  pressure: 0, followThrough: false, careWeeks: 0, aftercareVisits: 0, aftercareProgress: 0, adultHelp: false,
  familyHelp: false, defied: false, repairAttempt: false, probationUsed: false, unrestedWeeks: 0, lossWeeks: 0,
});

export type LowSanWeek = {
  week: number; san: number; mindset: number; heavy: boolean; competitionHeavy: boolean; rested: boolean;
  sanChange: number;
  calendarBusy: boolean; offCampus: boolean; inSchool: boolean; coachFavor: number;
  hasLabExperience: boolean;
  contactAvailable?: boolean;
  consulted?: boolean;
  family: LowSanFamily; seed: string;
};

export type LowSanScene = { stage: LowSanStage; variant: string };

export function lowSanAllowsAction(san: number, category: "study" | "regular" | "relationship" | "recovery") {
  return san > 8 || category === "relationship" || category === "recovery";
}

export function healthExamAttendance(san: number, mindset: number, exam: HealthExam) {
  if (san <= 4 || (exam.type === "competition" ? san <= 10 && mindset <= 26 : san <= 7 && mindset <= 20)) return "unable";
  if (san <= (exam.type === "competition" ? 27 : 21)) return "optional";
  return "attend";
}

export function healthExamAbsences(exams: readonly HealthExam[], week: number, san: number, mindset: number, excused: readonly string[]): HealthExamAbsence[] {
  return exams.flatMap((exam) => {
    const attendance = healthExamAttendance(san, mindset, exam);
    return attendance === "unable" || (attendance === "optional" && excused.includes(`${week}:${exam.id}`))
      ? [{ ...exam, week, reason: attendance === "unable" ? "unable" : "excused" }] : [];
  });
}

export function lowSanConsultationTime(history: LowSanHistory, week: number, freePoints: number) {
  return history.appointment && history.appointment.week <= week ? { by: history.appointment.by,
    points: Math.min(consultationCost, Math.max(0, freePoints)), classTime: Math.max(0, consultationCost - freePoints) } : undefined;
}

export function lowSanCrowdsOutRoutine(history: LowSanHistory, san: number) {
  return san <= 18 || (san <= 34 && history.lowWeeks >= 2);
}

export function filterLowSanOptionalEvent<T extends { lowSanOptional?: true }>(event: T | null, history: LowSanHistory, san: number) {
  return event?.lowSanOptional && lowSanCrowdsOutRoutine(history, san) ? null : event;
}

export function lowSanStudyLoads(studyLoad: number, competitionLoad: number, freePoints: number) {
  return {
    heavy: studyLoad >= Math.max(2, Math.ceil(freePoints * 0.55)),
    competitionHeavy: competitionLoad >= Math.max(2, Math.ceil(freePoints * 0.6)),
  };
}

function roll(key: string) {
  let hash = 2166136261;
  for (let index = 0; index < key.length; index++) hash = Math.imul(hash ^ key.charCodeAt(index), 16777619);
  return (hash >>> 0) / 4294967296;
}

export function lowSanVisualLevel(san: number) {
  return san <= 12 ? "critical" : san <= 24 ? "low" : undefined;
}

export function lowSanFogTier(san: number) {
  return san < 12 ? 5 : san <= 14 ? 4 : san <= 17 ? 3 : san <= 20 ? 2 : san <= 24 ? 1 : 0;
}

export function lowSanFogIndices(count: number, key: string, tier: number) {
  // Rank once per pulse; on worse tiers the same ranking also admits more fields.
  const fraction = 0.10 + tier * 0.105;
  const pick = Math.min(tier + 1, Math.max(1, Math.ceil(count * fraction)));
  return Array.from({ length: count }, (_, index) => ({ index, order: roll(`${index}-${key}`) }))
    .sort((left, right) => left.order - right.order).slice(0, pick).map(({ index }) => index);
}

export function lowSanOutcome(history: LowSanHistory) {
  if (history.diagnosisWeek === undefined) return undefined;
  if ((history.careWeeks >= 6 && history.stableWeeks >= 3) ||
      (history.aftercareVisits >= 2 && history.aftercareProgress >= 5)) return "recovered";
  return history.aftercareVisits > 0 || history.careWeeks >= 2 || history.followThrough ? "ongoing" : "unresolved";
}

type LowSanCheck = Pick<LowSanWeek, "week" | "san" | "mindset" | "offCampus" | "calendarBusy" | "inSchool" | "coachFavor" | "family" | "seed">;

export function lowSanCollapseScene(history: LowSanHistory, san: number, offCampus = false): LowSanScene | undefined {
  if (san > 0 || history.exit) return undefined;
  return { stage: "collapse", variant: offCampus ? "training" : history.diagnosisWeek !== undefined ? "known" : "departure" };
}

export function lowSanCheckIn(history: LowSanHistory, ctx: LowSanCheck): LowSanScene | undefined {
  if (history.exit || ctx.san > 34 || ctx.calendarBusy || history.appointment && history.appointment.week <= ctx.week + 1 ||
      !["clinic", "coach", "conflict", "conference", "recovery", "done"].includes(history.next) ||
      ctx.week - Math.max(history.lastScene, history.lastCheckIn ?? 0) < (ctx.san <= 23 ? 2 : 3)) return undefined;
  const count = history.checkIns ?? 0;
  if (ctx.offCampus) return { stage: "followup", variant: "training" };
  if (history.lastConsultation !== undefined && ctx.week - history.lastConsultation <= 3 && count % 3 === 1)
    return { stage: "followup", variant: "after" };
  if (ctx.san <= 24 && count % 3 !== 2) return { stage: "followup", variant: count % 2 === 0 ? "teacher" : "family" };
  return { stage: "followup", variant: count % 2 === 0 ? "coach" : "self" };
}

export function earlyLowSanScene(history: LowSanHistory, ctx: LowSanCheck): LowSanScene | undefined {
  if (history.exit || ctx.calendarBusy || ctx.offCampus || ctx.week <= history.lastScene) return undefined;
  const elapsed = ctx.week - history.lastScene;
  if (history.next === "school" && (ctx.san <= 34 || (ctx.san <= 42 && history.lowWeeks >= 2))) {
    const draw = roll(`${ctx.seed}-${ctx.week}-low-san-school`);
    return { stage: "school", variant: !ctx.inSchool || draw < (ctx.coachFavor >= 7 ? 0.62 : 0.32) ? "coach" : "teacher" };
  }
  if (history.next === "family" && (ctx.san <= 30 || (ctx.san <= 36 && elapsed >= 2))) {
    return { stage: "family", variant: ctx.family };
  }
  if (history.next === "clinic" && history.criticalWeeks >= 2 && ctx.san <= 24 && ctx.mindset <= 36) {
    if (!history.absenceSeen && ctx.inSchool && ctx.san <= 16 && ctx.mindset <= 23) return { stage: "clinic", variant: "absence" };
    return { stage: "clinic", variant: history.familyHelp ? "family" : history.adultHelp ? "school" : "private" };
  }
}

export function observeLowSan(previous: LowSanHistory, ctx: LowSanWeek): { history: LowSanHistory; scene?: LowSanScene } {
  if (ctx.week <= previous.lastWeek || previous.exit) return { history: previous };
  const low = ctx.san <= 32;
  const critical = ctx.san <= 24 && ctx.mindset <= 36;
  const stable = ctx.san >= 43 && ctx.mindset >= 34 && !ctx.heavy;
  const afterTalk = previous.next === "conflict" || previous.next === "conference";
  const history: LowSanHistory = {
    ...previous, lastWeek: ctx.week,
    unrestedWeeks: ctx.heavy && !ctx.rested ? previous.unrestedWeeks + 1 : 0,
    lossWeeks: ctx.heavy && ctx.sanChange <= -3 ? previous.lossWeeks + 1 : 0,
    lowWeeks: ctx.san <= 42 ? previous.lowWeeks + 1 : 0,
    criticalWeeks: critical ? previous.criticalWeeks + 1 : 0,
    stableWeeks: stable ? previous.stableWeeks + 1 : 0,
    careWeeks: previous.careWeeks + (previous.followThrough && !ctx.offCampus &&
      (ctx.rested || stable) && !ctx.heavy ? 1 : 0),
    ...(ctx.consulted ? { consultations: (previous.consultations ?? 0) + 1, lastConsultation: ctx.week - 1 } : {}),
    ...(previous.appointment && previous.appointment.week < ctx.week ? { appointment: undefined } : {}),
    pressure: afterTalk
      ? Math.max(0, Math.min(12, previous.pressure + (ctx.competitionHeavy && low ? 2 : ctx.competitionHeavy ? 0 : -1)))
      : previous.pressure,
  };
  const collapse = lowSanCollapseScene(history, ctx.san, ctx.offCampus);
  if (collapse) return { history, scene: collapse };
  // Keep the observation through external training and exam weeks; deliver the scene back on campus.
  if (ctx.calendarBusy || ctx.week <= history.lastScene) return { history };
  if (ctx.offCampus) return { history, scene: lowSanCheckIn(history, ctx) };
  const early = earlyLowSanScene(history, ctx);
  if (early) return { history, scene: early };
  const draw = roll(`${ctx.seed}-${ctx.week}-low-san-${history.next}`);
  const elapsed = ctx.week - history.lastScene;
  const offer = (stage: LowSanStage, variant: string) => ({ history, scene: { stage, variant } });
  if (history.diagnosisWeek !== undefined && history.next !== "done" && history.next !== "coach" &&
      !(history.next === "conference" && history.conflict === "incident") &&
      history.stableWeeks >= 3 && history.careWeeks >= 6 && elapsed >= 2) {
    const support = ctx.contactAvailable !== false ? history.support : undefined;
    return offer("recovery", support ? `${support.role}${support.remote ? "-remote" : ""}`
      : history.familyHelp ? "family" : history.adultHelp ? "school" : "doctor");
  }
  switch (history.next) {
    case "coach":
      if (elapsed >= 1) return offer("coach",
        ctx.coachFavor >= 3 && (history.adultHelp || draw < 0.7) ? "room" : "schedule");
      break;
    case "conflict":
      if (low && ctx.competitionHeavy && elapsed >= 2 && history.pressure >= (history.defied ? 5 : 8)) {
        if (!history.crySeen && draw < 0.19) return offer("conflict", "cry");
        if (history.defied && history.pressure >= 7 && ctx.san <= 18 && draw >= 0.19 && draw < 0.38)
          return offer("conflict", "broken-item");
        return offer("conflict", draw < (ctx.san <= 18 && history.pressure >= 7 ? 0.65 : 0.25)
          ? ctx.hasLabExperience ? "incident" : "theory" : "argument");
      }
      break;
    case "conference":
      if (elapsed >= 2 && ((low && ctx.competitionHeavy && history.pressure >= 7) ||
          (history.conflict === "incident" && elapsed >= 3))) {
        if (history.conflict === "argument" && history.pressure >= 10 && ctx.san <= 16 && history.defied && draw < 0.3)
          return offer("conflict", "shove");
        return offer("conference", history.conflict === "incident" ? !history.incidentKind || history.incidentKind === "lab" ? "incident" : history.incidentKind
          : history.repairAttempt || (ctx.coachFavor > -12 && draw < 0.45) ? "agreement" : "argument");
      }
      break;
  }
  const checkIn = lowSanCheckIn(history, ctx);
  if (checkIn) return { history, scene: checkIn };
  if ((history.unrestedWeeks >= 4 || history.lossWeeks >= 3) && ctx.san <= 52 && ctx.week - (history.lastOverwork ?? -8) >= 8) {
    return offer("overwork", draw < 0.5 ? "sunday" : "bus");
  }
  return { history };
}

export function lowSanProbationAllowed(history: LowSanHistory) {
  return !history.probationUsed && history.conflict !== "incident" && history.repairAttempt && history.pressure <= 8;
}

export function atRiskOfLowSanExit(history: LowSanHistory, san: number) {
  if (history.next === "coach") return true;
  if (history.next === "conference") return history.conflict === "incident" || san <= 32 || history.lastWeek - history.lastScene <= 3;
  return history.next === "conflict" && san <= 32 && history.pressure >= 4;
}

export function recordLowSanChoice(
  history: LowSanHistory, scene: LowSanScene, choice: string, week: number,
  support?: LowSanSupport,
): LowSanHistory {
  const next = { ...history, lastScene: week };
  switch (scene.stage) {
    case "collapse": return { ...next, exit: "depleted", appointment: undefined };
    case "followup": {
      const mandatory = scene.variant === "teacher" || scene.variant === "family" || scene.variant === "training";
      const by = scene.variant === "family" ? "family" : mandatory ? "school" : "self";
      return { ...history, checkIns: (history.checkIns ?? 0) + 1, lastCheckIn: week,
        ...(mandatory || choice === "book" ? { appointment: { week: week + 1, by } } : {}) };
    }
    case "overwork": return { ...history, lastOverwork: week, unrestedWeeks: 0, lossWeeks: 0 };
    case "school": return { ...next, next: "family", adultHelp: choice === "tell" || choice === "lighten" };
    case "family": return { ...next, next: "clinic", familyHelp: choice === "tell" || choice === "appointment" };
    case "clinic":
      if (scene.variant === "absence") return { ...next, absenceSeen: true,
        familyHelp: choice === "family" || next.familyHelp, adultHelp: choice === "teacher" || next.adultHelp };
      return { ...next, next: "coach", diagnosisWeek: week, followThrough: choice !== "later",
        ...(choice !== "later" ? { appointment: { week: week + 1, by: "self" } } : {}),
        ...(support ? { support, disclosureContext: scene.variant === "family" || scene.variant === "school" ? scene.variant : "private" } : {}) };
    case "coach":
      if (choice === "leave") return { ...next, exit: "voluntary" };
      return { ...next, next: "conflict", defied: choice === "persist", pressure: choice === "persist" ? 2 : 0,
        adultHelp: choice === "reduce" || next.adultHelp, followThrough: choice === "care" || next.followThrough };
    case "conflict":
      if (scene.variant === "cry") return { ...next, crySeen: true,
        pressure: Math.max(0, next.pressure - (choice === "push" ? 0 : 2)), followThrough: choice === "care" || next.followThrough };
      return { ...next, next: "conference", conflict: scene.variant === "argument" ? "argument" : "incident",
      incidentKind: scene.variant === "argument" ? undefined : scene.variant === "incident" ? "lab" : scene.variant as LowSanHistory["incidentKind"],
      repairAttempt: choice === "repair", pressure: Math.max(0, Math.min(12, next.pressure + (choice === "push" ? 2 : -2))),
      followThrough: choice === "care" || next.followThrough };
    case "conference":
      if (choice === "trial" && lowSanProbationAllowed(next)) {
        return { ...next, next: "conflict", probationUsed: true, defied: false, pressure: 0, adultHelp: true };
      }
      return { ...next, exit: history.conflict === "incident" ? "incident" : scene.variant === "agreement" ? "agreement" : "argument",
        adultHelp: choice === "handover" || next.adultHelp, followThrough: choice === "care" || next.followThrough };
    case "recovery": return { ...next, next: "done" };
  }
}

export function advanceLowSanAftercare(history: LowSanHistory, attends: boolean, seed: string, interval: number) {
  const hasSupport = history.adultHelp || history.familyHelp || history.support !== undefined;
  const setback = roll(`${seed}-recovery-interval-${interval}`) < (hasSupport || history.careWeeks >= 2 ? 0.3 : 0.48);
  const gain = attends ? setback ? 0.75 : hasSupport ? 2.25 : 1.8 : setback ? -0.5 : 0.25;
  return { ...history, aftercareVisits: history.aftercareVisits + Number(attends),
    aftercareProgress: Math.max(0, history.aftercareProgress + gain), followThrough: attends };
}
