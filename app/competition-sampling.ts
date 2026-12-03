/** Mix the full hash before drawing from adjacent question ids. */
export function competitionDraw(hash: number) {
  let mixed = hash >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x7feb352d);
  mixed = Math.imul(mixed ^ (mixed >>> 15), 0x846ca68b);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 0x100000000;
}

/** A small 0.2-point spread around the existing whole-question simulation. */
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

/** Named competitors belong to the existing preparation cohort; don't add a second one on top. */
export function provincialPreparationCohort(participants: number, namedOpponents: number, strength: number, roll: number) {
  const enrolment = Math.max(0, Math.min(1, (participants - 1050) / 450));
  const competitiveDepth = Math.max(0, Math.min(1, (strength - 0.9) / 0.2));
  const targetSerious = Math.min(participants, Math.round(129 + 22 * enrolment + 24 * competitiveDepth + (roll - 0.5) * 42));
  const namedSlots = Math.min(Math.max(0, participants - 1), namedOpponents);
  return {
    targetSerious,
    otherSerious: Math.max(0, targetSerious - 1 - namedSlots),
  };
}
