import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { weeklyActions } from "../app/game-data.ts";
import { externalContactTag } from "../app/external-relationships.ts";
import { defaultRelationship, nextRelationshipStoryEvent, restoreRelationshipEvent } from "../app/relationship-content.ts";

const { start } = plannerFixture({ catalog: true });
const seed = "HEART-0", id = "rival-xu", wait = "关系:" + id + ":等待赛后", last = "第2次省赛-最终名单确认";
const rival = { id, scope: "school-peer", name: "同学甲" };
const candidate = { rival, gender: "male", personalityKey: "warm" };
const relation = { ...defaultRelationship(seed, id), route: "crush", bond: 48, romance: 35, trust: 37,
  meaningfulInteractions: 8, lastMeaningfulWeek: 14, lastInteractionWeek: 14 };
const chapters = ["desk","night","turn","rain"].map(key => "bondstory-" + id + "-" + key);
const confession = "bondstory-" + id + "-confession";
const ctx = { week: 101, seed, playerGender: "female", retiredRivalIds: [], san: 70, familySupport: 70,
  coachFavor: 35, candidates: [candidate], contact: { online: true, campus: true },
  relationships: { [id]: relation }, storyTags: [], resolvedEvents: chapters };

function setup(week, gameSeed = seed) {
  const r = start();
  r().setSeed(gameSeed);
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  r().setWeek(week);
  return r;
}
function settle(r) {
  const recovery = weeklyActions.find(a => a.id === "recovery");
  for (let i = 0; i < 12 && r().remainingTime > 0; i++) r().addAction(recovery);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  return r();
}

test("没有指定相处方式也算一次联系，主动选不重复计数，秘密联系不占可用时间", () => {
  const free = setup(18)().remainingTime;
  for (const mode of ["default", "listen", "secret"]) {
    const r = setup(18);
    const secret = mode === "secret";
    r().setRivalRelationships({ [id]: { ...relation, route: "dating", secretContact: secret,
      secretContactSinceWeek: secret ? 15 : 0, plannedTime: mode === "listen" ? { week: 18, choice: mode } : undefined } });
    assert.equal(r().remainingTime, free - Number(!secret));
    const x = settle(r);
    const other = x.rivalRelationships[id];
    assert.equal(other.lastInteractionWeek, secret ? 14 : 19, mode);
    assert.equal(other.meaningfulInteractions, 8 + Number(!secret));
    assert.equal(x.pendingWeekReview.fixedActions.filter(a => /相处|听听近况/.test(a.title)).length, Number(!secret));
    if (!secret) assert.equal(other.conflict, 0);
  }
});

test("最后一张名单后不再许诺下一场，读入旧待选场景同样处理", () => {
  const event = nextRelationshipStoryEvent(ctx);
  const waits = event => event.choices.some(choice => choice.id.startsWith("rel-wait-"));
  assert.ok(waits(event));
  for (const extra of [{storyTags:[last]}, {returned:true}]) {
    const context = { ...ctx, ...extra };
    const open = nextRelationshipStoryEvent(context);
    assert.equal(open.id, confession);
    assert.equal(waits(open), false);
    assert.equal(waits(restoreRelationshipEvent(event, candidate, context)), false);
    assert.deepEqual(open.choices, event.choices.filter(c => !c.id.startsWith("rel-wait-")));
  }
});

test("退赛或旧档在第二榜后许过的约，不用再等第三张榜，五种性格各有下文", () => {
  for (const extra of [{ returned:true }, { storyTags: [last, "tag-week:" + last + ":99"] }]) {
    const openings = new Set();
    for (const personalityKey of ["warm","playful","reserved","competitive","curious"]) {
      const context = { ...ctx, ...extra, week: 106, candidates: [{ ...candidate, personalityKey }],
        storyTags: [...extra.storyTags ?? [], wait, "tag-week:" + wait + ":101"],
        resolvedEvents: [...chapters, confession] };
      const event = nextRelationshipStoryEvent(context);
      assert.ok(event?.id.endsWith("-promise-answer"));
      assert.doesNotMatch(event.body.join(""), /名单|省队|下一场|\{NPC\}/);
      assert.equal(event.choices.length, 3);
      assert.ok(event.choices.every(c => c.result && !c.result.includes("{NPC}")));
      openings.add(event.body.join(""));
      assert.equal(nextRelationshipStoryEvent({ ...context, contact: { online:true, campus:false } }), null);
      assert.equal(nextRelationshipStoryEvent({ ...context, resolvedEvents:[...context.resolvedEvents,event.id] }), null);
    }
    assert.equal(openings.size, 5);
  }
});

test("退赛后第一次等雨不再假设两人还在集训，补答复在编辑器可查", () => {
  const promises = setup(18)().events().filter(e => e.id.endsWith("-promise-answer"));
  assert.ok(promises.some(e => e.archive?.variantKey === "refused"));
  assert.ok(promises.some(e => e.choices[0].id.startsWith("rel-date-")));
  for (const personalityKey of ["warm","playful","reserved","competitive","curious"]) {
    const rain = nextRelationshipStoryEvent({ ...ctx, returned: true, resolvedEvents: chapters.slice(0, 3),
      candidates: [{ ...candidate, personalityKey }] });
    assert.equal(rain.id, chapters[3]);
    assert.doesNotMatch(JSON.stringify([rain.title, rain.body, rain.choices]), /赛季结束|以后不训练|以后不一起训练|不一起训练以后/);
  }
});

test("回班实际周结算可接起同校的约定和已认识外省同学的日常", () => {
  for (const remote of [false, true]) {
    const who = remote ? "rival-gu" : id;
    const after = remote ? "bondstory-rival-gu-external-answer" : confession;
    let hit;
    for (let week = remote ? 39 : 18; week < (remote ? 48 : 27) && !hit; week++) {
      const r = setup(week, remote ? "X1" : seed);
      r().setStoryTags(["regular-return-week:12", ...(remote ?
        [externalContactTag(who),"event-week:" + after + ":13"] : [wait,"tag-week:" + wait + ":11"])]);
      r().setResolvedEvents([...chapters,after,"school-life-return-desk","bondstory-rival-gu-external-talk"]);
      r().setRivalRelationships({ [who]:{ ...relation, route: remote ? "dating" : "crush",
        lastInteractionWeek:week, lastMeaningfulWeek:week } });
      const x = settle(r);
      hit = [x.pendingEvent, x.queuedEvent].find(e => e?.id.endsWith(remote ? "-external-day" : "-promise-answer"));
    }
    assert.ok(hit, who);
  }
});
