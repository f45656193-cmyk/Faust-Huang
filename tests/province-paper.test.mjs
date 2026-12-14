import test from "node:test";
import assert from "node:assert/strict";
import * as career from "../app/post-career.ts";
import { regularTier } from "../app/university.ts";

test("同一届所有分数单调；高分密集年存在，但不能年年都要考到725才排第一", () => {
  const first = [];
  for (let i=0; i<500; i++) {
    const paper = career.provincePaper("graduation-" + i);
    let last = paper.participants;
    for (let s=0; s<=750; s++) {
      const rank = paper.rank(s);
      assert.ok(rank >= 1 && rank <= last);
      if (last > 1 && rank === 1) first.push(s);
      last = rank;
    }
    assert.equal(last, 1);
    for (const tier of ["qingbei","east-c9","other-c9","upper-985"]) {
      const line = paper.line(tier);
      assert.equal(regularTier(paper.rank(line),paper.participants),tier);
      assert.notEqual(regularTier(paper.rank(line-1),paper.participants),tier);
    }
  }
  assert.equal(first.length,500);
  assert.ok(first.filter(x=>x>=725).length < 75);
  assert.ok(first.some(x=>x>=725) && first.some(x=>x<=705));
});

test("同样水平遇上不同难度，学生分数和当年位次使用同一张卷", () => {
  const ranks = [];
  for (let i=0; i<200; i++) {
    const paper = career.provincePaper("standard-" + i);
    const score = paper.toRaw(675);
    assert.ok(Math.abs(paper.toStandard(score)-675) < .01);
    ranks.push(paper.rank(score)/paper.participants);
  }
  assert.ok(Math.max(...ranks) - Math.min(...ranks) < .004);
});
