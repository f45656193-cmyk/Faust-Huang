import test from "node:test";
import assert from "node:assert/strict";
import { normalizeMentalDevelopment, settleMentalWeek } from "../app/mental-state.ts";
import { lowSanStudyLoads } from "../app/low-san.ts";
import { weeklyActions } from "../app/game-data.ts";
import { subjectActions } from "../app/school-study.ts";
import { getPostScene } from "../app/post-career.ts";
import { plannerFixture } from "./planner-harness.mjs";

const {start}=plannerFixture();
const action=id=>weeklyActions.find(a=>a.id===id);
function runWeek(resilience, mode, rested=false, holiday=false) {
  const r=start();
  r().setSeed("HIGH3-FALL");
  r().startCareer();
  r().setFirstChoice(r().openingEvent.choices[0].id);
  r().confirmOpening();
  r().continueAfterEventResult();
  r().setWeek(101);
  r().startRegularReturn(r().playerStats,"回班");
  r().setWeek(holiday ? 133 : 120);
  for(let j=0;j<15;j++){
    const v=r();
    if(v.eventResultNotice) v.continueAfterEventResult();
    else if(v.pendingEvent){
      v.setEventChoice(v.pendingEvent.choices[0].id);
      r().resolvePendingEvent();
    } else if(v.senior){
      const {state,input}=v.senior;
      v.advanceSenior(getPostScene(state,input).choices[0].id);
    } else break;
  }
  r().setPlayerStats(p=>({...p,san:68,mindset:95,mental:normalizeMentalDevelopment({resilience})}));
  assert.ok(r().ordinaryCalendar.gradeThree);
  assert.equal(r().ordinaryCalendar.inClass, !holiday);
  assert.equal(r().remainingTime, holiday ? 10 : 4);
  if(rested) r().addAction(action("recovery"));
  for (let i=0; i<10 && r().remainingTime; i++)
    r().addAction(mode==="block" && r().remainingTime>=2 ? action("regular-study") : subjectActions[i % subjectActions.length]);
  assert.ok(r().canSettleWeek);
  r().settleWeek();
  return r().playerStats;
}

test("高三上两种满课表都消耗 SAN，韧性减轻压力但没有免单，休息仍有用",()=>{
  for(const mode of ["block","subject"]){
    const high=runWeek(88,mode), normal=runWeek(55,mode), rested=runWeek(88,mode,true);
    assert.ok(high.san<68,mode+" 实际 SAN "+high.san);
    assert.ok(high.mental.strain>0);
    assert.ok(normal.san<high.san);
    assert.ok(rested.san>high.san && rested.mental.strain<high.mental.strain);
  }
});

test("高三寒假学九点休一点只能缓解疲劳，不能拿回整周的自然恢复", () => {
  for (const mode of ["block", "subject"]) {
    const packed = runWeek(88, mode, false, true);
    const shortBreak = runWeek(88, mode, true, true);
    assert.ok(packed.san < shortBreak.san && shortBreak.san < 68);
    assert.ok(packed.mental.strain > shortBreak.mental.strain && shortBreak.mental.strain > 0);
  }
});

test("高韧性连续排满仍累积疲劳，留空或休息后逐步恢复", () => {
  let mental = normalizeMentalDevelopment({ resilience: 88 });
  let san = 68;
  const week = (studyPoints, rested = false) => settleMentalWeek({
    san: san - 5.1, netSanChange: -5.1, mindset: 95, mental,
    studyActions: 2, assessment: false, ordinarySchool: true, rested,
    regularPlan: { studyPoints, freePoints: 4, restPoints: Number(rested), senior: true, ...lowSanStudyLoads(studyPoints, 0, 4) },
  });
  for (let i = 1; i <= 10; i++) {
    const next = week(4);
    assert.ok(next.san < san && next.mental.strain > mental.strain);
    assert.equal(next.mental.overloadWeeks, i);
    ({ san, mental } = next);
  }
  const lighter = week(2), rested = week(2, true);
  assert.ok(lighter.mental.strain < mental.strain);
  assert.ok(rested.mental.strain < lighter.mental.strain && rested.mental.strain > 0);
  assert.ok(rested.passiveRecovery > lighter.passiveRecovery);
});

test("无可用时间、空课表和未回班的原结算一致", () => {
  const base = { san: 55, mindset: 80, mental: { resilience: 88 }, netSanChange: -3,
    studyActions: 0, assessment: false, ordinarySchool: true, rested: false };
  for (const freePoints of [0, 4]) {
    assert.deepEqual(settleMentalWeek({ ...base, regularPlan: { studyPoints: 0, freePoints, restPoints: 0, heavy: false, senior: true } }),
      settleMentalWeek(base));
  }
});
