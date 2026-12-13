// Accumulated practice required to sustain a level. The logarithmic term
// diverges only at 100. A specialist can always trade time for another gain.
// Expressing work cumulatively keeps one long session equivalent to several
// shorter sessions of equal effective effort (spacing is handled separately).
type Subject = "course" | "lab" | "supplement";
function workload(level: number, subject: Subject) {
  const depth = -Math.log1p(-level / 100);
  if (subject === "lab") return 1.3 * level + 10 * depth + 7 * (level / 70) ** 19;
  if (subject === "supplement") return 0.64 * level + 36 * depth + 8 * (level / 67) ** 15;
  return 94 * depth + 54 * (level / 70) ** 11;
}

export function advanceMastery(level: number, effort: number, subject: Subject) {
  if (!(effort > 0) || level >= 100) return level;
  const target = workload(level, subject) + effort;
  let low = level, high = 100;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (workload(mid, subject) <= target) low = mid;
    else high = mid;
  }
  return low;
}

export function advanceTextbookCourse(course: number, effort: number) {
  return advanceMastery(course, effort, "course");
}

export function textbookRecallGain(base: number, idleWeeks: number, notes: number, isRecall: boolean) {
  if (!isRecall) return base;
  if (notes < 25) return 0;
  const spacing = idleWeeks <= 1 ? 0.66 : idleWeeks <= 4 ? 1.15 : 1;
  return base * spacing * (0.75 + Math.min(100, notes) * 0.0025);
}
