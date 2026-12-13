import test from "node:test";
import assert from "node:assert/strict";
import { challengeOptions, challengeWeek, challengeFromTags, challengeEvents, nextChallengeEvent, challengeEpilogue } from "../app/challenge-start.ts";
import { weeklyActions } from "../app/game-data.ts";

const classes = { fixed: [{ title: "五天常规课程" }], isTraining: false, isLeave: false };
const empty = { title: "", cost: 0, effects: {} };
const bus = ["challenge:bus"];
const pact = ["challenge:pact"];
const action = id => weeklyActions.find(item => item.id === id);

test("不选挑战、旧档和未知标签不动原进度", () => {
  assert.deepEqual(challengeOptions.map(x => x.id), ["none", "bus", "pact"]);
  for (const tags of [[], ["challenge:none"], ["challenge:future"], ["bus:reconnected"]]) {
    assert.equal(challengeFromTags(tags), "none");
    assert.deepEqual(challengeWeek(tags, classes, 4, [], false), empty);
    assert.equal(nextChallengeEvent(tags, [], 16, true), null);
    assert.equal(challengeEpilogue(tags), "");
  }
});

test("假期、集训、停课、咨询、回班及余量不足时两项都豁免", () => {
  for (const tags of [bus, pact]) {
    for (const phase of [{ ...classes, isLeave: true }, { ...classes, isTraining: true }, { ...classes, fixed: [] }]) {
      assert.deepEqual(challengeWeek(tags, phase, 4, [], false), empty);
    }
    for (const available of [0, 1]) assert.deepEqual(challengeWeek(tags, classes, available, [], false), empty);
    assert.deepEqual(challengeWeek(tags, classes, 4, [], true), empty);
    assert.equal(nextChallengeEvent(tags, [], 15, false), null);
  }
});

test("通勤只占一点；完整休息可补偿一次，摸鱼不算", () => {
  assert.equal(challengeWeek(bus, classes, 2, [], false).cost, 1);
  assert.deepEqual(challengeWeek(bus, classes, 3, [action("slack-off")], false).effects, {});
  assert.deepEqual(challengeWeek(bus, classes, 4, [action("recovery"), action("recovery")], false).effects, { san: 1 });
});

test("双线同周只补一次资料费，未安排时不倒扣零花钱", () => {
  const regular = action("regular-study");
  assert.equal(regular.cost, 2);
  assert.deepEqual(challengeWeek(pact, classes, 4, [regular, regular], false).effects, { pocketMoney: 6 });
  assert.deepEqual(challengeWeek(pact, classes, 2, [], false).effects, { familySupport: -0.5 });
});

test("开场与回声有间隔，分支不交叉，后日谈不虚构未发生情节", () => {
  const ids = new Set();
  for (const tags of [bus, pact]) {
    const first = nextChallengeEvent(tags, [], 15, true);
    ids.add(first.id);
    assert.equal(challengeEpilogue(tags), "");
    assert.equal(nextChallengeEvent(tags, [first.id], 50, true), null);
    for (const choice of first.choices) {
      const after = [...tags, ...choice.effects.tags, ...choice.effects.tags.map(tag => "tag-week:" + tag + ":15")];
      assert.equal(nextChallengeEvent(after, [first.id], 16, true), null);
      const follow = nextChallengeEvent(after, [first.id], 28, true);
      assert.ok(follow);
      assert.ok(!ids.has(follow.id));
      ids.add(follow.id);
      assert.equal(nextChallengeEvent(after, [first.id], 28, false), null);
      assert.equal(nextChallengeEvent(after, [first.id, follow.id], 33, true), null);
      for (const end of follow.choices) assert.ok(challengeEpilogue([...after, ...end.effects.tags]));
    }
  }
  assert.deepEqual(new Set(challengeEvents.map(item => item.id)), ids);
});
