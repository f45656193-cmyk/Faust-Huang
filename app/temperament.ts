import type { ExamMemory } from "./exam-memory.ts";
import type { WeeklyAction } from "./game-data.ts";

// Tendencies, not skill points. Only choices and lived weeks move them.
export type Temperament = { haste: number; company: number; sensitivity: number };
const tendency = (v: number | undefined, initial: number) =>
  Number.isFinite(v) ? Math.min(1, Math.max(0, v!)) : initial;
const toward = (value: number, target: number, amount: number) => value + (target - value) * amount;

export function temperamentFor(value: Partial<Temperament> | undefined, draw: (key: string) => number): Temperament {
  return {
    haste: tendency(value?.haste, 0.08 + 0.84 * draw("pace-style")),
    company: tendency(value?.company, 0.08 + 0.84 * draw("company")),
    sensitivity: tendency(value?.sensitivity, 0.08 + 0.84 * draw("worry")),
  };
}

export function habitChoice(t: Temperament, id: string): Temperament {
  switch (id) {
    case "ink-page-print": case "ink-flip-script": case "origin-serial-elite-school-turn-voice":
    case "origin-serial-coach-family-turn-meal":
      return { ...t, company: toward(t.company, 1, 0.22) };
    case "ink-page-private": case "ink-flip-draw": case "origin-serial-wealthy-family-turn-alone":
      return { ...t, company: toward(t.company, 0, 0.22) };
    case "origin-serial-top-scorer-turn-blank":
      return { ...t, sensitivity: toward(t.sensitivity, 0, 0.2) };
    case "origin-serial-county-school-turn-wait":
      return { ...t, haste: toward(t.haste, 0, 0.2) };
    case "habit-clock": return { ...t, haste: toward(t.haste, 1, 0.47) };
    case "habit-pencil": return { ...t, haste: toward(t.haste, 0, 0.47) };
    case "habit-swap": return { ...t, company: toward(t.company, 1, 0.36), haste: toward(t.haste, 0.42, 0.28) };
    case "habit-together": case "breath-share": case "breath-two": case "breath-collar":
      return { ...t, company: toward(t.company, 1, 0.32) };
    case "habit-alone": case "breath-sleep": case "breath-water":
      return { ...t, company: toward(t.company, 0, 0.32) };
    case "habit-open": case "breath-admit": case "breath-redo":
      return { ...t, sensitivity: toward(t.sensitivity, 0, 0.25) };
    case "habit-bet": case "breath-keep":
      return { ...t, sensitivity: toward(t.sensitivity, 1, 0.25) };
    default: return t;
  }
}

export function isCompanyAction(action: Pick<WeeklyAction, "id" | "category">) {
  return action.category === "relationship" ||
    (action.category === "study" && action.id.startsWith("rival-study-"));
}

// Keep the short-lived feeling in step with the post-exam story. A school
// test in the meantime doesn't replace the most recent competition result.
function recentRecovery(m: ExamMemory) {
  const elapsed = (m.asOf ?? m.lastWeek) - m.lastRecovery;
  return m.lastRecovery > m.lastMiss && elapsed >= 0 && elapsed <= 3 &&
    (m.lastMockWeek ?? 0) <= m.lastRecovery;
}

export function weekHabit(t: Temperament, input: {
  practice: number; notes: number; social: boolean; rest: boolean;
  mindset: number; san: number; strain: number; memory: ExamMemory;
  stakes: boolean; resilience: number;
}) {
  const { practice, notes, social, rest, mindset, memory: m } = input;
  const work = practice + notes;
  const haste = work ? toward(t.haste, practice / work, 0.012 * Math.sqrt(work)) : t.haste;
  const company = social === rest ? t.company : toward(t.company, Number(social), 0.014);
  const sensitivity = toward(t.sensitivity, m.streak ? 0.8 : 0.28 + 0.24 * m.burden,
    rest && recentRecovery(m) ? 0.026 : m.streak && !rest ? 0.018 : 0.004);
  const respite = (social ? company - 0.5 : 0) + (rest ? 0.5 - company : 0);
  const usual = 70 + (input.resilience - 60) * 0.38 + (0.5 - sensitivity) * 17 +
    m.trust * 7 - 7 * m.burden - input.strain * 0.13;
  const drift = (usual - mindset) * (mindset > usual ? 0.044 : rest && input.san >= 45 ? 0.022 : 0);
  const worry = input.stakes ? (sensitivity - 0.35) * (1.8 + 2.2 * m.burden) : 0;
  return { temperament: { haste, company, sensitivity },
    mood: drift - worry + respite * (input.san >= 35 ? 0.68 : 0.2) };
}

export function innerVoice(t: Temperament, m?: ExamMemory) {
  if (m && m.numb > 0.39) return "以前等成绩，隔两分钟就刷一遍群。上回还是别人告诉我的。";
  if (m && recentRecovery(m) && m.trust > 0.24) return "上次考完我以为这辈子都完了。今天又敢坐第一排了。";
  if (t.sensitivity > 0.65) return "周日晚上躺在床上，我能把明天从早读一直过到晚自习。";
  if (t.company > 0.65) return "去接水也得拉个人。水杯早满了，话还没说完。";
  if (t.company < 0.34) return "一个人吃饭的时候，连嚼东西都能慢一点。";
  return t.haste > 0.5 ? "卷子翻到最后一页，才想起来前面有几道画了圈。" : "题干里凡是有个「不」字，我总要在底下划两道。";
}
