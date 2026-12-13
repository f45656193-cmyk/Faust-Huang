import test from "node:test";
import assert from "node:assert/strict";
import { examNerves, normalMemory, rememberDecision, rememberExam, settleExamWeek } from "../app/exam-memory.ts";
import { examStoryCatalog, nextExamStory } from "../app/exam-stories.ts";

const record = (memory, week, outcome, assessment = "mock") =>
  rememberExam(memory, { week, assessment, outcome });
const advance = (memory, week, rest = false, strained = false) =>
  settleExamWeek(memory, rest, strained, week);
const major = (memory, disposition = 0.5) => examNerves(memory, 66, disposition, 0.8, true);
const school = memory => examNerves(memory, 66, 0.5, 0.8, false, true);
const narrow = () => rememberExam(undefined, { week: 48, assessment: "league", outcome: 1, narrow: true });
const reload = memory => normalMemory(JSON.parse(JSON.stringify(memory)));

test("一场校考不能替竞赛翻盘，两场考试在同一周按任一顺序复盘都只结算一周", () => {
  const miss = record(undefined, 17, -1);
  const nextWeek = advance(miss, 18);
  const schoolWin = record(miss, 18, 1, "school");
  assert.equal(schoolWin.streak, 1);
  assert.equal(schoolWin.comebacks, 0);
  assert.equal(schoolWin.lastRecovery, 0);
  assert.equal(major(schoolWin), major(nextWeek));
  assert.ok(school(schoolWin) > school(nextWeek));
  const first = record(reload(schoolWin), 18, -1);
  const second = record(record(nextWeek, 18, -1), 18, 1, "school");
  assert.deepEqual(first, second);
  assert.deepEqual(advance(first, 18, true), first);
  assert.equal(first.streak, 2);
  assert.equal(school(first), school(schoolWin));
  const badTerm = record(record(undefined, 10, -1, "school"), 14, -1, "school");
  assert.equal(badTerm.school.streak, 2);
  assert.equal(major(badTerm), major(undefined));
  assert.equal(badTerm.lastMiss, 0);
  assert.equal(record(badTerm, 15, 1, "national").school.streak, 2);
});

test("平常发挥打断连败；长假后重新考试，不把上学期的失利算进来", () => {
  const miss = record(undefined, 6, -1);
  const neutral = record(miss, 7, 0);
  assert.equal(record(neutral, 8, -1).streak, 1);
  assert.equal(record(neutral, 8, 1).comebacks, 0);
  const rested = advance(miss, 36, true);
  assert.equal(rested.streak, 0);
  assert.equal(rested.lastMiss, 6);
  assert.equal(record(miss, 36, -1).streak, 1);
  assert.equal(record(rested, 36, 1).comebacks, 0);
  assert.ok(Math.abs(rested.mockForm) < 0.05);
  const newTerm = record(rested, 36, 1);
  assert.ok(newTerm.mockForm > 0.9);
  assert.equal(newTerm.mocks, 2);
  assert.equal(newTerm.lastMockWeek, 36);
  const strong = record(undefined, 6, 1);
  assert.ok(advance(strong, 8).mockForm > 0.24);
  assert.ok(advance(strong, 25).mockForm < 0.24);
});

test("高一压线到高二还有余波；休整和当年揭下的半个姓会减压，光荣榜仍记着原来的周次", () => {
  const memory = narrow();
  const fall = advance(memory, 57);
  const scene = nextExamStory({ week: 57, secondSchoolWeek: 57, inSchool: true, ordinaryClass: true,
    memory: reload(fall), resolved: [], tags: [] });
  assert.equal(scene.id, "breath-paper");
  const ordinary = advance(fall, 96);
  const admitted = advance(rememberDecision(fall, "breath-admit"), 96, true);
  const pressured = advance(rememberDecision(fall, "breath-keep"), 96, false, true);
  assert.ok(ordinary.narrowPressure > 0 && ordinary.narrowPressure < 1);
  assert.ok(major(ordinary) < major({ ...ordinary, narrowPressure: 0 }));
  assert.ok(major(pressured) < major(ordinary) && major(ordinary) < major(admitted));
  assert.equal(admitted.narrowWeek, 48);
  assert.ok(advance(admitted, 150, true).narrowPressure < 0.01);
  assert.ok(record(ordinary, 96, -1, "league").narrowPressure < ordinary.narrowPressure);
  assert.deepEqual(reload(admitted), admitted);
});

test("同样一次失手，有过回升经历的人更稳；只是说出口不能获得这段经历", () => {
  const miss = record(undefined, 17, -1);
  const talked = rememberDecision(miss, "breath-redo");
  assert.equal(talked.comebacks, 0);
  const rebuilt = record(talked, 19, 0.8);
  assert.equal(rebuilt.comebacks, 1);
  assert.equal(rebuilt.lastRecovery, 19);
  const novice = { ...rebuilt, comebacks: 0 };
  const anotherMiss = record(rebuilt, 20, -1);
  const firstMiss = record(novice, 20, -1);
  assert.ok(anotherMiss.trust > firstMiss.trust);
  assert.ok(anotherMiss.burden < firstMiss.burden);
  assert.ok(major(anotherMiss) > major(firstMiss));
  const cost = disposition => major(undefined, disposition) - major({ ...firstMiss, numb: 0 }, disposition);
  assert.ok(cost(0.1) > cost(0.9));
  assert.equal(major(normalMemory({ comebacks: 20 })), major(undefined));
});

test("交卷以后的十二项选择都会留下不同反应，不伪造考试结果或改变校考记忆", () => {
  const sample = normalMemory({ ...narrow(), numb: 0.43, trust: 0.15, quietWeek: 45, freezeWeek: 42 });
  const ids = ["admit", "keep", "stay", "go", "redo", "stand", "collar", "sleep", "share", "water", "buy", "two"];
  const available = new Set(examStoryCatalog().flatMap(event => event.choices.map(choice => choice.id)));
  const reactions = new Set();
  for (const name of ids) {
    const id = "breath-" + name;
    assert.ok(available.has(id), id);
    const memory = rememberDecision(sample, id);
    assert.notDeepEqual(memory, sample, id);
    assert.deepEqual(memory.school, sample.school);
    for (const field of ["streak", "comebacks", "quietWeek", "freezeWeek", "narrowWeek", "lastRecovery", "lastMiss"]) {
      assert.equal(memory[field], sample[field]);
    }
    reactions.add(JSON.stringify(memory));
  }
  assert.equal(reactions.size, ids.length);
  assert.deepEqual(rememberDecision(sample, "other-scene"), sample);
});

test("旧版存档缺少当周、校考和压线压力字段，读档不会重启计时或覆盖已经化解的压力", () => {
  const legacy = { lastWeek: 72, narrowWeek: 48, streak: 2, lastMiss: 72,
    mockForm: 0.68, mocks: 4, freezeWeek: 44, quietWeek: 68, burden: 0.3, trust: 0.2, numb: 0.1 };
  const normalized = normalMemory(legacy);
  assert.equal(normalized.lastMockWeek, 72);
  assert.deepEqual(normalized.school, normalMemory().school);
  assert.ok(normalized.narrowPressure < 1 && normalized.narrowPressure > 0);
  const later = advance(normalized, 87);
  const migrated = normalMemory(legacy, 87);
  assert.equal(migrated.asOf, 87);
  assert.equal(migrated.streak, 0);
  assert.equal(migrated.mockForm, later.mockForm);
  assert.ok(Math.abs(migrated.narrowPressure - later.narrowPressure) < 1e-10);
  for (const field of ["trust", "numb", "burden"]) assert.equal(migrated[field], legacy[field]);
  assert.deepEqual(normalMemory(reload(migrated), 87), migrated);
  assert.deepEqual(advance(migrated, 87), migrated);
  assert.equal(later.streak, 0);
  assert.equal(later.freezeWeek, 44);
  assert.equal(later.quietWeek, 68);
  assert.deepEqual(reload(later), later);
  assert.equal(reload({ ...later, narrowPressure: 0 }).narrowPressure, 0);
  assert.equal(advance(later, 87).narrowPressure, later.narrowPressure);
  assert.equal(settleExamWeek(later, false, false).asOf, 88);
  assert.equal(normalMemory({ school: { trust: NaN } }).school.trust, 0);
});
