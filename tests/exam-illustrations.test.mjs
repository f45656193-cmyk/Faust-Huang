import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadGameEngine } from "./load-game-engine.mjs";
import { strayStories } from "../app/stray-stories.ts";
import { createPostCareer, advancePostCareer, getPostScene } from "../app/post-career.ts";

const game = loadGameEngine();
const built = file => createRequire(import.meta.url)(join(game.testBuildRoot, "app", file + ".js"));
const { CampusArt, illustrationFor } = built("campus-art");
const { OriginPortrait, originTitle } = built("origin-portrait");
const { NationalRanking, rankingWaitMs } = built("national-ranking");

function verifyFile(name) {
  const bytes = readFileSync("public/" + name + ".webp");
  assert.equal(bytes.subarray(0, 4).toString(), "RIFF", name);
  assert.equal(bytes.subarray(8, 12).toString(), "WEBP", name);
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, name);
}

test("两届国赛的酒店、礼堂、实验考场分开，名单公布不算进了实验室", () => {
  for (const year of [1, 2]) {
    for (const [stage, file] of Object.entries({
      eve: "exam-hotel", opening: "national-hall", "theory-night": "exam-hotel", "list-revision": "exam-hotel",
      "experiment-day": "national-practical", "rest-day": "exam-hotel", award: "national-hall",
    })) {
      assert.equal(illustrationFor("national-" + year + "-" + stage, "实验考试"), file);
      verifyFile(file);
    }
    assert.equal(illustrationFor("provincial-" + year + "-hotel", "入住"), "exam-hotel");
    assert.equal(illustrationFor("provincial-" + year + "-official-result", ""), "league-exam");
  }
  for (const file of ["league-exam", "national-theory", "date-female", "date-male", "message-female", "message-male", "kiosk-male", "kiosk-female"]) verifyFile(file);
  assert.ok(rankingWaitMs >= 4000 && rankingWaitMs <= 6000);
  const wait = renderToStaticMarkup(createElement(NationalRanking, null, "全国第 17 名 · 金牌"));
  assert.match(wait, /正在统计排名/);
  assert.doesNotMatch(wait, /全国第|金牌/);
});

test("出身、称呼、四季与晚自习使用同一个主角，群像不随性别翻转", () => {
  for (const gender of ["male", "female"]) {
    for (const origin of game.origins) {
      const name = "origin-" + origin.id + "-" + gender;
      assert.ok(renderToStaticMarkup(createElement(OriginPortrait, { id: origin.id, gender })).includes(name + ".webp"));
      verifyFile(name);
      if (origin.id === "coach-family") assert.equal(originTitle(origin, gender), gender === "male" ? "竞赛教练之子" : "竞赛教练之女");
    }
    for (const scene of ["review-spring","review-summer","review-autumn","review-winter","late-study","rivals-board"]) {
      const name = scene.startsWith("review-") && gender === "male" ? scene + "-male"
        : scene === "late-study" && gender === "female" ? "late-study-female" : scene;
      const markup = renderToStaticMarkup(createElement(CampusArt, { scene, playerGender: gender }));
      assert.ok(markup.includes(name + ".webp"));
      verifyFile(name);
    }
  }
});

test("七场奇遇不按标题猜场地，词条后续沿用自己的现场", () => {
  const expected = { sunday:"lost-sunday", rush:"pillow-words", focus:"paper-moth", tide:"waterline", duty:"broadcast-room", bus:"last-bus", ninth:"late-study" };
  for (const event of strayStories) {
    const file = illustrationFor(event.id, "食堂");
    assert.equal(file, expected[event.id.slice("challenge-stray-".length)]);
    verifyFile(file);
  }
  assert.equal(illustrationFor("challenge-bus-duty-borrow-lost",""),"broadcast-room");
  assert.equal(illustrationFor("challenge-borrow-reply",""),"borrowed-pages");
});

test("实验启蒙前有道具也不能提前触发实验课", () => {
  for (const id of ["origin-county-missing-resource", "item-slide-box-discovery", "keepsake-labels-field-note"]) {
    const other = game.weeklyEventIds().filter(key => key !== id);
    const draw = (experimentUnlocked, i) => game.findWeeklyEvent(33, { experimentUnlocked, san: 65, social: 70, peerFavor: 60 },
      "class-" + i, other, ["origin:county-school","shop:slide-box","shop:specimen-labels"], {}, false, [], [])?.id;
    const seeds = Array.from({ length: 30 }, (_, i) => i);
    assert.ok(seeds.every(i => draw(false, i) !== id), id);
    assert.ok(seeds.some(i => draw(true, i) === id), id);
    assert.equal(illustrationFor(id, ""), "biology-class");
  }
  verifyFile("biology-class");
});

test("高考前夜、考点、查分用三张图，健康暂停优先于日期", () => {
  const input = { seed: "exam-art", name: "林溪", originId: "elite-school", originAcademic: 80, retiredWeek: 105,
    retired: false, academics: 430, san: 71, mindset: 65, biologyMastery: 74, nationalRank: null, familyProfileKey: "longterm" };
  let state = { ...createPostCareer(input), stage: "gaokao-eve", applicationRoute: "regular" };
  for (const file of ["gaokao-eve","gaokao-gate","gaokao-release"]) {
    const scene = getPostScene(state, input);
    assert.equal(scene.illustration, file);
    assert.doesNotMatch(scene.kicker, /支线|编辑器/);
    assert.equal(getPostScene({ ...state, san: 0 }, input).illustration, undefined);
    verifyFile(file);
    state = advancePostCareer(state, scene.choices[0].id, input);
  }
});
