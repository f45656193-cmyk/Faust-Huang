/** Short-term condition and long-term adaptation are deliberately separate. */
export type MentalDevelopment = {
  resilience: number;
  strain: number;
  experience: number;
  overloadWeeks: number;
  recoveredChallenges: number;
};

const clamp = (n: number, low = 0, high = 100) => Math.max(low, Math.min(high, Number.isFinite(n) ? n : low));
const round = (n: number) => Math.round(n * 10) / 10;

export function normalizeMentalDevelopment(value: Partial<MentalDevelopment> | undefined, mindset = 60): MentalDevelopment {
  return {
    resilience: clamp(value?.resilience ?? mindset),
    strain: clamp(value?.strain ?? 0),
    experience: clamp(value?.experience ?? 0),
    overloadWeeks: clamp(value?.overloadWeeks ?? 0, 0, 104),
    recoveredChallenges: clamp(value?.recoveredChallenges ?? 0, 0, 104),
  };
}

export function studyCondition(san: number) {
  const value = clamp(san);
  if (value >= 60) return 0.9 + (value - 60) * 0.0025;
  if (value >= 30) return 0.58 + (value - 30) * (0.32 / 30);
  return 0.22 + value * 0.012;
}

export function sustainedStudyCondition(san: number, mental?: Partial<MentalDevelopment>) {
  const strain = normalizeMentalDevelopment(mental).strain / 100;
  return studyCondition(san) * (1 - 0.42 * Math.pow(strain, 1.2));
}

/** Existing paper variance stays intact at normal condition. Fatigue enlarges misses, not lucky spikes. */
export function examFormOffset(noise: number, san: number, mental?: Partial<MentalDevelopment>) {
  const state = normalizeMentalDevelopment(mental);
  const fatigue = Math.max(0, 60 - clamp(san)) / 60;
  const burden = fatigue * (1 - state.experience * 0.002) + state.strain * 0.0015;
  return noise * (noise < 0 ? 1 + 0.5 * burden : Math.max(0.65, 1 - 0.3 * burden));
}

export function stressCostMultiplier(mindset: number, mental?: Partial<MentalDevelopment>) {
  const state = normalizeMentalDevelopment(mental, mindset);
  // Even an experienced student still needs sleep. Protection stays bounded.
  return clamp(1.04 - state.resilience * 0.0026 - clamp(mindset) * 0.0008 + state.strain * 0.001, 0.69, 1.1);
}

export function ordinarySchoolSanCost(mental: MentalDevelopment, load: number, rested: boolean) {
  const strain = Math.min(1.1, mental.strain * 0.017);
  const overload = rested ? 0 : clamp((load - 3) * 0.25, 0, 1.2);
  return round(1.65 + strain + overload - mental.resilience * 0.006);
}

export function isOrdinarySchoolHealthWeek(week: number, start: number, phase: { label: string; isTraining: boolean; isLeave: boolean }) {
  return week >= start && !phase.isTraining && !phase.isLeave && /学期|开学/.test(phase.label);
}

export function settleMentalWeek(input: {
  san: number;
  mindset: number;
  mental?: Partial<MentalDevelopment>;
  netSanChange: number;
  rested: boolean;
  studyActions: number;
  assessment: boolean;
  onLeave?: boolean;
  ordinarySchool?: boolean;
  regularPlan?: { studyPoints: number; freePoints: number; restPoints: number; heavy: boolean; senior: boolean };
}) {
  const old = normalizeMentalDevelopment(input.mental, input.mindset);
  // A student can handle stress well and still have no time left to unwind.
  // Count actual half-days, not clicks or the SAN bill after discounts.
  const plan = input.regularPlan;
  const share = plan && plan.freePoints > 0 ? clamp(plan.studyPoints / plan.freePoints, 0, 1) : 0;
  // Half a day off covers three study slots, not an entire ten-slot holiday.
  const coverage = plan ? clamp(3 * plan.restPoints / Math.max(1, plan.studyPoints), 0, 1) : 0;
  const packed = !!plan?.heavy && coverage < 1;
  const acute = input.netSanChange < (input.rested ? -11 : -7);
  const overloaded = acute || packed;
  const overloadWeeks = overloaded ? old.overloadWeeks + 1 : Math.max(0, old.overloadWeeks - 1);
  const strain = clamp(old.strain + (acute ? 1.8 + Math.min(2, overloadWeeks * 0.12)
    : packed ? (0.6 + Math.min(0.8, overloadWeeks * 0.1)) * share * (1 - coverage)
      : input.rested ? -5.2 : -1.6));
  const recoveryTarget = input.ordinarySchool
    ? clamp(66 + old.resilience * 0.12 - strain * 0.18, 50, 80)
    : clamp(73 + old.resilience * 0.12 - strain * 0.18, 58, 85);
  const passiveBudget = input.onLeave ? 6.2 : input.ordinarySchool ? (input.rested ? 4.9 : 4.0) : 5.4;
  // Short catch-up stretches are manageable in grades 10–11. In senior
  // year the revision timetable already takes up the slack from day one.
  const pressure = plan?.senior ? 0.16 : 0.06 + Math.min(0.10, old.strain * 0.02);
  const recoveryRoom = 1 - pressure * share ** 3 * (1 - coverage);
  // Beyond a normal four-slot week, extra study replaces idle time.
  const displacedRest = plan ? Math.max(0, plan.studyPoints - 4) * 1.1 : 0;
  const passiveRecovery = round(Math.max(0, Math.min(
    (passiveBudget + old.resilience * 0.016) * recoveryRoom - strain * 0.018 - displacedRest,
    recoveryTarget - input.san,
  )));
  const san = round(clamp(input.san + passiveRecovery));
  const managedChallenge = input.studyActions > 0 && san >= 40 && san <= 85 && !overloaded;
  const rebuilding = input.rested && !overloaded && old.overloadWeeks > 0 && san >= 35;
  const gain = (managedChallenge ? 0.09 : 0) + (input.assessment && managedChallenge ? 0.18 : 0) + (rebuilding ? 0.24 : 0);
  const loss = overloadWeeks >= 4 && san < 25 ? 0.1 : 0;
  const resilience = Math.round(clamp(old.resilience + gain * Math.max(0.15, (88 - old.resilience) / 45) - loss, 0, 88) * 100) / 100;
  return {
    san,
    passiveRecovery,
    overloaded,
    mental: {
      resilience,
      strain: round(strain),
      experience: round(clamp(old.experience + (input.assessment ? 2 : input.studyActions > 0 ? 0.18 : 0))),
      overloadWeeks,
      recoveredChallenges: old.recoveredChallenges + (rebuilding ? 1 : 0),
    },
  };
}

/** Neutral around SAN 65, so existing well-managed score baselines are retained. */
export function examCondition(san: number, mindset = 60, mental?: Partial<MentalDevelopment>) {
  const state = normalizeMentalDevelopment(mental, mindset);
  const value = clamp(san);
  const reserve = value >= 60 ? 0.98 + (value - 60) * 0.002 : value >= 30 ? 0.77 + (value - 30) * 0.007 : 0.5 + value * 0.009;
  const nervousness = Math.max(0, 50 - clamp(mindset)) * 0.0012;
  const buffer = Math.min(0.035, state.resilience * 0.00025 + state.experience * 0.00015);
  return clamp(reserve - nervousness + buffer - state.strain * 0.0008, 0.45, 1.07);
}

