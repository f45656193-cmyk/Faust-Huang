import test from "node:test";
import assert from "node:assert/strict";
import * as rel from "../app/relationship-content.ts";
import { nextRelationshipDailyEvent } from "../app/relationship-dailies.ts";
import { nextPersonalityDailyEvent } from "../app/relationship-personality-dailies.ts";
const id="rival-tang";
const candidate={rival:{id,name:"小唐",scope:"school-peer"},gender:"male",personalityKey:"reserved"};
const bond={...rel.defaultRelationship("A",id),route:"crush",bond:43,trust:22,romance:25,lastMeaningfulWeek:18};
const story=(seed,later=false,relation=bond)=>({
  candidates:[candidate],seed,week:later?48:20,playerGender:"female",san:64,
  relationships:{[id]:relation},retiredRivalIds:[],resolvedEvents:["desk","night","turn","rain",...(later?["confession"]:[])].map(stage=>"bondstory-"+id+"-"+stage),
  storyTags:later?["关系:"+id+":等待赛后","第一次省赛-最终名单确认"]:[],
});

test("日常和赛后都可能被拒，做选择之前看不出答案，同一存档重进答案相同",()=>{
 for(const later of [false,true]){
  const outcomes=new Set(), prompts=new Set();
  for(let i=0;i<256;i++){
   const ctx=story("LIFE-"+i,later);
   const event=rel.nextRelationshipStoryEvent(ctx);
   assert.deepEqual(event,rel.nextRelationshipStoryEvent(ctx));
   assert.equal(new Set(event.choices.map(c=>c.id)).size,event.choices.length);
   prompts.add(JSON.stringify([event.title,event.body,event.choices.map(c=>[c.title,c.preview])]));
   const choice=event.choices[0];
   const updated=rel.applyRelationshipChoice(bond,choice.id,ctx.week);
   outcomes.add(updated.route);
   if(updated.route==="strained") {
     assert.ok(choice.effects.san<0 && !choice.effects.tags.some(tag=>tag.includes("正式恋爱")));
     assert.equal(updated.breakupCount,0);
   }
  }
  assert.equal(prompts.size,1);
  assert.deepEqual(outcomes,new Set(["strained","dating"]));
 }
});

test("关心朋友不增加心动，回避也不能当作一次认真相处",()=>{
 const friend={...bond,route:"friend",romance:0};
 assert.equal(rel.applyRelationshipChoice(friend,"rel-friend-promise-"+id,20).romance,0);
 const drift=rel.applyRelationshipChoice(friend,"rel-daily-avoid-"+id,20);
 assert.equal(drift.lastMeaningfulWeek,18);
 assert.equal(drift.meaningfulInteractions,friend.meaningfulInteractions);
});
test("高好感但走完个人线的同学不挡其他人的事件",()=>{
 const ctx=story("TWO");
 ctx.candidates.unshift({...candidate,rival:{...candidate.rival,id:"rival-other"}});
 ctx.relationships["rival-other"]={...bond,route:"strained",bond:99,romance:72};
 assert.equal(rel.nextRelationshipStoryEvent(ctx)?.id,"bondstory-"+id+"-confession");
});
test("旧档里异常的同性暧昧不能继续派发暧昧剧情",()=>{
 for(let i=0;i<50;i++){
  const ctx={...story("SAME-"+i),playerGender:"male",isTraining:false,pocketMoney:99};
  for(const next of [rel.nextRelationshipStoryEvent,nextRelationshipDailyEvent,nextPersonalityDailyEvent])assert.equal(next(ctx),null);
 }
});

test("已有另一位恋人，不再触发别人的暧昧日常；读档时保留非恋爱选项",()=>{
 const noPartner=story("PAIR");
 const offer=rel.nextRelationshipStoryEvent(noPartner);
 const ctx={...noPartner,isTraining:false,pocketMoney:66,relationships:{[id]:bond,other:{route:"dating"}}};
 for(let i=0;i<80;i++){
   for(const next of [nextRelationshipDailyEvent,nextPersonalityDailyEvent])
     assert.equal(next({...ctx,seed:"PAIR-"+i}),null);
 }
 assert.equal(rel.restoreRelationshipEvent(offer,candidate,noPartner),offer);
 assert.equal(rel.restoreRelationshipEvent(offer,candidate,ctx),null);
 const turn=rel.nextRelationshipStoryEvent({...noPartner,relationships:{[id]:{...bond,route:"neutral"}},resolvedEvents:noPartner.resolvedEvents.slice(0,2)});
 const filtered=rel.restoreRelationshipEvent(turn,candidate,{...noPartner,playerGender:"male"});
 assert.deepEqual(filtered.choices.map(c=>c.id),turn.choices.map(c=>c.id).filter(id=>!id.startsWith("relationship-crush-")));
 assert.equal(filtered.choices.length,3);
});

test("被拒后隔几周再见，不拿赛后主动转身或过期记忆触发",()=>{
  const ctx={...story("RETURN"),onCampus:true,canGoOut:true,relationships:{[id]:{...bond,route:"strained"}}};
  const meetings=(tag,opts={})=>Array.from({length:30},(_,i)=>rel.nextRejectionMeeting({
    ...ctx,storyTags:["tag-week:关系:"+id+":"+tag+":20"],week:20+i,...opts,
  }));
  const shown=meetings("表白失败");
  assert.ok(shown.some(Boolean));
  assert.ok(shown.every((e,i)=>!e||i>=3&&i<=14));
  assert.ok(!meetings("赛后错过").some(Boolean));
  assert.ok(!meetings("表白失败",{onCampus:false}).some(Boolean));
  assert.ok(!meetings("表白失败",{resolvedEvents:[shown.find(Boolean).id]}).some(Boolean));
});

test("碰上队友离队或晚会给重逢让出两周余地，寒假仍不能在学校遇见",()=>{
  const ctx={...story("DATES-1"),relationships:{[id]:{...bond,route:"strained"}},onCampus:true,canGoOut:true,
    storyTags:["tag-week:关系:"+id+":表白失败:18"]};
  const scene=week=>rel.nextRejectionMeeting({...ctx,week});
  assert.ok(scene(24));
  assert.ok(scene(25));
  assert.ok(scene(26));
  assert.equal(rel.nextRejectionMeeting({...ctx,week:25,onCampus:false}),null);
  assert.equal(scene(27),null);
});

test("恢复旧档不把友情当爱情；修复旧版明确选了外校朋友的档，疏远后不强行恢复",()=>{
  const r={...bond,route:"neutral",sharedMemories:["rel-honest-external-talk-friend-rival-gu"]};
  const friend=rel.restoreRelationship(r,"TEST","rival-gu",true,21);
  assert.equal(friend.route,"friend");
  assert.equal(friend.romance,0);
  assert.equal(rel.restoreRelationship(r,"TEST","rival-gu",true,61).route,"neutral");
  assert.equal(rel.restoreRelationship(bond,"TEST",id,false,21).route,"friend");
  assert.equal(rel.restoreRelationship(bond,"TEST",id,true,21).route,"crush");
  assert.equal(bond.route,"crush");
});
test("关系更稳定、最近还在来往时，更可能得到回应；成绩不作为表白筹码",()=>{
  const count=r=>Array.from({length:1000},(_,i)=>rel.acceptsConfession(story("COMPARE-"+i),candidate,r)).filter(Boolean).length;
  const k=count(bond);
  const high=count({...bond,bond:83,trust:70,security:62,familiarity:38,reciprocity:60,romance:65});
  assert.ok(k>0&&high>k&&high<1000);
  assert.ok(count({...bond,lastMeaningfulWeek:1,conflict:30,estrangement:15})<k);
});

test("拒绝后能不能再做朋友，性格和相处经历都算数",()=>{
 const strained=rel.applyRelationshipChoice(bond,"rel-rejected-"+id,20);
 const answers=(personalityKey,history=strained)=>Array.from({length:800},(_,i)=>
   rel.friendshipAfterRejection("AGAIN-"+i,{...candidate,personalityKey},history));
 const distinct=new Set();
 for(const key of ["reserved","warm","competitive","playful","curious"]){
   const rows=answers(key);
   assert.deepEqual(new Set(rows),new Set(["friend","civil","closed"]));
   assert.deepEqual(answers(key),rows);
   distinct.add(rows.join(","));
   const count=(values,type)=>values.filter(x=>x===type).length;
   assert.ok(count(answers(key,{...strained,trust:70,security:55,familiarity:35}),"friend")>count(rows,"friend"));
   assert.ok(count(answers(key,{...strained,conflict:45,careDebt:8}),"closed")>count(rows,"closed"));
 }
 assert.equal(distinct.size,5);
});

test("试着打招呼未必能恢复友情；只点头和明确断联都不能靠预约或读档绕过",()=>{
 const strained=rel.applyRelationshipChoice(bond,"rel-rejected-"+id,20);
 const found=new Set();
 for(let i=0;i<240;i++){
   const ctx={...story("AFTER-"+i),relationships:{[id]:strained},storyTags:["tag-week:关系:"+id+":表白失败:20"],week:26,onCampus:true,canGoOut:true};
   const event=rel.nextRejectionMeeting(ctx);
   if(!event)continue;
   const answer=rel.friendshipAfterRejection(ctx.seed,candidate,strained);
   const state=rel.applyRelationshipChoice(strained,event.choices[0].id,26);
   found.add(answer);
   assert.equal(state.romance,0);
   if(answer==="friend"){assert.equal(state.route,"friend");continue;}
   assert.equal(state.friendshipBoundary,answer);
   assert.equal(state.lastMeaningfulWeek,strained.lastMeaningfulWeek);
   assert.equal(state.meaningfulInteractions,strained.meaningfulInteractions);
   assert.equal(rel.nextRejectionMeeting({...ctx,relationships:{[id]:state}}),null);
   const loaded=rel.restoreRelationship(JSON.parse(JSON.stringify(state)),ctx.seed,id,true,27);
   assert.equal(loaded.friendshipBoundary,answer);
   assert.deepEqual(rel.settleRelationshipWeek(loaded,true,27),rel.settleRelationshipWeek(loaded,false,27));
   assert.deepEqual(rel.applyRelationshipChoice(loaded,"relationship-friend-"+id,27),loaded);
 }
 assert.equal(found.size,3);
});
