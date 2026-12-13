import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { defaultRelationship } from "../app/relationship-content.ts";
import { weeklyActions } from "../app/game-data.ts";
import { plannerFixture } from "./planner-harness.mjs";
import { afterConfessionEvent } from "../app/after-confession.ts";

const { engine, start } = plannerFixture();
const rest = weeklyActions.find(a => a.id === "recovery");
const ex = patch => ({ ...defaultRelationship(), route: "broken-up", breakupCount: 1, bond: 96, trust: 95, ...patch });
const contact = (id, category = "study") => ({ id: "rival-study-" + id, category,
  title: category === "study" ? "一起学习" : "聊会儿", cost: 1, effects: {} });
function open(relations, seed = "X1") {
  const r = start();
  r().setSeed(seed);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().setRivalRelationships({ ...r().rivalRelationships, ...relations });
  return r;
}
function finish(r) {
  const count = r().remainingTime;
  for (let i = 0; i < count; i++) r().addAction(rest);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  return r();
}
const reports = state => state.pendingWeekReview.moments.filter(m => m.kind === "event");

test("排入、读档、清空都不结算复合；结算按第一次排入的对象，只尝试一人一次", () => {
  const r = open({ "rival-shen": ex(), "rival-tang": ex() });
  r().addAction(contact("rival-shen"));
  assert.equal(r().rivalRelationships["rival-shen"].reunionUsed, false);
  r().saveGame();
  r().loadGame(false, 0);
  r().setSchedule([]);
  assert.equal(r().rivalRelationships["rival-shen"].route, "broken-up");
  for (const id of ["rival-tang", "rival-tang", "rival-shen"]) r().addAction(contact(id));
  const done = finish(r);
  assert.equal(done.rivalRelationships["rival-tang"].route, "dating");
  assert.equal(done.rivalRelationships["rival-tang"].meaningfulInteractions, 1);
  assert.equal(done.rivalRelationships["rival-tang"].lastMeaningfulWeek, done.week);
  assert.equal(done.rivalRelationships["rival-shen"].reunionUsed, false);
  assert.equal(reports(done).length, 1);
  assert.ok(reports(done)[0].result);
  assert.deepEqual(done.weekRecords.at(-1).moments, done.pendingWeekReview.moments);
  r().saveGame();
  r().loadGame(false, 0);
  assert.deepEqual(reports(r()), reports(done));
  assert.equal(r().rivalRelationships["rival-tang"].reunionUsed, true);
});

test("已有现任、同性、分手当周、已经尝试过和清空的计划都不产生复合结果", () => {
  for (const [id, patch, extra, clear] of [
    ["rival-shen", {}, { "rival-tang": { ...ex(), route: "dating" } }],
    ["rival-xu", {}], ["rival-shen", { lastBreakupWeek: 1 }],
    ["rival-shen", { reunionUsed: true }], ["rival-shen", {}, {}, true],
  ]) {
    const r = open({ [id]: ex(patch), ...extra });
    r().addAction(contact(id));
    if (clear) r().setSchedule([]);
    const done = finish(r);
    assert.equal(done.rivalRelationships[id].route, "broken-up");
    assert.equal(done.rivalRelationships[id].reunionUsed, patch.reunionUsed ?? false);
    assert.equal(reports(done).length, 0);
  }
});

test("异地前任恢复秘密联系与没能复合分别写入回顾，不能凭聊天补教材", () => {
  const r = open({ "rival-gu": ex({ forcedBreakup: true }) });
  r().setStoryTags(["外校联系:rival-gu"]);
  r().addAction(contact("rival-gu"));
  assert.equal(r().schedule[0].category, "relationship");
  assert.equal(r().schedule[0].bookEffect, undefined);
  r().saveGame();
  const done = finish(r);
  assert.ok(done.rivalRelationships["rival-gu"].secretContact);
  assert.equal(done.actionCounts["rival-study"] ?? 0, 0);
  assert.equal(reports(done).length, 1);
  assert.match(reports(done)[0].title, /电话/);
  r().loadGame(false, 0);
  const replay = finish(r);
  assert.deepEqual(replay.rivalRelationships["rival-gu"], done.rivalRelationships["rival-gu"]);
  assert.deepEqual(reports(replay), reports(done));
  const failed = open({ "rival-shen": ex({ trust: 0, bond: 0, conflict: 90 }) }, "X3");
  failed().addAction(contact("rival-shen"));
  const end = finish(failed);
  assert.ok(end.rivalRelationships["rival-shen"].reunionUsed);
  assert.equal(end.rivalRelationships["rival-shen"].route, "broken-up");
  assert.equal(reports(end).length, 1);
  assert.notEqual(reports(done)[0].result, reports(end)[0].result);
});

test("退队的熟人、外校和外省对象都可联系，不能靠聊天获得共同学习", () => {
  const render = (storyTags, social) => renderToStaticMarkup(createElement(engine.RivalsPage, {
    stats: { san: 65, peerFavor: 50, social }, week: 90, seed: "X1", remainingTime: 2, storyTags,
    schoolName: "测试中学", relationships: { "rival-shen": ex(), "rival-he": ex(), "rival-gu": ex() },
    retiredRivalIds: ["rival-shen"], retiredRivalWeeks: { "rival-shen": 75 }, memories: [],
    provincialAttempts: [], nationalAttempts: [], onStudy() {}, onBack() {},
  }));
  const html = render([], 0);
  assert.ok((html.match(/聊会儿/g) ?? []).length >= 3);
  const regular = render(["regular-return-week:75"], 100);
  assert.doesNotMatch(regular, /共同学习 · 1点/);
});

test("重逢后的界限会落实到角色卡、周计划和存档，读档不再派发已失效的邀请", () => {
  for (const [id, answer, label] of [["rival-shen", "civil", "点头之交"], ["rival-gu", "closed", "不再联系"]]) {
    const r = open({ [id]: { ...defaultRelationship(), route: "strained", bond: 45, trust: 25 } });
    const event = afterConfessionEvent({rival:{id,name:"同学",scope:id==="rival-gu"?"national":"school-peer"},personalityKey:"warm"},1,answer);
    r().setPendingEvent(event);
    r().setEventChoice(event.choices[0].id);
    r().resolvePendingEvent();
    assert.equal(r().rivalRelationships[id].friendshipBoundary,answer);
    assert.equal(r().eventResultNotice.result,event.choices[0].result);
    r().continueAfterEventResult();
    r().addAction(contact(id));
    assert.equal(r().schedule.length,0);
    r().setSchedule([contact(id)]);
    r().setPendingEvent(event);
    r().saveGame();
    r().loadGame(false, 0);
    assert.equal(r().rivalRelationships[id].friendshipBoundary,answer);
    assert.equal(r().pendingEvent,null);
    assert.equal(r().schedule.length,0);
    const html=renderToStaticMarkup(createElement(engine.RivalsPage,{
      stats:{san:65,peerFavor:50,social:0},week:90,seed:"X1",remainingTime:2,storyTags:[],
      schoolName:"测试中学",relationships:{[id]:r().rivalRelationships[id]},retiredRivalIds:[],
      retiredRivalWeeks:{},memories:[],provincialAttempts:[],nationalAttempts:[],onStudy(){},onBack(){},
    }));
    assert.ok(html.includes(label));
    assert.doesNotMatch(html.slice(html.indexOf(label)).split("</article>")[0],/聊会儿|共同学习 · 1点/);
  }
});
