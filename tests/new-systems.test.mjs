import assert from "node:assert/strict";
import test from "node:test";
import { breakupRelationship, attemptRelationshipReunion, defaultRelationship, settleRelationshipWeek } from "../app/relationship-content.ts";
import { defaultSupplementaryBookStudy, effectiveSupplementaryMastery, supplementaryExamBonus } from "../app/supplementary-books.ts";
import { drawRealQuestions, readyToSubmitRealQuestions, restoreRealQuestionSession, reviewedQuestionBank, saveRealQuestionSession, scoreRealQuestion } from "../app/real-questions.ts";
import { latestCareerSave, parseCareerSave } from "../app/save-slots.ts";
import { developerChangelog } from "../app/developer-changelog.ts";

test("扩充书目不进入基础模块，但能提供受控的局部考试权重", () => {
  const study = defaultSupplementaryBookStudy();
  assert.equal(supplementaryExamBonus(study, "module2"), 0);
  study.entomology = { unlocked: true, mastery: 80, retention: 75, lastStudiedWeek: 20 };
  const bonus = supplementaryExamBonus(study, "module2");
  assert.ok(bonus > 0 && bonus < 5);
});

test("扩充书目保留已学进度，高段仍受遗忘影响", () => {
  assert.equal(effectiveSupplementaryMastery({ unlocked: true, mastery: 90, retention: 95, lastStudiedWeek: 1 }), 85.5);
  assert.equal(effectiveSupplementaryMastery({
    unlocked: true,
    mastery: 100,
    retention: 100,
    lastStudiedWeek: 20,
  }), 100);
});

test("真实题库每个模块都可抽题，四项 T/F 按 4/3/2 重合计权", () => {
  assert.equal(reviewedQuestionBank.length, 200);
  for (const moduleKey of ["module1", "module2", "module3", "module4"]) {
    assert.equal(reviewedQuestionBank.filter((question) => question.module === moduleKey).length, 50);
  }
  assert.equal(new Set(reviewedQuestionBank.map((question) => question.module)).size, 4);
  assert.equal(drawRealQuestions("REAL-TEST").length, 4);
  const question = reviewedQuestionBank[0];
  assert.deepEqual(scoreRealQuestion(question, question.answers), { matches: 4, fraction: 1 });
  const three = [...question.answers]; three[0] = three[0] === "T" ? "F" : "T";
  assert.deepEqual(scoreRealQuestion(question, three), { matches: 3, fraction: 0.5 });
  const two = [...three]; two[1] = two[1] === "T" ? "F" : "T";
  assert.deepEqual(scoreRealQuestion(question, two), { matches: 2, fraction: 0.1 });
});

test("长期不联系会压低恋爱和挚友关系，分手和复合最多一次", () => {
  const base = { ...defaultRelationship("REL", "r"), route: "dating", bond: 70, trust: 65, romance: 60, lastInteractionWeek: 1 };
  const faded = settleRelationshipWeek(base, false, 9);
  assert.ok(faded.bond < base.bond && faded.trust < base.trust && faded.romance < base.romance);
  const breakup = breakupRelationship(faded, "forced", 9);
  assert.equal(breakup.relation.route, "broken-up");
  assert.equal(breakup.relation.forcedBreakup, true);
  const reunion = attemptRelationshipReunion({ ...breakup.relation, bond: 90, trust: 90, conflict: 0 }, "warm", "REUNION", 12);
  assert.notEqual(reunion.outcome, "unavailable");
  assert.equal(reunion.relation.reunionUsed, true);
  assert.equal(attemptRelationshipReunion(reunion.relation, "warm", "REUNION", 13).outcome, "unavailable");
});

test("真题旧新档分别处理，未答完和已计分状态不会在刷新后串卷", () => {
  const questions = drawRealQuestions("SAVE-REAL-ANSWERS");
  const original = { assessmentId: "national-theory-1-57", context: "国赛理论", questions, index: 2,
    responses: [["T", "F", "F", "T"], "abandoned", ["F", null, "T", null], null], finished: false };
  const saved = JSON.parse(JSON.stringify(saveRealQuestionSession(original)));
  assert.deepEqual(saved.questionIds, questions.map((question) => question.id));
  assert.equal(saved.questions, undefined);
  assert.deepEqual(restoreRealQuestionSession(saved, original.assessmentId), original);
  assert.equal(restoreRealQuestionSession(saved, "another-exam"), null);
  assert.equal(restoreRealQuestionSession(undefined, original.assessmentId), null);
  assert.equal(restoreRealQuestionSession({ ...saved, finished: true }, original.assessmentId), null);
  assert.equal(readyToSubmitRealQuestions(original), false);
  const finished = { ...original, index: 3, finished: true, responses: [...original.responses.slice(0, 2), questions[2].answers, "abandoned"] };
  const restored = restoreRealQuestionSession(saveRealQuestionSession(finished), original.assessmentId);
  assert.deepEqual(restored, finished);
  assert.equal(readyToSubmitRealQuestions(restored), false);
  assert.equal(readyToSubmitRealQuestions({ ...restored, finished: false }), true);
  assert.equal(restoreRealQuestionSession({ ...saved, index: 3 }, original.assessmentId).index, 2);
});

test("最新续玩跳过损坏、空档和未知版本，长档仍保留原始内容", () => {
  const first = JSON.stringify({ version: 1, playerStats: { san: 64 }, savedAt: "2026-11-20", week: 52 });
  const second = JSON.stringify({ version: 1, playerStats: { san: 27 }, savedAt: "2026-11-21", week: 108,
    weekRecords: Array.from({ length: 106 }, (_, i) => ({ week: i + 1, history: ["旧记录"] })) });
  assert.equal(latestCareerSave(["{", first, null, '{"version":9,"playerStats":{},"savedAt":"2027-01-01"}', second]), second);
  assert.equal(parseCareerSave(second).weekRecords.length, 106);
  assert.equal(parseCareerSave('{"version":1,"playerStats":[]}'), null);
  assert.equal(latestCareerSave([null, "{", "[]"]), null);
});

test("开发者更新日志保持倒序且本次内容已登记", () => {
  const [latest, campus, growth] = developerChangelog;
  assert.equal(latest.version, "1.4.0");
  assert.ok(latest.date > campus.date);
  const notes = latest.items.join("\n");
  for (const word of ["住校", "走读", "手机", "异地", "雅思", "香港", "澳门", "退赛"]) {
    assert.ok(notes.includes(word), word);
  }
  assert.equal(campus.version, "1.3.0");
  assert.equal(campus.date, "2026-12-13");
  assert.equal(campus.items.length, 5);
  assert.ok(campus.items.some((item) => item.includes("小卖部") && item.includes("图标")));
  assert.ok(campus.items.some((item) => item.includes("书桌抽屉")));
  assert.equal(growth.version, "1.2.0");
  assert.ok(growth.items.some((item) => item.includes("心理韧性")));
  assert.ok(growth.items.some((item) => item.includes("后日谈")));
});
