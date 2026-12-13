export const EXAM_SCORE_CEILING_RATE = 0.975;
export const EXAM_SCORE_CEILING_PERCENT = EXAM_SCORE_CEILING_RATE * 100;
export const REAL_QUESTION_MAX_WEIGHT = 0.025;
export const COMPETITION_MOCK_SCORE_CEILING_PERCENT = 90;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const round1 = (value: number) => Math.round(value * 10) / 10;

export function competitionDisplayPoints(value: number, maximum?: number) {
  const units = Math.round(value * 5);
  return (maximum === undefined ? units : Math.min(units, Math.floor(maximum * 5))) / 5;
}

export function schoolDisplayPoints(value: number) {
  return Math.round(value * 2) / 2;
}

export function clampExamScore(score: number, maxScore: number) {
  return round1(clamp(score, 0, maxScore * EXAM_SCORE_CEILING_RATE));
}

export function calibrateNationalRawScore(rawScore: number) {
  return clampExamScore(rawScore * 0.92 + 1, 100);
}

export function examAbilityFromMastery(mastery: number) {
  return clamp(mastery * 1.1, 0, 100);
}

/** Early textbook coverage transfers to recurring core ideas on the league paper.
 * At advanced mastery the usual mastery-to-ability conversion already covers those ideas. */
export function leagueAbilityFromMastery(mastery: number) {
  const foundations = clamp(Math.min((mastery - 8) / 34, (74 - mastery) / 32), 0, 1);
  return clamp(examAbilityFromMastery(mastery) + foundations * 22, 0, 100);
}

export function experimentAbilityFromMastery(mastery: number) {
  return clamp(mastery * 1.02, 0, 100);
}

export function scoreCompetitionAssessment(input: {
  ability: number;
  reasoning: number;
  problemSpeed: number;
  noise: number;
  difficultyAdjustment?: number;
  usesSpeed?: boolean;
  san?: number;
  mindset?: number;
  mental?: Partial<MentalDevelopment>;
}) {
  const speedContribution = input.usesSpeed === false
    ? 0
    : clamp((input.problemSpeed - 50) * 0.12, -4, 5);
  return round1(
    clamp(
      14.5 +
        (input.ability * 0.56 + input.reasoning * 0.13 + speedContribution) *
          (examCondition(input.san ?? 65, input.mindset, input.mental) / examCondition(65, input.mindset, input.mental)) +
        examFormOffset(input.noise, input.san ?? 65, input.mental) +
        (input.difficultyAdjustment ?? 0),
      0,
      COMPETITION_MOCK_SCORE_CEILING_PERCENT,
    ),
  );
}

export function blendRealQuestionScore(
  baseScore: number,
  maxScore: number,
  questionFraction: number,
  answeredQuestions: number,
  totalQuestions: number,
) {
  if (maxScore <= 0) return 0;
  const safeBase = clamp(baseScore, 0, maxScore);
  const participation =
    totalQuestions > 0
      ? clamp(answeredQuestions / totalQuestions, 0, 1)
      : 0;
  if (participation === 0) return clampExamScore(safeBase, maxScore);

  const weight = REAL_QUESTION_MAX_WEIGHT * participation;
  const baseRate = safeBase / maxScore;
  const realQuestionRate = clamp(questionFraction, 0, 1);
  return clampExamScore(
    (baseRate * (1 - weight) + realQuestionRate * weight) * maxScore,
    maxScore,
  );
}
import { examCondition, examFormOffset, type MentalDevelopment } from "./mental-state.ts";

