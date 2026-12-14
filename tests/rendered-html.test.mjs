import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nationalParticipantCount } from "../app/national-rules.ts";

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createRequire } from "node:module";
import { join } from "node:path";
import { loadGameEngine } from "./load-game-engine.mjs";

test("server-renders the biology olympiad simulator start screen", () => {
  const game = loadGameEngine();
  const compiled = name => createRequire(import.meta.url)(join(game.testBuildRoot, "app", name + ".js"));
  const { default: Layout, metadata } = compiled("layout");
  const html = renderToString(createElement(Layout, null,
    createElement("title", null, metadata.title), createElement(compiled("page").default)));
  assert.match(html, /<title>生竞人生｜生物竞赛生模拟器<\/title>/);
  assert.match(html, /选择你的起点/);
  assert.match(html, /竞赛教练之女/);
  assert.match(html, /中考状元/);
  assert.match(html, /世界种子/);
  assert.match(html, /<input[^>]+id="seed"[^>]+value=""/);
  assert.doesNotMatch(html, /BIO-527184/);
  assert.match(html, /生成档案/);
  assert.match(html, /生竞人生<\/button>[^]*?by Faustian<\/span>[^]*?感谢生竞幻想乡群友共创/);
  assert.match(html, /href="https:\/\/github\.com\/f45656193-cmyk\/Faust-Huang\/issues\/new"[^>]*>Bug 反馈与建议<\/a>/);
  assert.match(html, /HUMANITY BUILD · (?:<!-- -->)?1\.4\.0(?:<|$)/);
  assert.doesNotMatch(html, />剧情文本编辑器<\/button>|aria-label="开发者剧情文本编辑器"|\d+\.\d+\.\d+-dev/);
});

test("keeps the ten-slot save archive and competition systems in source", async () => {
  const [page, data, postCareer, nationalRules, postEndingText] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/game-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/post-career.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/national-rules.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/post-ending-text.ts", import.meta.url), "utf8"),
  ]);

  assert.match(page, /Array\.from\(\{ length: 10 \}/);
  assert.match(page, /存档柜/);
  assert.match(page, /自动续玩档/);
  assert.match(page, /simulateProvincialExam/);
  assert.match(page, /simulateNationalExam/);
  assert.equal(nationalParticipantCount(0), 580);
  assert.equal(nationalParticipantCount(40), 620);
  assert.match(page, /experimentModules/);
  assert.match(page, /slackDependence/);
  assert.match(page, /achievementDefinitions/);
  assert.match(page, /废墟图书馆/);
  assert.match(page, /肖申克的救赎/);
  assert.match(data, /experimentModule/);
  assert.match(postCareer, /普通强基/);
  assert.match(postCareer, /国家集训队保送/);
  assert.match(nationalRules, /NATIONAL_GOLD_CUTOFF = 150/);
  assert.match(nationalRules, /NATIONAL_SILVER_CUTOFF = 410/);
  assert.match(postEndingText, /国际生物学竞赛/);
  assert.match(postCareer, /休学结局/);
  assert.match(postCareer, /退学结局/);
});
