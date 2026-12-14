import test from "node:test";
import assert from "node:assert/strict";
import { plannerFixture } from "./planner-harness.mjs";
import { enterRoom, treasureBoard, treasureEvent, treasureAchievements } from "../app/treasure.ts";
import { communityAchievementConditions } from "../app/community-achievements.ts";

const { start } = plannerFixture({ catalog: true });

test("编辑器逐项核查标题、正文、选项和结果", () => {
  for (const seed of ["RACKET-45", "校门外"]) {
    const r = start();
    r().setSeed(seed);
    const events = r().events();
    const books = events.filter(e => e.id.startsWith("supplementary-unlock-"));
    assert.equal(books.length, 6);
    for (const copy of [e => e.body.join(""), e => e.choices[0].result, e => e.choices[1].result]) {
      assert.equal(new Set(books.map(copy)).size, books.length);
    }
    assert.ok(events.length > 1200);
    for (const e of events) {
      for (const value of [e.title, e.body.join(""), ...e.choices.flatMap(c => [c.title, c.result])]) {
        assert.ok(value?.trim(), e.id);
        assert.doesNotMatch(value, /undefined|\[object Object\]|NaN|\$\{[^}]+\}|�/, e.id);
      }
    }
  }
});

test("公布成绩后好感和在队人数变化不追改往年成就", () => {
  const check = (then, now) => communityAchievementConditions({
    stats: { bookStudy: {}, ...now }, storyTags: ["第1次省赛-进入省队"],
    provincialAttempts: [{ attemptNumber: 1, enteredTeam: true, atList: then },
      { attemptNumber: 2, finalAward: "省三等奖", atList: then }],
    nationalAttempts: [{ attemptNumber: 1, finalRank: 33, atAward: then }],
    activeTeamSize: now.activeTeamSize, weekRecords: [], actionCounts: {}, unlocked: {}
  });
  const before = { coachFavor: 36, peerFavor: 22, familySupport: 50, activeTeamSize: 5 };
  const after = { coachFavor: -26, peerFavor: 4, familySupport: 2, activeTeamSize: 1 };
  for (const id of ["command-god", "command-district", "sword-holder", "hardman", "spider-thread"]) {
    assert.equal(check(before, after)[id], id.startsWith("command-"), id);
    assert.equal(check(after, before)[id], !id.startsWith("command-"), id);
    assert.equal(check(undefined, after)[id], false, id);
  }
});
const stamp = "2026-12-14T07:29:41.000Z|124";
const key = "shengjing-rensheng-achievements-v2";
function view(options) {
  const r = start(options);
  r().setSeed("RACKET-45");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (r().eventResultNotice) r().continueAfterEventResult();
  return r;
}
const attempts = [{ attemptNumber: 1, examWeek: 45, masteryAtExam: 32.25 },
  { attemptNumber: 2, examWeek: 97, masteryAtExam: 47.425 }];
test("第124周，退赛后遗忘不能把往年两次联赛变成低掌握参赛", () => {
  const r = view();
  r().setWeek(124);
  r().setStoryTags(["已退赛", "regular-return-week:101"]);
  r().setProvincialAttempts(attempts);
  r().setPlayerStats({ ...r().playerStats, module1: 28, module2: 30, module3: 16, module4: 22 });
  assert.equal(r().unlockedAchievements["baka-nine"], undefined);
});
test("⑨取实考四科最高值，既不能看平均，也不能看现在；旧标签须有参赛记录", () => {
  const eligible = (records, storyTags = []) => communityAchievementConditions({
    stats: { bookStudy: {}, module1: 54 }, provincialAttempts: records, storyTags, weekRecords: [],
    actionCounts: {}, nationalAttempts: [], unlocked: {}
  })["baka-nine"];
  assert.ok(eligible([{ ...attempts[0], masteryAtExam: 26, maxModuleAtExam: 30 }]));
  assert.ok(!eligible([{ ...attempts[0], masteryAtExam: 26, maxModuleAtExam: 30.1 }]));
  assert.ok(!eligible([], ["低掌握参加省赛"]));
  assert.ok(eligible([{ ...attempts[0], masteryAtExam: 26 }], ["低掌握参加省赛"]));
});
test("旧柜子与旧存档的高三误发不回流，保留同柜真成就和正常考试记录", () => {
  const storage = new Map([[key, JSON.stringify({ "baka-nine": stamp, "first-week": stamp })]]);
  const r = view({ storage });
  assert.equal(r().unlockedAchievements["baka-nine"], undefined);
  assert.equal(r().unlockedAchievements["first-week"], stamp);
  r().saveGame(false, 0);
  const save = "shengjing-rensheng-save-v1";
  const data = JSON.parse(storage.get(save));
  data.unlockedAchievements["baka-nine"] = stamp;
  storage.set(save, JSON.stringify(data));
  r().loadGame(false, 0);
  assert.equal(r().unlockedAchievements["baka-nine"], undefined);
  const valid = stamp.replace("|124", "|46");
  const other = view({storage: new Map([[key, JSON.stringify({"baka-nine": valid})]])});
  assert.equal(other().unlockedAchievements["baka-nine"], valid);
});
test("从旧档恢复同周两本，不能等上一条通知消失才写成就，记录原来的拾取周", () => {
  const r = view({holdToasts:true});
  r().setWeek(128);
  r().setStoryTags(["treasure:found:dream", "tag-week:treasure:found:dream:102",
    "treasure:found:faust", "tag-week:treasure:found:faust:102"]);
  for (const id of ["desk-book-dream","desk-book-faust"]) assert.match(r().unlockedAchievements[id] ?? "", /\|102$/);
});
test("两年翻书当场登记，离开寻宝页还有明确的成就提示", () => {
  for (const {item, title, id} of treasureAchievements) {
    const r = view({holdToasts:true});
    const ev = treasureEvent(2);
    const seed = r().seed + ev.id;
    const arrival = ev.id+"-bell";
    const hunt = enterRoom(seed,arrival,[]);
    hunt.contents = Array(9).fill(item);
    hunt.searched = [treasureBoard(seed,hunt).desks.findIndex(d=>d.status==="covered")];
    r().setWeek(102);
    r().setEventChoice(arrival);
    r().setPendingEvent({...ev,hunt});
    const earned = r().unlockedAchievements[id];
    assert.match(earned,/\|102$/);
    r().resolvePendingEvent();
    assert.equal(r().achievementToast?.title,title);
    assert.equal(r().unlockedAchievements[id],earned);
  }
});
