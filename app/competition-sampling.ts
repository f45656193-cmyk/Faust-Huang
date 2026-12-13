/** Mix the full hash before drawing from adjacent question ids. */
export function competitionDraw(hash: number) {
  let mixed = hash >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x7feb352d);
  mixed = Math.imul(mixed ^ (mixed >>> 15), 0x846ca68b);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 0x100000000;
}

/** Compatibility helper for old papers without a per-question breakdown. */
export function namedProvincialPartialCredit(score: number, maximum: number, rollA: number, rollB: number) {
  const fifths = Math.round(score * 5) + Math.floor(rollA * 5) - Math.floor(rollB * 5);
  return Math.max(0, Math.min(Math.floor(maximum * 5), fifths)) / 5;
}

export function rivalTrainingOffset(week: number, paceRoll: number, turningRoll: number, rhythmRoll: number) {
  const rate = (paceRoll - 0.5) * 0.13;
  const turningWeek = 18 + Math.round(turningRoll * 18);
  const phase = (week - turningWeek) / 10;
  const turning = (rhythmRoll - 0.5) * 4.2;
  return rate * Math.min(week, 76) + turning * Math.max(0, 1 - Math.abs(phase));
}

// Four judgments share a topic. One can require an extra inference. Its error
// odds are multiplied by 'odds'; this does not mean the last option is wrong.
// Marginalize all possible answer patterns once instead of drawing 320 times
// per candidate. Calibrate to the expected points, not the chance of 4/4.
function judgementOdds(p: number, odds: number) {
  const q = p / (p + odds * (1 - p));
  const twoOfThree = 3 * p * p * (1 - p);
  const four = p * p * p * q;
  const three = p * p * p * (1 - q) + twoOfThree * q;
  const two = twoOfThree * (1 - q) + 3 * p * (1 - p) * (1 - p) * q;
  return { four, three, two, expected: four + three / 2 + two / 10 };
}

function thresholds(odds: number) {
  return Array.from({ length: 4097 }, (_, i) => {
    let low = 0, high = 1;
    for (let step = 0; step < 18; step++) {
      const p = (low + high) / 2;
      if (judgementOdds(p, odds).expected < i / 4096) low = p;
      else high = p;
    }
    const { four, three, two } = judgementOdds(i === 0 ? 0 : i === 4096 ? 1 : (low + high) / 2, odds);
    return { four, three: four + three, two: four + three + two };
  });
}

export const leagueTiers = [
  { name: "容易", factor: 1.16, inference: 2, reading: 5 },
  { name: "中等", factor: 1.05, inference: 7, reading: 22 },
  { name: "较难", factor: 0.90, inference: 12, reading: 42 },
  { name: "难", factor: 0.73, inference: 18, reading: 55 },
] as const;

// Stratify each section before shuffling. An unusually hard year shifts a few
// questions across tiers without turning an entire section into hard questions.
export function leagueSectionTiers(size: number, reading: boolean, difficulty: number, draw: (index: number) => number) {
  const shift = (difficulty - 0.5) * 0.08;
  const [easy, medium, hard] = reading ? [0.09, 0.45, 0.84] : [0.26, 0.70, 0.93];
  const order = Array.from({ length: size }, (_, index) => ({ index, key: draw(index) }))
    .sort((a, b) => a.key - b.key || a.index - b.index);
  const tiers: number[] = [];
  order.forEach(({ index }, j) => {
    const mark = (j + 0.5) / size + shift;
    tiers[index] = mark < easy ? 0 : mark < medium ? 1 : mark < hard ? 2 : 3;
  });
  return tiers;
}

const tables = leagueTiers.map(tier => [thresholds(tier.inference), thresholds(tier.reading)]);

export function leagueQuestionUnits(expected: number, draw: number, tier = 1, reading = false) {
  const limits = tables[tier][Number(reading)][Math.max(0, Math.min(4096, Math.round(expected * 4096)))];
  return draw < limits.four ? 10 : draw < limits.three ? 5 : draw < limits.two ? 1 : 0;
}

/** Named competitors belong to the existing preparation cohort; don't add a second one on top. */
export function provincialPreparationCohort(participants: number, namedOpponents: number, strength: number, roll: number) {
  const enrolment = Math.max(0, Math.min(1, (participants - 1050) / 450));
  const competitiveDepth = Math.max(0, Math.min(1, (strength - 0.9) / 0.2));
  // Core students already on this season's roster belong to the intensive
  // group. Do not add the entire province estimate to them a second time.
  const namedSlots = Math.min(Math.max(0, participants - 1), namedOpponents);
  const estimate = Math.round(70 + 10 * enrolment + 20 * competitiveDepth + (roll - 0.5) * 24);
  const targetSerious = Math.min(participants, Math.max(1 + namedSlots, estimate));
  return {
    targetSerious,
    otherSerious: Math.max(0, targetSerious - 1 - namedSlots),
  };
}
