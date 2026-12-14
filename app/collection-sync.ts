// A tab can have a stale view of both collections. Always read the latest
// snapshot *inside* the lock. A storage notification only requests a re-read.
export function syncCollection<T extends object>(
  key: string, local: T, merge: (value: unknown, local: T) => T,
  receive: (merged: T) => void, failed: () => void,
) {
  const commit = () => {
    const raw = window.localStorage.getItem(key);
    let previous: unknown;
    try { previous = raw && JSON.parse(raw); } catch { /* rebuild invalid JSON from local records */ }
    const merged = merge(previous, local);
    const encoded = JSON.stringify(merged);
    if (raw !== encoded && Object.keys(merged).length) window.localStorage.setItem(key, encoded);
    if (encoded !== JSON.stringify(local)) receive(merged);
  };
  try {
    const locks = window.navigator?.locks;
    if (locks) void locks.request(key, commit).catch(failed);
    else commit();
  } catch { failed(); }
}

export function mergeBadges(current: Record<string, string>, incoming: Record<string, string>) {
  const result = { ...current };
  for (const [id, stamp] of Object.entries(incoming)) {
    const old = result[id];
    if (!old || Date.parse(stamp.split("|")[0]) < Date.parse(old.split("|")[0])) result[id] = stamp;
  }
  return result;
}

export function mergeEndings<T extends {id: string; recordedAt: string}>(current: T[], incoming: T[]) {
  const byId = new Map<string, T>();
  for (const item of [...current, ...incoming]) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return [...byId.values()].sort((a, b) =>
    (Date.parse(b.recordedAt) || 0) - (Date.parse(a.recordedAt) || 0)
  ).slice(0, 60);
}
