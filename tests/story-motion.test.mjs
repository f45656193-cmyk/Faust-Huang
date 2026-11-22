import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { linkedStoryDeveloperEvents } from "../app/event-library.ts";
import { eventChoicesForDisplay, forcedBreakupFarewellVariant, makeForcedBreakupFarewell } from "../app/held-choice-events.ts";
import { eventStoryMotion, postStoryMotion, retirementStoryMotion, storyCharacterEnds, storyTypingDuration, storyVisibleCharacters } from "../app/story-motion.ts";

test("只在指定剧情使用动效，普通周事件和考试复盘不动", () => {
  for (const id of ["opening-selection-notice", "provincial-1-hotel", "provincial-2-hotel", "national-1-eve", "national-2-eve", "forced-breakup-farewell-rival-test-meeting", "forced-breakup-farewell-rival-test-exposed", "bondstory-npc-1-confession", "bondstory-npc-1-after-exam-answer", "bondstory-npc-1-reunion-after", "bondstory-npc-1-friend-vow"]) {
    assert.equal(eventStoryMotion(id), "typewriter");
  }
  for (const id of ["provincial-1-official-result", "provincial-2-official-result", "national-1-list-revision", "national-2-list-revision", "national-1-award", "national-2-award", "keepsake-letter-open-future"]) {
    assert.equal(eventStoryMotion(id), "fade");
  }
  for (const id of ["chain-notes-08", "bondstory-npc-1-daily-lunch", "provincial-2-evaluation-draft", "national-2-rest-day"]) {
    assert.equal(eventStoryMotion(id), "none");
  }
  assert.equal(postStoryMotion("gaokao-eve"), "typewriter");
  assert.equal(postStoryMotion("score-release"), "fade");
  assert.equal(postStoryMotion("admission"), "fade");
  assert.equal(postStoryMotion("ending"), "fade");
  assert.equal(postStoryMotion("dropout-receipt"), "fade");
  assert.equal(postStoryMotion("first-review"), "none");
  assert.deepEqual([0, 1, 2].map(retirementStoryMotion), ["typewriter", "fade", "typewriter"]);
});

test("只有选择彻底断开才走强制分手的告别，三个离开没有额外代价", () => {
  const rival = { id: "rival-test", name: "测试同学" };
  for (const [source, expected] of [["interference", "meeting"], ["secret-discovered", "exposed"]]) {
    const eventId = `bondstory-${rival.id}-${source}`;
    assert.equal(forcedBreakupFarewellVariant(eventId, `rel-forced-breakup-${rival.id}`, rival.id), expected);
    assert.equal(forcedBreakupFarewellVariant(eventId, `rel-secret-contact-${rival.id}`, rival.id), null);
    assert.equal(forcedBreakupFarewellVariant(eventId, `rel-breakup-${rival.id}`, rival.id), null);
    const event = makeForcedBreakupFarewell(rival, expected, 38);
    const options = eventChoicesForDisplay(event);
    assert.deepEqual(options.map((choice) => choice.title), ["离开", "离开", "离开"]);
    assert.equal(new Set(options.map((choice) => choice.result)).size, 1);
    assert.equal(new Set(options.map((choice) => choice.id)).size, 3);
    assert(options.every((choice) => Object.keys(choice.effects).length === 0));
    assert.equal(event.choices.length, 1);
  }
});

test("逐字显示保留复合字形，长文播放总时间封顶", () => {
  const text = "开场👩‍🔬e\u0301。";
  assert.deepEqual(storyCharacterEnds(text).map((end) => text.slice(0, end)),
    ["开", "开场", "开场👩‍🔬", "开场👩‍🔬e\u0301", text]);
  assert.deepEqual(storyCharacterEnds(""), []);
  assert.equal(storyTypingDuration(100000), 2400);
  assert.equal(storyTypingDuration(1), 480);
});

test("开场先打完短标题，再显示正文，整段仍按时结束", () => {
  assert.equal(storyVisibleCharacters(160, 12, 0.1), 6);
  assert.equal(storyVisibleCharacters(160, 12, 0.2), 12);
  assert(storyVisibleCharacters(160, 12, 0.5) > 12);
  assert.equal(storyVisibleCharacters(160, 12, 1), 160);
  assert.equal(storyVisibleCharacters(160, 0, 0.2), 32);
});

test("关键剧情已接入实际展示，减少动态效果时显示原文并停用淡入", () => {
  const read = (name) => readFileSync(new URL(`../app/${name}`, import.meta.url), "utf8");
  const page = read("page.tsx");
  const component = read("story-passage.tsx");
  const css = read("globals.css");
  assert.match(page, /eventStoryMotion\(openingEvent.id\)/);
  assert.match(page, /\{ text: openingEvent.title, as: "h2" \},[\s\S]*?\.\.\.openingEvent.body.map[\s\S]*?text: openingEvent.quote, as: "blockquote"/);
  assert.match(page, /eventStoryMotion\(pendingEvent.id\)/);
  assert.match(page, /motion=\{postCareerStoryMotion\(state, input\)\}/);
  assert.match(page, /motion: eventStoryMotion\(openingEvent.id\)/);
  assert.match(page, /motion: eventStoryMotion\(pendingEvent.id\)/);
  assert.match(page, /motion=\{retirementStoryMotion\(retirementFlow.step\)\}/);
  assert.match(page, /const motion = retirementStoryMotion\(retirementFlow.step\)/);
  assert.match(page, /motion=\{eventResultNotice\.motion \?\? \(eventResultNotice\.fadeIn \? "fade" : "none"\)\}/);
  assert.match(page, /motion=\{state\.lastResultMotion \?\? "none"\}/);
  assert.match(component, /const running = !reducedMotion && progress < 1/);
  assert.doesNotMatch(page + component + css, /story-motion-skip|显示全文/);
  assert.match(component, /return \(\) => window.clearInterval\(timer\)/);
  assert.match(component, /story-typing-preview" aria-hidden="true"/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*?\.story-fade-in \{ animation: none; \}/);
  assert.match(css, /\.story-typing-original \{ opacity: 1; \}/);
});

test("笔记线十场改写保持原先的触发、目录、选项ID及数值", () => {
  const events = linkedStoryDeveloperEvents.filter((event) => event.causality.chainId === "notes");
  const hash = createHash("sha256").update(JSON.stringify(events.map(({ title, body, choices, ...rest }) =>
    [rest, choices.map(({ id, effects }) => [id, effects])]))).digest("hex");
  assert.equal(events.length, 10);
  assert.equal(hash, "e33b1907d10e6cafd5ce06db3ea7db7a0e7d929df6fa2eb2fee49f94e53e8dda");
  const results = events.flatMap((event) => event.choices.map((choice) => choice.result));
  assert.equal(new Set(results).size, 20);
  const weekPractice = events.find((event) => event.id === "chain-notes-08");
  assert.doesNotMatch(weekPractice.body.join(""), /省赛临近|联赛临近/);
});

test("刷题线保留十场的触发、选项ID和数值，场景不预写模考或过去采用的策略", () => {
  const events = linkedStoryDeveloperEvents.filter((event) => event.causality.chainId === "practice");
  const hash = createHash("sha256").update(JSON.stringify(events.map(({ title, body, choices, ...rest }) =>
    [rest, choices.map(({ id, effects }) => [id, effects])]))).digest("hex");
  assert.equal(hash, "98b7f505003f2780aeb469d10a8cba7bd4bf0cccd8d56297d8ce16c40e392fb7");
  assert.equal(events.length, 10);
  assert.doesNotMatch(events[7].body.join(""), /模拟榜|被.*反超/);
  assert.doesNotMatch(events[8].body.join(""), /连续几周按失分类型训练/);
  const results = events.filter((event) => event.id !== "chain-practice-09").flatMap((event) => event.choices.map((choice) => choice.result));
  assert.equal(new Set(results).size, 18);
});
