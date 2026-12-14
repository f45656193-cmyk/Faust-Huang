export type SchoolStanding = {
  rank: number;
  participants: number;
  totalScore: number;
  previousRank?: number;
  previousWeek?: number;
};

type SchoolRecord = {
  week: number;
  moments?: {
    kind: string;
    assessmentType?: string;
    schoolScores?: Record<string, number>;
    schoolStanding?: SchoolStanding;
  }[];
};

function validRank(rank: number, participants: number) {
  return Number.isInteger(participants) && Number.isInteger(rank) && rank >= 1 && rank <= participants;
}

// The open exam belongs to the last settled week, even when a mock was reviewed first.
export function schoolStandingFor(
  { rank, participants, totalScore }: { rank: number; participants: number; totalScore?: number },
  records: readonly SchoolRecord[],
): SchoolStanding | undefined {
  if (!validRank(rank, participants) || typeof totalScore !== "number" || !Number.isFinite(totalScore)) return;
  const standing: SchoolStanding = { rank, participants, totalScore };
  const examWeek = records.at(-1)?.week;
  if (!examWeek) return standing;
  for (let i = records.length - 2; i >= 0; i--) {
    const { week, moments } = records[i];
    if (week >= examWeek) continue;
    const prior = moments?.find(m => m.kind === "assessment" &&
      (m.assessmentType === "school" || m.schoolScores || m.schoolStanding));
    if (!prior) continue;
    // A missing old result interrupts comparisons. An absence does not.
    const previous = prior.schoolStanding;
    if (!previous || previous.participants !== participants || !validRank(previous.rank, participants)) break;
    return { ...standing, previousRank: previous.rank, previousWeek: week };
  }
  return standing;
}

export function schoolRankText({ rank, participants, previousRank, previousWeek }: SchoolStanding) {
  const label = `校内第 ${rank} / ${participants}`;
  if (previousRank === undefined || !previousWeek || !validRank(previousRank, participants)) return label;
  const change = previousRank - rank;
  if (change === 0) return `${label} · 与第 ${previousWeek} 周持平`;
  return `${label} · 比第 ${previousWeek} 周${change > 0 ? "前进" : "后退"} ${Math.abs(change)} 名`;
}
