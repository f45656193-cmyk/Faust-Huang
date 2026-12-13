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
  if (field?.length) {
    return { ...original, ...rankNationalField(field, theoryRaw, original.experimentScores, original.namedResults),
      rankingApproximate: false };
  }
  const competitorTheory = original.competitorTheory ?? [];
  const theoryDistribution = competitorTheory.length ? distribution([...competitorTheory, theoryRaw]) : null;
  const theoryT = theoryDistribution
    ? round1(50 + (theoryRaw - theoryDistribution.mean) / theoryDistribution.sd * 10)
    : round1(original.theoryT + (theoryRaw - original.theoryRaw) * 0.55);
  const theoryRank = competitorTheory.length ? rankAgainst(competitorTheory, theoryRaw) : original.theoryRank;
  const qualifiedForExperiment = theoryRank <= NATIONAL_EXPERIMENT_CUTOFF;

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

type NamedEntrant = { rivalId: string; theoryRaw: number };

/** Initial scoring and real-question adjustments must use the same field.
 * A player's potential lab marks stay available for a later regrade, but only
 * actual finalists contribute to lab statistics. Sort ties once for all seats. */
export function rankNationalField<T extends NamedEntrant>(
  field: NationalFieldEntry[], theoryRaw: number, experimentScores: { score: number }[], named: T[],
  labAbsent = false,
) {
  const sorted = [...field].sort((a, b) => b.theoryRaw - a.theoryRaw || a.index - b.index);
  const competitorTheory = sorted.map(entry => entry.theoryRaw);
  const theoryRank = rankAgainst(competitorTheory, theoryRaw);
  const qualifiedForExperiment = theoryRank <= NATIONAL_EXPERIMENT_CUTOFF;
  // Qualification has already been announced. An absence does not retrospectively
  // invite the next candidate or enter a made-up zero into the distribution.
  const satLab = qualifiedForExperiment && !labAbsent;
  const qualified = sorted.slice(0, NATIONAL_EXPERIMENT_CUTOFF - Number(qualifiedForExperiment));
  const labs = qualified.map(entry => entry.experimentRaw);
  const experimentRaw = experimentScores.reduce((sum, item) => sum + item.score, 0) / Math.max(1, experimentScores.length);
  const theory = distribution([...competitorTheory, theoryRaw]);
  const lab = distribution(satLab ? [...labs, experimentRaw] : labs);
  const standardize = (value: number, sample: typeof theory) => 50 + (value - sample.mean) / sample.sd * 10;
  const combined = (paper: number, practical: number) =>
    standardize(paper, theory) * 0.3 + standardize(practical, lab) * 0.7;
  const competitorFinal = qualified.map(entry => combined(entry.theoryRaw, entry.experimentRaw));
  const playerTotal = combined(theoryRaw, experimentRaw);
  const finalRank = labAbsent ? null : qualifiedForExperiment ? rankAgainst(competitorFinal, playerTotal) : theoryRank;
  const places = competitorFinal.map((score, position) => ({ score, position }))
    .sort((a, b) => b.score - a.score || a.position - b.position);
  const finalPlaces = new Map(places.map(({ score, position }, i) =>
    [position, i + 1 + Number(satLab && playerTotal >= score)]));
  const positions = new Map(sorted.map((entry, i) => [entry.rivalId, i]));
  const namedResults = named.map(result => {
    const position = positions.get(result.rivalId);
    const entry = position === undefined ? undefined : sorted[position];
    const rank = position === undefined ? rankAgainst(competitorTheory, result.theoryRaw) + Number(theoryRaw >= result.theoryRaw)
      : position + 1 + Number(theoryRaw >= sorted[position].theoryRaw);
    const place = position === undefined ? undefined : finalPlaces.get(position);
    return { ...result, theoryRank: rank, qualifiedForExperiment: place !== undefined,
      experimentRaw: place !== undefined ? entry?.experimentRaw : undefined,
      finalRank: place ?? rank, medal: nationalMedalForRank(place ?? rank) };
  });
  return {
    theoryRaw, theoryRank, theoryT: round1(standardize(theoryRaw, theory)), competitorTheory, qualifiedForExperiment,
    experimentT: satLab ? round1(standardize(experimentRaw, lab)) : 0,
    experimentRank: satLab ? rankAgainst(labs, experimentRaw) : undefined,
    finalScore: satLab ? round1(playerTotal) : 0,
    finalRank, competitorFinal, namedResults,
    medal: finalRank === null ? "未参评" as const : nationalMedalForRank(finalRank),
  };
}
