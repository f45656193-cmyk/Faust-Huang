import test from "node:test";
import assert from "node:assert/strict";
import { stationPractice, familiarity, stationSlip } from "../app/practice-season.ts";
import { drawPaper, extraReading, readingStyle } from "../app/exam-paper.ts";

test("同样的天赋下，校内资源影响训练，校外有机会补上；旧档不凭空手生", () => {
  const effort = (support, away, tilt=0.5) => stationPractice(tilt, support, away, 0);
  assert.ok(effort(90,false)>effort(30,false));
  assert.equal(effort(90,true),effort(30,true));
  assert.ok(effort(30,true,1)>effort(30,true,0));
  assert.equal(familiarity(undefined,98),1);
  assert.ok(familiarity(92,98)>familiarity(52,98));
  assert.equal(stationSlip(.9,70),0);
  assert.ok(stationSlip(.01,40)>stationSlip(.01,80));
});
test("稳读与快读在长短卷上各有机会；文献更重推理，冷门题给扩充书额外空间", () => {
  const brief = drawPaper(() => 0.02), long = drawPaper(() => 0.97);
  const score = (paper, speed, habits) => readingStyle(paper,speed,60,habits);
  assert.ok(score(long,86,0.8)>score(long,48,0.4));
  assert.ok(score(brief,80,0.25)>score(brief,80,0.95));
  assert.ok(readingStyle({ ...long, style: "papers" },65,85,0.5)>readingStyle({ ...long, style: "papers" },65,52,0.5));
  assert.ok(extraReading({ ...long, style: "rare" }, 3) > extraReading(brief, 3));
});
