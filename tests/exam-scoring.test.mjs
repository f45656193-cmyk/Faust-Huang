import assert from "node:assert/strict";
import test from "node:test";
import {
  EXAM_SCORE_CEILING_RATE,
  REAL_QUESTION_MAX_WEIGHT,
  blendRealQuestionScore,
  calibrateNationalRawScore,
  clampExamScore,
  examAbilityFromMastery,
  experimentAbilityFromMastery,
  scoreCompetitionAssessment,
} from "../app/exam-scoring.ts";

test("league and national raw scores cannot reach full marks", () => {
  assert.equal(EXAM_SCORE_CEILING_RATE, 0.975);
  assert.equal(clampExamScore(160, 160), 156);
  assert.equal(clampExamScore(100, 100), 97.5);
});

test("real questions affect at most 2.5 percent of the paper", () => {
  assert.equal(REAL_QUESTION_MAX_WEIGHT, 0.025);
  const improved = blendRealQuestionScore(128, 160, 1, 4, 4);
  const reduced = blendRealQuestionScore(128, 160, 0, 4, 4);
  assert.equal(improved, 128.8);
  assert.equal(reduced, 124.8);
  assert.ok(Math.abs(improved - 128) <= 4);
  assert.ok(Math.abs(reduced - 128) <= 4);
});

test("abandoned real questions have no effect and partial participation scales weight", () => {
  assert.equal(blendRealQuestionScore(128, 160, 1, 0, 4), 128);
  assert.equal(blendRealQuestionScore(128, 160, 1, 2, 4), 128.4);
});

test("perfect real-question answers cannot manufacture a perfect paper", () => {
  assert.equal(blendRealQuestionScore(152, 160, 1, 4, 4), 152.2);
  assert.equal(blendRealQuestionScore(160, 160, 1, 4, 4), 156);
  assert.equal(blendRealQuestionScore(100, 100, 1, 4, 4), 97.5);
});

test("national-team level raw scores stay around 75 to 80 percent", () => {
  const moduleScore = scoreCompetitionAssessment({
    ability: 82,
    reasoning: 85,
    problemSpeed: 90,
    noise: 0,
  });
  const literatureScore = scoreCompetitionAssessment({
    ability: 85 * 0.45 + 81.75 * 0.55,
    reasoning: 85,
    problemSpeed: 90,
    noise: 0,
  });
  const paperAverage = (moduleScore * 4 + literatureScore) / 5;
  assert.ok(paperAverage >= 75);
  assert.ok(paperAverage <= 80);
  assert.equal(calibrateNationalRawScore(83.2), 77.5);
});

test("the 100-point scale remains, while reachable mastery does not approach it", () => {
  assert.equal(examAbilityFromMastery(82), 90.2);
  assert.equal(experimentAbilityFromMastery(82), 83.64);
  assert.equal(scoreCompetitionAssessment({
    ability: 82,
    reasoning: 85,
    problemSpeed: 90,
    noise: 0,
  }), 76.3);
});
