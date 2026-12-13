import { challengeEvents, nextChallengeEvent } from "./challenge-start.ts";
import { realTraitStories } from "./real-trait-stories.ts";
import { strayStories } from "./stray-stories.ts";

export const traitStories = [...challengeEvents, ...realTraitStories, ...strayStories];

// Roll only for an ordinary school week. The seed and candidate ID determine
// the result, so neither reloading nor the order of the catalog rerolls it.
export function traitEncounter(tags: readonly string[], resolved: readonly string[], week: number,
  ordinaryClass: boolean, draw: (key: string) => number) {
  if (!ordinaryClass || !tags.some(t => t.startsWith("challenge:"))) return null;
  if (tags.some(t => t.startsWith("tag-week:challenge-choice:") && week - Number(t.split(":").pop()) < 3)) return null;
  const candidates = traitStories.filter(event => nextChallengeEvent(tags, resolved, week, true, [event]));
  if (!candidates.length) return null;
  const follow = candidates.filter(e => e.causality?.step === 2);
  const chance = follow.length ? .64 : .34;
  if (draw("week") >= chance) return null;
  const pool = follow.length && draw("follow") < .74 ? follow : candidates;
  const weight = (event: typeof pool[number]) =>
    event.id.startsWith("challenge-stray-") ? .64 : (event.trigger.requiredTags?.length ?? 0) >= 2 ? 1.6 : 1;
  const roll = (event: typeof pool[number]) => Math.pow(draw(event.id), 1 / weight(event));
  return pool.reduce((best, item) => roll(item) > roll(best) ? item : best);
}
