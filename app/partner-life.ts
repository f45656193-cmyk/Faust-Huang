import type { GameEvent } from "./game-data.ts";
import type { DeepRelationship, RelationshipCandidate } from "./relationship-content.ts";
import { partnerRoutines } from "./partner-routines.ts";
import { partnerPlans } from "./partner-plans.ts";
import { partnerSenior } from "./partner-senior.ts";
import { partnerFriction } from "./partner-friction.ts";

type Personality = RelationshipCandidate["personalityKey"];
type Scene = typeof partnerPlans[Personality]["start"];
type Distance = keyof typeof partnerRoutines;
const names = { reserved: "内敛", warm: "温和", competitive: "好胜", playful: "活泼", curious: "好奇" };
const places = { school: "同校", near: "同省外校", far: "异地" };
const people = Object.keys(names) as Personality[];
type Person = { id: string; name: string; personalityKey: Personality };

function conversation(person: Person, scene: Scene, kind: string, group: string, order: number, variant = ""): GameEvent {
  const { id, name, personalityKey: key } = person;
  const alias = "couple-" + kind + "-" + key;
  const storyId = "couple-" + kind + "-" + id;
  const render = (s: string) => s.replaceAll("{NPC}", name);
  return {
    id: storyId, textAlias: alias, phase: order === 4 ? "ending" : "weekly", label: group,
    title: render(scene.title), body: scene.body.map(render), textVariables: { NPC: name },
    concealConsequences: true, lowSanOptional: true, visualNovel: true,
    archive: { category: "人物关系", group, order, clusterKey: group + "-" + order,
      variantKey: alias, variantLabel: names[key] + variant,
      timingNote: ["", "交往满六周的在校日常", "高二，交往已满十周", "上次谈到毕业去向至少三周后", "高三一模后", "有过摩擦，主动约好谈谈"][order] },
    trigger: { earliestWeek: 1, latestWeek: 160 },
    choices: scene.choices.map(([reply, title, result, effects]) => ({
      id: storyId + "-" + reply, textAlias: alias + "-" + reply,
      title: render(title), result: render(result), preview: "",
      effects: { ...effects, tags: ["couple:" + id + ":" + kind + ":" + reply] },
    })),
  };
}

function everyday(person: Person, distance: Distance) {
  return conversation(person, partnerRoutines[distance][person.personalityKey], "day-" + distance,
    "恋爱 · " + places[distance] + "的日子", 1);
}
function future(person: Person, answer?: string) {
  const plans = partnerPlans[person.personalityKey];
  const prior = plans.start.choices.find(([key]) => key === answer);
  return prior
    ? conversation(person, plans.follow[prior[0]], "answer-" + prior[0], "恋爱 · 毕业去哪儿", 3, " · " + prior[1])
    : conversation(person, plans.start, "plan", "恋爱 · 毕业去哪儿", 2);
}
export function seniorDate(key: Personality, name: string) {
  return conversation({ id: key, name, personalityKey: key }, partnerSenior[key], "senior", "恋爱 · 高三", 4);
}
function friction(person: Person) {
  return conversation(person, partnerFriction[person.personalityKey], "friction", "恋爱 · 说起上次的事", 5);
}
export function partnerCatalog() {
  return people.flatMap(personalityKey => {
    const person = { id: personalityKey, name: "{NPC}", personalityKey };
    return [...(Object.keys(places) as Distance[]).map(place => everyday(person, place)), future(person),
      ...partnerPlans[personalityKey].start.choices.map(([answer]) => future(person, answer)),
      seniorDate(personalityKey, person.name), friction(person)];
  });
}

type Window = {
  week: number; secondSchoolWeek: number; offCampus: boolean; inClass: boolean; onCampus?: boolean; leave: boolean;
  resolved: string[]; tags: string[]; roll: (key: string) => number;
};
export function canTalk(r?: Partial<DeepRelationship>) {
  return r?.route === "dating" && !r.secretContact && !r.friendshipBoundary;
}
export function partnerStory(w: Window, candidate: RelationshipCandidate, r: DeepRelationship) {
  if (!canTalk(r) || w.offCampus || !(w.onCampus ?? (w.inClass && !w.leave))) return null;
  const { rival: { id, name, scope }, personalityKey } = candidate;
  const person = { id, name, personalityKey };
  const began = r.datingSince ?? r.lastBreakupWeek ?? 0;
  if (r.requestedTalkWeek !== undefined && r.requestedTalkWeek >= began && w.week > r.requestedTalkWeek &&
      !w.resolved.includes("couple-friction-" + id)) return friction(person);
  const together = w.week - began;
  const plan = "couple-plan-" + id;
  const time = (event: string) => Number(w.tags.find(t => t.startsWith("event-week:" + event + ":"))?.split(":").at(-1));
  const started = time(plan);
  if (started >= began && w.week - started >= 3) {
    const prior = partnerPlans[personalityKey].start.choices.find(([answer]) =>
      w.tags.includes("couple:" + id + ":plan:" + answer));
    if (prior) {
      const reply = future(person, prior[0]);
      if (!w.resolved.includes(reply.id) && (w.week - started >= 6 || w.roll("answer-" + id) < .55)) return reply;
    }
  }
  const distance = scope === "national" ? "far" : scope === "province" ? "near" : "school";
  const dayId = "couple-day-" + distance + "-" + id;
  if (w.inClass && !w.leave && together >= 6 && !w.resolved.includes(dayId) && !(w.week - started < 4) && w.roll("ordinary-" + id) < .32)
    return everyday(person, distance);
  if (together >= 10 && w.week >= w.secondSchoolWeek && !w.resolved.includes(plan) &&
      !(w.week - time(dayId) < 3) && w.roll("plans-" + id) < .28) return future(person);
  return null;
}

export function partnerReply(r: DeepRelationship, choice: string, week: number): DeepRelationship {
  if (!canTalk(r)) return r;
  const close = choice.endsWith("-close");
  const push = choice.endsWith("-push");
  const shift = (n: number, change: number) => Math.max(0, Math.min(100, n + change));
  return { ...r, lastInteractionWeek: week, lastMeaningfulWeek: week,
    ...(choice.startsWith("couple-friction-") ? { requestedTalkWeek: undefined } : {}),
    meaningfulInteractions: r.meaningfulInteractions + 1, sharedMemories: [...r.sharedMemories, choice].slice(-12),
    bond: shift(r.bond, close ? 1.5 : push ? -1 : 0),
    trust: shift(r.trust, push ? -.5 : close ? .5 : 1),
    security: shift(r.security, push ? -1 : .5), conflict: shift(r.conflict, push ? 1.5 : -.5),
    careDebt: Math.max(0, r.careDebt - (push ? 0 : 1)), estrangement: shift(r.estrangement, push ? 0 : -.5) };
}

export const waysToSpend = { listen: "听听近况", share: "讲自己的事", sorry: "把上次的事谈谈" };
export type TimeTogether = keyof typeof waysToSpend;

export function spendTime(r: DeepRelationship, choice: TimeTogether, week: number): DeepRelationship {
  const friction = r.conflict >= 2;
  if (choice === "sorry") return { ...r, requestedTalkWeek: week, conflict: Math.max(0, r.conflict - (friction ? 1.25 : .25)),
    tension: Math.max(0, r.tension - 1), security: Math.min(100, r.security + .35) };
  return choice === "listen"
    ? { ...r, careDebt: Math.max(0, r.careDebt - .8), reciprocity: Math.min(100, r.reciprocity + .4) }
    : { ...r, trust: Math.min(100, r.trust + .3), reciprocity: r.reciprocity > 50 ? r.reciprocity - .4 : r.reciprocity };
}
