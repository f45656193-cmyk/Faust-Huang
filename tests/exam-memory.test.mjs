import test from "node:test";
import assert from "node:assert/strict";
import { rememberExam, settleExamWeek, examNerves, normalMemory, rememberDecision } from "../app/exam-memory.ts";

const mock = (m, outcome, choice = "review") => rememberExam(m, { week: 32, assessment: "mock", outcome, choice });
test("失利会逐渐迟钝，重拾手感要有后来考场的实绩，不能靠一句话重置", () => {
  let m = mock(undefined, -1);
  const first = m.numb;
  for (let i=0;i<4;i++) m=mock(m,-1,"rank");
  assert.ok(m.numb > first && m.streak >= 4);
  const n = rememberDecision(m, "breath-redo");
  assert.ok(n.numb > 0 && n.streak >= 4);
  const recovered = mock(mock(n,1),1);
  assert.ok(recovered.numb < m.numb && recovered.trust > m.trust && recovered.comebacks > 0);
});
test("首年压线进队给下一年留下压力，备赛期较模拟考明显，休整能减轻", () => {
  const before = normalMemory();
  const after = rememberExam(before, { week: 49, assessment: "league", outcome: 1, narrow: true });
  const big = m => examNerves(m, 85, 0.23, 0.25, true);
  assert.ok(big(after) < big(before));
  assert.ok(examNerves(after, 85, 0.23, 0.25, false) > big(after));
  assert.ok(settleExamWeek(after,true,false).burden < after.burden);
  assert.equal(JSON.stringify(normalMemory(JSON.parse(JSON.stringify(after)))), JSON.stringify(after));
});
test("相同的日常心态可以考场安静也可以手忙脚乱；旧存档和异常值安全归一", () => {
  assert.ok(examNerves(undefined,38,0.93,0.5,true)>0);
  assert.ok(examNerves(undefined,88,0.02,0.18,true)<-1);
  assert.deepEqual(normalMemory({trust:NaN, numb: -2}), normalMemory());
});
