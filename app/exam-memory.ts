import type { SchoolStanding } from "./school-history";

type ExamForm = {
  trust: number;
  burden: number;
  numb: number;
  streak: number;
  comebacks: number;
  lastMiss: number;
  lastRecovery: number;
};

// The original top-level fields describe competition exams. Old saves have
// no way to attribute individual past results to a different examination.
export type ExamMemory = ExamForm & {
  lastWeek: number;
  narrowWeek: number;
  quietWeek: number;
  freezeWeek: number;
  mockForm: number;
  mocks: number;
  school?: ExamForm;
  asOf?: number;
  lastMockWeek?: number;
  narrowPressure?: number;
};
const bound = (x: number | undefined, min = 0, max = 1) =>
  Number.isFinite(x) ? Math.min(max, Math.max(min, x!)) : 0;
const weekOf = (n?: number) => Math.floor(bound(n, 0, 500));

const mockRetention = 0.87;
const narrowRetention = 0.982;
const streakWeeks = 8;

function normalForm(value?: Partial<ExamForm>): ExamForm {
  return {
    trust: bound(value?.trust, -1), burden: bound(value?.burden), numb: bound(value?.numb),
    streak: weekOf(value?.streak), comebacks: weekOf(value?.comebacks),
    lastMiss: weekOf(value?.lastMiss), lastRecovery: weekOf(value?.lastRecovery),
  };
}

export function normalMemory(value?: Partial<ExamMemory>, stashedWeek?: number): Required<ExamMemory> {
  const lastWeek = weekOf(value?.lastWeek);
  const narrowWeek = weekOf(value?.narrowWeek);
  const asOf = Math.max(lastWeek, narrowWeek, weekOf(value?.asOf ?? stashedWeek));
  const lastMockWeek = weekOf(value?.lastMockWeek ?? (value?.mocks ? lastWeek : 0));
  // Older saves already settled trust, burden and numbness each week.
  // Only the previously timeless effects need catching up to the save date.
  const missedWeeks = value?.asOf == null ? Math.max(0, asOf - lastMockWeek) : 0;
  const form = normalForm(value);
  if (asOf - form.lastMiss > streakWeeks) form.streak = 0;
  return {
    ...form, school: normalForm(value?.school), lastWeek, asOf, narrowWeek,
    quietWeek: weekOf(value?.quietWeek), freezeWeek: weekOf(value?.freezeWeek),
    mockForm: bound(value?.mockForm, -1) * mockRetention ** missedWeeks,
    mocks: weekOf(value?.mocks), lastMockWeek,
    narrowPressure: narrowWeek ? bound(value?.narrowPressure ?? narrowRetention ** (asOf - narrowWeek)) : 0,
  };
}

// Count time once even when a week contains both a mock and a school exam.
// Story dates are historical facts; only the immediate reaction wears off.
export function settleExamWeek(value: ExamMemory | undefined, rest: boolean, strained: boolean, week?: number) {
  const m = normalMemory(value);
  const elapsed = Math.max(0, weekOf(week ?? m.asOf + 1) - m.asOf);
  m.asOf += elapsed;
  for (const form of [m, m.school]) {
    if (m.asOf - form.lastMiss > streakWeeks) form.streak = 0;
    form.trust *= (form.trust < 0 ? 0.958 : 0.987) ** elapsed;
    form.burden *= (strained ? 0.986 : rest ? 0.941 : 0.968) ** elapsed;
    form.numb *= (strained ? 0.991 : rest ? 0.959 : 0.979) ** elapsed;
  }
  m.mockForm *= mockRetention ** elapsed;
  m.narrowPressure *= (strained ? 0.989 : rest ? 0.954 : narrowRetention) ** elapsed;
  return m;
}

// A second recovery matters less than the first. This cushions a later
// setback, without awarding points just for accumulating bad results.
const footing = (form: ExamForm) => form.comebacks / (1 + form.comebacks);

export function rememberExam(value: ExamMemory | undefined, input: {
  week: number;
  assessment: "mock" | "league" | "school" | "national";
  outcome: number;
  choice?: "review" | "rank" | "rest";
  narrow?: boolean;
  topStanding?: SchoolStanding;
}) {
  const { assessment, choice, narrow } = input;
  const week = weekOf(input.week);
  const m = settleExamWeek(value, false, false, week);
  const form = assessment === "school" ? m.school : m;
  const weight = assessment === "school" ? 0.52 : assessment === "mock" ? 0.8 : 1;
  let outcome = bound(input.outcome, -1);
  let improved = true;
  const standing = assessment === "school" ? input.topStanding : undefined;
  if (standing?.previousRank && standing.previousWeek && week - standing.previousWeek <= streakWeeks) {
    // A former front-runner notices a slide even while still high in the class.
    // Ignore ordinary reshuffling; a wider mid-field is less sensitive to the same loss.
    const { rank, previousRank, participants } = standing;
    const noise = participants * 0.012;
    const loss = Math.max(0, rank - previousRank - noise);
    const scale = participants * 0.035 + (previousRank - 1) * 0.65;
    outcome -= (1 + outcome) * Math.tanh(loss / scale);
    improved = previousRank - rank > noise;
  }
  const drop = outcome < -0.28;
  const recovery = form.streak > 0 && outcome > 0.27 && improved;
  if (assessment === "mock") {
    // After a long gap today's test is a fresh baseline, not 38% of one.
    const retained = m.mocks ? 0.62 * mockRetention ** Math.max(0, week - m.lastMockWeek) : 0;
    m.mockForm = m.mockForm * 0.62 + outcome * (1 - retained);
    m.mocks++;
    m.lastMockWeek = week;
  }
  if (drop) {
    form.lastMiss = week;
    form.streak++;
    form.numb += (1 - form.numb) * (form.streak >= 2 ? 0.31 : 0.04) * weight;
    form.burden += (1 - form.burden) * (choice === "rank" ? 0.27 : 0.18) * weight * (1 - footing(form) * 0.32);
  } else {
    form.streak = 0;
    if (outcome > 0.27) {
      if (recovery) {
        form.comebacks++;
        form.lastRecovery = week;
      }
      form.numb *= 1 - weight * 0.35;
      form.burden *= 1 - weight * (recovery ? 0.34 : 0.2);
    }
  }
  const change = (outcome * 0.16 + (recovery ? 0.16 : 0)) * (1 - 0.6 * form.numb)
    + (choice === "review" && !drop ? 0.033 : 0);
  form.trust += change * weight * (change < 0 ? 1 - footing(form) * 0.4 : 1 - Math.max(0, form.trust));
  if (choice === "rest") form.burden *= 0.87;
  if (assessment === "league" && narrow) {
    m.narrowWeek = week;
    m.narrowPressure = 1;
    m.burden += (1 - m.burden) * 0.62;
  } else if (assessment === "league" && week > m.narrowWeek) {
    m.narrowPressure *= 0.25;
  }
  m.lastWeek = week;
  return normalMemory(m);
}

export function rememberDecision(value: ExamMemory | undefined, choiceId: string) {
  const m = normalMemory(value);
  switch (choiceId) {
    case "breath-redo": m.trust += 0.09; m.burden += 0.04; break;
    case "breath-stand": m.burden *= 0.76; break;
    case "breath-admit": m.burden *= 0.61; m.numb *= 0.88; m.narrowPressure *= 0.43; break;
    case "breath-keep": m.burden += 0.12; m.trust += 0.08; break;
    case "breath-stay": m.numb *= 0.73; m.burden += 0.05; break;
    case "breath-go": m.numb += 0.075; m.burden *= 0.78; break;
    case "breath-collar": m.trust += 0.04; m.numb *= 0.9; break;
    case "breath-sleep": m.burden *= 0.84; break;
    case "breath-share": m.trust += 0.065; m.burden += 0.025; break;
    case "breath-water": m.burden *= 0.76; m.numb *= 0.91; break;
    case "breath-buy": m.numb *= 0.78; break;
    case "breath-two": m.burden *= 0.8; m.trust += 0.035; break;
  }
  return normalMemory(m);
}

// Points on a 100-point scale, applied before rounding and before ranking.
// Same baseline disposition, different stakes. Neither replaces the fatigue penalty.
export function examNerves(value: ExamMemory | undefined, mindset: number, disposition: number, day: number, major: boolean, school = false) {
  const memory = normalMemory(value);
  const m = school ? memory.school : memory;
  const response = (disposition - 0.5) * (1.6 + Math.max(0, 66 - mindset) * 0.052);
  const stakes = major ? 1 : 0.32;
  const expectation = major && !school ? (Math.max(0, memory.mockForm) + memory.narrowPressure) * 0.2 : 0;
  const pressure = (m.burden + expectation) * (1 + (0.5 - disposition) * 0.34) * (1 - footing(m) * 0.34);
  const freeze = Math.max(0, 0.31 + pressure * 0.25 - disposition * 0.28 - day);
  return (response + m.trust * 1.9 - pressure * 1.7 - freeze * 14) * stakes * (1 - m.numb * 0.67);
}
