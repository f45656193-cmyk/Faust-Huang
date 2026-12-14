import test from "node:test";
import assert from "node:assert/strict";
import { displayKeepsake, keepsakeById, newlyUnlockedKeepsakes } from "../app/keepsakes.ts";

const folder = keepsakeById["strong-foundation-folder"];
const letter = keepsakeById["admission-letter"];
const context = admissionRoute => ({ postCareer: { stage: "ending", admissionRoute } });

test("普通志愿只发录取通知书，强基和保送材料袋按最终录取途径发放", () => {
  for (const route of ["普通高考志愿", "普通本科志愿", "普通高考"]) {
    assert.ok(letter.unlock(context(route)));
    assert.equal(folder.unlock(context(route)), false, route);
  }
  assert.equal(folder.unlock(context(undefined)), false);
  assert.equal(folder.unlock(context("未知途径")), false);
  for (const [route, rarity] of [
    ["普通强基计划", "blue"], ["竞赛破格强基", "purple"], ["国家集训队保送", "gold"],
  ]) {
    const offer = context(route);
    assert.ok(letter.unlock(offer) && folder.unlock(offer));
    assert.equal(displayKeepsake(folder, offer).rarity, rarity);
  }
});

test("读档不回收已经获得的材料袋，也不再赠送一份", () => {
  const saved = { [folder.id]: { acquiredWeek: 100, acquiredAt: "2026-12-13" } };
  for (const route of ["普通本科志愿", "国家集训队保送"]) {
    const owned = JSON.parse(JSON.stringify(saved));
    const offer = {
      ...context(route), week: 100, storyTags: [], resolvedEvents: [], actionCounts: {}, inventory: {},
      experimentUnlocked: false, experiment: 0, experimentModules: [0, 0, 0, 0], retiredRivalCount: 0,
      relationships: [], provincialAttempts: [], nationalAttempts: [],
    };
    const unlocked = newlyUnlockedKeepsakes(offer, owned);
    assert.ok(!unlocked.some(item => item.id === folder.id));
    assert.deepEqual(owned, saved);
    assert.equal(displayKeepsake(folder, offer).name, route + "材料袋");
  }
});
