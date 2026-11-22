export function parseCareerSave(raw: string | null) {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return data?.version === 1 && data.playerStats && typeof data.playerStats === "object" && !Array.isArray(data.playerStats) ? data : null;
  } catch {
    return null;
  }
}

export function latestCareerSave(raws: readonly (string | null)[]) {
  let latest: string | null = null;
  let latestTime = -Infinity;
  for (const raw of raws) {
    const data = parseCareerSave(raw);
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
