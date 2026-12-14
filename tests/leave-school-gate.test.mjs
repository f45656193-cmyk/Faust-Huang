import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";
import { regularReturnTag } from "../app/regular-school.ts";

const { engine, start } = plannerFixture();
const seed = "LEAVE-4";
const slot = "shengjing-rensheng-save-v1";
const firstRanking = "chain-school-exam-01";
const schoolExam = phase => phase.fixed.find(item => item.assessment?.type === "school")?.assessment;

// 同一份高二十月的存档。移开人物事件、运动会和其他随机事件，保留正常排课、抽取和复盘。
function october(leave) {
  const storage = new Map();
  const r = start({ storage });
  r().setSelectedId("top-scorer");
  r().setSeed(seed);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().continueAfterEventResult();
  const { calendar, generated, playerStats, storyTags } = r();
  const week = Array.from({ length: 6 }, (_, i) => calendar.secondSchoolWeek + i).find(w =>
    schoolExam(engine.getWeekPhase(w, 60, engine.calendarFor(generated.firstYear, w), []))?.title === "学校月考");
  assert.ok(week);
  r().setWeek(week);
  r().setResolvedEvents([...engine.weeklyEventIds().filter(id => id !== firstRanking),
    "campus-activity-sports-" + generated.firstYear]);
  r().setStoryTags(leave ? [...storyTags, "正式停课"] : storyTags);
  r().setWeekRecords([{ week: calendar.octoberTrainingWeek,
    moments: [{ kind: "assessment", assessmentType: "school", title: "学校月考" }] }]);
  r().setPlayerStats({ ...playerStats, regularNeglectWeeks: 8, san: 65, mindset: 70 });
  r().setRetirementCooldownUntil(100);
  r().saveGame();
  const data = JSON.parse(storage.get(slot));
  data.retiredRivalIds = engine.rivalsForSeed(seed).map(rival => rival.id);
  storage.set(slot, JSON.stringify(data));
  r().loadGame(false, 0);
  assert.equal(r().weekPhase.isLeave, leave);
  r().setSchedule(Array(r().remainingTime).fill(weeklyActions.find(a => a.id === "recovery")));
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  return { r, storage };
}

test("同一周在班能收到月考排名，正式停课后不能拿去年的成绩触发排名剧情", () => {
  for (const leave of [false, true]) {
    const { r } = october(leave);
    assert.equal(r().pendingAssessment?.type, leave ? "competition" : "school");
    assert.equal(r().queuedEvent?.id === firstRanking, !leave);
    if (!leave) {
      const e = r().queuedEvent;
      assert.doesNotMatch([e.title, ...e.body, ...e.choices.flatMap(c => [c.title, c.result])].join(" "),
        /第一次月考|仍在前|明显后退|分析退步/);
    }
    r().setAssessmentChoice("rank");
    r().resolveAssessment();
    assert.equal(r().pendingEvent?.id === firstRanking, !leave);
  }
});

test("读档时清理停课期间的过期学校剧情，保留在班考完的真实成绩单", () => {
  const { r, storage } = october(false);
  const scene = r().queuedEvent;
  assert.equal(scene?.id, firstRanking);
  r().saveGame();
  const data = JSON.parse(storage.get(slot));
  r().loadGame(false, 0);
  assert.equal(r().queuedEvent?.id, firstRanking);
  storage.set(slot, JSON.stringify({ ...data, storyTags: [...data.storyTags, "正式停课"],
    pendingEvent: scene, queuedEvent: { ...scene, id: "chain-school-exam-05" },
    eventResultNotice: { title: "上周的选择", nextAction: { type: "continue-event", event: scene } } }));
  r().loadGame(false, 0);
  assert.ok(r().weekPhase.isLeave);
  assert.equal(r().pendingEvent, null);
  assert.equal(r().queuedEvent, null);
  assert.equal(r().eventResultNotice?.nextAction, undefined);
  assert.equal(r().pendingAssessment?.title, "学校月考");
});

test("月考开场只认最近两周实际考过的成绩，缺考和上学年的记录都不算", () => {
  const { r, storage } = october(false);
  r().setAssessmentChoice("rank");
  r().resolveAssessment();
  r().saveGame();
  const data = JSON.parse(storage.get(slot));
  assert.equal(data.pendingEvent?.id, firstRanking);
  const exam = data.weekRecords.at(-1);
  assert.ok(exam.moments.some(moment => moment.kind === "assessment" && moment.title === "学校月考"));
  for (const [age, absent, allowed] of [[1, false, true], [2, false, true], [3, false, false], [1, true, false]]) {
    const last = absent ? { ...exam, moments: [{ kind: "absence", title: "学校月考 · 缺考" }] } : exam;
    storage.set(slot, JSON.stringify({ ...data, week: exam.week + age, weekRecords: [data.weekRecords[0], last] }));
    r().loadGame(false, 0);
    assert.equal(r().pendingEvent?.id === firstRanking, allowed);
  }
});

test("停课周的课表与标题一致，临时停课结束和退赛回班恢复常规考试", () => {
  for (const year of [2027, 2028]) {
    const c = engine.calendarFor(year, 1);
    const phase = (w, tags) => engine.getWeekPhase(w, 60, engine.calendarFor(year, w), tags);
    for (const [tag, start, end] of [["临时停课", c.temporaryLeaveWeek, c.firstExamWeek],
      ["正式停课", c.formalLeaveWeek, c.secondExamWeek], ["统一停课", c.mandatoryLeaveWeek, c.secondExamWeek]]) {
      assert.equal(phase(start - 1, [tag]).isLeave, false);
      for (let w = start; w <= end; w++) {
        const p = phase(w, [tag]);
        assert.ok(p.isLeave);
        assert.doesNotMatch(p.label, /尚未停课|正常上课/);
        assert.equal(schoolExam(p), undefined);
      }
    }
    assert.equal(phase(c.firstExamWeek + 1, ["临时停课"]).isLeave, false);
    assert.equal(schoolExam(phase(c.firstSummerFinalWeek, ["临时停课"]))?.title, "学校期末考试");
    const back = phase(c.mandatoryLeaveWeek, ["正式停课", "统一停课", regularReturnTag(c.mandatoryLeaveWeek)]);
    assert.equal(back.isLeave, false);
    assert.equal(schoolExam(back)?.title, "学校期中考试");
  }
});
