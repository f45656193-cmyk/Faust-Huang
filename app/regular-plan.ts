import type { WeeklyAction } from "./game-data.ts";

// Week records already contain total costs. Combine like rows without
// multiplying a repeated action by its count a second time.
export function combineActions(items: { title: string; cost: number; count?: number }[]) {
  const rows = new Map<string, { title: string; cost: number; count: number }>();
  for (const { title, cost, count } of items) {
    const row = rows.get(title) ?? { title, cost: 0, count: 0 };
    row.cost += cost;
    row.count += count ?? 1;
    rows.set(title, row);
  }
  return [...rows.values()];
}

// Rebuild from the current action list. A save records intentions, not prices or effects.
export function repeatPlan(ids: readonly string[] | undefined, options: readonly WeeklyAction[],
  points: number, blocked: (action: WeeklyAction) => boolean): WeeklyAction[] | null {
  if (!Array.isArray(ids) || !ids.length || ids.length > points) return null;
  const actions: WeeklyAction[] = [];
  let cost = 0;
  for (const id of ids) {
    if (!/^(?:regular-(?:study|office-hour|walk-together|focus-[0-5])|recovery|family-time|badminton)$/.test(id)) return null;
    if ((id === "family-time" || id === "badminton") && actions.some(a => a.id === id)) return null;
    const item = options.find(action => action.id === id);
    if (!item || blocked(item)) return null;
    cost += item.cost;
    actions.push(item);
  }
  return cost === points ? actions : null;
}

type Contact = { route: string; bond: number; trust: number; lastInteractionWeek: number };
export function relationshipTurn(before: Record<string, Contact>, after: Record<string, Contact>, week: number) {
  return Object.entries(after).find(([id, current]) => {
    const prior = before[id];
    if (!prior) return current.route !== "neutral";
    if (prior.route !== current.route) return true;
    if (!["friend", "dating", "crush"].includes(current.route)) return false;
    const apart = week - current.lastInteractionWeek;
    return apart === 3 || apart === 6 ||
      [40, 60, 80].some(line => (prior.bond >= line) !== (current.bond >= line) ||
        (prior.trust >= line) !== (current.trust >= line));
  })?.[0];
}

export function pauseReason(state: {
  exam?: string; busy: boolean; appointment: boolean; san: number; mindset: number;
  gradeThree: boolean; calendarChange: boolean; replayable: boolean; contact?: string;
  elapsed: number; sanChange: number; hasNews: boolean;
}): string {
  if (state.busy) return "有件事等你处理";
  if (state.gradeThree) return "高三下学期开学了";
  if (state.exam) return state.exam + "，先排这周";
  if (state.appointment) return "这周有咨询预约";
  if (state.san <= 46 || state.mindset < 35 || state.sanChange <= -8) return "最近状态不太好";
  if (state.contact) return "看看和" + state.contact + "的近况";
  if (state.calendarChange) return "学校换了作息";
  if (!state.replayable) return "这周得重新安排";
  if (state.hasNews) return "周回顾里有新消息";
  if (state.elapsed >= 8) return "已经过了八周，看看接下来的安排";
  return "";
}
