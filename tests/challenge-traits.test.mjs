import test from "node:test";
import assert from "node:assert/strict";
import { textbooks } from "../app/game-data.ts";
import { drawTraits, traitOptions, traitTags, traitPlan, requiresLoan } from "../app/challenge-traits.ts";
import { traitEncounter, traitStories } from "../app/trait-stories.ts";
import { strayMemory } from "../app/stray-stories.ts";
import { realTraitMemory } from "../app/real-trait-stories.ts";

const phase = { fixed: [{ title: "五天常规课程" }], isTraining: false, isLeave: false };
const options = traitOptions.map(t => t.id);
const all = traitTags(options);
const action = (book, mode = "lecture") => ({ bookEffect: { bookId: book.id, mode } });
const plan = (tags, week, count, schedule = [], exempt = false) => traitPlan(tags, phase, count, schedule, exempt, week, "NOV");
test("所有词条子集时间守恒，零选与旧档无额外扣除，干预周不占用", () => {
  for (let n=0; n<128; n++) {
    const tags = traitTags(options.filter((_,i) => n & (1 << i)));
    assert.deepEqual(traitTags(["unknown", ...options, ...options]), all);
    for (let count=0; count<=10; count++) {
      const p = plan(tags,18,count);
      assert.ok(p.cost <= Math.max(0,count-1) && p.cost >= 0);
      assert.equal(p.cost, p.fixed.reduce((s,f) => s + f.cost,0));
      assert.equal(plan(tags,18,count,[],true).cost, 0);
      if (!n) assert.deepEqual(p.fixed,[]);
    }
    const draw = drawTraits("seed:" + n);
    assert.ok(draw.length >= 2 && draw.length <= 4);
    assert.deepEqual(draw, [...new Set(draw)]);
  }
});
test("借书按周轮换，先选的模块决定专攻，加成与遗忘分开", () => {
  const a = action(textbooks[0]), b = action(textbooks.find(t => t.module !== textbooks[0].module));
  const p = plan(["challenge:focus"], 17, 4, [a,b]);
  assert.ok(p.progress(a.bookEffect) > 1);
  assert.equal(p.progress(b.bookEffect), .5);
  assert.equal(plan([],17,4).progress(a.bookEffect),1);
  for (const book of textbooks) {
    const blocks = plan(all,17,4).blockedModules;
    assert.notEqual(requiresLoan(action(book),blocks), requiresLoan(action(book),plan(all,18,4).blockedModules));
    assert.equal(requiresLoan(action(book,"review-notes"),blocks),false);
    assert.equal(requiresLoan(action(book,"practice"),blocks),false);
  }
  assert.deepEqual(plan(all,17,4,[],true).blockedModules,[]);
  assert.equal(plan(all,17,4).rush,true);
});

test("词条事件有前因、间隔，整套入档。普通开局和校外不会误入", () => {
  const draw = () => .1;
  assert.equal(traitEncounter([],[],22,true,draw),null);
  assert.equal(traitEncounter(all,[],22,false,draw),null);
  assert.equal(traitEncounter([...all,"tag-week:challenge-choice:real-past:20"],[],22,true,draw),null);
  assert.equal(traitEncounter(all,[],22,true,()=>.9),null);
  assert.equal(traitStories.length,26);
  assert.equal(new Set(traitStories.map(e=>e.id)).size,26);
  for (const event of traitStories) {
    assert.ok(event.archive && event.choices.length >= 2);
    const prior = event.causality?.requiresEvents ?? [];
    const choices = event.trigger.requiredTags.filter(t=>t.startsWith("challenge-choice:"));
    const tags = [...all, ...choices, ...choices.map(t=>"tag-week:" + t + ":13")];
    const select = key => key === event.id || key === "follow" ? .99 : .1;
    assert.equal(traitEncounter(tags,prior,24,true,select)?.id,event.id,event.id);
    assert.notEqual(traitEncounter(tags,[...prior,event.id],24,true,select)?.id,event.id);
    if (prior.length) assert.notEqual(traitEncounter(tags,[],24,true,select)?.id,event.id);
  }
});
test("潮汐和孤注一掷同选才改变换科取舍，回看笔记及干预周不受影响", () => {
  const a = action(textbooks[0]), b = action(textbooks.find(t => t.module !== textbooks[0].module));
  const recall = action(textbooks[0], "review-notes");
  const tags = traitTags(["focus", "tide"]);
  const rolls = new Set();
  for (let week = 1; week <= 32; week++) {
    const tide = plan(traitTags(["tide"]), week, 4, [a, b]);
    const focus = plan(traitTags(["focus"]), week, 4, [a, b]);
    const both = plan(tags, week, 4, [a, b]);
    rolls.add(both.tide);
    assert.equal(both.tide, tide.tide);
    assert.equal(focus.progress(a.bookEffect), 1.15);
    assert.equal(focus.progress(b.bookEffect), .5);
    assert.equal(tide.progress(b.bookEffect), tide.tide);
    assert.equal(both.progress(recall.bookEffect), 1);
    assert.equal(plan(tags, week, 4, [a, b], true).progress(b.bookEffect), 1);
    const same = both.progress(a.bookEffect), other = both.progress(b.bookEffect);
    if (both.tide > 1) {
      assert.ok(same > tide.tide * 1.15 && same < tide.tide * 1.25);
      assert.equal(other, tide.tide * .5);
    } else {
      assert.equal(same, tide.tide * 1.15);
      assert.ok(other > 0 && other < tide.tide * .5);
    }
    assert.equal(plan(tags, week, 4, [b, a]).progress(b.bookEffect), same);
    assert.equal(plan([...tags, "challenge:rush"], week, 4, [a, b]).progress(a.bookEffect), same * 1.2);
  }
  assert.equal(rolls.size, 2);
});

test("隔水换座只在双词条出现，听力按当晚的选择接续，四个结果各有回响", () => {
  const tags = traitTags(["focus", "tide"]);
  const first = "challenge-tide-focus", follow = first + "-listening";
  const draw = id => id === first || id === follow ? .99 : .1;
  const event = traitEncounter(tags, [], 17, true, draw);
  assert.equal(event.id, first);
  for (const tag of tags) assert.notEqual(traitEncounter([tag], [], 17, true, draw)?.id, first);
  const after = choice => [...tags, ...choice.effects.tags, "tag-week:" + choice.effects.tags[0] + ":17"];
  const [cross, wait] = event.choices;
  const next = (choice, week) => traitEncounter(after(choice), [first], week, true, draw);
  assert.notEqual(next(cross, 20)?.id, follow);
  assert.notEqual(next(wait, 21)?.id, follow);
  const echo = next(cross, 21);
  assert.equal(echo.id, follow);
  assert.equal(echo.archive.group, event.archive.group);
  const memories = [...event.choices, ...echo.choices].map(choice => {
    assert.ok(Object.entries(choice.effects).some(([key, value]) => key !== "tags" && value !== 0));
    const memory = realTraitMemory(event.choices.includes(choice) ? after(choice) : [...after(cross), ...choice.effects.tags]);
    assert.ok(memory);
    return memory;
  });
  assert.equal(new Set(memories).size, 4);
});
test("借来的自习至少隔周结算，只扣一次，没空顺延，收条只留给领过周日的人", () => {
  const owed = "challenge-choice:owed-sunday";
  const tags = [...all,owed,"tag-week:"+owed+":21"];
  assert.deepEqual(plan(tags,21,4).paid,[]);
  assert.deepEqual(plan(tags,22,1).paid,[]);
  assert.deepEqual(plan(tags,22,4,[],true).paid,[]);
  const first = plan(JSON.parse(JSON.stringify(tags)),23,4);
  assert.deepEqual(first.paid,["challenge-paid:sunday"]);
  assert.deepEqual(plan([...tags,...first.paid],24,4).paid,[]);
  assert.match(strayMemory(tags),/收条/);
  assert.equal(strayMemory(all),"");
});
