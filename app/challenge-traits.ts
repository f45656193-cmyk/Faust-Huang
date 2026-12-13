import { textbooks, type WeeklyAction, type GameEffect } from "./game-data.ts";
import { challengeWeek } from "./challenge-start.ts";

export const traitOptions = [
  { id: "bus", title: "时不我待", description: "上课周少 1 点自由时间。完整休息时多回 1 SAN。" },
  { id: "pact", title: "一心二用", description: "上课周兼顾常规课可拿资料费，落下常规课会失去家里支持。" },
  { id: "duty", title: "众目睽睽", description: "隔周轮值，占 1 点时间。肯交际就容易收获好感，一声不吭反而更累。" },
  { id: "borrow", title: "有借有还", description: "两组教材每周轮换。没书也能刷题、复习自己的笔记，做笔记进度更快。" },
  { id: "focus", title: "孤注一掷", description: "每周先学的模块进度更快，临时换科进度减半。" },
  { id: "tide", title: "潮汐", description: "每周抽一个状态。顺风时读书事半功倍，逆风时看课、记笔记格外慢。" },
  { id: "rush", title: "过目即忘", description: "看课上手快。搁置两周后，没记好笔记的书忘得更快。" },
] as const;
export type TraitId = typeof traitOptions[number]["id"];
export const traitTags = (ids: readonly string[]) => traitOptions.filter(t => ids.includes(t.id)).map(t => "challenge:" + t.id);

function unit(key: string) {
  let h = 2166136261;
  for (const letter of key) h = Math.imul(h ^ letter.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function drawTraits(seed: string) {
  const deck = traitOptions.map(t => t.id);
  const result: TraitId[] = [];
  const size = 2 + Math.floor(unit(seed + ":size") * 2);
  while (result.length < size) result.push(...deck.splice(Math.floor(unit(seed + ":draw:" + result.length) * deck.length), 1));
  return result;
}

type Phase = Parameters<typeof challengeWeek>[1];
type Task = { title: string; cost: number; effects: GameEffect };
const moduleOf = (id: string) => Number(textbooks.find(t => t.id === id)?.module.slice(-1));
export function requiresLoan(action: WeeklyAction, blockedModules: readonly number[]) {
  const e = action.bookEffect;
  return !!e && (e.mode === "lecture" || e.mode === "notes") && blockedModules.includes(moduleOf(e.bookId));
}

export const debts = ["ninth", "sunday", "swap"];
export function traitPlan(tags: readonly string[], phase: Phase, available: number, schedule: readonly WeeklyAction[],
  exempt: boolean, week: number, seed: string) {
  const has = (id: TraitId) => tags.includes("challenge:" + id);
  const fixed: Task[] = [];
  const blockedModules: number[] = [];
  const paid: string[] = [];
  const active = !exempt && !phase.isTraining && !phase.isLeave;
  const ordinary = active && phase.fixed.some(t => t.title === "五天常规课程");
  let remaining = available;
  const book = (task: Task) => { fixed.push(task); remaining -= task.cost; };
  // Time owed by a choice is paid once, never with the last free slot or a consultation.
  if (active && remaining >= 2) {
    const due = debts.find(id => tags.includes("challenge-choice:owed-" + id) && !tags.includes("challenge-paid:" + id)
      && tags.some(t => t.startsWith("tag-week:challenge-choice:owed-" + id + ":") && Number(t.split(":").pop()) < week));
    if (due) {
      book({ title: "课表里少了一格", cost: 1, effects: {} });
      paid.push("challenge-paid:" + due);
    }
  }
  if (ordinary && has("bus") && remaining >= 2)
    book(challengeWeek(["challenge:bus"], phase, remaining, schedule, false));
  if (ordinary && has("duty") && remaining >= 2 && week % 2 === 0) {
    const talked = schedule.some(a => a.category === "relationship");
    book({ title: "值周", cost: 1, effects: talked ? { peerFavor: 1.5, social: 0.6 } : { san: -1.5, peerFavor: -.4 } });
  }
  if (ordinary && has("pact") && remaining >= 2) {
    const task = challengeWeek(["challenge:pact"], phase, remaining, schedule, false);
    book({ ...task, title: schedule.some(a => a.id === "regular-study") ? "资料费到账 ¥6" : "常规课的约定" });
  }
  if (active && has("borrow")) {
    const offset = unit(seed + ":books") < .5 ? 0 : 1;
    blockedModules.push(...((week + offset) % 2 ? [1, 3] : [2, 4]));
  }
  const tide = !exempt && has("tide") ? (unit(seed + ":tide:" + week) < .45 ? 1.38 : .55) : 1;
  const first = schedule.find(a => a.bookEffect)?.bookEffect;
  const focus = !exempt && has("focus") && first ? moduleOf(first.bookId) : 0;
  const rush = !exempt && has("rush");
  // A favourable tide helps only the chosen subject. A bad one raises the
  // cost of crossing over. Without tide, keep both original focus rates.
  const stay = tide > 1 ? 1.2 : 1.15;
  const switchSubject = tide < 1 ? .32 : .5;
  const progress = (e: NonNullable<WeeklyAction["bookEffect"]>) => {
    const focusBonus = focus === 0 ? 1 : moduleOf(e.bookId) === focus ? stay : switchSubject;
    const writing = e.mode === "notes" && blockedModules.length > 0;
    const fast = e.mode === "lecture" && rush;
    return (e.mode === "review-notes" ? 1 : tide * focusBonus) * (writing ? 1.25 : fast ? 1.2 : 1);
  };
  return { cost: available - remaining, fixed, paid, blockedModules, borrowed: blockedModules.length > 0, tide, focus, rush, progress };
}
