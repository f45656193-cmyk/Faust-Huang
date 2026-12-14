import test from "node:test";
import assert from "node:assert/strict";
import { returnStoryCatalog, returnStoryEpilogue, returnStoryForWeek } from "../app/return-stories.ts";
import { regularReturnTag, regularReturnWeek, regularSchoolEvent, regularSchoolWeek } from "../app/regular-school.ts";
import { monthMonday } from "../app/school-calendar.ts";
import { buildFutureEpilogue } from "../app/future-epilogues.ts";

// 2026 年入学，分别在 2027/5/9、2028/5/14 联赛。周初是周一，周末才考试。
const start = monthMonday(2026, 7);
const calendar = { firstExamWeek: 44, secondSchoolWeek: 62, secondExamWeek: 97 };
const before = (since, ...tags) => ({ tags: ["已退赛", regularReturnTag(since), ...tags], resolved: [] });
const catalog = returnStoryCatalog();

function at(week, history, options = {}) {
  const monday = new Date(start);
  monday.setDate(monday.getDate() + (week - 1) * 7);
  const { term, inClass } = regularSchoolWeek(start, monday);
  return returnStoryForWeek({
    ...calendar, ...history, week, term, inClass,
    returningSince: regularReturnWeek(history.tags), roll: () => 0, ...options,
  });
}

function choose(history, event, index) {
  const [tag] = event.choices[index].effects.tags;
  return {
    tags: [...history.tags, tag, `tag-week:${tag}:${event.trigger.earliestWeek}`],
    resolved: [...history.resolved, event.id],
  };
}

const openings = [
  ["keyring", 18, before(16, "拒绝临时停课")],
  ["recite", 39, before(37, "临时停课")],
  ["ticket", 52, before(50, "第1次省赛-省一等奖")],
  ["uniform", 66, before(64, "临时停课", "推迟正式停课", "第1次省赛-省一等奖")],
  ["record", 74, before(72, "统一停课")],
  ["portrait", 103, before(102, "第2次省赛-省二等奖", "第2次省赛-最终名单确认")],
  ["alarm", 103, before(102, "第2次省赛-未获奖")],
  ["books", 99, before(98, "第1次省赛-进入省队", "第2次省赛-队伍住宿")],
];

test("按离队日选故事，不拿上一届的停课或成绩替代本届记录", () => {
  for (const [key, week, history] of openings) {
    const event = at(week, history);
    assert.equal(event?.id, `return-story-${key}`);
    assert.deepEqual(at(week, history), event);
    assert.equal(at(week, history, { roll: () => 1 }), null);
    assert.equal(at(week + 1, history, { resolved: [event.id] }), null);
  }
  assert.equal(at(46, before(45, "第1次省赛-考前熬夜")), null);
  assert.equal(at(47, before(45, "第1次省赛-考前熬夜")).id, "return-story-books");
  assert.equal(at(47, before(45, "第1次省赛后-准备退赛")).id, "return-story-ticket");
  assert.equal(at(99, before(98, "第1次省赛-省一等奖", "第2次省赛-接受评议稿")).id, "return-story-alarm");
  assert.equal(at(69, before(67, "正式停课")).id, "return-story-record");
  assert.equal(at(63, before(61, "第1次省赛-未获奖")).id, "return-story-ticket");
  assert.equal(at(100, before(96, "统一停课")).id, "return-story-record");
  assert.equal(at(104, before(102, "第2次省赛-省三等奖")).id, "return-story-portrait");
});

test("仍在备赛、缺少退赛周、越过触发窗口及放假期间都不补发课堂故事", () => {
  for (const tags of [[], ["已退赛"], ["regular-return-week:NaN"]]) assert.equal(at(18, { tags, resolved: [] }), null);
  for (const since of [0, -1, 18, 30, 2.5, NaN, Infinity]) assert.equal(at(18, before(16), { returningSince: since }), null);
  assert.equal(at(18, before(4)), null);
  assert.equal(at(30, before(26)), null);
  assert.equal(at(32, before(26)).id, "return-story-keyring");
  assert.equal(at(19, before(16), { term: 5 }), null);
  assert.equal(at(107, before(105, "第2次省赛-省一等奖")).id, "return-story-portrait");
  const history = before(14);
  const desk = regularSchoolEvent({ ...history, inClass: true, week: 14, term: 1, returningSince: 14, recentSchoolExam: false, draw: 0 });
  assert.equal(desk.id, "school-life-return-desk");
  assert.equal(at(14, history), null);
  assert.equal(at(15, history), null);
  assert.equal(at(16, history, { resolved: [desk.id] }).id, "return-story-keyring");
});

test("等到真的放假或次年联赛结束，开场不挤掉其他阶段，缺失日期不补演", () => {
  const after = (history, week, index) => choose(history, at(week, history), index);
  const map = after(before(49, "第1次省赛-最终名单确认"), 52, 0);
  for (const week of [53, 55, 85, 97, 100]) assert.equal(at(week, map), null);
  assert.equal(at(98, map).id, "return-story-noodles");
  assert.equal(at(99, map).id, "return-story-noodles");
  assert.equal(at(98, after(before(49, "第1次省赛-最终名单确认"), 52, 1)), null);
  const tape = after(before(73, "统一停课"), 76, 1);
  for (const week of [77, 79, 80, 85]) assert.equal(at(week, tape), null);
  assert.equal(at(81, tape).id, "return-story-london");
  assert.equal(at(81, after(before(73, "统一停课"), 76, 0)), null);
  const key = after(before(16), 18, 0);
  for (const week of [18, 19, 20, 32]) assert.equal(at(week, key), null);
  assert.equal(at(21, key).id, "return-story-corn");
  assert.equal(at(21, { ...key, tags: key.tags.slice(0, -1) }), null);
  assert.equal(at(21, { ...key, tags: key.tags.filter(tag => !tag.startsWith("return-story:")) }), null);
  assert.equal(at(21, key, { resolved: [...key.resolved, "return-story-corn"] }), null);
  const lunch = after(before(16, "rival-a-退赛后保持联系"), 18, 1);
  assert.equal(at(21, lunch).id, "return-story-lunch");
  assert.equal(at(21, after(before(16, "目睹队友退赛"), 18, 1)), null);
  assert.equal(at(21, after(before(16, "tag-week:rival-a-退赛后保持联系:10"), 18, 1)), null);
});

test("逐条走完所有选择，核对归档、后日谈和每局至多两段", () => {
  const seen = new Set();
  const echoes = new Set();
  assert.deepEqual(returnStoryEpilogue([]), []);
  for (const [key, initialWeek, history] of openings) {
    for (const choice of [0, 1]) {
      const state = { ...history, tags: [...history.tags, "rival-a-退赛后保持联系"] };
      const opening = at(initialWeek, state);
      seen.add(opening.id);
      const selected = choose(state, opening, choice);
      const [echo] = returnStoryEpilogue(selected.tags);
      assert.ok(echo, key);
      echoes.add(echo);
      for (let week = initialWeek + 1; week < 114; week++) {
        const next = at(week, selected);
        if (!next) continue;
        assert.ok(!selected.resolved.includes(next.id));
        assert.ok(week >= initialWeek + 3);
        seen.add(next.id);
        for (const index of [0, 1]) {
          const finished = choose(selected, next, index);
          const tail = returnStoryEpilogue(finished.tags);
          assert.equal(tail.length, 1);
          assert.notEqual(tail[0], echo);
          echoes.add(tail[0]);
          for (let later = week + 1; later < 114; later++) assert.equal(at(later, finished), null);
        }
        break;
      }
    }
  }
  assert.equal(seen.size, catalog.length);
  assert.equal(echoes.size, catalog.flatMap(event => event.choices).length);
  for (const event of catalog) {
    assert.ok(seen.has(event.id));
    assert.equal(event.archive.category, "常规校园");
    assert.equal(event.archive.group, "退赛回班");
    assert.ok(event.archive.timingNote);
    assert.ok(event.lowSanOptional && event.concealConsequences);
    for (const choice of event.choices) {
      assert.equal(choice.preview, "");
      assert.ok(choice.title && choice.result);
      assert.ok(Object.keys(choice.effects).every(key => ["academics", "social", "san", "mindset", "tags"].includes(key)));
    }
  }
});

test("存档重载后，一年后的回信只在真实后日谈里出现一次，取代旧地图", () => {
  const player = {
    name: "测试", seed: "RETURN", routeLabel: "常规", originId: "ordinary", school: "学校", major: "中文",
    retired: true, retiredWeek: 49, academics: 500, reasoning: 44, biologyMastery: 25, experiment: 10, social: 39,
    mindset: 60, san: 70, familySupport: 55, medalTier: "无", nationalRank: null,
  };
  const state = before(49, "第1次省赛-省二等奖");
  const saved = JSON.parse(JSON.stringify(choose(state, at(52, state), 0)));
  const later = choose(saved, at(98, saved), 0);
  const [early] = returnStoryEpilogue(saved.tags);
  const [late] = returnStoryEpilogue(later.tags);
  const oldEnding = buildFutureEpilogue({ ...player, lifeTags: saved.tags }).paragraphs;
  const ending = buildFutureEpilogue({ ...player, lifeTags: later.tags }).paragraphs;
  assert.ok(oldEnding.includes(early) && !oldEnding.includes(late));
  assert.equal(ending.filter(line => line === late).length, 1);
  assert.ok(!ending.includes(early));
});
