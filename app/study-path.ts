import type { WeeklyAction } from "./game-data";
import type { SchoolCohort, SchoolStudy } from "./school-study";

export type CountyMethod = {
  studyWeeks: number; insights: number; exchange: number; review: number; transfer: number;
};
type Books = Record<string, { lastStudiedWeek: number; notes?: number; practice?: number }>;
const count = (n: number | undefined) => n && Number.isFinite(n) && n > 0 ? n : 0;

export function countyMethod(saved?: CountyMethod, books: Books = {}): CountyMethod {
  // Old saves retain evidence of actual practice, never credit elapsed calendar time.
  const past = saved ? [] : Object.values(books).filter(b => b.lastStudiedWeek > 0);
  const revisits = past.reduce((sum, b) => sum + Math.sqrt(count(b.practice)) + count(b.notes) / 100, 0);
  return {
    studyWeeks: saved ? count(saved.studyWeeks) : past.length,
    insights: saved ? count(saved.insights) : Math.floor(revisits),
    exchange: count(saved?.exchange), review: count(saved?.review),
    transfer: saved ? count(saved.transfer) : Math.floor(revisits / 2),
  };
}

export function competitionSelfStudyFactor(origin: string, method?: CountyMethod) {
  switch (origin) {
    case "coach-family": return 1.08;
    case "elite-school": return 1.05;
    case "top-scorer": return 1.06;
    case "county-school": {
      const m = countyMethod(method);
      const evidence = .008 * m.studyWeeks + .024 * m.insights + .027 * m.transfer +
        .13 * Math.sqrt(m.exchange) + .09 * Math.sqrt(m.review);
      return .80 + .41 * (1 - Math.exp(-evidence));
    }
    default: return 1;
  }
}

// Reduce a fraction of ordinary forgetting only for books revisited on
// separate weeks. This does not protect against a long break from competition.
export function keptRecall(method: CountyMethod | undefined, book: {spacedChecks?: number; notes: number}) {
  if (!method || !book.spacedChecks) return 0;
  return .24 * (1 - Math.exp(-method.transfer / 20)) *
    (1 - Math.exp(-book.spacedChecks / 2)) * (.4 + .006 * book.notes);
}

export function learnMethod(prior: CountyMethod | undefined, week: number, actions: readonly WeeklyAction[],
  before: Books, after: Books, context: {outside?: boolean; training?: boolean; tags?: readonly string[]}) {
  const method = countyMethod(prior, before);
  const books = actions.flatMap(a => {
    const b = a.bookEffect;
    if (!b || after[b.bookId]?.lastStudiedWeek !== week) return [];
    if (b.mode === "review-notes" && count(after[b.bookId].notes) < 25) return [];
    return [b];
  });
  if (!books.length) return method;
  method.studyWeeks++;
  const check = books.filter(b => b.mode === "practice" || b.mode === "review-notes");
  if (check.length) method.insights++;
  if (check.some(b => {
    const last = before[b.bookId]?.lastStudiedWeek;
    return last > 0 && last < week;
  })) method.transfer++;
  if (context.outside || context.training) method.exchange++;
  const usesMethod =
    (context.tags?.includes("county:used:compare") && books.some(b => b.mode === "practice")) ||
    (context.tags?.includes("county:used:redo") && method.transfer > (prior?.transfer ?? 0)) ||
    (context.tags?.includes("county:used:keep") && books.some(b => b.mode === "notes" || b.mode === "review-notes"));
  if (usesMethod) method.insights += .5;
  return method;
}

// Classroom pace affects how quickly a gap closes. Targeted work gradually
// replaces dependence on the school's provision; never penalise a finished paper.
export function regularLearning(study: SchoolStudy | undefined, cohort?: SchoolCohort) {
  if (!study || !cohort) return 1;
  const gap = Math.max(0, 89 - study.foundation) / 25;
  const practice = study.practice.reduce((sum, v) => sum + v, 0) / 6;
  const help = (cohort.teaching - .195) * 1.5;
  return 1 + (help - .41 * gap) * Math.exp(-3 * practice);
}
