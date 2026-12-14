import test from "node:test";
import assert from "node:assert/strict";
import { linkedWeeklyEvents } from "../app/event-library.ts";

function scene(chain, step) {
  return linkedWeeklyEvents.find(e => e.causality.chainId === chain && e.causality.step === step);
}

test("队友聚餐：结账、转消息、报进度和替人说话，结果各自兑现选择", () => {
  const result = (step, index) => scene("meals", step).choices[index].result;
  assert.match(result(2, 1), /垫|借/);
  assert.doesNotMatch(result(2, 1), /付了整桌/);
  assert.match(result(3, 1), /群/);
  assert.match(result(4, 1), /轮|遍|页|章/);
  assert.match(result(5, 0), /书|教材/);
  assert.match(result(5, 1), /我也选|我同意|我站|我信/);
});

test("队友聚餐：名额缩减的传闻不是扩招，收尾分清小圈子和餐巾纸", () => {
  const [wait, believe] = scene("meals", 8).choices;
  for (const choice of [wait, believe]) assert.doesNotMatch(choice.result, /扩大|庆祝|好消息/);
  const [exchange, close] = scene("meals", 9).choices;
  assert.match(exchange.result, /交换|换了|互换/);
  assert.doesNotMatch(close.result, /组织全队/);
  const [write, compare] = scene("meals", 10).choices;
  assert.match(write.result, /餐巾纸/);
  assert.match(compare.result, /排名|第几|名次/);
});

test("续篇允许不同选择和触发间隔，不替玩家提前决定，也不向角色展示数值", () => {
  assert.doesNotMatch(scene("resilience", 7).body.join(""), /恢复后的第一周|没有追赶/);
  assert.doesNotMatch(scene("resilience", 8).body.join(""), /第一次明确说自己本周无法完成/);
  assert.doesNotMatch(scene("resilience", 9).body.join(""), /SAN|已.*削减/);
  assert.doesNotMatch(scene("answer-dispute", 9).body.join(""), /三周后/);
});
