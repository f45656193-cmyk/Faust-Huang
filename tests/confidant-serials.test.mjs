import test from "node:test";
import assert from "node:assert/strict";
import { confidantEpilogue, confidantSerialCatalog, confidantSerialForWeek } from "../app/confidant-serials.ts";

const personalities = ["reserved", "warm", "competitive", "playful", "curious"];
const catalog = confidantSerialCatalog();

function at(candidates, extra = {}) {
  return confidantSerialForWeek({ candidates, week: 25, inClass: true, tags: [], resolved: [], roll: () => 0, ...extra });
}

test("人物关系归档保留模板，十五场不混姓名和性格", () => {
  assert.equal(new Set(catalog.map(e => e.id)).size, 15);
  assert.equal(new Set(catalog.flatMap(e => e.choices.map(c => c.result))).size, 30);
  for (const event of catalog) {
    assert.equal(event.textAlias, event.id);
    assert.equal(event.textVariables, undefined);
    assert.equal(event.archive.category, "人物关系");
    assert.ok(event.body.join("").includes("{NPC}"));
    assert.ok(event.concealConsequences && event.lowSanOptional);
    assert.ok(event.choices.every(c => !c.preview && Math.abs(c.effects.peerFavor) <= 1.2));
  }
});

for (const personalityKey of personalities) {
  test(personalityKey + "：锁定本人，等四周后按选择回应，仅保留本人最近一次余音", () => {
    const person = { id: "school-peer-12", name: "阿:秋%$&", personalityKey };
    const other = { ...person, id: "school-peer-1" };
    const event = at([person]);
    assert.equal(event.id, "confidant-" + personalityKey + "-start-" + person.id);
    const echoes = new Set();
    const branches = new Set();
    for (const choice of event.choices) {
      const [tag] = choice.effects.tags;
      const tags = [tag, `tag-week:${tag}:25`];
      const state = { week: 29, resolved: [event.id], tags };
      assert.equal(at([person], { ...state, week: 28 }), null);
      assert.equal(at([person], { ...state, tags: [tag] }), null);
      assert.equal(at([person], { ...state, inClass: false }), null);
      assert.equal(at([person], { ...state, roll: () => 0.9 }), null);
      assert.equal(at([other], state), null);
      assert.equal(at([], state), null);
      const first = confidantEpilogue(tags);
      assert.ok(first.length === 1 && first[0].includes(person.name));
      echoes.add(first[0]);
      const reply = at([other, person], state);
      assert.deepEqual(reply.textVariables, { NPC: person.name });
      assert.equal(reply.id, reply.textAlias + "-" + person.id);
      assert.equal(reply.archive.variantLabel, choice.title);
      assert.equal(reply.trigger.minimumWeeksAfterTags[tag], 4);
      assert.ok(catalog.find(e => e.id === reply.textAlias));
      branches.add(reply.id);
      assert.ok(reply.choices.some(c => c.effects.peerFavor > 0));
      assert.ok(reply.choices.some(c => c.effects.peerFavor < 0));
      const resolved = [event.id, reply.id];
      assert.equal(at([person], { ...state, resolved }), null);
      for (const c of reply.choices) {
        const finished = [...tags, ...c.effects.tags];
        assert.equal(at([person, other], { week: 70, tags: finished }), null);
        const end = confidantEpilogue(finished);
        assert.ok(end.length === 1 && end[0].includes(person.name) && !end[0].includes("{NPC}"));
        echoes.add(end[0]);
      }
    }
    assert.equal(branches.size, 2);
    assert.equal(echoes.size, 6);
  });
}

test("空名单、缺失历史、错周或坏标签不补开第二条", () => {
  const group = personalities.map((personalityKey, i) => ({ id: "peer-" + i, name: "同学" + i, personalityKey }));
  const event = at(group, { roll: key => key === "confidant-actor" ? 0.999 : 0 });
  assert.equal(event.textVariables.NPC, group.at(-1).name);
  assert.equal(at(group, { inClass: false }), null);
  assert.equal(at(group, { roll: () => 0.9 }), null);
  assert.equal(at([], {}), null);
  assert.equal(at(group, { resolved: [event.id] }), null);
  const bad = ["confidant:curious:start:watch:peer-4:%"];
  assert.equal(at(group, { tags: bad }), null);
  assert.deepEqual(confidantEpilogue(bad), []);
});
