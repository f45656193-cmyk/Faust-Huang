import assert from "node:assert/strict";
import test from "node:test";
import { advancePostCareer, createPostCareer, getPostScene, normalizePostCareerSave } from "../app/post-career.ts";

function exam(seed, route = "ordinary-strong", target = "east-c9") {
  const player = {
    seed, name: "林", retired: true, retiredWeek: 65, originId: "county-school", originAcademic: 65,
    academics: 190, reasoning: 64, biologyMastery: 65, experiment: 36, san: 72, mindset: 68, social: 55,
    familySupport: 63, coachFavor: 15, peerFavor: 24, nationalRank: route === "exceptional" ? 72 : null,
  };
  const step = (s, id) => advancePostCareer(s, id, player);
  const released = step({
    ...createPostCareer(player), stage: "gaokao", applicationRoute: route, applicationTarget: target,
    subjects: { 语文: 109, 数学: 135, 英语: 113, 生物: 90, 化学: 90, 物理: 86 },
    strongPrep: 34, interviewPrep: 5,
  }, "gaokao-enter");
  const before = step(released, getPostScene(released, player).choices[0].id);
  return { before, step, admitted: s => step(s, "admission-open").admission.routeLabel.includes("强基") };
}

test("强基两种答题顺序面对同一批考生和复试线，包括清北破格笔试", () => {
  for (const [route, target] of [["ordinary-strong", "east-c9"], ["exceptional", "qingbei"]]) {
    for (let i = 0; i < 64; i++) {
      const { before, step } = exam("EXAM" + i, route, target);
      const a = step(before, "written-normal").strongResult;
      const b = step(before, "written-risk").strongResult;
      assert.equal(a.writtenParticipants, b.writtenParticipants);
      assert.equal(a.writtenCutoff, b.writtenCutoff);
      assert.ok((a.written - b.written) * (a.writtenRank - b.writtenRank) <= 0);
      if (a.written === b.written) assert.equal(a.writtenRank, b.writtenRank);
    }
  }
});

test("EXAM72 同院校同届同路径，公示综合分更高的考生不能反而落选", () => {
  const { before, step, admitted } = exam("EXAM72");
  assert.equal(before.gaokao.total, 610);
  const high = step(step(before, "written-normal"), "interview-honest");
  const low = step(step(before, "written-risk"), "interview-polished");
  assert.equal(high.strongResult.composite, 806.1);
  assert.equal(low.strongResult.composite, 800.6);
  assert.equal(admitted(high), true);
  assert.equal(admitted(low), false);
});

test("重复点上一步选项，不替玩家交笔试卷或完成面试", () => {
  const { before, step } = exam("EXAM72");
  assert.equal(step(before, "score-results-plan"), before);
  const interview = step(before, "written-normal");
  assert.equal(interview.stage, "strong-interview");
  assert.equal(step(interview, "written-normal"), interview);
});

test("同批次综合分相同则录取相同，只有单科成绩的旧档也按相同口径结算", () => {
  const outcomes = new Set();
  for (let i = 0; i < 64; i++) {
    const { before, admitted } = exam("SAME-" + i);
    const composite = Math.round((before.gaokao.total / 750 * 850 + 75 * 1.5) * 10) / 10;
    const offer = (written, interview, saved) => admitted(normalizePostCareerSave({
      ...before, stage: "admission", strongResult: {
        written, interview, composite: saved, enteredInterview: true,
      },
    }));
    const a = offer(88, 49, composite);
    outcomes.add(a);
    assert.equal(a, offer(80, 65, composite));
    assert.equal(a, offer(88, 49));
    assert.equal(a, offer(80, 65));
  }
  assert.equal(outcomes.size, 2);
});
