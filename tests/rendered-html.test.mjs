import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nationalParticipantCount } from "../app/national-rules.ts";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the biology olympiad simulator start screen", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>生竞人生｜生物竞赛生模拟器<\/title>/);
  assert.match(html, /选择你的起点/);
  assert.match(html, /竞赛教练之子/);
  assert.match(html, /中考状元/);
  assert.match(html, /世界种子/);
  assert.match(html, /<input[^>]+id="seed"[^>]+value=""/);
  assert.doesNotMatch(html, /BIO-527184/);
  assert.match(html, /生成档案/);
  assert.match(html, /生竞人生<\/button>[^]*?by Faustian<\/span>[^]*?感谢生竞幻想乡群友共创/);
  assert.match(html, /href="https:\/\/github\.com\/f45656193-cmyk\/Faust-Huang\/issues\/new"[^>]*>Bug 反馈与建议<\/a>/);
  assert.match(html, /HUMANITY BUILD · (?:<!-- -->)?1\.2\.1(?:<|$)/);
  assert.doesNotMatch(html, />剧情文本编辑器<\/button>|aria-label="开发者剧情文本编辑器"|1\.2\.1-dev/);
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
