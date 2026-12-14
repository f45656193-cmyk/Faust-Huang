import assert from "node:assert/strict";
import test from "node:test";
import { earlyPlanCatalog, homeCatalog, homeForWeek, horizon } from "../app/home-scenes.ts";
import { revisitWhy, whyCatalog, whyMemory, whyQuestion } from "../app/why-biology.ts";
import { buildFutureEpilogue } from "../app/future-epilogues.ts";
import { fileUK, receiveReplies } from "../app/other-campuses.ts";

const families = ["anxious", "results", "longterm", "open"];
const monthly = [{ week: 18, moments: [{ title: "十月月考", schoolScores: { 数学: 105 } }] }];
const midterm = [{ week: 18, moments: [{ title: "高一期中考试", schoolScores: { 数学: 115 } }] }];
const away = [{ offCampus: true }, { leave: true }, { inClass: false }];
const scorer = { origin: "top-scorer" };
const call = { actions: ["family-time"] };
const visit = (overrides = {}, family = "open", records = [], stats = {}) => homeForWeek({
  week: 20, origin: "county-school", firstSchoolWeek: 10, secondSchoolWeek: 62, secondExamWeek: 96,
  inClass: true, leave: false, returned: false, offCampus: false,
  tags: [], resolved: [], actions: [], roll: () => 0, ...overrides,
}, family, records, { familySupport: 60, san: 70, mindset: 65, ...stats });

function played(event, choice, week) {
  return {
    resolved: [event.id],
    tags: [...choice.effects.tags, "event-week:" + event.id + ":" + week],
  };
}

test("家长会只跟随实际参加过的近期月考或期中，回班生也能参加", () => {
  for (const records of [[], [{ week: 18 }], [{ week: 18, moments: [{ title: "期中考试" }] }],
    [{ week: 18, moments: [{ title: "机构模考" }] }]]) {
    assert.equal(visit({}, "results", records), null);
  }
  for (const blocked of [...away, { week: 23 }, { roll: () => 0.9 }]) {
    assert.equal(visit(blocked, "results", monthly), null);
  }
  assert.equal(visit({ returned: true }, "results", monthly).id, "home-results-meeting");
  assert.equal(visit({ returned: true }, "results", midterm).id, "home-results-meeting");
});

test("四种家庭的每个决定各自接续，至少隔两周，离校期间延后，回校后仅收尾一次", () => {
  const seen = new Set();
  for (const family of families) {
    const first = visit({}, family, monthly);
    seen.add(first.id);
    assert.equal(first.archive.order, 1);
    assert.equal(first.choices.length, 3);
    for (const choice of first.choices) {
      const memory = played(first, choice, 20);
      for (const delayed of [{ week: 21 }, { week: 22, roll: () => 0.99 },
        ...away.map(state => ({ week: 24, ...state })), { week: 24, tags: [memory.tags[0]] },
        { week: 24, tags: [memory.tags[1]] }]) {
        assert.equal(visit({ ...memory, ...delayed }, family), null);
      }
      const next = visit({ ...memory, week: 22 }, family);
      assert.equal(next.archive.order, 2);
      assert.equal(next.archive.group, first.archive.group);
      assert.equal(next.archive.variantLabel, choice.title);
      assert.equal(visit({ ...memory, week: 24, roll: () => 0.99, returned: true }, family).id, next.id);
      assert(!seen.has(next.id));
      seen.add(next.id);
      for (const reply of next.choices) {
        assert.equal(visit({
          week: 25, tags: [...memory.tags, ...reply.effects.tags], resolved: [...memory.resolved, next.id],
        }, family), null);
      }
    }
  }
  assert.deepEqual(seen, new Set(homeCatalog().filter(e => !e.id.includes("-talk-")).map(e => e.id)));
});

test("主动聊天按家庭支持与疲劳选话题，已聊过的内容不重播", () => {
  const reached = new Set();
  for (const family of families) {
    for (const blocked of away) assert.equal(visit({ ...call, ...blocked }, family), null);
    assert.equal(visit({ actions: ["recovery"] }, family), null);
    const daily = visit(call, family);
    const tired = visit(call, family, [], { san: 48 });
    const distant = visit(call, family, [], { san: 48, familySupport: 28 });
    assert.equal(visit({ ...call, returned: true }, family, [], { mindset: 40 }).id, tired.id);
    for (const [topic, event] of Object.entries({ plain: daily, tired, distant })) {
      assert.equal(event.archive.clusterKey, "home-talk-" + topic);
      assert.equal(event.archive.variantKey, family);
      reached.add(event.id);
    }
    assert.equal(visit({ ...call, resolved: [distant.id] }, family, [], { familySupport: 20 }).id, daily.id);
    assert.equal(visit({ ...call, resolved: [distant.id, daily.id] }, family, [], { familySupport: 20 }), null);
  }
  assert.deepEqual(reached, new Set(homeCatalog().filter(e => e.id.includes("-talk-")).map(e => e.id)));
});

test("数学办公室优先于家长会，仅高一在队的中考状元实考期中后可遇见", () => {
  const first = visit(scorer, "open", midterm);
  assert.equal(first.id, whyQuestion.id);
  for (const blocked of [...away, { returned: true }, { resolved: [first.id] },
    { origin: "elite-school" }, { week: 26 }, { week: 64 }]) {
    assert.notEqual(visit({ ...scorer, ...blocked }, "open", midterm)?.id, first.id);
  }
  for (const records of [monthly, [], [{ week: 18, moments: [{ title: "期中考试" }] }]]) {
    assert.notEqual(visit(scorer, "open", records)?.id, first.id);
  }
  assert.notEqual(visit({ ...scorer, week: 65 }, "open", [{ ...midterm[0], week: 63 }])?.id, first.id);
});

const ending = {
  seed: "WHY-01", name: "江一", originId: "top-scorer", school: "之江大学", major: "生物科学",
  routeLabel: "普通高考志愿", academics: 605, reasoning: 63, biologyMastery: 68, experiment: 40,
  social: 58, mindset: 55, san: 66, familySupport: 72, medalTier: "none", nationalRank: null,
  retired: true, retiredWeek: 40,
};

test("四种初答分别接回班、落选、国赛三种重问，只保留选过的回答和后日谈", () => {
  const routes = ["return", "miss", "national"];
  const scenes = new Set([whyQuestion.id]);
  const endings = new Set();
  assert.equal(whyQuestion.choices.length, 4);
  for (const path of routes) assert.equal(revisitWhy([], path), null);
  for (const initial of whyQuestion.choices) {
    const saved = played(whyQuestion, initial, 20);
    const back = { ...scorer, ...saved, returned: true, week: 23 };
    assert.equal(whyMemory(saved.tags), null);
    // Suppress unrelated random scenes here: a wealthy player can get a family planning visit instead.
    for (const blocked of [...away, { week: 22 }, { returned: false }, { origin: "wealthy-family", roll: () => 1 }]) {
      assert.equal(visit({ ...back, ...blocked }), null);
    }
    assert.equal(visit(back).id, revisitWhy(saved.tags, "return").id);
    for (const path of routes) {
      const next = revisitWhy(saved.tags, path);
      assert(!scenes.has(next.id));
      scenes.add(next.id);
      assert.equal(next.archive.order, 2);
      assert.equal(next.archive.group, whyQuestion.archive.group);
      assert.deepEqual(next.trigger.requiredTags, initial.effects.tags);
      assert(next.body.includes(initial.title));
      for (const answer of next.choices) {
        const lifeTags = [...saved.tags, ...answer.effects.tags];
        for (const other of routes) assert.equal(revisitWhy(lifeTags, other), null);
        assert.equal(visit({ ...back, tags: lifeTags }), null);
        const memory = whyMemory(lifeTags);
        assert(memory);
        endings.add(memory);
        const { paragraphs } = buildFutureEpilogue({ ...ending, lifeTags });
        assert.equal(paragraphs.filter(p => p === memory).length, 1);
      }
    }
  }
  assert.equal(endings.size, 8);
  assert.deepEqual(scenes, new Set(whyCatalog().map(e => e.id)));
  assert(!buildFutureEpilogue(ending).paragraphs.some(p => endings.has(p)));
});

test("复印室申请册只在高二校内出现，准备方向独立，跳过不留申请标签", () => {
  const eligible = { week: 65, returned: true };
  for (const blocked of [...away, { week: 62 }, { week: 94 }, { resolved: [horizon.id] }]) {
    assert.equal(visit({ ...eligible, ...blocked }), null);
  }
  assert.equal(visit({ ...eligible, roll: () => 0.3 }), null);
  assert.equal(visit({ ...eligible, origin: "wealthy-family" }), null);
  const tags = Object.fromEntries(visit(eligible).choices.map(c => [c.id, c.effects.tags ?? []]));
  assert.deepEqual(tags, {
    "horizon-writing": ["horizon:writing"], "horizon-aid": ["horizon:aid"],
    "horizon-talk": ["horizon:talk"], "horizon-skip": [],
  });

  // Same borderline applications, same draw; changing one preparation should not unlock all three.
  const state = {
    subjects: { 英语: 102, 生物: 70, 化学: 70 }, social: 50, biologyMastery: 50,
    gaokao: { total: 636, subjects: { 英语: 115 } },
    horizon: { applications: ["hk", "mo"], requestedAid: true, budget: 8 },
  };
  const trial = (key) => {
    const input = { originId: "elite-school", lifeTags: tags["horizon-" + key] };
    const uk = fileUK(input, state, "writing", () => 0.6);
    const { horizon: { replies: [hk, mo] } } =
      receiveReplies(state, input, k => k === "alumni" ? 0.3 : 0.5, "horizon-map");
    return { uk: uk.conditional, hk: hk.due !== undefined, mo: mo.due };
  };
  const skipped = trial("skip");
  assert.equal(skipped.uk, false);
  assert.equal(skipped.hk, false);
  assert.deepEqual(trial("writing"), { ...skipped, uk: true });
  assert.deepEqual(trial("talk"), { ...skipped, hk: true });
  assert(trial("aid").mo < skipped.mo);
  state.horizon.budget = 30;
  assert.equal(trial("aid").mo, trial("skip").mo);
});

test("富裕家庭由家人先提，高一的选择决定高二是否重逢，不再抽册子", () => {
  const home = { origin: "wealthy-family" };
  const scenes = new Set();
  for (const family of families) {
    for (const blocked of [...away, { week: 12 }, { roll: () => 0.99 }, { resolved: [horizon.id] }, { tags: ["horizon:talk"] }])
      assert.equal(visit({ ...home, ...blocked }, family), null);
    const start = visit(home, family);
    assert.equal(start.archive.variantKey, family);
    const agreed = { ...home, ...played(start, start.choices[0], 20) };
    assert.equal(visit({ ...agreed, week: 28 }, family), null);
    assert.equal(visit({ ...home, ...played(start, start.choices[1], 20), week: 65 }, family), null);
    assert.equal(visit({ ...home, week: 65 }, family), null);
    assert.equal(visit({ ...agreed, week: 65, offCampus: true }, family), null);
    const follow = visit({ ...agreed, week: 65, returned: true }, family);
    assert.equal(follow.archive.variantKey, family);
    assert.match(follow.choices[0].effects.tags[0], /^horizon:/);
    assert.equal(visit({ ...agreed, resolved: [start.id, follow.id], week: 70 }, family), null);
    scenes.add(start.id);
    scenes.add(follow.id);
  }
  assert.equal(scenes.size, 8);
  assert.deepEqual(new Set(earlyPlanCatalog().map(e => e.id)), scenes);
});

test("编辑器按分支区分文本，标题、结果齐备，选项不提前提示后果", () => {
  const scenes = [...homeCatalog(), ...whyCatalog(), horizon];
  assert.equal(new Set(scenes.map(e => e.id)).size, scenes.length);
  const variants = new Set();
  for (const scene of scenes) {
    const { category, group, order, timingNote, clusterKey, variantKey } = scene.archive;
    assert(category && group && order && timingNote, scene.id);
    const key = [category, group, clusterKey ?? scene.id, variantKey].join("/");
    assert(!variants.has(key), key);
    variants.add(key);
    assert(scene.concealConsequences && scene.title && scene.body.length);
    assert(scene.choices.length >= 2);
    assert.equal(new Set(scene.choices.map(c => c.id)).size, scene.choices.length);
    assert.equal(new Set(scene.choices.map(c => c.title)).size, scene.choices.length);
    for (const choice of scene.choices) {
      assert(choice.title && choice.result && !choice.preview, choice.id);
    }
  }
});
