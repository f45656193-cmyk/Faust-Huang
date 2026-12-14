import assert from "node:assert/strict";
import test from "node:test";
import { linkedWeeklyEvents } from "../app/event-library.ts";
import { causalEligibility } from "../app/narrative-causality.ts";
import overrides from "../app/default-story-overrides.json" with { type: "json" };

const family = linkedWeeklyEvents.filter(e => e.causality?.chainId === "family");
const text = e => [e.title, ...e.body, ...e.choices.flatMap(c => [c.title, c.result])].join("\n");

test("家庭长线留足后续周数，集训错过十八周仍能接上原来的选择", () => {
  assert.equal(family.length, 10);
  assert.ok(family[0].trigger.latestWeek <= 104 - (family.length - 1) * 5);
  for (const [i, event] of family.entries()) {
    assert.equal(event.id, "chain-family-" + String(i + 1).padStart(2, "0"));
    assert.equal(event.causality.closesChain, i === family.length - 1);
    if (!i) continue;
    const previous = family[i - 1];
    const context = { resolvedEvents: [previous.id], memories: [{ eventId: previous.id, week: 33 }] };
    assert.equal(causalEligibility(event, { week: 34, ...context }).eligible, false);
    assert.equal(causalEligibility(event, { week: 60, ...context }).eligible, true, event.id);
    assert.equal(causalEligibility(event, { week: 60, resolvedEvents: [], memories: [] }).eligible, false);
    for (const choice of previous.choices)
      assert.ok(event.trigger.requiredTags.every(tag => choice.effects.tags.includes(tag)));
  }
  const other = linkedWeeklyEvents.find(e => e.id === "chain-isolation-02");
  assert.equal(other.causality.maximumWeeksAfterEvents["chain-isolation-01"], 18);
});

test("家庭谈话不预设出分、赛季、手机或实验；作者写的开场仍有对应选项", () => {
  const opening = family[0];
  for (const id of Object.keys(overrides[opening.id].choices))
    assert.ok(opening.choices.some(c => c.id === id), id);
  for (const event of family) {
    assert.doesNotMatch(text(event), /手机|未接电话|成绩短信|排名下滑|常规考得很烂|实验演示|实验练习|第二次机会|下一次模考/);
  }
  assert.doesNotMatch(text(family[2]), /成绩单|考得|退步|下降|排名/);
  assert.doesNotMatch(text(family[8]), /过去一年|省赛|第[一二]次联赛|赛季/);
});

test("讲义只有自己交费时才从钱包扣钱，早训请假省体力但少了训练时间", () => {
  const fees = family[1].choices.map(c => c.effects.pocketMoney ?? 0);
  assert.deepEqual(fees, [0, 0, -18]);
  const [sleep, rush, eat] = family[7].choices.map(c => c.effects);
  assert.ok(sleep.san > eat.san && eat.san > rush.san);
  assert.ok(sleep.competitionTime < eat.competitionTime && eat.competitionTime < rush.competitionTime);
  assert.ok(family[7].choices.every(c => c.effects.reasoning === undefined));
});
