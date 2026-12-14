const record = (value: unknown) => !!value && typeof value === "object" && !Array.isArray(value);
const list = (value: unknown, valid = record) => Array.isArray(value) && value.every(valid);
const text = (value: unknown) => typeof value === "string";

export function parseCareerSave(raw: string | null) {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !record(data.playerStats)) return null;
    const stats = data.playerStats;
    if (!Number.isFinite(stats.san) || stats.san < 0 || stats.san > 100 ||
      !Number.isSafeInteger(data.week) || data.week < 1) return null;
    if (data.screen === "postcareer" && (!record(data.postCareerInput) || !text(data.postCareerState?.stage))) return null;
    for (const key of ["storyTags", "resolvedEvents", "retiredRivalIds"]) {
      if (data[key] != null && !list(data[key], text)) return null;
    }
    for (const key of ["schedule", "weekRecords", "currentWeekMoments", "narrativeMemories", "pendingHealthAbsences"]) {
      if (data[key] != null && !list(data[key])) return null;
    }
    for (const action of data.schedule ?? []) {
      if (!text(action.id) || !record(action.effects) || !Number.isFinite(action.cost)) return null;
    }
    for (const map of [stats.bookStudy, stats.supplementaryBookStudy, data.rivalRelationships]) {
      if (map != null && (!record(map) || !Object.values(map).every(record))) return null;
    }
    for (const event of [data.pendingEvent, data.queuedEvent]) {
      if (event && (!text(event.id) || !list(event.body, text) || !list(event.choices))) return null;
    }
    const provincial = data.provincialAttempts ?? [], national = data.nationalAttempts ?? [];
    if (!list(provincial) || !list(national)) return null;
    for (const recap of [data.pendingAssessment, data.deferredAssessment]) {
      if (!recap) continue;
      if (!list(recap.subjects) || !Number.isFinite(recap.rank)) return null;
      if (recap.mockField && (!list(recap.mockField) || recap.mockField.length !== recap.participants - 1)) return null;
    }
    for (const attempt of [...provincial, data.pendingAssessment?.provincialAttempt]) {
      if (attempt && (!list(attempt.competitorScores, Number.isFinite) || !list(attempt.breakdown) ||
          !Number.isFinite(attempt.rawScore))) return null;
    }
    for (const attempt of [...national, data.pendingAssessment?.nationalAttempt, data.deferredAssessment?.nationalAttempt]) {
      if (!attempt) continue;
      if (!Number.isFinite(attempt.theoryRank) || !Number.isFinite(attempt.theoryRaw) ||
        (attempt.competitorField != null && (!Array.isArray(attempt.competitorField) ||
          attempt.competitorField.some((row: { index: number; theoryRaw: number; experimentRaw: number }) =>
            !Number.isSafeInteger(row?.index) || !Number.isFinite(row?.theoryRaw) || !Number.isFinite(row?.experimentRaw))))) return null;
      const profile = attempt.labProfile;
      if (profile != null && (!record(profile) || !Number.isFinite(profile.luck) ||
        !list(profile.practical, Number.isFinite) || profile.practical.length !== 4 ||
        !list(profile.labKnowledge, Number.isFinite) || profile.labKnowledge.length !== 4)) return null;
      if (attempt.sanAtExperiment != null && !Number.isFinite(attempt.sanAtExperiment)) return null;
    }
    return data;
  } catch {
    return null;
  }
}

// Metadata-only v1 records are still readable for archive tools but must never
// replace a playable slot. Check identity and the fields used before migration.
export function playableCareerSave(raw: string | null) {
  const data = parseCareerSave(raw);
  if (!data || !text(data.seed) || !text(data.name) || !text(data.selectedId)) return null;
  if (data.screen && !["week", "retired", "complete", "postcareer"].includes(data.screen)) return null;
  if (data.playerStats.familyBond !== undefined && !Number.isFinite(data.playerStats.familyBond)) return null;
  for (const key of ["mindset", "social", "academics", "pocketMoney", "coachFavor", "peerFavor", "familySupport", "reasoning"]) {
    if (!Number.isFinite(data.playerStats[key])) return null;
  }
  for (const attempt of [...(data.provincialAttempts ?? []), ...(data.nationalAttempts ?? [])]) {
    if (attempt.namedResults != null && !list(attempt.namedResults)) return null;
  }
  return data;
}

export function latestCareerSave(raws: readonly (string | null)[], parse = parseCareerSave) {
  let latest: string | null = null;
  let latestTime = -Infinity;
  for (const raw of raws) {
    const data = parse(raw);
    if (!data) continue;
    const time = Date.parse(data.savedAt ?? "");
    const sortable = Number.isFinite(time) ? time : -Infinity;
    if (latest === null || sortable > latestTime) {
      latest = raw;
      latestTime = sortable;
    }
  }
  return latest;
}
