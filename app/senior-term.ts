import { monthMonday } from "./school-calendar.ts";
import { schoolSubjects } from "./school-study.ts";
import { postSubjectMaxima, type PostCareerState } from "./post-career.ts";

// A due stage waits for the weekly recap, attendance and health scenes to clear.
// Returning from a subscene keeps the same deadline, never advances the calendar.
export function seniorStageDue(startYear: number, monday: Date, stage: string) {
  const autumn = startYear + 2;
  switch (stage) {
    case "crisis":
    case "withdrawal": return true;
    case "return": return monday >= monthMonday(autumn, 9);
    case "first-review":
    case "horizon-draft": return monday >= monthMonday(autumn, 9, 3);
    case "selection-theory": return monday >= monthMonday(autumn, 10, 3);
    case "midterm": return monday >= monthMonday(autumn, 11, 2);
    case "family-midterm": return monday >= monthMonday(autumn, 11, 3);
    case "selection-experiment": return monday >= monthMonday(autumn, 12, 3);
    default: return false;
  }
}

// The old chapter covered the entire fall. Reserve part of its gains for
// actual practice. Never recalculate a pupil's opening score from scratch.
export function seniorWeekLearning(state: PostCareerState, practice: readonly number[], inClass: boolean) {
  const subjects = { ...state.subjects };
  schoolSubjects.forEach((subject, i) => {
    const gap = postSubjectMaxima[subject] - subjects[subject];
    subjects[subject] += gap * ((inClass ? .0015 : 0) + (practice[i] ?? 0) * .0065);
  });
  return { ...state, subjects };
}

export function termChoice(before: PostCareerState, after: PostCareerState) {
  if (before === after || ["crisis", "withdrawal", "ending"].includes(after.stage)) return after;
  const subjects = { ...after.subjects };
  const scaled = (old: number, next: number) => Math.round((old + (next - old) * .55) * 10) / 10;
  for (const name of schoolSubjects) {
    subjects[name] = scaled(before.subjects[name], after.subjects[name]);
  }
  return { ...after, subjects, san: scaled(before.san, after.san) };
}
