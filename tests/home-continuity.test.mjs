import test from "node:test";
import assert from "node:assert/strict";
import { homeForWeek, portraitForWeek } from "../app/home-scenes.ts";
import { defaultRelationship, nextRelationshipStoryEvent } from "../app/relationship-content.ts";
import { nextCampusRelationshipDay } from "../app/campus-relationship-days.ts";
import { nextRelationshipDailyEvent } from "../app/relationship-dailies.ts";
import { nextPersonalityDailyEvent } from "../app/relationship-personality-dailies.ts";
import { contactWindow, phoneProfile } from "../app/communication.ts";

const stay = { week: 21, firstSchoolWeek: 10, secondSchoolWeek: 62, firstExamWeek: 44, secondExamWeek: 96,
  onCampus: true, inClass: true, atHome: false, origin: "county-school", actions: ["family-time"],
  tags: [], resolved: [], roll: () => 0 };
const contact = contactWindow({ ...phoneProfile("stay", "county-school", "open"), own: false, boarding: true,
  breaks: 2, offset: 0 }, stay);
const candidate = { rival: { id: "schoolmate", name: "小满", scope: "school-peer" }, gender: "male", personalityKey: "warm" };
const relation = { ...defaultRelationship(), route: "crush", bond: 70, trust: 50, romance: 40,
  meaningfulInteractions: 7, lastMeaningfulWeek: 20 };
const context = { seed: "stay", week: 21, contact, playerGender: "female", candidates: [candidate],
  relationships: { schoolmate: relation }, storyTags: [], retiredRivalIds: [], isTraining: false,
  resolvedEvents: ["desk", "night", "turn", "rain"].map(key => "bondstory-schoolmate-" + key) };

test("留校周可以找公用电话，但家里的饭桌、剪发与升学商量要等回家", () => {
  assert.equal(contact.weekend, false);
  assert.equal(homeForWeek(stay, "results", [], { familySupport: 25 }), null);
  assert.equal(homeForWeek(stay, "anxious", [], { familySupport: 60 }).id, "home-anxious-talk-plain");
  assert.equal(homeForWeek({ ...stay, origin: "wealthy-family", actions: [] }, "open", [], {}), null);
  assert.equal(portraitForWeek(stay, "anxious"), null);
  const home = { ...stay, atHome: true };
  assert.equal(homeForWeek(home, "results", [], { familySupport: 25 }).id, "home-results-talk-distant");
  assert.equal(portraitForWeek(home, "anxious").id, "portrait-home-anxious");
});

test("同校能见面不等于能在聊天框表白，放假也不会在校门口等雨", () => {
  assert.equal(contact.online, false);
  assert.equal(nextRelationshipStoryEvent(context), null);
  const holiday = { ...contact, online: true, campus: false, weekend: true };
  assert.equal(nextRelationshipStoryEvent({ ...context, contact: holiday }).id, "bondstory-schoolmate-confession");
  assert.equal(nextRelationshipStoryEvent({ ...context, contact: holiday, resolvedEvents: context.resolvedEvents.slice(0, 3) }), null);
  assert.equal(nextRelationshipStoryEvent({ ...context, resolvedEvents: context.resolvedEvents.slice(0, 3) }).id, "bondstory-schoolmate-rain");
});

test("私下联系阶段仍有被发现的后续，不会抽到公开约会和普通恋爱日常", () => {
  const couple = { ...relation, route: "dating", secretContact: true, secretContactSinceWeek: 20 };
  const hidden = { ...context, relationships: { schoolmate: couple }, resolvedEvents: [
    ...context.resolvedEvents, "bondstory-schoolmate-ordinary-date", "bondstory-schoolmate-interference"] };
  assert.equal(nextCampusRelationshipDay(21, [candidate], hidden.relationships, [], () => 0), null);
  for (let week = 21; week < 42; week++) {
    assert.equal(nextRelationshipDailyEvent({ ...hidden, week }), null);
    assert.equal(nextPersonalityDailyEvent({ ...hidden, week }), null);
  }
  assert.equal(nextRelationshipStoryEvent({ ...hidden, week: 32 }).id, "bondstory-schoolmate-secret-discovered");
});

test("赛后再谈必须等新的名单，记忆已轮换时从标签周数恢复先后顺序", () => {
  const resolvedEvents = [...context.resolvedEvents, "bondstory-schoolmate-confession"];
  const wait = "关系:schoolmate:等待赛后";
  const list = "第1次省赛-最终名单确认";
  const waiting = { ...context, week: 80, resolvedEvents, storyTags: [wait, "tag-week:" + wait + ":65", list, "tag-week:" + list + ":50"] };
  assert.equal(nextRelationshipStoryEvent(waiting), null);
  const next = "第2次省赛-最终名单确认";
  assert.equal(nextRelationshipStoryEvent({ ...waiting, storyTags: [...waiting.storyTags, next, "tag-week:" + next + ":79"] }).id,
    "bondstory-schoolmate-after-exam-answer");
});
