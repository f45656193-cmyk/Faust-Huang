import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFutureEpilogue,
  futureRouteCatalog,
  futureRouteCount,
  lifeMemoryParagraphs,
} from "../app/future-epilogues.ts";

const base = {
  seed: "FUTURE-001",
  name: "林知夏",
  school: "之江大学",
  major: "生物工程（强基计划）",
  routeLabel: "竞赛破格强基",
  originId: "elite-school",
  retired: false,
  retiredWeek: 80,
  academics: 560,
  reasoning: 72,
  biologyMastery: 78,
  experiment: 70,
  social: 58,
  mindset: 63,
  san: 61,
  familySupport: 55,
  medalTier: "gold",
  nationalRank: 82,
  modules: [82, 76, 74, 80],
};

test("成年后日谈至少提供二十条互不重复的未来路线", () => {
  assert(futureRouteCount() >= 20);
  assert.equal(new Set(futureRouteCatalog.map((item) => item.id)).size, futureRouteCount());
});

test("后日谈覆盖大学、成年职业和更远生活，而非高中复盘", () => {
  const ending = buildFutureEpilogue(base);
  assert(ending.paragraphs.length >= 4);
  assert(ending.paragraphs.join("").length > 350);
  assert(ending.paragraphs.some((paragraph) => /大学|毕业|后来|多年/.test(paragraph)));
});

test("恋人与挚友经历会进入成年后日谈附章", () => {
  const romance = buildFutureEpilogue({
    ...base,
    relationships: [
      { name: "闻星回", route: "dating", bond: 70, trust: 62, conflict: 10 },
    ],
    fantasyJoined: true,
    fantasyChats: 18,
  });
  const text = romance.paragraphs.join("");
  assert.match(text, /闻星回/);
  assert.match(text, /幻想乡/);
});

test("休学和退学获得面向恢复与非传统路径的未来，而不是戛然而止", () => {
  const pause = buildFutureEpilogue({ ...base, abnormal: "pause", san: 8, mindset: 12 });
  const withdrawal = buildFutureEpilogue({ ...base, abnormal: "withdrawal" });
  assert.equal(pause.routeId, "ordinary-restart");
  assert.equal(withdrawal.routeId, "alternative-path");
  assert(pause.paragraphs.length >= 4);
  assert(withdrawal.paragraphs.length >= 4);
});

test("后日谈只回忆实际选择，不会凭道具或分手状态补造经历", () => {
  assert.deepEqual(lifeMemoryParagraphs(base), []);
  const memory = (choiceId) => ({ eventId: "keepsake-camera-developed-joined", week: 30, choiceId, tags: [] });
  const shared = lifeMemoryParagraphs({ ...base, lifeMemories: [memory("camera-developed-share")] }).join("");
  const kept = lifeMemoryParagraphs({ ...base, lifeMemories: [memory("camera-developed-keep")] }).join("");
  assert.match(shared, /发给过队友/);
  assert.match(kept, /只留给自己/);
  assert.notEqual(shared, kept);
  const ending = buildFutureEpilogue({ ...base, relationships: [{ name: "旧友", route: "broken-up", bond: 10, trust: 10, conflict: 80 }] });
  assert.doesNotMatch(ending.paragraphs.join(""), /有过一次平静的重逢/);
});

test("普通结束不会自动编造休学退学或治疗经历", () => {
  for (let index = 0; index < 100; index++) {
    const ending = buildFutureEpilogue({ ...base, seed: `LOW-${index}`, san: 0, mindset: 5 });
    assert.ok(!["ordinary-restart", "alternative-path"].includes(ending.routeId));
  }
});

test("休学退学后仍可回忆实际选择与亲友，不套用大学报到和期末故事", () => {
  const personalityKeys = ["reserved", "warm", "competitive", "playful", "curious"];
  for (const abnormal of ["pause", "withdrawal"]) {
    const scenes = new Set();
    for (const personalityKey of personalityKeys) {
      const result = buildFutureEpilogue({
        ...base, abnormal, fantasyJoined: true, fantasyChats: 8,
        retired: true, retiredWeek: 15, internationalMedal: "金牌",
        relationships: [{ name: "换名后的同学", route: "dating", bond: 78, trust: 70, conflict: 5, personalityKey }],
        lifeMemories: [
          { eventId: "keepsake-camera-developed-joined", week: 30, choiceId: "camera-developed-share", tags: [] },
          { eventId: "keepsake-letter-open-future", week: 101, choiceId: "letter-future-reply", tags: [] },
        ],
        postHistory: ["保送后自愿回班参加高考体验。", "普通强基止步笔试。"],
      });
      const text = result.paragraphs.join("");
      assert.match(text, /换名后的同学.*生竞幻想乡.*发给过队友.*回过信的纸/);
      assert.doesNotMatch(text, /大学|报到|宿舍|期末|国际赛/);
      scenes.add(result.paragraphs.find((paragraph) => paragraph.startsWith("换名后的同学")));
    }
    assert.equal(scenes.size, 5);
    const done = buildFutureEpilogue({ ...base, abnormal, afterGaokao: true });
    const before = buildFutureEpilogue({ ...base, abnormal, afterGaokao: false });
    assert.notEqual(done.paragraphs[0], before.paragraphs[0]);
  }
});

test("强基落选回忆只接真实选择，旧档没有选择记录时不代填细节", () => {
  const source = { ...base, postHistory: ["清北层级破格申请止步笔试。"] };
  const paragraph = (strongSetbackChoice) => buildFutureEpilogue({ ...source, strongSetbackChoice })
    .paragraphs.find((line) => line.includes("没能进入面试的"));
  assert.match(paragraph("strong-setback-review"), /复试线/);
  assert.match(paragraph("strong-setback-peer"), /店名/);
  assert.match(paragraph("strong-setback-leave"), /普通志愿名单/);
  assert.doesNotMatch(paragraph(undefined), /复试线|店名|车站|普通志愿名单/);
  assert(!buildFutureEpilogue(base).paragraphs.some((line) => /国际赛/.test(line)));
});

test("后日谈区分国家队落选、入选未参赛以及已参加国际赛", () => {
  const read = (extra) => buildFutureEpilogue({ ...base, ...extra }).paragraphs.join("");
  assert.match(read({ nationalTeamSelected: false }), /国家队名单里没有你的名字/);
  assert.match(read({ nationalTeamSelected: true }), /选出国家队以后发来的第一张集合表/);
  assert.doesNotMatch(read({ nationalTeamSelected: true }), /国际赛/);
  assert.doesNotMatch(read({}), /国家队名单|选出国家队|国际赛/);
  const international = read({ nationalTeamSelected: true, internationalMedal: "铜牌" });
  assert.match(international, /国际赛的奖牌/);
  assert.doesNotMatch(international, /第一张集合表/);
});

test("课堂勘误的后日谈只接确实逐题核对过的选择", () => {
  const narrated = (choiceId) => buildFutureEpilogue({ ...base, lifeMemories: [{ eventId: "chain-classroom-09", choiceId, week: 51, tags: [] }] }).paragraphs.join("");
  assert.match(narrated("classroom-9-active"), /给这次的习题标上收到的时间/);
  assert.doesNotMatch(narrated("classroom-9-passive"), /给这次的习题标上收到的时间/);
});

test("五种恋人性格在大学后仍有各自的对话，强基落选需要实际历史", () => {
  const texts = ["reserved", "warm", "competitive", "playful", "curious"].map((personalityKey) => {
    const ending = buildFutureEpilogue({ ...base, relationships: [{ name: "闻星回", route: "dating", bond: 70, trust: 62, conflict: 10, personalityKey }] });
    return ending.paragraphs.find((paragraph) => paragraph.includes("闻星回"));
  });
  assert.equal(new Set(texts).size, 5);
  assert.ok(texts.every(Boolean));
  const failed = buildFutureEpilogue({ ...base, postHistory: ["普通强基止步笔试。"] }).paragraphs.join("");
  const ordinary = buildFutureEpilogue(base).paragraphs.join("");
  assert.match(failed, /没能进入面试的强基笔试/);
  assert.doesNotMatch(ordinary, /没能进入面试的强基笔试/);
});

