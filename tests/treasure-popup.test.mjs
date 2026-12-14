import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { weeklyActions } from "../app/game-data.ts";
import { subjectActions } from "../app/school-study.ts";
import { enterRoom, treasureAchievements, treasureBoard, treasureEvent } from "../app/treasure.ts";
import { loadGameEngine } from "./load-game-engine.mjs";
import { plannerFixture } from "./planner-harness.mjs";

const { start } = plannerFixture();

// The planner fixture exposes the actual hooks and handlers, but returns before
// JSX. Export the opening of the weekly screen in a disposable build so we can
// render the real dialog and use its own close button with those same setters.
const ui = loadGameEngine(false, source => {
  const guard = source.match(/^  const unreadFind = .+$/m)?.[0];
  const start = source.indexOf('  if (screen === "week") {', source.indexOf("  const saveDialog ="));
  const end = source.indexOf("    if (runningPlan && playerStats", start);
  assert.ok(guard && start >= 0 && end > start);
  return source + '\nexport const popupAchievements = achievementDefinitions;\n' +
    'export function weeklyPopup({ screen, pendingWeekReview, setPendingWeekReview, playerStats }) {\n' +
    '  const campusArt = false;\n' + guard + '\n' + source.slice(start, end) + '  }\n  return null;\n}\n';
});
const { weeklyPopup, popupAchievements } = createRequire(import.meta.url)(join(ui.testBuildRoot, "app", "page.js"));

function button(node) {
  if (Array.isArray(node)) return node.map(button).find(Boolean);
  if (node?.type === "button" && node.props.children === "收起来") return node;
  if (node?.props) return button(node.props.children);
}

function popup(view) {
  const tree = weeklyPopup(view);
  assert.ok(tree);
  const html = renderToStaticMarkup(tree);
  const entry = view.pendingWeekReview.findStory;
  assert.match(html, /role="dialog"/);
  assert.ok(html.includes(entry.title) && html.includes(entry.result));
  const close = button(tree);
  assert.ok(close);
  return close.props.onClick;
}

function summer(item, auto = false, prepare) {
  const r = start({ advancePlans: auto });
  r().setSeed("PILOT-2");
  r().setSelectedId("top-scorer");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  if (auto) r().startRegularReturn(r().playerStats, "退赛回班");
  r().setWeek(55);
  for (let n = 0; n < 8; n++) {
    const v = r();
    if (v.eventResultNotice) v.continueAfterEventResult();
    else if (v.pendingEvent) {
      v.setEventChoice(v.pendingEvent.choices[0].id);
      r().resolvePendingEvent();
    } else break;
  }
  assert.ok(!r().pendingEvent && !r().pendingWeekReview);
  r().setStoryTags([...r().storyTags, "treasure:found:" + item]);
  const add = id => r().addAction(weeklyActions.find(a => a.id === id));
  if (prepare) prepare(r);
  else if (!auto) add("slack-off");
  for (let i = 0; i < 12 && r().remainingTime; i++) add("recovery");
  assert.ok(r().canSettleWeek);
  return r;
}

test("两个年级翻到书立即记成就；没翻不算，重读不改日期，旧全成就也保留", () => {
  assert.deepEqual(treasureAchievements.map(a => [a.item, a.title, a.description]), [
    ["faust", "世象俄顷", "我们永远向上、向上"],
    ["dream", "千红一哭", "身后有余忘缩手，眼前无路想回头"],
    ["chang", "第一炉香", "在那个飘着庙会火烟的晚上，在车里，她笑了"],
  ]);
  for (const year of [1, 2]) {
    const event = treasureEvent(year);
    const seen = new Set();
    for (let n = 0; n < 200 && seen.size < 3; n++) {
      const seed = "books-" + n, key = seed + event.id;
      const hunt = enterRoom(key, event.id + "-bell", []);
      for (const book of treasureAchievements) {
        if (seen.has(book.id)) continue;
        const idx = treasureBoard(key, hunt).desks.findIndex((desk, i) =>
          desk.status === "covered" && treasureBoard(key, { ...hunt, searched: [i] }).found[0] === book.item);
        if (idx < 0) continue;
        const r = summer("pen");
        r().setSeed(seed);
        r().setUnlockedAchievements({ ...r().unlockedAchievements, faust: "2026-09-01|2" });
        r().setPendingEvent({ ...event, hunt });
        assert.equal(r().unlockedAchievements[book.id], undefined);
        r().setPendingEvent({ ...event, hunt: { ...hunt, searched: [idx] } });
        const earned = r().unlockedAchievements[book.id];
        assert.ok(earned, book.id);
        assert.equal(r().unlockedAchievements.faust, "2026-09-01|2");
        r().setPendingEvent(null);
        r().setStoryTags([...r().storyTags, "treasure:found:" + book.item]);
        assert.equal(r().unlockedAchievements[book.id], earned);
        seen.add(book.id);
      }
    }
    assert.equal(seen.size, 3);
  }
});

test("上个版本带回过书的记录也能补发对应成就", () => {
  const r = summer("chang");
  assert.ok(r().unlockedAchievements["desk-book-chang"]);
  assert.equal(r().unlockedAchievements["desk-book-faust"], undefined);
  assert.equal(r().unlockedAchievements["desk-book-dream"], undefined);
});

test("只有真正学习已解锁的《昆虫学》才能从标本盒里翻出标签", () => {
  for (const [id, mode, unlocked, expected] of [
    ["entomology", "browse", true, true], ["entomology", "research", true, true],
    ["entomology", "browse", false, false], ["invertebrate-zoology", "research", true, false],
    ["comparative-anatomy", "browse", true, false], ["lab", "", true, false],
  ]) {
    const r = summer("butterfly", false, view => {
      const stats = view().playerStats;
      const books = stats.supplementaryBookStudy;
      view().setPlayerStats({ ...stats, experimentUnlocked: true, supplementaryBookStudy: {
        ...books, [id]: { ...books[id], unlocked },
      } });
      const action = id === "lab" ? view().makeExperimentAction("module2") : view().makeSupplementaryBookAction(id, mode);
      view().setSchedule([action]);
    });
    r().settleWeek();
    assert.equal(!!r().pendingWeekReview.findStory, expected, id + mode);
    if (expected) assert.match(r().pendingWeekReview.findStory.result, /《昆虫学》/);
  }
});

test("最后一张联赛名单，只有初读过赌约又确实落选才会回想，不改变名单和结算", () => {
  const v = start()();
  const draft = { attemptNumber: 2, draftScore: 90, competitorScores: [100, 80], teamPlaces: 1,
    firstPrizeEnd: 2, secondPrizeEnd: 3, thirdPrizeEnd: 4, appealDelta: 12 };
  const opened = ["treasure:found:faust", "treasure:page:faust-mark"];
  const base = v.makeOfficialResultEvent(draft, [opened[0]]);
  const reader = v.makeOfficialResultEvent(draft, opened);
  assert.deepEqual(base.choices, reader.choices);
  assert.doesNotMatch(base.body.join(""), /浮士德/);
  assert.match(reader.body.join(""), /浮士德/);
  assert.doesNotMatch(v.makeOfficialResultEvent({ ...draft, attemptNumber: 1 }, opened).body.join(""), /浮士德/);
  assert.doesNotMatch(v.makeOfficialResultEvent(draft, [...opened, "第2次省赛-提交申诉"]).body.join(""), /浮士德/);
});

test("带着一盒情书摸鱼，弹窗只读一次；未读和读完分别存档，周记录都还在", () => {
  const r = summer("letters");
  assert.ok(r().schedule.some(a => a.id === "slack-off"));
  r().settleWeek();
  const entry = r().pendingWeekReview.findStory;
  assert.equal(entry.title, "十六在盒底");
  const stats = r().playerStats;
  popup(r());
  r().saveGame(false, 0);
  popup(r())();
  assert.equal(weeklyPopup(r()), null);
  assert.ok(r().pendingWeekReview.findStoryRead);
  r().saveGame(false, 1);
  r().loadGame(false, 0);
  popup(r())();
  assert.equal(weeklyPopup(r()), null);
  r().setPendingWeekReview(null);
  r().loadGame(false, 1);
  const restored = r();
  assert.equal(weeklyPopup(restored), null);
  assert.equal(restored.pendingWeekReview.findStoryRead, true);
  assert.deepEqual(restored.weekRecords.at(-1).findStory, entry);
  assert.equal(restored.storyTags.filter(t => t === "treasure:page:letters-open").length, 1);
  assert.equal(restored.playerStats.san, stats.san);
});

test("实际周结算按路线区分维持常规课与语文专项，拿到作文或休息都不算读过第一页", () => {
  for (const [returned, id, opens] of [
    [false, "regular-study", true], [false, "recovery", false],
    [true, "regular-study", false], [true, "regular-focus-1", false], [true, "regular-focus-0", true],
  ]) {
    const action = [...weeklyActions, ...subjectActions].find(a => a.id === id);
    const r = summer("essays", returned, view => view().addAction(action));
    assert.equal(r().regularSchoolOnly, returned);
    assert.ok(r().schedule.some(a => a.id === id));
    r().settleWeek();
    const v = r();
    assert.equal(v.storyTags.includes("treasure:page:essays-pen"), opens, id);
    assert.equal(!!v.pendingWeekReview.findStory, opens, id);
    if (opens) {
      assert.equal(v.pendingWeekReview.findStory.title, "这人作文写得真漂亮啊");
      popup(v)();
    }
    assert.ok(!r().storyTags.includes("treasure:poetry"));
    assert.equal(r().unlockedAchievements["desk-narcissus"], undefined);
  }
});

test("维持计划逐周停下，读完《幻肢痛》收起来才解锁纳西索斯", () => {
  const id = "desk-narcissus";
  assert.deepEqual(popupAchievements.filter(a => a.id === id).map(a => a.title), ["纳西索斯"]);
  const titles = ["这人作文写得真漂亮啊", "《幻肢痛》"];
  const r = summer("essays", true, view => view().addAction(subjectActions[0]));
  assert.ok(r().schedule.some(a => a.id === "recovery"));
  const week = r().week;
  assert.equal(r().planBlock, "");
  r().startPlan("maintain");
  for (const [i, title] of titles.entries()) {
    const v = r();
    assert.equal(v.week, week + i + 1);
    assert.equal(v.runningPlan?.mode, "maintain");
    assert.ok(v.waitingForStory);
    assert.equal(v.pendingWeekReview.findStory.title, title);
    const close = popup(v);
    // The fixture drains all active plan timers on every render.
    assert.equal(r().week, v.week);
    assert.deepEqual(r().weekRecords.at(-1).findStory, v.pendingWeekReview.findStory);
    assert.equal(v.unlockedAchievements[id], undefined);
    if (i === 0) assert.ok(!r().storyTags.includes("treasure:poetry"));
    else assert.ok(r().storyTags.includes("treasure:poetry"));
    close();
  }
  assert.ok(r().unlockedAchievements[id]);
  assert.equal(weeklyPopup(r()), null);
  assert.deepEqual(r().weekRecords.filter(w => w.findStory).map(w => w.findStory.title), titles);
});

test("停在诗页时读档不会偷领成就；收起后重读旧档不改获得时间", () => {
  const r = summer("essays", false, view => {
    view().setStoryTags([...view().storyTags, "treasure:page:essays-pen", "treasure:week:54"]);
  });
  r().settleWeek();
  assert.equal(r().pendingWeekReview.findStory.title, "《幻肢痛》");
  assert.equal(r().unlockedAchievements["desk-narcissus"], undefined);
  r().saveGame(false, 0);
  r().loadGame(false, 0);
  assert.equal(r().unlockedAchievements["desk-narcissus"], undefined);
  popup(r())();
  const earned = r().unlockedAchievements["desk-narcissus"];
  assert.ok(earned);
  r().loadGame(false, 0);
  popup(r())();
  assert.equal(r().unlockedAchievements["desk-narcissus"], earned);
});
