import test from "node:test";
import assert from "node:assert/strict";
import { shortSchoolCatalog, shortSchoolForWeek } from "../app/short-school.ts";
import { inkForWeek } from "../app/ink-stories.ts";
import { awayRotationCatalog } from "../app/away-rotation.ts";
import { regularSchoolDeveloperCatalog } from "../app/regular-school.ts";
import { returnStoryCatalog } from "../app/return-stories.ts";

const openings = shortSchoolCatalog().filter(event => event.archive.order === 1);
const phone = shortSchoolForWeek({
  week: 127, inClass: true, tags: [], resolved: [],
  roll: key => key === "visit" ? 0 : (openings.findIndex(e => e.id === "short-school-phone") + 0.5) / openings.length,
});

function afterCall(choice, week = 128) {
  const [tag] = choice.effects.tags;
  return shortSchoolForWeek({
    week, inClass: true, tags: [tag, "tag-week:" + tag + ":127"],
    resolved: [phone.id], roll: () => 1,
  });
}

test("第128周，家人问的是上周留言里提到的那份菜", () => {
  const talk = phone.choices.find(choice => choice.id.endsWith("-talk"));
  assert.match(talk.result, /土豆烧肉/);
  const lunch = afterCall(talk);
  assert.equal(lunch.id, "short-school-lunch");
  const scene = lunch.body.join("");
  assert.match(scene, /妈妈/);
  assert.match(scene, /留言/);
  assert.match(scene, /土豆烧肉/);
  assert.match(scene, /我这儿吃的土豆烧肉.*我们那天吃的茄子.*几块肉/);
  assert.equal(scene.match(/几块肉/g)?.length, 1);
  assert.ok(scene.indexOf("我这儿吃的土豆烧肉") < scene.indexOf("几块肉"));
  assert.doesNotMatch(scene, /上回你说挺好的|留的那句/);
  assert.equal(afterCall(talk, 129), null);
});

test("没留言时，重新打通电话才谈到三次未接来电", () => {
  const missed = afterCall(phone.choices.find(choice => choice.id.endsWith("-hang")));
  assert.equal(missed.id, "short-school-missed");
  assert.match(missed.body.join(""), /公用电话.*(接通|接了|接起|打通)/);
  assert.doesNotMatch(missed.body.join(""), /留言|土豆烧肉/);
});

test("高二交稿或拍翻页画时能认出高一亲手选过的素材", () => {
  for (const [start, subject, other] of [["borrow", /校徽/, /妹妹/], ["list", /妹妹/, /校徽/]]) {
    for (const middle of ["told", "kept"]) {
      const tags = [], resolved = [];
      const at = week => inkForWeek({ week, inClass: true, secondSchoolWeek: 62, tags, resolved, roll: () => 0 });
      for (const [week, choice] of [[16, start], [23, middle]]) {
        const event = at(week);
        const [tag] = event.choices.find(c => c.id === event.id + "-" + choice).effects.tags;
        tags.push(tag, "tag-week:" + tag + ":" + week);
        resolved.push(event.id);
      }
      assert.equal(at(61), null);
      const text = at(62).body.join("");
      assert.match(text, subject);
      assert.doesNotMatch(text, other);
    }
  }
});

test("在校联络和板报不依赖学生随身带手机", () => {
  const catalog = [...awayRotationCatalog(), ...regularSchoolDeveloperCatalog(), ...returnStoryCatalog()];
  for (const id of ["away-leave-check", "school-life-noticeboard", "school-life-reading-room", "return-story-lunch"]) {
    const event = catalog.find(item => item.id === id);
    const text = [...event.body, ...event.choices.map(c => c.result)].join("");
    assert.doesNotMatch(text, /你把手机递给教练|班长从手机|图书委员在群里问|手机里搜「吃饭」/);
  }
});
