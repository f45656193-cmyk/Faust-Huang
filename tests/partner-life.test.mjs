import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { partnerStory, partnerCatalog, partnerReply, spendTime } from "../app/partner-life.ts";
import { portraitForWeek, portraitCatalog, homeForWeek } from "../app/home-scenes.ts";
import { costOfWaiting, familyResponse, confirmedSupport } from "../app/family-attitude.ts";
import { defaultRelationship } from "../app/relationship-content.ts";
import { weeklyActions } from "../app/game-data.ts";
import { advancePostCareer, createPostCareer, getPostScene } from "../app/post-career.ts";

const base = { week: 17, onCampus: true, inClass: true, offCampus: false, leave: false, returned: false,
  origin: "county-school", firstSchoolWeek: 10, secondSchoolWeek: 62, firstExamWeek: 44, secondExamWeek: 96,
  tags: [], resolved: [], actions: [], roll: () => 0 };
const familyKeys = ["anxious", "results", "longterm", "open"];
const characters = ["warm", "curious", "playful", "competitive", "reserved"];
function answered(w, scene, choice) {
  return { ...w, resolved: [...w.resolved, scene.id],
    tags: [...w.tags, ...choice.effects.tags, "event-week:" + scene.id + ":" + w.week] };
}

test("教练子女与其它家庭的独白各走各的分支，停课可接续，外培不可", () => {
  const ids = new Set();
  for (const origin of ["coach-family", "elite-school"]) for (const key of familyKeys) {
    const w = { ...base, origin };
    const scene = portraitForWeek(w, key);
    assert.equal(scene.id.startsWith("portrait-coach-"), origin === "coach-family");
    ids.add(scene.id);
    assert.equal(portraitForWeek({ ...w, returned: true }, key), null);
    for (const c of scene.choices) {
      const next = { ...answered(w, scene, c), week: 20, inClass: false, leave: true };
      assert.equal(portraitForWeek(next, key), null);
      next.week = 26;
      assert.equal(portraitForWeek({ ...next, offCampus: true }, key), null);
      const follow = portraitForWeek(next, key);
      assert.equal(follow.id, scene.id + "-after-" + c.effects.tags[0].split(":")[1]);
      ids.add(follow.id);
      assert.equal(portraitForWeek(answered(next, follow, follow.choices[0]), key), null);
    }
  }
  assert.equal(ids.size, 24);
  assert.deepEqual(ids, new Set(portraitCatalog().map(e => e.id)));
  const leave = { ...base, inClass: false, leave: true, week: 66 };
  assert.equal(homeForWeek(leave, "open", [], {}).id, "campus-horizon");
  assert.equal(homeForWeek({ ...leave, offCampus: true }, "open", [], {}), null);
});

const dating = { ...defaultRelationship(), route: "dating", datingSince: 10, bond: 65, trust: 70, conflict: 5 };
const candidate = { rival: { id: "rival-xu", name: "小满", scope: "school-peer" }, personalityKey: "warm" };

test("异地不会在同校拐角碰面，旧情前的选择不会穿过复合；同城问题十个回答各有下文", () => {
  const cat = partnerCatalog();
  assert.equal(new Set(cat.map(e => e.textAlias)).size, 40);
  assert.ok(cat.every(e => JSON.stringify(e.body).includes("{NPC}")));
  for (const personalityKey of characters) {
    const person = { ...candidate, personalityKey };
    for (const [scope, place] of [["school-peer","school"],["province","near"],["national","far"]]) {
      const scene = partnerStory(base, { ...person, rival: { ...person.rival, scope } }, dating);
      assert.match(scene.id, new RegExp("day-" + place));
      assert.ok(scene.body.join("").includes("小满"));
      assert.ok(!JSON.stringify(scene.choices).includes("{NPC}"));
    }
    const w = { ...base, week: 65, leave: true, inClass: false };
    const plan = partnerStory(w, person, dating);
    assert.match(plan.id, /couple-plan/);
    for (const choice of plan.choices) {
      const next = { ...answered(w, plan, choice), week: 67 };
      assert.equal(partnerStory(next, person, dating), null);
      next.week = 71;
      for (const state of [{ route: "broken-up" }, { secretContact: true }, { datingSince: 68 }])
        assert.equal(partnerStory(next, person, { ...dating, ...state }), null);
      assert.equal(partnerStory({ ...next, offCampus: true }, person, dating), null);
      const follow = partnerStory(next, person, dating);
      assert.equal(follow.id, "couple-answer-" + choice.id.split("-").at(-1) + "-rival-xu");
      assert.equal(partnerStory(answered(next, follow, follow.choices[0]), person, dating), null);
    }
  }
});
test("谈上次的摩擦不会一句话清账，保留积怨也能留下一段具体记忆", () => {
  const next = spendTime(dating, "sorry", 16);
  assert.ok(next.conflict > 0 && next.conflict < dating.conflict);
  const scene = partnerStory(base, candidate, next);
  assert.match(scene.id, /friction/);
  const answer = scene.choices[0].id;
  const after = partnerReply(next, answer, 17);
  assert.equal(after.sharedMemories.at(-1), answer);
  assert.equal(after.requestedTalkWeek, undefined);
  assert.equal(after.lastMeaningfulWeek, 17);
  assert.equal(partnerReply({ ...dating, route: "broken-up" }, answer, 17).bond, dating.bond);
});

test("五类恋人高三对话各一次，读完回到二模，旧按钮不会碰考试", () => {
  const titles = new Set();
  for (const personalityKey of characters) {
    const input = { originId: "wealthy-family", name: "小白", seed: "STORY", originAcademic: 72,
      retired: true, retiredWeek: 23, regularSchoolCompleted: true, academics: 581, reasoning: 60,
      biologyMastery: 52, experiment: 40, san: 75, mindset: 72, social: 70, familySupport: 62,
      coachFavor: 20, peerFavor: 60, nationalRank: null, relationships: [{ ...dating, personalityKey, name: "小满" }] };
    const state = { ...createPostCareer(input), stage: "mock2" };
    const scene = getPostScene(state, input);
    titles.add(scene.title);
    assert.ok(JSON.stringify(scene).includes("小满"));
    assert.ok(scene.choices[0].id.startsWith("couple-senior-"));
    const after = advancePostCareer(state, scene.choices[0].id, input);
    assert.equal(after.stage, "mock2");
    assert.ok(!getPostScene(after, input).choices[0].id.startsWith("couple-"));
    assert.deepEqual(advancePostCareer(after, scene.choices[0].id, input), after);
  }
  assert.equal(titles.size, 5);
});

test("亲子感情与参赛许可的方向可以相反，不拿月考或生活开销计竞赛账", () => {
  for (const key of familyKeys) {
    const cost = costOfWaiting(key, 65, 0, false);
    assert.ok(cost > 0 && cost < 1);
    assert.equal(costOfWaiting(key, 10, 5, true), 0);
    assert.ok(confirmedSupport(key, 18, true, 50, false) > 12);
    assert.equal(confirmedSupport(key, 18, true, 99, false), 1);
  }
  const amount = { familySupport: -3 };
  assert.deepEqual(familyResponse("allowance-event", amount, false), { familyBond: -3 });
  assert.deepEqual(familyResponse("family-checkpoint-first-meeting-open", amount, false), amount);
  assert.deepEqual(familyResponse("family-checkpoint-first-meeting-open", amount, true), { familyBond: -3 });
});

const { start } = plannerFixture();
test("月考结算不奖惩竞赛支持；竞赛支持不改常规分或要钱概率", () => {
  function sit(support) {
    const r = start();
    r().setSeed("SCHOOL-NOT-TRAINING");
    r().startCareer();
    r().setFirstChoice(r().openingEvent.choices[0].id);
    r().confirmOpening();
    r().setPlayerStats({ ...r().playerStats, familySupport: support, familyBond: 57 });
    const chance = r().allowanceProjection(r().allowanceOptions[0], r().playerStats).successChance;
    for (let week = 12; week <= 22; week++) {
      r().setWeek(week);
      if (r().fixedThisWeek.some(f => f.assessment?.title === "学校月考")) break;
    }
    while (r().remainingTime > 0) r().addAction(weeklyActions.find(a => a.id === "recovery"));
    r().settleWeek();
    for (let i = 0; i < 3; i++) {
      const x = r();
      if (x.pendingWeekReview) { x.setPendingWeekReview(null); continue; }
      if (x.pendingAssessment?.type === "school") break;
      x.setAssessmentChoice("rank"); r().resolveAssessment();
    }
    const exam = r().pendingAssessment;
    assert.equal(exam?.title, "学校月考");
    const before = r().playerStats.familySupport;
    r().setAssessmentChoice("review"); r().resolveAssessment();
    assert.equal(r().playerStats.familySupport, before);
    return [chance, exam.totalScore];
  }
  assert.deepEqual(sit(20), sit(90));
});

test("预留的相处时间只计一次，读档不丢安排；常规学习不吃竞赛支持倍率", () => {
  const play = (support, time) => {
    const r = start();
    r().setSeed("HEART-0");
    r().startCareer();
    r().setFirstChoice(r().openingEvent.choices[0].id);
    r().confirmOpening();
    r().setWeek(18);
    r().setPlayerStats({ ...r().playerStats, familySupport: support, academics: 45 });
    r().setRivalRelationships({ "rival-xu": { ...dating,
      plannedTime: time ? { week: 18, choice: "listen" } : undefined } });
    const free = r().remainingTime;
    const regular = weeklyActions.find(a => a.category === "regular");
    while (r().remainingTime >= regular.cost) r().addAction(regular);
    while (r().remainingTime > 0) r().addAction(weeklyActions.find(a => a.id === "recovery"));
    r().saveGame(false, 0); r().loadGame(false, 0);
    assert.equal(r().canSettleWeek, true);
    assert.equal(r().rivalRelationships["rival-xu"].route, "dating");
    r().settleWeek();
    return { ...r(), free };
  };
  const a = play(35, true), b = play(85, false);
  assert.equal(a.free, b.free);
  assert.equal(a.playerStats.academics, b.playerStats.academics);
  assert.equal(a.rivalRelationships["rival-xu"].lastInteractionWeek, 19);
  assert.equal(a.rivalRelationships["rival-xu"].meaningfulInteractions, dating.meaningfulInteractions + 1);
  assert.equal(a.rivalRelationships["rival-xu"].plannedTime, undefined);
});
