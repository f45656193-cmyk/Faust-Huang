import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { familyWeeklyScenes } from "../app/family-weekly-content.ts";
import { familyCheckpointContent } from "../app/family-checkpoint-content.ts";
import { relationshipPersonalityDeveloperCatalog } from "../app/relationship-personality-dailies.ts";
import { nextRelationshipDailyEvent, relationshipDailyDeveloperCatalog } from "../app/relationship-dailies.ts";
import { applyRelationshipChoice, attemptRelationshipReunion, defaultRelationship, nextRelationshipStoryEvent, normalizeRelationship, relationshipRouteLabel, relationshipStoryDeveloperCatalog } from "../app/relationship-content.ts";

const digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const personalities = ["reserved", "warm", "competitive", "playful", "curious"];
const profiles = ["anxious", "results", "longterm", "open"];

const storyContext = { seed: "EDITORIAL-MAINLINE", playerGender: "female", retiredRivalIds: [], coachFavor: 0, familySupport: 55 };

test("共通、挚友与朦胧主线使用完整的独立性格文本，不追加心理标签", () => {
  const results = [];
  for (const personalityKey of personalities) {
    const candidate = { rival: { id: "editorial-npc", name: "测试角色甲", scope: "school-peer" }, gender: "male", personalityKey };
    const events = relationshipStoryDeveloperCatalog(storyContext, candidate);
    const renamed = relationshipStoryDeveloperCatalog(storyContext, { ...candidate, rival: { ...candidate.rival, name: "测试角色乙" } });
    for (const chapter of ["night", "turn", "friend-vow", "friend-crisis", "rain", "confession", "after-exam-answer"]) {
      const event = events.find((item) => item.id === `bondstory-editorial-npc-${chapter}`);
      assert(event, `${personalityKey}: ${chapter}`);
      assert.equal(event.body.length, 1, "不能再拼入内在矛盾通用段或被覆盖前的旧正文");
      assert(event.body[0].includes("测试角色甲"));
      assert(!JSON.stringify(renamed.find((item) => item.id === event.id)).includes("测试角色甲"));
      assert(event.choices.every((choice) => choice.preview === ""));
      results.push(...event.choices.map((choice) => choice.result));
    }
  }
  assert.equal(new Set(results).size, results.length, "各性格主线不能共用整段结果");
});

test("表白拒绝分支的最终性格文本不再被成功文本覆盖", () => {
  for (const personalityKey of personalities) {
    const id = "editorial-npc";
    const candidate = { rival: { id, name: "测试角色甲", scope: "school-peer" }, gender: "male", personalityKey };
    const relation = { ...defaultRelationship(storyContext.seed, id), route: "crush", bond: 40, trust: 20, romance: 24, conflict: 100 };
    const event = nextRelationshipStoryEvent({ ...storyContext, week: 26, san: 70,
      candidates: [candidate], relationships: { [id]: relation }, storyTags: [],
      resolvedEvents: ["desk", "night", "turn", "rain"].map((chapter) => `bondstory-${id}-${chapter}`),
    });
    assert(event?.id.endsWith("-confession"));
    const rejected = event.choices[0];
    assert(rejected.id.startsWith("rel-rejected-"));
    assert(rejected.effects.san < 0);
    assert(rejected.result.match(/不想开始|没有准备|并不相同/));
    assert(!rejected.result.match(/自己愿意|愿意试试|愿意开始/));
  }
});

function mainlineContext(relation, extra = {}) {
  const id = "editorial-npc";
  return { ...storyContext, week: 80, san: 70, storyTags: [],
    candidates: [{ rival: { id, name: "测试角色甲", scope: "school-peer" }, gender: "male", personalityKey: "reserved" }],
    relationships: { [id]: relation },
    resolvedEvents: ["desk", "night", "turn", "rain", "confession", "ordinary-date", "interference"].map((chapter) => `bondstory-${id}-${chapter}`),
    ...extra,
  };
}

function datingChapter(chapter, personalityKey, { forced = false, extra = {} } = {}) {
  const id = "editorial-npc";
  const chapters = ["desk", "night", "turn", "rain", "confession", "after-exam-answer", "ordinary-date", "interference", "secret-discovered", "reunion-after", "repair", "different-results"];
  const relation = { ...defaultRelationship(), route: "dating", bond: 72, trust: 62, romance: 55,
    breakupCount: chapter === "reunion-after" ? 1 : 0,
    conflict: chapter === "repair" ? 32 : 0,
    secretContact: chapter === "secret-discovered", secretContactSinceWeek: 50,
  };
  return nextRelationshipStoryEvent(mainlineContext(relation, {
    candidates: [{ rival: { id, name: "测试角色甲", scope: "school-peer" }, gender: "male", personalityKey }],
    resolvedEvents: chapters.filter((key) => key !== chapter).map((key) => `bondstory-${id}-${key}`),
    storyTags: chapter === "different-results" ? ["第1次省赛-最终名单确认"] : [],
    coachFavor: forced ? -100 : 70, familySupport: forced ? 0 : 95,
    regularPerformance: forced ? 0 : 85, competitionPerformance: forced ? 0 : 75,
    coachStrictness: forced ? "strict" : "balanced", ...extra,
  }));
}

test("六组恋爱主线各有五种完整场景及100个独立结果，强制分支不串用协商结果", () => {
  const results = [];
  for (const chapter of ["ordinary-date", "interference", "secret-discovered", "reunion-after", "repair", "different-results"]) {
    const bodies = [];
    for (const personality of personalities) {
      const event = datingChapter(chapter, personality);
      assert.equal(event?.id, `bondstory-editorial-npc-${chapter}`);
      bodies.push(event.body[0]);
      assert.equal(event.body.length, chapter === "interference" ? 3 : 1);
      assert(event.body[0].includes("测试角色甲"));
      assert(!JSON.stringify(event).includes("{NPC}"));
      assert(event.choices.every((choice) => choice.preview === ""));
      results.push(...event.choices.map((choice) => choice.result));
      if (chapter === "interference") {
        assert.equal(event.choices.length, 4);
        const forced = datingChapter(chapter, personality, { forced: true });
        assert.equal(forced.choices.length, 2);
        assert(forced.choices[0].id.startsWith("rel-forced-breakup-"));
        assert(forced.body.at(-1).includes("明确要求你们分开"));
        assert(!JSON.stringify(forced.choices).includes("观察期得以保留"));
        results.push(...forced.choices.map((choice) => choice.result));
      }
    }
    assert.equal(new Set(bodies).size, 5);
  }
  assert.equal(results.length, 100);
  assert.equal(new Set(results).size, results.length);
});

test("恋爱改写保留目录ID、选项顺序与全部既有即时数值", () => {
  const snapshots = personalities.flatMap((personalityKey) => [[-40, 15], [70, 95]].map(([coachFavor, familySupport]) =>
    relationshipStoryDeveloperCatalog({ seed: "EDITORIAL-DATING", playerGender: "female", retiredRivalIds: [], coachFavor, familySupport },
      { rival: { id: "editorial-npc", name: "测试角色甲", scope: "school-peer" }, gender: "male", personalityKey })
      .map((event) => [event.id, event.choices.map((choice) => [choice.id, choice.effects])])));
  assert.equal(digest(snapshots), "8f9678fb6d70106541879ba7b5ec90dc3fe84e5d6153919a944adba9ae4b57a2");
});

test("赛后关系文本使用双方真实结果，同进、同落、相反和缺失资料都不捏造", () => {
  for (const personality of personalities) {
    for (const player of [false, true]) for (const partner of [false, true]) {
      const event = datingChapter("different-results", personality, { extra: {
        provincialOutcome: { attemptNumber: 2, playerEnteredTeam: player, partnerEnteredTeam: { "editorial-npc": partner } },
      } });
      assert.equal(event.body.length, 2);
      assert(event.body[1].includes(`你${player ? "进入了" : "没有进入"}省队`));
      assert(event.body[1].includes(`测试角色甲${partner ? "进入了" : "没有进入"}省队`));
      assert(!event.body[0].match(/相反的情绪|一人晋级|胜利的人|失利的人/));
    }
    const unknown = datingChapter("different-results", personality, { extra: { provincialOutcome: { attemptNumber: 1, playerEnteredTeam: true, partnerEnteredTeam: {} } } });
    assert.equal(unknown.body.length, 1, "没有NPC数据时不能拿undefined当作落选");
  }
});

test("普通地下恋情也保留曝光后续，与强制分手后的秘密联系分别标记", () => {
  const relation = { ...defaultRelationship(), route: "dating", bond: 60, trust: 50 };
  const underground = applyRelationshipChoice(relation, "rel-hide-editorial-npc", 50);
  assert.equal(underground.secretContact, true);
  assert.equal(underground.secretContactSinceWeek, 50);
  assert.equal(relationshipRouteLabel(underground), "地下恋情 · 未公开");
  const event = nextRelationshipStoryEvent(mainlineContext({ ...underground, lastInteractionWeek: 59 }, { week: 59 }));
  assert(event?.id.endsWith("-secret-discovered"));
  assert.equal(relationshipRouteLabel({ ...underground, forcedBreakup: true }), "藕断丝连 · 未公开");
  const pause = applyRelationshipChoice(relation, "rel-pause-editorial-npc", 50);
  assert.equal(pause.secretContact, false);
});

test("赛后谈话只使用近期最终名单，不隔几个月才突然庆祝或安慰", () => {
  const list = "第2次省赛-最终名单确认";
  for (const gap of [0, 1, 6]) {
    assert(datingChapter("different-results", "warm", { extra: { week: 80 + gap, storyTags: [list], memories: [{ week: 80, tags: [list] }] } }));
  }
  for (const gap of [-1, 7, 20]) {
    assert.equal(datingChapter("different-results", "warm", { extra: { week: 80 + gap, storyTags: [list], memories: [{ week: 80, tags: [list] }] } }), null);
  }
});

test("十场初识分别改写，婉拒不预写永久疏远，本校初动不进入外培现场", () => {
  const scenes = new Map();
  for (let index = 0; index < 500; index++) {
    const seed = `CONTACT-BASE-${index}`, id = "editorial-npc";
    const relation = { ...defaultRelationship(seed, id), bond: 12, trust: 3 };
    const ctx = mainlineContext(relation, { seed, week: 8, resolvedEvents: [] });
    const event = nextRelationshipStoryEvent(ctx);
    const key = event.choices[0].effects.tags[0];
    scenes.set(key, event);
    const renamed = nextRelationshipStoryEvent({ ...ctx, candidates: [{ ...ctx.candidates[0], rival: { ...ctx.candidates[0].rival, name: "测试角色乙" } }] });
    assert(!JSON.stringify(renamed).includes("测试角色甲"));
  }
  assert.equal(scenes.size, 10);
  const ordered = [...scenes].sort(([a], [b]) => a.localeCompare(b));
  assert.equal(digest(ordered.map(([key, event]) => [key, event.choices.map((choice) => [choice.id, choice.effects])])), "2b99925aa5dd472b3d554ad1e188f25f907c2f634dfa2dde28a63234991fc22d");
  const results = [...scenes.values()].flatMap((event) => event.choices.map((choice) => choice.result));
  assert.equal(new Set(results).size, 40);
  const rendered = JSON.stringify([...scenes.values()]);
  assert(!rendered.includes("${"));
  for (const stale of ["外培集合", "机构培训限定", "再也没有自然地", "再没有分享过任何", "体测日不许把休息", "明白效率有时也会替人做出态度"]) {
    assert(!rendered.includes(stale), stale);
  }
});

test("第二年约定赛后答复，不会被第一年已经公布的名单提前触发", () => {
  const wait = "关系:editorial-npc:等待赛后";
  const list = "第1次省赛-最终名单确认";
  const relation = { ...defaultRelationship(), route: "crush", bond: 60, trust: 50, romance: 40 };
  const ctx = mainlineContext(relation, { storyTags: [wait, list], memories: [{ week: 30, tags: [list] }, { week: 60, tags: [wait] }] });
  assert.equal(nextRelationshipStoryEvent(ctx), null);
  const current = { week: 78, tags: ["第2次省赛-最终名单确认"] };
  assert(nextRelationshipStoryEvent({ ...ctx, memories: [...ctx.memories, current] })?.id.endsWith("-after-exam-answer"));
  assert(nextRelationshipStoryEvent({ ...ctx, memories: undefined })?.id.endsWith("-after-exam-answer"), "无记忆的旧存档仍能走完支线");
});

test("秘密联系曝光从开始隐瞒计时，频繁互动不能不断重置风险窗口", () => {
  const relation = { ...defaultRelationship(), route: "dating", bond: 60, trust: 50,
    secretContact: true, secretContactSinceWeek: 50, lastInteractionWeek: 59 };
  assert.equal(nextRelationshipStoryEvent(mainlineContext(relation, { week: 51 })), null);
  assert(nextRelationshipStoryEvent(mainlineContext(relation, { week: 59 }))?.id.endsWith("-secret-discovered"));
  const started = applyRelationshipChoice({ ...relation, secretContact: false }, "rel-secret-contact-editorial-npc", 42);
  assert.equal(started.secretContactSinceWeek, 42);
  assert.equal(normalizeRelationship({ secretContact: true, lastInteractionWeek: 20 }).secretContactSinceWeek, 20);
});

test("复合一次之后再分手，不会把复合机会重新刷出来", () => {
  const relation = { ...defaultRelationship(), route: "broken-up", bond: 85, trust: 80, romance: 40, conflict: 0 };
  let reunited;
  for (let index = 0; index < 100; index++) {
    const outcome = attemptRelationshipReunion(relation, "warm", `EDITORIAL-${index}`, 50);
    if (outcome.outcome === "reunited") { reunited = outcome.relation; break; }
  }
  assert(reunited);
  for (const choiceId of ["rel-breakup-editorial-npc", "rel-forced-breakup-editorial-npc"]) {
    const again = applyRelationshipChoice(reunited, choiceId, 60);
    assert.equal(again.reunionUsed, true);
    assert.equal(attemptRelationshipReunion(again, "warm", "SECOND", 64).outcome, "unavailable");
  }
});

test("家庭文案改写不改变选项顺序与既有数值", () => {
  const weekly = familyWeeklyScenes.map((scene) => [scene.key, Object.entries(scene.variants).map(([profile, variant]) => [profile, variant.choices.map((choice) => choice.effects)])]);
  const checkpoints = Object.entries(familyCheckpointContent).map(([key, variants]) => [key, Object.entries(variants).map(([profile, variant]) => [profile, variant.choices.map((choice) => choice.effects)])]);
  assert.equal(digest(weekly), "d09145354d2783c3e6141bbcfddc88aa31189b9901da6b061526fa68c3edcc3b");
  assert.equal(digest(checkpoints), "abe149b14f915f942a1d2b79a0961d3f1d715690d6c1a9df39e62a97e8a58119");
});

test("家庭各节点保留四种独立的家长文本，没有漏选项或共用结果", () => {
  const entries = [...familyWeeklyScenes.map((scene) => scene.variants), ...Object.values(familyCheckpointContent)];
  assert.equal(entries.length, 15);
  const results = [];
  for (const variants of entries) {
    assert.deepEqual(Object.keys(variants), profiles);
    assert.equal(new Set(profiles.map((key) => variants[key].voice)).size, 4);
    for (const profile of profiles) {
      const choices = variants[profile].choices;
      assert(choices.length >= 2);
      for (const choice of choices) {
        assert(choice.title.trim());
        assert(choice.result.trim());
        results.push(choice.result);
      }
    }
  }
  assert.equal(new Set(results).size, results.length);
});

function catalog(personality, name = "测试角色甲") {
  return relationshipPersonalityDeveloperCatalog({
    rival: { id: "editorial-npc", name, scope: "school-peer" },
    gender: "male",
    personalityKey: personality,
    innerConflictKey: "abandonment",
  }, "EDITORIAL-REVIEW");
}

test("五种性格40场目录全部生成，标题与正文跟随当前NPC姓名", () => {
  const all = [];
  for (const personality of personalities) {
    const events = catalog(personality);
    const renamed = catalog(personality, "测试角色乙");
    assert.equal(events.length, 8);
    for (let index = 0; index < events.length; index++) {
      const event = events[index];
      assert.equal(event.choices.length, 3);
      assert.equal(event.body.length, 2, "独立场景后不再拼接无关的心理分析");
      assert(event.title.includes("测试角色甲"));
      assert(renamed[index].title.includes("测试角色乙"));
      assert(!JSON.stringify(renamed[index]).includes("测试角色甲"));
      assert.equal(event.concealConsequences, true);
      assert.equal(new Set(event.choices.map((choice) => choice.id)).size, 3);
      assert(event.choices.every((choice) => choice.preview === ""));
    }
    all.push(...events);
  }
  assert.equal(new Set(all.map((event) => event.id)).size, 40);
  assert.equal(new Set(all.flatMap((event) => event.choices.map((choice) => choice.result))).size, 120);
});

test("本校性格日常不预写比赛胜负、外培现场或正式考试处罚", async () => {
  const source = await readFile(new URL("../app/relationship-personality-dailies.ts", import.meta.url), "utf8");
  const events = personalities.flatMap((personality) => catalog(personality));
  const text = JSON.stringify(events);
  assert(!source.includes("conflictForeshadow"));
  for (const stale of ["省队最后一个位置", "输给你以后", "考过你以后", "离开外培点", "作弊嫌疑", "省赛结束，文件袋"]) {
    assert(!text.includes(stale), stale);
  }
});

test("60场共通日常正确展开名字占位符，改写不改变数值或存档选择ID", () => {
  const events = relationshipDailyDeveloperCatalog({ rival: { id: "editorial-npc", name: "测试角色甲" }, personalityKey: "reserved", innerConflictKey: "abandonment" }, "EDITORIAL");
  assert.equal(events.length, 60);
  assert.equal(digest(events.map((event) => [event.id, event.choices.map((choice) => [choice.id, choice.effects])])), "9129cef9d585c86265ffb93ec5ed055ab0fb75d0c75418b9a95f292637dd4d81");
  assert(!JSON.stringify(events).includes("${"), "不能把未求值的插值显示给玩家或作者");
  const fatigue = events.find((event) => event.id.endsWith("-cold-medicine"));
  assert(fatigue);
  assert(!JSON.stringify(fatigue).match(/感冒药|服药|吃下药|着凉/), "SAN门槛不等于疾病或用药门槛");
});

const dailyCandidate = { rival: { id: "editorial-npc", name: "测试角色甲", scope: "school-peer" }, gender: "male", personalityKey: "reserved" };
const allDailyIds = relationshipDailyDeveloperCatalog(dailyCandidate, "EDITORIAL").map((event) => event.id.replace("bondstory-common-", "bondstory-editorial-npc-"));

function isolatedDaily(key, route, input = {}) {
  const targetId = `bondstory-editorial-npc-daily-${key}`;
  for (let index = 0; index < 100; index++) {
    const seed = `EDITORIAL-TIMING-${index}`;
    const event = nextRelationshipDailyEvent({
      week: 60, seed, playerGender: "female", candidates: [dailyCandidate],
      relationships: { "editorial-npc": { ...defaultRelationship(seed, "editorial-npc"), route, bond: 60, trust: 45, romance: 40 } },
      resolvedEvents: allDailyIds.filter((id) => id !== targetId), retiredRivalIds: [], storyTags: [],
      san: 70, coachFavor: 0, familySupport: 55, isTraining: false, pocketMoney: 60,
      hasNationalAttempt: true, ...input,
    });
    if (event) return event;
  }
  return null;
}

test("联赛准备日常只在考前一周出现，不在赛后或提前多周发生", () => {
  for (const [key, route] of [["exam-voice", "crush"], ["exam-pencil", "crush"], ["emergency-kit", "friend"]]) {
    assert(isolatedDaily(key, route, { weeksToProvincial: 1 }));
    for (const weeks of [-3, -1, 0, 2, undefined]) {
      assert.equal(isolatedDaily(key, route, { weeksToProvincial: weeks }), null, `${key}: ${weeks}`);
    }
  }
});

test("庆祝过同一人的生日，不会又出现当时忘记的反向剧情", () => {
  const unknown = allDailyIds.filter((id) => !id.endsWith("-daily-forgotten-birthday") && !id.endsWith("-daily-birthday"));
  assert(isolatedDaily("forgotten-birthday", "friend", { resolvedEvents: unknown }));
  assert.equal(isolatedDaily("forgotten-birthday", "friend"), null);
});

test("人物家庭和场地不靠日常文案强行改写，教练批评按性格出现", () => {
  const catalog = relationshipDailyDeveloperCatalog(dailyCandidate, "EDITORIAL");
  const national = catalog.find((event) => event.id.endsWith("-national-reunion"));
  assert(!JSON.stringify(national).match(/另一支队伍|不同省份|颁奖后再谈/));
  const training = catalog.find((event) => event.id.endsWith("-training-roommate"));
  assert(training.body.join("").includes("各在住处"));
  assert.equal(isolatedDaily("coach-defense", "friend", { coachStrictness: "hands-off" }), null);
  assert(isolatedDaily("coach-defense", "friend", { coachStrictness: "strict" }));
});
