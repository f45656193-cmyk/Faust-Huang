import type { FamilyProfileKey } from "./family-weekly-content.ts";
import type { GameEffect } from "./game-data.ts";

// familySupport remains the competition field for old saves. No assumption about
// how close a parent and child are can be drawn from the old competition score.
export const initialBond = (profile: FamilyProfileKey) =>
  ({ anxious: 62, results: 60, longterm: 65, open: 69 })[profile];
const tenth = (n: number) => Math.round(n * 10) / 10;
const fraction = (n: number) => Math.min(1, Math.max(0, n));

export function costOfWaiting(profile: FamilyProfileKey, support: number, weeksWithoutStudy: number, onLeave: boolean) {
  const wear = { anxious: .39, results: .44, longterm: .28, open: .22 }[profile];
  const uncertainty = !onLeave && weeksWithoutStudy >= 4 ? { anxious: .23, results: .27, longterm: .1, open: .05 }[profile] : 0;
  // Approved leave isn't neglecting schoolwork. Low support cannot snowball on the calendar alone.
  return tenth((wear + uncertainty) * fraction((support - 16) / 47));
}

export function confirmedSupport(profile: FamilyProfileKey, base: number, team: boolean, support: number, repeat: boolean) {
  if (team) {
    const change = { anxious: 18, results: 21, longterm: 16, open: 14 }[profile];
    return tenth(Math.min(100 - support, change * (repeat ? .75 : 1) * (.6 + .4 * fraction((100 - support) / 40))));
  }
  if (base < 0) return tenth(base * ({ anxious: 1.35, results: 1.1, longterm: .65, open: .5 })[profile]);
  return tenth(base * (profile === "results" ? 1.15 : 1) * fraction((100 - support) / 20));
}

export function familyResponse(id: string, effects: GameEffect, retired: boolean): GameEffect {
  if (!effects.familySupport) return effects;
  // The legacy event library used one key both for permission to train and for everyday trust.
  const competition = /^(provincial-|national-|family-checkpoint-|chain-family-|family-weekly-(training-bill|coach-call)-|.*leave-application|.*training-choice|portrait-|why-again-|origin-why-biology)/.test(id);
  if (!retired && competition) return effects;
  const { familySupport, ...other } = effects;
  return { ...other, familyBond: (other.familyBond ?? 0) + familySupport };
}
