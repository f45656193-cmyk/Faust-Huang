import test from "node:test";
import assert from "node:assert/strict";
import { keepsakeById } from "../app/keepsakes.ts";
import { buildFutureEpilogue } from "../app/future-epilogues.ts";

const ctx = {
  experiment: 37, experimentUnlocked: true, resolvedEvents: ["bondstory-old-confession"],
  storyTags: [], actionCounts: { "rival-study": 5 },
  relationships: [{ route: "strained", trust: 92, studyTogether: 5 }, { route: "dating", trust: 7, studyTogether: 0 }],
};
test("不把别人的信任、共同学习、表白当成写信与实验记录", () => {
  for (const key of ["delivered-letter", "unsent-letter", "shared-lab-record"]) {
    assert.equal(keepsakeById[key].unlock(ctx), false);
    assert.equal(keepsakeById[key].unlock({ ...ctx, relationships: ctx.relationships.slice(0, 1) }), false);
  }
  assert.ok(keepsakeById["shared-lab-record"].unlock({ ...ctx, relationships: [{ route: "dating", studyTogether: 4 }] }));
  for (const [tag, key] of [["memory:family-letter-kept", "unsent-letter"], ["memory:family-letter-delivered", "delivered-letter"]]) {
    assert.ok(keepsakeById[key].unlock({ ...ctx, storyTags: [tag] }));
  }
});

test("重逢留下的细节只在本人的后日谈出现，普通疏远不写成表白失败", () => {
  const base = { seed: "LATER", name: "同学", school: "大学", major: "生物", routeLabel: "普通高考",
    retired: true, retiredWeek: 59, academics: 540, reasoning: 50, biologyMastery: 45,
    experiment: 16, social: 51, mindset: 48, san: 66, familySupport: 63, medalTier: "none" };
  const all = new Set();
  for (const personalityKey of ["reserved", "competitive", "playful", "warm", "curious", "province", "national"]) {
    const person = { name: "周念", route: "strained", personalityKey, trust: 42, bond: 42, conflict: 10 };
    const epilogue = extra => buildFutureEpilogue({ ...base, relationships: [{ ...person, ...extra }] }).paragraphs.find(p => p.includes(person.name));
    assert.equal(epilogue({}), undefined);
    for (const boundary of ["civil", "closed"]) {
      const result = epilogue({ friendshipBoundary: boundary, reunionScene: personalityKey });
      assert.ok(result && result.length > 45 && !result.includes("{NPC}"));
      all.add(result);
    }
  }
  assert.equal(all.size, 14);
});
