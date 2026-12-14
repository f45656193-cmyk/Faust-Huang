import assert from "node:assert/strict";
import test from "node:test";
import { textbooks, weeklyActions } from "../app/game-data.ts";
import { regularSchoolActions } from "../app/regular-school.ts";
import { subjectActions } from "../app/school-study.ts";
import { advancePostCareer, createPostCareer, getPostScene, normalizePostCareerSave } from "../app/post-career.ts";
import { carryHome, enterRoom, treasureBoard, treasureEvent, treasureTag } from "../app/treasure.ts";
import { readingShelf } from "../app/treasure-books.ts";
import { court, crossings } from "../app/treasure-links.ts";
import { curios, deskEcho, faustRehearsal, readToLastSheet, treasureMoment, treasurePageCatalog } from "../app/treasure-stories.ts";

const catalog = treasurePageCatalog();
const items = { ...curios, ...readingShelf };
const home = { campus: false, inClass: false };
const slack = ["slack-off"], rest = ["recovery"], study = ["regular-study"];
const lecture = textbooks.find(book => book.id === "zoology").id + "-lecture";
const entomology = ["supplementary-entomology-browse", "supplementary-entomology-research"];
const focus = subjectActions.map(a => a.id);
const actions = new Set([...weeklyActions, ...regularSchoolActions].map(a => a.id).concat(lecture, entomology, focus));
const page = key => "treasure:page:" + key;
const found = key => treasureTag + key;

function week(tags, n, ids = [], overrides = {}) {
  for (const id of ids) assert.ok(actions.has(id), id);
  return { tags, week: n, campus: true, inClass: true, actions: ids, resultsOut: false,
    study: ids.includes("regular-study") || ids.includes(lecture) || ids.some(id => entomology.includes(id) || focus.includes(id)),
    entomology: ids.some(id => entomology.includes(id)), ...overrides };
}

// Each trial opens only one desk. Do not populate a fictional room with the desired item.
test("新教室确实能带回全部故事物品，没翻到的物品不发奖励，第二年不重放同一本书", () => {
  const bell = treasureEvent(1).choices.find(c => c.id.endsWith("-bell"));
  const seen = new Set();
  for (let i = 0; i < 128 && seen.size < Object.keys(items).length; i++) {
    const seed = "shelf-" + i;
    const hunt = enterRoom(seed, bell.id, []);
    const initial = treasureBoard(seed, hunt);
    assert.deepEqual(carryHome(bell, seed, hunt).effects.tags, []);
    for (const [index, desk] of initial.desks.entries()) {
      if (desk.status !== "covered") continue;
      const opened = { ...hunt, searched: [index] };
      const board = treasureBoard(seed, opened);
      const [item] = board.found;
      if (!items[item] || seen.has(item)) continue;
      seen.add(item);
      assert.equal(board.note, items[item].text);
      assert.deepEqual(board.finds, [items[item].name]);
      assert.deepEqual(treasureBoard(seed, JSON.parse(JSON.stringify(opened))), board);
      const { effects } = carryHome(bell, seed, opened);
      assert.deepEqual(effects, { tags: [found(item)] });
      const next = enterRoom(seed, treasureEvent(2).choices[1].id, effects.tags);
      assert.ok(!next.contents.includes(item), item);
    }
  }
  assert.deepEqual(seen, new Set(Object.keys(items)));
});

// Use actual action IDs and carry forward the exact tags that weekly settlement receives.
function follow(item, steps, start = 50) {
  let tags = [found(item)];
  for (const [index, [key, ids, flags]] of steps.entries()) {
    const w = week(tags, start + index, ids, flags);
    const event = catalog.find(e => e.id === "treasure-page-" + key);
    const moment = treasureMoment(w);
    assert.equal(moment?.item, item, key);
    assert.equal(moment.title, event.title);
    assert.equal(moment.result, event.body.join("\n"));
    assert.ok(moment.effects.tags.includes(page(key)), key);
    assert.equal(treasureMoment({ ...w, tags: [found("dictionary"), ...tags.slice(1)] }), undefined, key);
    tags = JSON.parse(JSON.stringify([...tags, ...moment.effects.tags]));
    assert.equal(treasureMoment({ ...w, tags }), undefined, key + " 同周重结算");
  }
  for (const [, ids, flags] of steps) assert.equal(treasureMoment(week(tags, start + 10, ids, flags)), undefined, item);
  return tags;
}

test("情书先开盒再决定传阅或收起；两个结局互斥，同周同时满足也只走一步", () => {
  for (const id of ["peer-time", "regular-walk-together"]) {
    const item = [found("letters")];
    assert.equal(treasureMoment(week(item, 49, [id, ...rest])), undefined);
    const first = follow("letters", [["letters-open", [...slack, id, ...rest]], ["letters-pass", [id]]]);
    assert.ok(first.includes("treasure:gone:letters"));
    assert.equal(treasureMoment(week(first, 62, rest)), undefined);
    const kept = follow("letters", [["letters-open", slack], ["letters-away", rest, home]]);
    assert.ok(!kept.includes("treasure:gone:letters"));
    assert.equal(treasureMoment(week(kept, 62, [id])), undefined);
  }
});

test("在校插曲要符合场合，没上课、没放榜或没看教材不能靠碰巧在场跳到下一幕", () => {
  const school = [
    ["confession", slack], ["usb", slack], ["photo", ["peer-time"]], ["form", []],
  ];
  for (const [item, ids] of school) {
    for (const flag of [{ campus: false }, { inClass: false }]) {
      assert.equal(treasureMoment(week([found(item)], 49, ids, { resultsOut: true, ...flag })), undefined, item);
    }
  }
  assert.equal(treasureMoment(week([found("confession")], 49, study)), undefined);
  assert.equal(treasureMoment(week([found("usb")], 49, rest)), undefined);
  assert.equal(treasureMoment(week([found("photo")], 49, ["family-time"])), undefined);
  assert.equal(treasureMoment(week([found("form")], 49)), undefined);
  assert.equal(treasureMoment(week([found("butterfly")], 49, [...study, ...rest])), undefined);
  follow("confession", [["confession-name", slack], ["confession-class", study]]);
  follow("usb", [["usb-play", slack], ["usb-curtain", []]]);
  assert.equal(treasureMoment(week([found("butterfly")], 49, [lecture])), undefined);
  for (const action of entomology) {
    follow("butterfly", [["butterfly-look", [action]], ["butterfly-away", rest]]);
  }
  const photo = follow("photo", [["photo-circle", ["regular-walk-together"]], ["photo-taken", []]]);
  const form = follow("form", [["form-name", [], { resultsOut: true }]]);
  assert.ok(photo.includes("treasure:gone:photo"));
  assert.ok(form.includes("treasure:gone:form"));
});

test("八本书只能在拿到后用摸鱼或休息读一次，编辑器改文不改收益", () => {
  const rewards = { kite: "academics", stripes: "academics", dream: "reasoning", sapiens: "reasoning",
    chang: "mindset", city: "san", moon: "mindset", star: "san" };
  assert.deepEqual(new Set(Object.keys(readingShelf)), new Set(Object.keys(rewards)));
  const pageCount = 24 + court.length + crossings.length;
  assert.equal(new Set(catalog.map(e => e.id)).size, pageCount);
  assert.equal(catalog.length, pageCount);
  for (const [item, stat] of Object.entries(rewards)) {
    const tags = [found(item)];
    assert.equal(treasureMoment(week(tags, 50, study)), undefined);
    for (const ids of [slack, rest]) {
      const w = week(tags, 50, ids, home);
      const m = treasureMoment(w);
      assert.equal(m.title, readingShelf[item].readTitle);
      assert.equal(m.result, readingShelf[item].read);
      assert.equal(m.effects[stat], { academics: 0.5, reasoning: 0.3, mindset: 1, san: 1 }[stat]);
      const edited = treasureMoment(w, e => ({ ...e, title: "新标题", body: ["改稿", "第二段"] }));
      assert.deepEqual(edited, { ...m, title: "新标题", result: "改稿\n第二段" });
      const done = follow(item, [["book-" + item, ids, home]]);
      assert.equal(treasureMoment(week(done, 51, [...rest, ...slack])), undefined);
    }
  }
  assert.equal(treasureMoment(week([], 50, rest)), undefined);
  const both = [found("kite"), found("moon")];
  const first = treasureMoment(week(both, 50, rest));
  const tags = [...both, ...first.effects.tags];
  assert.equal(treasureMoment(week(tags, 50, slack)), undefined);
  assert.notEqual(treasureMoment(week(tags, 51, slack)).item, first.item);
});

test("作文首篇：竞赛线维持常规课，回班后只认语文专项；同周休息不连跳两页", () => {
  const tags = [found("essays")];
  for (const flags of [{}, { regularSchoolOnly: false }, { regularSchoolOnly: true }]) {
    const allowed = flags.regularSchoolOnly ? "regular-focus-0" : "regular-study";
    for (const id of [undefined, ...study, ...focus, lecture, ...entomology]) {
      if (id === allowed) continue;
      const ids = id ? [id, ...rest, ...slack] : [...rest, ...slack];
      assert.equal(treasureMoment(week(tags, 50, ids, flags)), undefined, allowed + " / " + id);
    }
    const opened = treasureMoment(week(tags, 50, [allowed, ...rest], flags));
    assert.equal(opened.title, "这人作文写得真漂亮啊");
    assert.ok(opened.effects.tags.includes(page("essays-pen")));
    assert.ok(!opened.effects.tags.includes("treasure:poetry"));
    assert.deepEqual(deskEcho(opened.effects.tags), []);
    const partial = [...tags, ...opened.effects.tags];
    assert.equal(treasureMoment(week(partial, 50, slack, flags)), undefined);
    assert.equal(treasureMoment(week(partial, 51, [allowed], flags)), undefined);
    for (const ids of [rest, slack]) {
      const second = treasureMoment(week(partial, 52, ids, flags));
      assert.equal(second.title, "《幻肢痛》");
      assert.match(second.result.trimEnd(), /我以后一定会成为伟大的诗人！[」”]?$/u);
      assert.ok(second.effects.tags.includes(page("essays-poet")));
      assert.ok(second.effects.tags.includes("treasure:poetry"));
      assert.equal(treasureMoment(week([...partial, ...second.effects.tags], 53, [allowed, ...ids], flags)), undefined);
    }
  }
  const acrossReturn = follow("essays", [
    ["essays-pen", study, { regularSchoolOnly: false }],
    ["essays-poet", rest, { regularSchoolOnly: true }],
  ]);
  assert.equal(deskEcho(acrossReturn).length, 1);
  assert.ok(readToLastSheet(acrossReturn));
  for (const missing of [found("essays"), page("essays-pen"), page("essays-poet"), "treasure:poetry"]) {
    assert.equal(readToLastSheet(acrossReturn.filter(tag => tag !== missing)), false, missing);
  }
});

test("作文第二回才遇见诗人；浮士德第二回既得学习又得翻书，三种排戏选择各有后日谈", () => {
  const opened = treasureMoment(week([found("essays")], 50, study));
  const poetry = follow("essays", [["essays-pen", study], ["essays-poet", slack]]);
  assert.ok(poetry.includes("treasure:poetry"));
  const [poet] = deskEcho(poetry);
  assert.match(poet, /幻肢痛/);
  const manuscript = opened.result + treasureMoment(week([found("essays"), ...opened.effects.tags], 51, rest)).result;
  for (const motif of ["希腊", "建康", "显微镜", "水仙", "断臂", "我以后一定会成为伟大的诗人！"])
    assert.ok(manuscript.includes(motif));
  const first = treasureMoment(week([found("faust")], 50, slack));
  const partial = [found("faust"), ...first.effects.tags];
  assert.ok(!partial.includes("treasure:faust-reader"));
  for (const ids of [study, rest, slack]) assert.equal(treasureMoment(week(partial, 51, ids)), undefined);
  const read = follow("faust", [["faust-mark", slack], ["faust-margin", [...study, ...rest]]]);
  assert.ok(read.includes("treasure:faust-reader"));
  assert.deepEqual(deskEcho(read), []);
  const outcomes = { "desk-faust-play": /鼓了掌/, "desk-faust-river": /舞美/, "desk-faust-keep": /小说/ };
  assert.deepEqual(new Set(faustRehearsal.choices.map(c => c.id)), new Set(Object.keys(outcomes)));
  for (const [id, pattern] of Object.entries(outcomes)) {
    const [scene] = deskEcho(read, [id]);
    assert.match(scene, pattern);
    assert.deepEqual(deskEcho([...poetry, ...read], [id]), [poet, scene]);
  }
});

test("拿到、初读、续读分开判定，《浮士德》不替读者选择保送或专业", () => {
  const input = { originId: "county-school", seed: "reading", name: "小陈", retired: false, retiredWeek: 96,
    originAcademic: 88, academics: 608, reasoning: 78, biologyMastery: 64, experiment: 46, san: 80, mindset: 77,
    social: 66, familySupport: 64, coachFavor: 50, peerFavor: 60, nationalRank: 6, lifeTags: [found("faust")] };
  const opened = { ...input, lifeTags: [...input.lifeTags, page("faust-mark")] };
  const reader = { ...input, lifeTags: [...opened.lifeTags, "treasure:faust-reader"] };
  const stage = { ...createPostCareer(input), stage: "application" };
  const offered = getPostScene(stage, opened);
  assert.match(offered.lead, /梅菲斯特/);
  assert.doesNotMatch(getPostScene(stage, input).lead, /梅菲斯特/);
  assert.doesNotMatch(getPostScene({ ...stage, medalTier: "gold" }, reader).lead, /保送资格/);
  assert.deepEqual(offered.choices, getPostScene(stage, input).choices);
  assert.equal(advancePostCareer(stage, "apply-recommend-east", reader).applicationRoute, "recommendation");
  assert.equal(advancePostCareer(stage, "apply-regular", reader).applicationRoute, "regular");
  const form = { ...stage, stage: "admission", applicationRoute: "regular",
    gaokao: { total: 604, provinceRank: 16000, participants: 500000, subjects: {} } };
  const before = getPostScene(form, opened), after = getPostScene(form, reader);
  assert.doesNotMatch(before.lead, /长袍/);
  assert.match(after.lead, /长袍/);
  assert.deepEqual(before.form, after.form);
  assert.deepEqual(before.choices, after.choices);
  assert.doesNotMatch(getPostScene({ ...form, applicationRoute: "recommendation" }, reader).lead, /长袍/);
});

test("排戏不会挤掉一模；存读档后不能重选，直到普通批录取只出现选中的后日谈", () => {
  const input = {
    originId: "county-school", seed: "desk-play", name: "小陈", retired: true, retiredWeek: 10,
    regularSchoolCompleted: true, originAcademic: 88, academics: 608, reasoning: 78, biologyMastery: 64,
    experiment: 46, san: 89, mindset: 77, social: 66, familySupport: 64, coachFavor: 50, peerFavor: 60,
    nationalRank: null, lifeTags: [
      ...follow("faust", [["faust-mark", rest], ["faust-margin", [...study, ...slack]]]),
      ...follow("essays", [["essays-pen", ["regular-focus-0"], { regularSchoolOnly: true }],
        ["essays-poet", rest, { regularSchoolOnly: true }]], 55),
    ],
  };
  const stage = { ...createPostCareer(input), stage: "mock1" };
  const before = { ...input, lifeTags: [found("faust"), page("faust-mark")] };
  const rehearsal = getPostScene(stage, input);
  assert.equal(rehearsal.title, faustRehearsal.title);
  assert.notEqual(getPostScene(stage, before).title, rehearsal.title);
  assert.notEqual(getPostScene({ ...stage, san: 0 }, input).title, rehearsal.title);
  const endings = rehearsal.choices.map(c => deskEcho([], [c.id])[0]);
  for (const c of rehearsal.choices) {
    assert.equal(advancePostCareer(stage, c.id, before), stage);
    let state = normalizePostCareerSave(JSON.parse(JSON.stringify(advancePostCareer(stage, c.id, input))));
    assert.equal(state.stage, "mock1");
    assert.equal(getPostScene(state, input).title, getPostScene(stage, before).title);
    for (const stale of rehearsal.choices) assert.equal(advancePostCareer(state, stale.id, input), state);
    for (let n = 0; state.stage !== "ending" && n < 25; n++) {
      const choices = getPostScene(state, input).choices;
      const next = choices.find(a => a.id === "apply-regular") ?? choices[0];
      state = advancePostCareer(state, next.id, input);
    }
    assert.equal(state.stage, "ending");
    assert.ok(state.admission.admitted);
    const printed = state.ending.epilogueParagraphs;
    const [poem, chosen] = deskEcho(input.lifeTags, [c.id]);
    assert.deepEqual(printed.filter(p => endings.includes(p)), [chosen]);
    assert.equal(printed.filter(p => p === poem).length, 1);
  }
});
