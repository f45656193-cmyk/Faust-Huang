import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { externalContactTag } from "../app/external-relationships.ts";

const fixture = plannerFixture();
const { engine } = fixture;
const calendar = engine.calendarFor(2026, 1);
const peer = { rivalId: "rival-shen", name: "同桌甲", school: "本校", score: 88, theoryRank: 242,
  finalRank: 242, medal: "银牌", knownAtExam: true };
const other = { ...peer, rivalId: "rival-tang", name: "同学乙", score: 84, theoryRank: 250, finalRank: 250 };
const league = (rows, season = 1) => ({
  attemptNumber: season, examWeek: season === 1 ? calendar.firstExamWeek : calendar.secondExamWeek,
  rawScore: 88, draftScore: 88, maxScore: 160, estimateLow: 87, estimateHigh: 89,
  finalScore: 88, finalRank: 2, teamPlaces: 1, firstPrizeEnd: 3, secondPrizeEnd: 4, thirdPrizeEnd: 5,
  competitorScores: [94, 88, 84, 71], namedResults: rows, breakdown: [],
});
const national = (rows, season = 1) => ({
  attemptNumber: season, theoryRaw: 64, theoryRank: 241, finalRank: 241, qualifiedForExperiment: false,
  theoryT: 54, experimentT: 0, finalScore: 54, medal: "银牌", namedResults: rows,
});
const after = (rows, contacts = {}, season = 1, offset = 6) => {
  const attempt = league(rows, season);
  return engine.findMilestoneEvent(attempt.examWeek + offset, calendar, [], [attempt], [],
    contacts.storyTags ?? [], "CONTACT", contacts);
};
const rest = (rows, contacts = {}, season = 1) =>
  engine.nextNationalFlowEvent(`national-${season}-theory-night`, [national(rows, season)], "CONTACT", contacts);
const boundary = friendshipBoundary => ({ relationships: { [peer.rivalId]: { route: "friend", friendshipBoundary } } });

test("公开成绩包含陌生人和断联同学，两季赛后均不再把榜单当通讯录", () => {
  for (const season of [1, 2]) {
    for (const [row, contacts] of [[{ ...peer, knownAtExam: false }, {}], [peer, boundary("closed")],
      [peer, { retiredRivalIds: [peer.rivalId] }]]) {
      const rows = [row];
      const original = structuredClone(rows);
      assert.match(after(rows, contacts, season, 4).body.join(""), /同桌甲.*第2名/);
      assert.equal(after(rows, contacts, season), null);
      const pause = rest(rows, contacts, season);
      assert.equal(pause.choices.length, 2);
      assert.doesNotMatch(JSON.stringify(pause), /同桌甲/);
      const awards = engine.nextNationalFlowEvent(pause.id, [national(rows, season)], "CONTACT", contacts);
      assert.match(awards.body.join(""), /同桌甲.*242/);
      assert.deepEqual(rows, original);
    }
  }
});

test("只点头的人不私聊；若有其他熟人则与对方联系，名次不重排", () => {
  const contacts = boundary("civil");
  const glimpse = after([peer], contacts);
  assert.match(glimpse.body.join(""), /点.*头/);
  assert.ok(glimpse.choices.every(choice => !choice.effects.peerFavor && !/message|compare/.test(choice.id)));
  const pause = rest([peer], contacts);
  assert.equal(pause.choices.length, 2);
  assert.match(pause.body.join(""), /点.*头/);
  const leagueEvent = after([peer, other], contacts);
  assert.match(leagueEvent.id, /rival-tang$/);
  assert.match(leagueEvent.body.join(""), /第 2 名.*同学乙.*第 4 名/);
  assert.match(rest([peer, other], contacts).choices[2].title, /同学乙/);
});

test("赛后相识与并列名次可共存；外校专属人物看见名字不等于加了好友", () => {
  const unknown = [{ ...peer, knownAtExam: false }];
  assert.equal(after(unknown, { week: 60, social: 100 }), null);
  const contacts = { relationships: { [peer.rivalId]: { meaningfulInteractions: 1 } } };
  assert.match(after(unknown, contacts).title, /并列/);
  assert.match(rest(unknown, contacts).choices[2].title, /同桌甲/);
  const external = [{ ...peer, rivalId: "rival-he", school: "外校", name: "隔壁学校的甲" }];
  assert.equal(after(external), null);
  assert.equal(rest(external).choices.length, 2);
  const met = { storyTags: [externalContactTag("rival-he")] };
  assert.match(after(external, met).id, /rival-he$/);
  assert.match(rest(external, met).choices[2].title, /隔壁学校的甲/);
  const old = [{ ...peer, knownAtExam: undefined }];
  assert.equal(after(old), null);
  assert.equal(rest(old).choices.length, 2);
  assert.match(after(old, contacts).id, /rival-shen$/);
  const generated = [{ ...old[0], rivalId: "old-generated" }];
  assert.equal(after(generated), null);
  assert.match(rest(generated).choices[2].title, /自我介绍/);
});

test("国赛实验结束和重新加载休息日都只找仍能联系的选手", () => {
  const attempts = [{ ...national([peer, other]), qualifiedForExperiment: true }];
  const pause = engine.nextNationalFlowEvent("national-1-experiment-day", attempts, "CONTACT", boundary("closed"));
  assert.match(pause.choices[2].title, /同学乙/);
  const restored = engine.restoreNationalFlowEvent(rest([peer]), attempts,
    ["national-1-theory-night", "national-1-list-revision", "national-1-experiment-day"], boundary("closed"));
  assert.deepEqual(restored, pause);
});

test("旧档的待选、排队和接续场景重新核对联系人，失效选择一并清空", () => {
  const storage = new Map();
  const game = fixture.start({ storage });
  game().setSeed("CONTACT");
  game().startCareer();
  game().setFirstChoice(game().openingEvent.choices[0].id);
  game().confirmOpening();
  game().continueAfterEventResult();
  game().saveGame();
  const slot = "shengjing-rensheng-save-v1";
  const save = JSON.parse(storage.get(slot));
  const stale = after([peer]);
  const pause = rest([peer]);
  const contacts = boundary("closed");
  const base = { ...save, week: calendar.firstExamWeek + 6, provincialAttempts: [league([peer])],
    nationalAttempts: [national([peer])], rivalRelationships: contacts.relationships };
  storage.set(slot, JSON.stringify({ ...base, pendingEvent: stale, eventChoice: stale.choices[0].id,
    queuedEvent: stale, eventResultNotice: { nextAction: { type: "continue-event", event: pause } } }));
  game().loadGame(false, 0);
  assert.doesNotMatch(game().saveNotice, /失败|无法|没有找到/);
  assert.equal(game().pendingEvent, null);
  assert.equal(game().queuedEvent, null);
  assert.equal(game().eventChoice, null);
  assert.equal(game().eventResultNotice.nextAction.event.choices.length, 2);
  storage.set(slot, JSON.stringify({ ...base, pendingEvent: pause, eventChoice: pause.choices[2].id,
    queuedEvent: pause, eventResultNotice: null }));
  game().loadGame(false, 0);
  assert.equal(game().pendingEvent.choices.length, 2);
  assert.equal(game().queuedEvent.choices.length, 2);
  assert.equal(game().eventChoice, null);
  storage.set(slot, JSON.stringify({ ...base, pendingEvent: pause, eventChoice: pause.choices[2].id,
    queuedEvent: pause, eventResultNotice: { nextAction: { type: "continue-event", event: pause } },
    nationalAttempts: [{ ...national([peer]), experimentAbsent: true, medal: "未参评" }] }));
  game().loadGame(false, 0);
  assert.doesNotMatch(game().saveNotice, /失败|无法|没有找到/);
  assert.equal(game().pendingEvent, null);
  assert.equal(game().queuedEvent, null);
  assert.equal(game().eventChoice, null);
  assert.equal(game().eventResultNotice.nextAction, undefined);
});
