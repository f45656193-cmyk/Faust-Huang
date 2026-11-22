import { NATIONAL_EXPERIMENT_CUTOFF, nationalMedalForRank } from "./national-rules.ts";

export type NationalFieldEntry = {
  index: number;
  theoryRaw: number;
  experimentRaw: number;
  rivalId?: string;
};

type RankingSnapshot = {
  theoryRaw: number;
  theoryT: number;
  theoryRank: number;
  competitorTheory?: number[];
  competitorField?: NationalFieldEntry[];
  qualifiedForExperiment: boolean;
  experimentScores: { name: string; score: number }[];
  experimentT: number;
  competitorFinal?: number[];
  finalScore: number;
  finalRank: number | null;
  namedResults: {
    rivalId: string;
    theoryRaw: number;
    theoryRank: number;
    qualifiedForExperiment: boolean;
    finalRank: number;
    experimentRaw?: number;
  }[];
};

const round1 = (value: number) => Math.round(value * 10) / 10;
const rankAgainst = (scores: number[], score: number) => 1 + scores.filter((item) => item > score).length;
const distribution = (values: number[]) => {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return { mean, sd: Math.max(1, Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length)) };
};

/** Rebuild the qualified field, not just the player's rank against a stale field. */
export function reweightNationalAttempt<T extends RankingSnapshot>(original: T, theoryRaw: number): T {
  if (theoryRaw === original.theoryRaw) return original;
  const field = original.competitorField;
  const competitorTheory = field?.map((entry) => entry.theoryRaw) ?? original.competitorTheory ?? [];
  const theoryDistribution = competitorTheory.length ? distribution([...competitorTheory, theoryRaw]) : null;
  const theoryT = theoryDistribution
    ? round1(50 + (theoryRaw - theoryDistribution.mean) / theoryDistribution.sd * 10)
    : round1(original.theoryT + (theoryRaw - original.theoryRaw) * 0.55);
  const theoryRank = competitorTheory.length ? rankAgainst(competitorTheory, theoryRaw) : original.theoryRank;
  const qualifiedForExperiment = theoryRank <= NATIONAL_EXPERIMENT_CUTOFF;

  if (!field?.length) {
    // Pending exams from old saves lack paired experimental marks. Keep those
    // marks rather than inventing a boundary competitor's experiment result.
    const finalScore = round1(theoryT * 0.3 + original.experimentT * 0.7);
    const finalRank = qualifiedForExperiment && original.competitorFinal?.length
      ? rankAgainst(original.competitorFinal, finalScore) : theoryRank;
    return {
      ...original, theoryRaw, theoryT, theoryRank, qualifiedForExperiment, finalScore, finalRank,
      medal: nationalMedalForRank(finalRank), rankingApproximate: true,
      namedResults: original.namedResults.map((result) => {
        const rivalTheoryRank = competitorTheory.length
          ? rankAgainst(competitorTheory, result.theoryRaw) + Number(theoryRaw > result.theoryRaw)
          : result.theoryRank + Number(theoryRaw > result.theoryRaw) - Number(original.theoryRaw > result.theoryRaw);
        const rivalQualified = rivalTheoryRank <= NATIONAL_EXPERIMENT_CUTOFF;
        return { ...result, theoryRank: rivalTheoryRank, qualifiedForExperiment: rivalQualified,
          finalRank: rivalQualified ? result.finalRank : rivalTheoryRank,
          experimentRaw: rivalQualified ? result.experimentRaw : undefined,
          medal: nationalMedalForRank(rivalQualified ? result.finalRank : rivalTheoryRank),
        };
      }),
    } as T;
  }

  // The existing score model gives the player precedence over equal raw marks.
  // Within the opponent field, retain generation index as a stable tie-break.
  const sorted = [...field].sort((a, b) => b.theoryRaw - a.theoryRaw || a.index - b.index);
  const qualified = sorted.slice(0, NATIONAL_EXPERIMENT_CUTOFF - Number(qualifiedForExperiment));
  const competitorExperiment = qualified.map((entry) => entry.experimentRaw);
  const experimentRaw = original.experimentScores.reduce((sum, item) => sum + item.score, 0) / Math.max(1, original.experimentScores.length);
  const experimentDistribution = distribution([...competitorExperiment, experimentRaw]);
  const experimentT = round1(50 + (experimentRaw - experimentDistribution.mean) / experimentDistribution.sd * 10);
  const finalScore = round1(theoryT * 0.3 + experimentT * 0.7);
  const competitorFinal = qualified.map((entry) =>
    (50 + (entry.theoryRaw - theoryDistribution!.mean) / theoryDistribution!.sd * 10) * 0.3 +
    (50 + (entry.experimentRaw - experimentDistribution.mean) / experimentDistribution.sd * 10) * 0.7);
  const finalRank = qualifiedForExperiment ? rankAgainst(competitorFinal, finalScore) : theoryRank;
  const namedResults = original.namedResults.map((result) => {
    const position = sorted.findIndex((entry) => entry.rivalId === result.rivalId);
    if (position < 0) {
      const rank = rankAgainst(competitorTheory, result.theoryRaw) + Number(theoryRaw > result.theoryRaw);
      return { ...result, theoryRank: rank, qualifiedForExperiment: false,
        finalRank: rank, experimentRaw: undefined, medal: nationalMedalForRank(rank) };
    }
    const entry = sorted[position];
    const rank = position + 1 + Number(theoryRaw >= entry.theoryRaw);
    const qualifiedIndex = qualified.findIndex((item) => item.index === entry.index);
    const rivalQualified = qualifiedIndex >= 0;
    const rivalFinalRank = rivalQualified
      ? rankAgainst(competitorFinal, competitorFinal[qualifiedIndex]) + Number(qualifiedForExperiment && finalScore > competitorFinal[qualifiedIndex])
      : rank;
    return { ...result, theoryRank: rank, qualifiedForExperiment: rivalQualified,
      experimentRaw: rivalQualified ? entry.experimentRaw : undefined,
      finalRank: rivalFinalRank, medal: nationalMedalForRank(rivalFinalRank) };
  });
  return { ...original, theoryRaw, theoryT, theoryRank, qualifiedForExperiment, experimentT, finalScore,
    finalRank, competitorFinal, namedResults, medal: nationalMedalForRank(finalRank),
    experimentRank: qualifiedForExperiment ? rankAgainst(competitorExperiment, experimentRaw) : undefined,
    rankingApproximate: false,
  } as T;
}
