import assert from "node:assert/strict";
import test from "node:test";
import { rivals, optionalSchoolPeers } from "../app/game-data.ts";
import { nextCampusRelationshipDay } from "../app/campus-relationship-days.ts";
import { defaultRelationship, nextRelationshipStoryEvent } from "../app/relationship-content.ts";
import { nextRelationshipDailyEvent } from "../app/relationship-dailies.ts";
import { nextPersonalityDailyEvent } from "../app/relationship-personality-dailies.ts";
import { externalContactTag, nextExternalRelationshipEvent } from "../app/external-relationships.ts";
import { romanceScene, romanceSceneForEvent } from "../app/romance-art.ts";

const peers = [...rivals, ...optionalSchoolPeers].filter(r => r.scope === "school-peer");
const personalities = ["competitive", "playful", "curious", "warm", "reserved", "curious"];
function school(rival, route, seed = "NIGHT", playerGender = "female") {
  const id = rival.id;
  return {
    seed, week: 30, playerGender, san: 65, pocketMoney: 30, isTraining: false, weeksToProvincial: 1,
    candidates: [{ rival, gender: playerGender === "female" ? "male" : "female",
      personalityKey: personalities[peers.indexOf(rival)] }],
    relationships: { [id]: { ...defaultRelationship(seed, id), route, bond: 43, trust: 22, romance: 25,
      lastMeaningfulWeek: 29, meaningfulInteractions: 7 } },
    resolvedEvents: ["desk", "night", "turn", "rain"].map(stage => "bondstory-" + id + "-" + stage),
    storyTags: [], retiredRivalIds: [],
  };
}

test("同校约会按人物和实际场地选图，商场、棋桌和旧唱片摊都不套放学路", () => {
  for (const gender of ["female", "male"]) {
    for (const peer of peers) {
      const ctx = school(peer, "dating", "WALK", gender);
      const first = nextRelationshipStoryEvent(ctx);
      assert.equal(first.id, "bondstory-" + peer.id + "-ordinary-date");
      assert.match(first.body.join(""), /小卖部/);
      assert.equal(romanceScene(first.id, gender), "kiosk-" + gender);
      const day = nextCampusRelationshipDay(ctx.week, ctx.candidates, ctx.relationships, ctx.resolvedEvents, () => 0);
      assert.equal(day.id, "bondstory-" + peer.id + "-campus-day");
      const expected = /站牌|校门口/.test(day.body.join("")) ? "date-" + gender : undefined;
      assert.equal(romanceScene(day.id, gender), expected);
      assert.equal(romanceSceneForEvent(day, gender), expected);
      assert.equal(romanceSceneForEvent({ ...day, archive: { variantKey: "playful" } }, gender), undefined);
    }
  }
});

test("五种性格表白都通过手机，被拒和接受不提前换图", () => {
  for (const peer of peers) {
    const outcomes = new Set();
    for (let i = 0; i < 128 && outcomes.size < 2; i++) {
      const event = nextRelationshipStoryEvent(school(peer, "crush", "ANSWER-" + i));
      assert.equal(event.id, "bondstory-" + peer.id + "-confession");
      assert.match(event.body.join(""), /消息|聊天框|输入框/);
      outcomes.add(event.choices[0].id);
      assert.equal(romanceSceneForEvent(event, "female"), "message-female");
      assert.equal(romanceScene(event.id, "male"), "message-male");
    }
    assert.equal(outcomes.size, 2, peer.id);
  }
});

test("只在真实夜聊场景配单人图，约会可取消、白天上课、同桌收到消息均排除", () => {
  const peer = optionalSchoolPeers[0];
  const scenes = new Map();
  for (const route of ["dating", "crush"]) {
    for (let i = 0; i < 400; i++) {
      const ctx = { ...school(peer, route, "CHATS-" + i), week: 43 };
      for (const get of [nextRelationshipDailyEvent, nextPersonalityDailyEvent]) {
        const event = get(ctx);
        if (event) scenes.set(event.id.slice(("bondstory-" + peer.id + "-").length), event);
      }
    }
  }
  const night = ["daily-late-message", "daily-voice-message-breath", "daily-exam-voice", "daily-homework-call",
    "daily-sleep-pact", "daily-family-call", "personality-reserved-need-alone"];
  for (const key of [...night, "daily-cheap-date", "daily-confiscated-phone"]) assert.ok(scenes.has(key), key);
  for (const [key, event] of scenes) {
    assert.equal(romanceSceneForEvent(event, "male"), night.includes(key) ? "message-male" : undefined, key);
  }
});

test("外省晚间通话是单人图，外校面对面、跨城见面和日常照片不用双人放学图", () => {
  for (const id of ["rival-gu", "rival-he"]) {
    const rival = rivals.find(r => r.id === id);
    const ctx = {
      ...school(rival, "crush"), candidates: [{ rival, gender: "male", personalityKey: id === "rival-gu" ? "reserved" : "playful" }],
      storyTags: [externalContactTag(id), "event-week:bondstory-" + id + "-external-meet:26"],
      resolvedEvents: ["bondstory-" + id + "-external-meet"], roll: () => 0,
    };
    const talk = nextExternalRelationshipEvent(ctx);
    assert.equal(talk.id, "bondstory-" + id + "-external-talk");
    const answer = nextExternalRelationshipEvent({ ...ctx, week: 33,
      relationships: { [id]: { ...ctx.relationships[id], lastMeaningfulWeek: 32 } },
      storyTags: [...ctx.storyTags, "event-week:" + talk.id + ":30"], resolvedEvents: [...ctx.resolvedEvents, talk.id] });
    assert.equal(answer.id, "bondstory-" + id + "-external-answer");
    for (const event of [talk, answer]) {
      assert.equal(romanceSceneForEvent(event, "female"), id === "rival-gu" ? "message-female" : undefined);
    }
  }
  for (const id of ["rival-gu-external-visit", "rival-gu-external-meet", "rival-gu-external-silence",
    "rival-he-ordinary-date", "rival-gu-campus-day:reserved", "rival-unknown-ordinary-date", "rival-tang-rain",
    "rival-shen-after-rejection", "rival-qiao-external-talk", "rival-tang-daily-lecture-chat",
    "rival-team-reserve-a-confession-old", "common-daily-late-message"]) {
    assert.equal(romanceScene("bondstory-" + id, "male"), undefined, id);
  }
});
