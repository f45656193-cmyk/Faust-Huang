import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadGameEngine } from "./load-game-engine.mjs";
import { habitCatalog, habitStory } from "../app/habit-stories.ts";
import { weekHabit, habitChoice, temperamentFor } from "../app/temperament.ts";
import { drawPaper, readingPass, readingStyle, topicFit } from "../app/exam-paper.ts";
import { normalMemory } from "../app/exam-memory.ts";

test("周回顾按已完成周换季，复盘用空教室，关闭场景后数值还在", () => {
  const fixture = loadGameEngine(false, source => source
    .replace("export default function Home() {", "export default function Home({sample}) {")
    .replace("  const saveDialog =", `  if (screen === "origin") {
        startCareer();
        setCampusArt(sample.art);
        setOpeningResolved(true);
        setWeek(sample.week + 1);
        if (!sample.exam) setPendingWeekReview({week:sample.week,headline:"本周回顾",sanAfter:12,changes:[{label:"心态",value:-2}]});
        else setPendingAssessment({type:"school",title:"期中考试",subjects:[{name:"语文",score:115,maxScore:150,note:""}],rank:46,participants:500,totalScore:615,maxScore:750});
      }
      const saveDialog =`));
  const require = createRequire(import.meta.url);
  const Home = require(join(fixture.testBuildRoot, "app/page.js")).default;
  const { seasonalScene } = require(join(fixture.testBuildRoot, "app/campus-art.js"));
  const paint = sample => renderToStaticMarkup(createElement(Home, { sample }));
  const scenes = ["winter","winter","spring","spring","spring","summer","summer","summer","autumn","autumn","autumn","winter"];
  scenes.forEach((s,i)=>assert.equal(seasonalScene(new Date(2026,i,1)), "review-"+s));
  for (const [week, s] of [[1,"summer"],[18,"autumn"],[29,"winter"],[42,"spring"]]) {
    const html = paint({week,art:true});
    assert.ok(html.includes('data-print="review-'+s+'"') && html.includes("结算后 SAN") && html.includes("画面设置"));
    assert.ok(html.includes('aria-label="时间安排"') && !html.includes("这一周把时间花在"));
  }
  for(const exam of [true,false]) {
    const html = paint({week:18,art:false,exam});
    assert.ok(!html.includes("school-print") && html.includes(exam ? "完成复盘" : "属性变化"));
  }
  assert.ok(paint({week:18,art:true,exam:true}).includes('data-print="exam-recap"'));
  for (const name of [...new Set(scenes.map(s=>"review-"+s)), "exam-recap"]) {
    const bytes=readFileSync("public/"+name+".webp");
    assert.equal(bytes.subarray(8,12).toString(),"WEBP");
  }
});

const base = temperamentFor(undefined, () => 0.5);
test("做题习惯能改，长卷能抢时间，短卷能少漏条件，换科要看卷子", () => {
  const fast = habitChoice(base, "habit-clock"), careful = habitChoice(base, "habit-pencil");
  const short = drawPaper(()=>0.01), long = drawPaper(()=>0.98);
  assert.ok(readingPass(long, 54, fast.haste).pace > readingPass(long,54,careful.haste).pace);
  assert.ok(readingPass(short,80,fast.haste).missed > readingPass(short,80,careful.haste).missed);
  assert.ok(readingStyle(long,96,70,.5) > readingStyle(long,82,70,.5));
  assert.deepEqual(temperamentFor(JSON.parse(JSON.stringify(fast)),()=>0.1), fast);
  for(const national of [false,true]){
    for(const style of ["field","genetics"]){
      const paper=drawPaper(key=>key==="style" ? (style==="field"?0.55:0.41) : 0.5,national);
      const biology=[60,90,60,40], genetics=[60,40,60,90];
      assert.equal(topicFit(paper,biology)>topicFit(paper,genetics), style==="field");
      assert.equal(paper.counts.reduce((a,b)=>a+b), national ? 100 : 80);
    }
  }
});

test("独处和结伴都能缓过劲；连败和恢复会改变下次面临考试时的反应", () => {
  const alone = habitChoice(base,"habit-alone"), together = habitChoice(base,"habit-together");
  const week = {practice:2,notes:0,rest:false,social:true,stakes:false,resilience:65,san:58,mindset:73,strain:5,memory:normalMemory()};
  assert.ok(weekHabit(together,week).mood > weekHabit(alone,week).mood);
  const rest = {...week,rest:true,social:false};
  assert.ok(weekHabit(together,rest).mood < weekHabit(alone,rest).mood);
  const stress = weekHabit(base,{...week,stakes:true,memory:normalMemory({streak:2,lastMiss:11,burden:.8})});
  assert.ok(stress.temperament.sensitivity > base.sensitivity && stress.mood < weekHabit(base,week).mood);
  const after = weekHabit(stress.temperament,{...rest,memory:normalMemory({lastMiss:11,lastRecovery:15})});
  assert.ok(after.temperament.sensitivity < stress.temperament.sensitivity);
  assert.ok(after.temperament.haste > weekHabit(base,{...rest,practice:0,notes:2}).temperament.haste);
});

test("课间习惯按经历归档，没练过不发卷，不会吃两次晚饭", () => {
  const scene = {week:20,t:base,drills:0,san:60,resolved:[],recentMiss:0,roll:.05};
  assert.equal(habitStory(scene),null);
  assert.equal(habitStory({...scene,drills:3}).choices.length,3);
  const alone={...scene,t:habitChoice(base,"habit-alone")};
  assert.equal(habitStory(alone).id,"habit-steps");
  assert.equal(habitStory({...alone,resolved:["habit-late"]}),null);
  assert.equal(habitStory({...scene,t:habitChoice(base,"habit-together")}).id,"habit-late");
  assert.equal(habitStory({...scene,recentMiss:17}).id,"habit-call");
  assert.equal(habitStory({...scene,recentMiss:12}),null);
  assert.ok(habitCatalog().every(e=>e.archive.category==="常规校园" && e.choices.every(c=>c.result)));
});

test("翻盘的当下感会退去，插进一场校考、读档、再考一次竞赛各有区别", async () => {
  const { innerVoice } = await import("../app/temperament.ts");
  const { rememberExam, settleExamWeek } = await import("../app/exam-memory.ts");
  const exam = (m, week, outcome, assessment = "mock") => rememberExam(m, { assessment, week, outcome });
  const first = exam(undefined, 17, 1);
  const recovered = exam(exam(first, 19, -1), 20, 1);
  const saved = normalMemory(JSON.parse(JSON.stringify(exam(recovered, 21, 1, "school"))), 21);
  const rest = memory => weekHabit(base, { practice: 0, notes: 0, social: false, rest: true,
    mindset: 68, san: 60, strain: 0, memory, stakes: false, resilience: 60 }).temperament.sensitivity;
  const ordinary = m => ({ ...m, lastRecovery: 0 });
  assert.notEqual(innerVoice(base, saved), innerVoice(base, ordinary(saved)));
  assert.ok(rest(saved) < rest(ordinary(saved)));
  for (const memory of [settleExamWeek(saved, true, false, 24), exam(saved, 22, 0), exam(saved, 22, -1)]) {
    assert.equal(rest(memory), rest(ordinary(memory)));
    assert.equal(innerVoice(base, memory), innerVoice(base, ordinary(memory)));
    assert.equal(memory.lastRecovery, 20);
    assert.equal(memory.comebacks, 1);
  }
});

test("与同学共同学习也算结伴，退赛后闲聊不能单独解锁交换错题本和实验记录", async () => {
  const { isCompanyAction } = await import("../app/temperament.ts");
  const { keepsakeById } = await import("../app/keepsakes.ts");
  const study = { id: "rival-study-peer", category: "study" };
  const chat = { ...study, category: "relationship" };
  const review = { id: "wrong-questions", category: "study" };
  assert.ok(isCompanyAction(study) && isCompanyAction(chat));
  assert.equal(isCompanyAction(review), false);
  const company = action => weekHabit(base, { practice: 1, notes: 0, social: [action].some(isCompanyAction),
    rest: true, mindset: 66, san: 60, strain: 0, memory: normalMemory(), stakes: false, resilience: 60 }).temperament.company;
  assert.equal(company(study), base.company);
  assert.ok(company(study) > company(review));
  const context = { relationships: [{ route: "dating" }], experiment: 30, actionCounts: { [study.id]: 5 } };
  for (const [id, needed] of [["exchanged-wrong-book", 2], ["shared-lab-record", 4]]) {
    const { unlock } = keepsakeById[id];
    assert.equal(unlock(context), false);
    const mixed = count => ({ ...context, actionCounts: { ...context.actionCounts, "rival-study": count } });
    assert.equal(unlock(mixed(needed - 1)), false);
    assert.equal(unlock(mixed(needed)), true);
  }
});
