import test from "node:test";
import assert from "node:assert/strict";
import {
  communityAchievementConditions,
  communityAchievementDefinitions,
  communityAchievementUnlockMethods,
} from "../app/community-achievements.ts";
import { fantasyStoryDeveloperCatalog, nextFantasyStoryEvent } from "../app/fantasy-content.ts";
import { achievementStoryDeveloperCatalog, nextAchievementStoryEvent } from "../app/achievement-events.ts";

function baseContext() {
  return {
    week: 60,
    stats: {
      san: 70,
      mindset: 65,
      social: 60,
      coachFavor: 0,
      peerFavor: 30,
      familySupport: 55,
      slackDependence: 0,
      experiment: 30,
      module1: 60,
      module2: 60,
      module3: 60,
      module4: 60,
      bookStudy: {},
    },
    storyTags: [],
    actionCounts: {},
    currentWeekUses: {},
    chocolateStreak: 0,
    weekRecords: [],
    provincialAttempts: [],
    nationalAttempts: [],
    activeTeamSize: 12,
    relationships: {},
    unlocked: {},
    postCareer: null,
  };
}

test("共创成就编号唯一，署名只出现在有提出者的条目", () => {
  const ids = communityAchievementDefinitions.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(
    communityAchievementDefinitions.find((item) => item.id === "biohazard").creditedBy,
    "扣1送地狱火",
  );
  assert.equal(
    communityAchievementDefinitions.find((item) => item.id === "new-world").creditedBy,
    undefined,
  );
});

test("每个共创成就都有与后台判定分离的真实达成方式", () => {
  const ids = communityAchievementDefinitions.map((item) => item.id).sort();
  assert.deepEqual(Object.keys(communityAchievementUnlockMethods).sort(), ids);
  for (const achievement of communityAchievementDefinitions) {
    const method = communityAchievementUnlockMethods[achievement.id];
    assert.ok(method.length >= 8, `${achievement.id} missing unlock method`);
    assert.notEqual(method, achievement.description);
  }
  assert.match(communityAchievementUnlockMethods["remember-you"], /连续九周/);
  assert.match(communityAchievementUnlockMethods["great-luck"], /160分制/);
  assert.match(communityAchievementUnlockMethods["dream-end"], /省队线后一名/);
});

test("幻想乡加入与聊天成就只按真实标签和次数触发", () => {
  let ctx = baseContext();
  let result = communityAchievementConditions(ctx);
  assert.equal(result["new-world"], false);
  assert.equal(result["elysian-realm"], false);
  ctx = {
    ...ctx,
    storyTags: ["幻想乡:加入"],
    actionCounts: { "fantasy-chat": 12 },
  };
  result = communityAchievementConditions(ctx);
  assert.equal(result["new-world"], true);
  assert.equal(result["elysian-realm"], true);
});

test("巧克力成就要求连续九周，而不是同一周重复食用", () => {
  const sameWeek = communityAchievementConditions({
    ...baseContext(),
    currentWeekUses: { chocolate: 9 },
    chocolateStreak: 1,
  });
  assert.equal(sameWeek["remember-you"], false);

  const consecutiveWeeks = communityAchievementConditions({
    ...baseContext(),
    currentWeekUses: { chocolate: 1 },
    chocolateStreak: 9,
  });
  assert.equal(consecutiveWeeks["remember-you"], true);
});

test("幻想乡是一条有顺序且隐藏后果的群像线", () => {
  let join = null;
  for (let index = 0; index < 100 && !join; index += 1) {
    join = nextFantasyStoryEvent({
      week: 12,
      seed: `SLACK-DISCOVERY-${index}`,
      social: 0,
      peerFavor: 0,
      san: 70,
      slackActions: 1,
      slackedThisWeek: true,
      slackDependence: 1,
      resolvedEvents: [],
      storyTags: [],
      activeTeamSize: 15,
      hasNationalAttempt: false,
    });
  }
  assert.equal(join.id, "fantasy-join");
  assert.equal(join.concealConsequences, true);
  assert.match(join.label, /摸鱼偶遇/);
  const noSlack = nextFantasyStoryEvent({
    week: 20,
    seed: "NO-SLACK",
    social: 100,
    peerFavor: 100,
    san: 70,
    slackActions: 0,
    slackedThisWeek: false,
    slackDependence: 0,
    resolvedEvents: [],
    storyTags: [],
    activeTeamSize: 15,
    hasNationalAttempt: false,
  });
  assert.equal(noSlack, null);
  const first = nextFantasyStoryEvent({
    week: 13,
    seed: "JOINED",
    social: 50,
    peerFavor: 20,
    san: 70,
    slackActions: 1,
    slackedThisWeek: true,
    slackDependence: 1,
    resolvedEvents: ["fantasy-join"],
    storyTags: ["幻想乡:加入"],
    activeTeamSize: 15,
    hasNationalAttempt: false,
  });
  assert.equal(first.id, "fantasy-first-question");
  assert(first.body.join("").length > 100);
  const joinedWithoutSlack = nextFantasyStoryEvent({
    week: 13,
    seed: "JOINED-NO-SLACK",
    social: 50,
    peerFavor: 20,
    san: 70,
    slackActions: 2,
    slackedThisWeek: false,
    slackDependence: 1,
    resolvedEvents: ["fantasy-join"],
    storyTags: ["幻想乡:加入"],
    activeTeamSize: 15,
    hasNationalAttempt: false,
  });
  assert.equal(joinedWithoutSlack, null);
});

test("第一次暂缓加入后会收到一次真正可选择的二次邀请", () => {
  let invite = null;
  for (let index = 0; index < 100 && !invite; index += 1) {
    invite = nextFantasyStoryEvent({
      week: 20,
      seed: `SLACK-RETURN-${index}`,
      social: 50,
      peerFavor: 20,
      san: 70,
      slackActions: 3,
      slackedThisWeek: true,
      slackDependence: 3,
      resolvedEvents: ["fantasy-join"],
      storyTags: ["幻想乡:暂缓加入"],
      activeTeamSize: 12,
      hasNationalAttempt: false,
    });
  }
  assert.equal(invite.id, "fantasy-return-invite");
  assert.equal(invite.choices.length, 3);
  const closed = nextFantasyStoryEvent({
    week: 24,
    seed: "CLOSED",
    social: 50,
    peerFavor: 20,
    san: 70,
    slackActions: 6,
    slackedThisWeek: true,
    slackDependence: 4,
    resolvedEvents: ["fantasy-join", "fantasy-return-invite"],
    storyTags: ["幻想乡:暂缓加入", "幻想乡:明确拒绝"],
    activeTeamSize: 12,
    hasNationalAttempt: false,
  });
  assert.equal(closed, null);
});

test("幻想乡编辑器直接归档全部 15 个场景，不受测试种子和周数限制", () => {
  const catalog = fantasyStoryDeveloperCatalog();
  const ids = ["join", "return-invite", "first-question", "legendary-notes", "retired-veteran",
    "bad-question", "mock-night", "restaurant", "resource-ethics", "province-eve", "result-night",
    "world-visit", "retirement-return", "archive", "watch-party"].map((key) => `fantasy-${key}`);
  assert.deepEqual(catalog.map(({ id }) => id), ids);
  assert.equal(new Set(catalog.flatMap(({ choices }) => choices.map(({ id }) => id))).size, 46);
  assert.equal(new Set(catalog.flatMap(({ choices }) => choices.map(({ result }) => result))).size, 46);
  assert.ok(catalog.every(({ choices }) => choices.every(({ preview }) => preview === "")));
});

test("幻想乡群聊读真实赛程：临赛、近期名单、外培、模考和刚参加过的国赛各不串线", () => {
  const ids = fantasyStoryDeveloperCatalog().map(({ id }) => id);
  const base = { week: 48, seed: "FANTASY-WINDOW", social: 45, peerFavor: 30, san: 65,
    slackActions: 4, slackedThisWeek: true, slackDependence: 2, storyTags: ["幻想乡:加入"], activeTeamSize: 10 };
  const scene = (key, patch = {}) => nextFantasyStoryEvent({ ...base, ...patch, resolvedEvents: ids.filter((id) => id !== `fantasy-${key}`) });
  assert.equal(scene("province-eve", { weeksToProvincial: 3 }), null);
  assert.equal(scene("province-eve", { week: 97, weeksToProvincial: 1 })?.id, "fantasy-province-eve");
  assert.equal(scene("result-night", { slackedThisWeek: false, storyTags: [...base.storyTags, "第1次省赛-最终名单确认"] }), null);
  assert.equal(scene("result-night", { slackedThisWeek: false, provincialResultWeek: 45 }), null);
  assert.equal(scene("result-night", { slackedThisWeek: false, provincialResultWeek: 47 })?.id, "fantasy-result-night");
  assert.equal(scene("restaurant"), null);
  assert.equal(scene("restaurant", { inTraining: true })?.id, "fantasy-restaurant");
  assert.equal(scene("bad-question", { inTraining: true })?.id, "fantasy-bad-question");
  assert.equal(scene("mock-night"), null);
  assert.equal(scene("mock-night", { recentMock: true })?.id, "fantasy-mock-night");
  assert.equal(scene("world-visit", { nationalTheoryWeek: 24 }), null);
  assert.equal(scene("world-visit", { nationalTheoryWeek: 48 }), null);
  assert.equal(scene("world-visit", { nationalTheoryWeek: 46 })?.id, "fantasy-world-visit");
});

test("成就编辑器收齐十场和三十个结果，游戏仍按实际积累解锁", () => {
  const catalog = achievementStoryDeveloperCatalog("release-catalog");
  const keys = ["king-of-kings", "first-rain", "biohazard", "zero-plus-five", "pokemon", "inception", "metamorphosis", "divine-move", "old-artist", "re-zero"];
  assert.deepEqual(catalog.map(({ id }) => id), keys.map((key) => `achievement-${key}`));
  assert.equal(catalog.flatMap(({ choices }) => choices).length, 30);
  assert.ok(catalog.every(({ choices, archive }) => archive.timingNote && choices.every(({ preview }) => preview === "")));
  const base = { week: 15, seed: "release-catalog", san: 54, mindset: 50, experiment: 0, modules: [24, 0, 0, 0],
    resolvedEvents: [], storyTags: [], inventory: {}, actionCounts: {} };
  assert.equal(nextAchievementStoryEvent(base), null);
  assert.equal(nextAchievementStoryEvent({ ...base, inventory: { "plant-seeds": 1 } }).id, "achievement-first-rain");
});
