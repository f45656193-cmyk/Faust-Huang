import test from "node:test";
import assert from "node:assert/strict";
import { accessForWeek, accessCatalog, networkFor, schoolIllustration } from "../app/school-access.ts";

test("正文中的学校和同学跨种子迁移，校外连线及纸质回信显示不同教室",async()=>{
  const {createRequire}=await import("node:module");
  const {join}=await import("node:path");
  const {loadGameEngine}=await import("./load-game-engine.mjs");
  const game=loadGameEngine();
  const built=name=>createRequire(import.meta.url)(join(game.testBuildRoot,"app",name+".js"));
  const runtime=built("story-text-runtime");
  const {illustrationFor, classroom}=built("campus-art");
  const sample=(name,school)=>scene({week:52},{month:6,day:24,other:{name,school}});
  const a=sample("周小文","临江第一中学"), b=sample("吴一凡","栖川实验中学");
  const first=runtime.applyStoryTextOverride(a,{});
  const copy={[a.id]:runtime.portableCopy(a,{body:first.body},{})};
  assert.match(copy[a.id].body.join(""),/\{学校\}的\{NPC\}/);
  const next=runtime.applyStoryTextOverride(b,copy);
  assert.match(next.body.join(""),/栖川实验中学的吴一凡/);
  assert.doesNotMatch(next.body.join(""),/周小文|临江第一中学|\{学校\}|\{NPC\}/);
  const {readFileSync}=await import("node:fs");
  const scenes=new Set(["campus-exam","campus-recap","campus-office","campus-evening"]);
  for(const campus of ["campus-county","campus-private","campus-public","campus-commons"]){
    scenes.add(campus);
    for(const key of ["borrowed","equipped","paper"]){
      const result=illustrationFor("access-coach-balanced-"+key,"",undefined,campus);
      assert.equal(result,key==="paper"?classroom(campus):campus==="campus-private"?"campus-stream":"campus-screen");
      scenes.add(result);
    }
  }
  assert.equal(scenes.size,13);
  for(const scene of scenes) assert.equal(readFileSync("public/"+scene+".webp").toString("ascii",8,12),"WEBP");
});

const origins = ["coach-family", "top-scorer", "elite-school", "county-school", "wealthy-family"];
const base = {
  origin: "county-school", firstSchoolWeek: 10, firstExamWeek: 46, secondSchoolWeek: 62, secondExamWeek: 97,
  week: 17, inClass: true, onCampus: true, offCampus: false, returned: false, leave: false, atHome: true,
  tags: [], resolved: [], roll: () => 0,
};
const context = { blocked: false, family: "open", month: 10, day: 15, hasStudied: true,
  network: {coach:"balanced", resources:true, informed:false} };
const scene = (w={}, c={}) => accessForWeek({...base,...w},{...context,...c});
const marked = (tag,w) => [tag,"tag-week:"+tag+":"+w];

test("寄宿未放假时不回家赴宴、改课或上家教，能留在学校取信",()=>{
  for(const origin of ["coach-family","wealthy-family"]) {
    assert.equal(scene({origin,atHome:false}),null);
    assert.ok(scene({origin,atHome:true}));
  }
  const tags=["enter","solo","paper"].flatMap((key,i)=>marked("access:"+key,17+i*2));
  const w={origin:"wealthy-family",week:25,atHome:false,leave:true,inClass:false,tags};
  assert.match(scene(w).id,/paper$/);
  tags.push(...marked("access:practice",25));
  assert.equal(scene({...w,week:29},{studyWeek:26}),null);
  assert.equal(scene({...w,week:29,atHome:true},{studyWeek:26}).id,"access-end-wealthy-family");
});

test("五种开局不同，在校备赛才有机会，选择过的支线不重来", () => {
  const starts = origins.map(origin=>scene({origin}));
  assert.equal(new Set(starts.map(e=>e.id)).size,5);
  for (const w of [{week:9},{offCampus:true},{leave:true},{returned:true},{onCampus:false},{inClass:false},{tags:["已退赛"]}]) assert.equal(scene(w),null);
  assert.equal(scene({}, {blocked:true}),null);
  assert.equal(scene({}, {hasStudied:false}),null);
  for (const [index,s] of starts.entries()) assert.equal(scene({origin:origins[index],resolved:[s.id]}),null);
  const catalog=accessCatalog();
  assert.equal(new Set(catalog.map(e=>e.id)).size,catalog.length);
  assert.ok(catalog.every(e=>e.archive?.category==="开局与路线" && e.choices.length>=2));
});

test("讲题先有报名，能走纸质回信，不在当周抢跑，缺回执和退赛都不触发",()=>{
  const tags = marked("access:enter",17);
  assert.equal(scene({tags}),null);
  assert.match(scene({week:19,tags}).id,/^access-peer-/);
  tags.push(...marked("access:solo",19));
  assert.match(scene({week:21,tags}).id,/^access-home-/);
  assert.equal(scene({week:21,tags,atHome:false}),null);
  assert.equal(scene({week:23,tags:["access:paper"]}),null);
  tags.push(...marked("access:paper",21));
  assert.match(scene({week:23,tags}).id,/^access-coach-/);
  assert.equal(scene({week:23,tags,returned:true}),null);
});

test("校园看就读学校，同校同届教练的性格和可用资源是两个维度",()=>{
  assert.equal(schoolIllustration("云泽县中学"),"campus-county");
  assert.equal(schoolIllustration("明理书院"),"campus-private");
  assert.equal(schoolIllustration("栖川实验中学"),"campus-public");
  const cases=[.05,.5,.95].flatMap(c=>[.01,.99].map(r=>networkFor(c,()=>r,"county-school",28)));
  assert.equal(new Set(cases.map(o=>o.coach+"/"+o.resources)).size,6);
});

test("六月办公室和秋季回访：认识的外校朋友、两次选择、同校停课与校外集训",()=>{
  const june = {week:52}, date = {month:6,day:24};
  const other={name:"小陈",school:"临江第一中学"};
  assert.equal(scene(june,date).id,"access-count");
  assert.deepEqual(scene(june,{...date,other}).textVariables,{NPC:other.name,学校:other.school});
  assert.equal(scene(june,{...date,day:10}),null);
  assert.equal(scene({...june,offCampus:true},date),null);
  for(const [choice,id] of [[0,"reply"],[1,"list"]]){
    const tags = marked(scene(june,date).choices[choice].effects.tags[0],52);
    const campus = {week:64, tags, inClass:false, leave:true};
    assert.equal(scene({...june,tags},date),null);
    assert.equal(scene(campus).id,"access-count-"+id);
    assert.equal(scene({...campus, offCampus:true}),null);
    assert.equal(scene({...campus,tags:[...tags,"access:counted"]}),null);
  }
});

test("讲题后必须再学过书，五种出身都可分享或自己练，不看出生条件发名次",()=>{
  for(const origin of origins) for(const how of ["notes","practice"]){
    const w={origin,week:32,tags:["enter","solo","paper",how].flatMap((k,i)=>marked("access:"+k,17+i*2))};
    assert.equal(scene(w,{studyWeek:23}),null);
    const end=scene(w,{studyWeek:28});
    assert.equal(end.id,"access-end-"+origin);
    assert.deepEqual(end.choices.map(c=>c.effects.tags[0]),["access:shared","access:tried"]);
    for(const c of end.choices) assert.equal(scene({...w,tags:w.tags.concat(c.effects.tags)},{studyWeek:30}),null);
  }
});
