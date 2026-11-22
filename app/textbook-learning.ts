export const TEXTBOOK_MASTERY_CEILING = 82;
const ORDINARY_STUDY_TARGET = 80;

/** Smoothly spend the remaining room to grow; leave legacy progress and special rewards intact. */
export function advanceTextbookCourse(course: number, effort: number) {
  const remaining = Math.max(0, ORDINARY_STUDY_TARGET - course);
  const depth = Math.min(1, Math.max(0, course / ORDINARY_STUDY_TARGET));
  // Foundational chapters give early returns; depth still depends on repeated study.
  const rate = 0.0135 + 0.010 * depth ** 3;
  return course - remaining * Math.expm1(-Math.max(0, effort) * rate);
}

export function textbookRecallGain(base: number, idleWeeks: number, notes: number, isRecall: boolean) {
  if (!isRecall) return base;
  if (notes < 25) return 0;
  const spacing = idleWeeks <= 1 ? 0.66 : idleWeeks <= 4 ? 1.15 : 1;
  return base * spacing * (0.75 + Math.min(100, notes) * 0.0025);
}
