import test from "node:test";
import assert from "node:assert/strict";
import { examFormOffset, normalizeMentalDevelopment, settleMentalWeek, studyCondition, stressCostMultiplier, sustainedStudyCondition, examCondition } from "../app/mental-state.ts";
import { scoreCompetitionAssessment } from "../app/exam-scoring.ts";

test("同能力模考低 SAN 的平均发挥下降，而不是只扩大正负波动", () => {
  const base = { ability: 75, reasoning: 65, problemSpeed: 70, noise: 0 };
  assert.ok(scoreCompetitionAssessment({ ...base, san: 20 }) < scoreCompetitionAssessment({ ...base, san: 65 }) - 10);
  assert.ok(scoreCompetitionAssessment({ ...base, san: 65 }) < scoreCompetitionAssessment({ ...base, san: 85 }));
});

test("严重疲劳不会被韧性完全抵消，学习效率不再断崖下跌", () => {
  assert.ok(studyCondition(20) > 0.4);
  assert.ok(studyCondition(20) < studyCondition(60));
  assert.ok(examCondition(20, 90, { resilience: 88, experience: 100 }) < examCondition(65, 40));
  assert.ok(stressCostMultiplier(60, { resilience: 80 }) < stressCostMultiplier(60, { resilience: 40 }));
});

function route(resilience, overloaded) {
  let mental = normalizeMentalDevelopment({ resilience }, 60);
  let san = 75;
  let lowest = san;
  for (let week = 1; week <= 104; week++) {
    const cost = (overloaded ? 15 : 6) * stressCostMultiplier(60, mental);
    const result = settleMentalWeek({ san: Math.max(0, san - cost), mindset: 60, mental, netSanChange: -cost, rested: false, studyActions: 3, assessment: week % 8 === 0 });
    mental = result.mental;
    san = result.san;
    lowest = Math.min(lowest, san);
  }
  return { san, mental, lowest };
}

test("普通学习可持续，持续透支会积累负担，出身差异保留但允许成长", () => {
  const ordinary = route(45, false);
  const experienced = route(78, false);
  const overwork = route(60, true);
  assert.ok(ordinary.lowest > 45);
  assert.ok(ordinary.mental.resilience > 45);
  assert.ok(experienced.mental.resilience > ordinary.mental.resilience);
  assert.ok(overwork.san < ordinary.san - 30);
  assert.ok(overwork.mental.strain > ordinary.mental.strain);
});

test("旧存档补齐心理字段，纯休息不能无限刷韧性", () => {
  const mental = normalizeMentalDevelopment(undefined, 54);
  assert.equal(mental.resilience, 54);
  const result = settleMentalWeek({ san: 75, mindset: 54, mental, netSanChange: 3, rested: true, studyActions: 0, assessment: false });
  assert.equal(result.mental.resilience, 54);
  assert.ok(result.san <= 85);
});

test("一次休息抵消不了重度透支，减量后同等 SAN 下的学习效率会恢复", () => {
  const mental = normalizeMentalDevelopment({ strain: 60, overloadWeeks: 9 });
  const over = settleMentalWeek({ san: 55, mindset: 60, mental, netSanChange: -15, rested: true, studyActions: 7, assessment: false });
  assert.ok(over.mental.strain > mental.strain);
  assert.equal(over.mental.recoveredChallenges, mental.recoveredChallenges);
  let recovered = over.mental;
  for (let week = 0; week < 6; week++) {
    recovered = settleMentalWeek({ san: 55, mindset: 60, mental: recovered, netSanChange: -3, rested: true, studyActions: 3, assessment: false }).mental;
  }
  assert.ok(sustainedStudyCondition(65, recovered) > sustainedStudyCondition(65, over.mental));
  assert.ok(recovered.overloadWeeks < over.mental.overloadWeeks);
});

test("疲劳扩大学业失误，不扩大正向运气", () => {
  assert.equal(examFormOffset(8, 65), 8);
  assert.ok(examFormOffset(8, 20) < 8);
  assert.ok(examFormOffset(-8, 20) < -8);
});
