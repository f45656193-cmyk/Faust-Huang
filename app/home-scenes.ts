import type { GameEffect, GameEvent } from "./game-data.ts";
import type { FamilyProfileKey } from "./family-weekly-content.ts";
import { homeMeetings } from "./home-school-meeting.ts";
import { homeTalks } from "./call-home-stories.ts";
import { revisitWhy, whyQuestion } from "./why-biology.ts";
import { coachHome } from "./coach-home.ts";
import { parentPortraits } from "./parent-portraits.ts";
import { earlyPlans } from "./early-plans.ts";
import type { SchoolStanding } from "./school-history.ts";
import { rankFall, rankRise } from "./school-reactions.ts";

const homes: Record<FamilyProfileKey, string> = {
  anxious: "焦虑波动型", results: "结果导向型", longterm: "长期规划型", open: "包容沟通型",
};
type Scene = { title: string; body: string[]; choices: [string, string, string, GameEffect][] };
type Topic = keyof typeof homeTalks.open;

function familyEvent(family: FamilyProfileKey, key: string, scene: Scene, note: string, topic?: Topic): GameEvent {
  const id = "home-" + family + "-" + key;
  const group = topic ? "跟家里聊一会儿" : "家校之间 · " + homes[family];
  const order = topic ? ["plain", "tired", "distant"].indexOf(topic) + 1 : key === "meeting" ? 1 : 2;
  const source = homeMeetings[family].start.choices.find(([reply]) => key === "after-" + reply);
  return {
    id, label: group, phase: "weekly", title: scene.title, body: scene.body, lowSanOptional: true,
    concealConsequences: true, trigger: { earliestWeek: 1, latestWeek: 120 },
    archive: { category: "家庭与教练", group, order, timingNote: note,
      ...(topic ? { clusterKey: "home-talk-" + topic, variantKey: family, variantLabel: homes[family] }
        : source ? { clusterKey: "home-meeting-" + family, variantKey: key, variantLabel: source[1] } : {}) },
    choices: scene.choices.map(([reply, title, result, effects]) => ({
      id: id + "-" + reply, title, result, preview: "",
      effects: { ...effects, tags: ["home:" + family + ":" + key + ":" + reply] },
    })),
  };
}

function talk(family: FamilyProfileKey, topic: Topic) {
  const when = { plain: "日常", distant: "家庭支持偏低", tired: "身心疲惫" };
  return familyEvent(family, "talk-" + topic, homeTalks[family][topic], "在校周主动联系家里 · " + when[topic], topic);
}
function meeting(family: FamilyProfileKey, branch?: string) {
  const scenes = homeMeetings[family];
  return branch
    ? familyEvent(family, "after-" + branch, scenes.follow[branch], "家长会后至少两周，回到普通课堂时")
    : familyEvent(family, "meeting", scenes.start, "参加常规考试后，在校家长会");
}

export function homeCatalog() {
  return (Object.keys(homes) as FamilyProfileKey[]).flatMap(key => [
    meeting(key), ...Object.keys(homeMeetings[key].follow).map(branch => meeting(key, branch)),
    talk(key, "plain"), talk(key, "tired"), talk(key, "distant"),
  ]);
}

function portrait(coach: boolean, family: FamilyProfileKey, answer?: string): GameEvent {
  const variants = coach ? coachHome[family] : parentPortraits[family];
  const alias = "portrait-" + (coach ? "coach-" : "home-") + family;
  const id = answer ? alias + "-after-" + answer : alias;
  const scene = answer ? variants.follow[answer] : variants.start;
  const group = coach ? "家里也有一位教练" : "我眼里的爸妈";
  const prior = variants.start.choices.find(([key]) => key === answer);
  return {
    id, phase: "weekly", label: group, title: scene.title, body: scene.body,
    trigger: { earliestWeek: 1, latestWeek: 120 }, lowSanOptional: true, concealConsequences: true,
    archive: { category: "家庭与教练", group, order: answer ? 2 : 1,
      clusterKey: group + (answer ? "-after" : "-start"), variantKey: id,
      variantLabel: homes[family] + (prior ? " · " + prior[1] : ""),
      timingNote: answer ? "第一次谈话至少四周后，在校期间" : "高一备赛期间" },
    choices: scene.choices.map(([key, title, result, effects]) => ({
      id: id + "-" + key, title, result, preview: "", effects: { ...effects, tags: [id + ":" + key] },
    })),
  };
}

export function portraitCatalog() {
  return [true, false].flatMap(coach => (Object.keys(homes) as FamilyProfileKey[]).flatMap(family => [
    portrait(coach, family),
    ...(coach ? coachHome : parentPortraits)[family].start.choices.map(([key]) => portrait(coach, family, key)),
  ]));
}

export function portraitForWeek(w: HomeWeek & { firstExamWeek: number }, family: FamilyProfileKey) {
  if (w.atHome === false || !w.onCampus || w.offCampus || w.week < w.firstSchoolWeek + 2) return null;
  const coach = w.origin === "coach-family";
  const start = portrait(coach, family);
  if (!w.resolved.includes(start.id)) {
    if (w.returned || w.week >= w.firstExamWeek - 4 || w.roll("portrait") >= (coach ? .36 : .17)) return null;
    return start;
  }
  const prior = start.choices.find(c => w.tags.includes(c.effects.tags![0]));
  const date = Number(w.tags.find(t => t.startsWith("event-week:" + start.id + ":"))?.split(":").at(-1));
  if (!prior || !Number.isFinite(date) || w.week - date < 4 || (w.week - date < 9 && w.roll("portrait-next") >= .4)) return null;
  const reply = portrait(coach, family, prior.effects.tags![0].split(":")[1]);
  return w.resolved.includes(reply.id) ? null : reply;
}

function planScene(family: FamilyProfileKey, step: "start" | "follow"): GameEvent {
  const { title, body, choices } = earlyPlans[family][step];
  const id = "campus-horizon-home-" + family + "-" + step;
  const group = "升学 · 家里先提的事";
  return {
    id, title, body, phase: "weekly", label: group, lowSanOptional: true, concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    archive: { category: "家庭与教练", group, clusterKey: "campus-horizon-home-" + step,
      variantKey: family, variantLabel: homes[family], order: step === "start" ? 1 : 2,
      timingNote: step === "start" ? "富裕家庭 · 高一在校时" : "高一曾经答应，升入高二后" },
    choices: choices.map(([title, result, tag], index) => ({
      id: id + "-" + index, title, result, preview: "", effects: { tags: tag ? [tag] : [] },
    })),
  };
}

export const earlyPlanCatalog = () => (Object.keys(earlyPlans) as FamilyProfileKey[])
  .flatMap(family => [planScene(family, "start"), planScene(family, "follow")]);

type SchoolRecord = { week: number; moments?: {
  title: string; kind?: string; assessmentType?: string;
  schoolScores?: Record<string, number>; schoolStanding?: SchoolStanding;
}[] };
type HomeWeek = {
  week: number; firstSchoolWeek: number; secondSchoolWeek: number; secondExamWeek: number;
  origin: string; inClass: boolean; onCampus?: boolean; atHome?: boolean; roomForMeeting?: boolean; examPending?: boolean; crisis?: boolean;
  returned: boolean; leave: boolean; offCampus: boolean;
  actions: string[]; tags: readonly string[]; resolved: readonly string[]; roll: (key: string) => number;
};

function rankScene(direction: "rise" | "fall", role: keyof typeof rankFall): GameEvent {
  const scene = role === "top" ? rankFall.top : (direction === "rise" ? rankRise : rankFall)[role];
  const id = "school-rank-" + direction + "-" + role;
  const group = "校考之后 · " + (direction === "rise" ? "名次进步" : "名次下滑");
  const variantLabel = role === "top" ? "班主任 · 在队的中考状元" : role === "teacher" ? "班主任" : homes[role];
  return {
    id, title: scene.title, body: scene.body, phase: "weekly", label: "校考之后",
    lowSanOptional: true, concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 140 },
    archive: { category: "家庭与教练", group, order: 1, clusterKey: "school-rank-" + direction,
      variantKey: role, variantLabel, timingNote: "近期两次实考名次明显变化，正常上课时；家长场景还需周末回家" },
    choices: scene.choices.map(([key, title, result, effects]) => ({
      id: id + "-" + key, title, result, effects, preview: "",
    })),
  };
}

export function schoolReactionCatalog() {
  const roles = ["teacher", ...Object.keys(homes)] as (FamilyProfileKey | "teacher")[];
  return [rankScene("fall", "top"), ...roles.flatMap(role => [rankScene("fall", role), rankScene("rise", role)])];
}

function recentRankScene(w: HomeWeek, family: FamilyProfileKey, records: readonly SchoolRecord[]) {
  // Use the comparison recorded at review. A new exam without a comparison supersedes any older story.
  const attended = (m: NonNullable<SchoolRecord["moments"]>[number]) =>
    m.kind === "assessment" && m.assessmentType === "school";
  const last = records.findLast(r => r.week < w.week && r.moments?.some(attended));
  if (!last || w.week - last.week > 3) return null;
  const result = last.moments?.find(attended)?.schoolStanding;
  if (!result?.previousRank || !result.previousWeek || result.previousWeek < 1 || result.previousWeek >= last.week) return null;
  const { rank, previousRank, participants } = result;
  if (!Number.isInteger(participants) || ![rank, previousRank].every(n => Number.isInteger(n) && n > 0 && n <= participants)) return null;
  const change = previousRank - rank;
  const direction = change > 0 ? "rise" : "fall";
  const top = w.origin === "top-scorer" && !w.returned &&
    previousRank <= Math.ceil(participants * .02) && rank >= 24 && change <= -15;
  if (!top && Math.abs(change) < Math.max(15, participants * .05)) return null;
  // Only one conversation per direction, even if the next weekend opens a different setting.
  if (w.resolved.some(id => id.startsWith("school-rank-" + direction + "-")) ||
      w.roll("school-rank") >= (top ? .78 : .34)) return null;
  const role = top ? "top" : w.atHome !== false && w.roll("school-rank-home") < .65 ? family : "teacher";
  return { ...rankScene(direction, role), textVariables: { 上次名次: String(previousRank), 本次名次: String(rank) } };
}

// Re-read the actual attended exams and replies. Scheduling a scene is not answering it.
export function homeForWeek(w: HomeWeek, family: FamilyProfileKey, records: readonly SchoolRecord[],
  stats: { san: number; mindset: number; familySupport: number }) {
  const inLessons = w.inClass && !w.leave;
  if (w.offCampus || !(w.onCampus ?? inLessons)) return null;
  const seen = (id: string) => w.resolved.includes(id);
  const since = (id: string) => w.week - Number(w.tags.find(tag => tag.startsWith("event-week:" + id + ":"))?.split(":").at(-1));
  const meetingId = "home-" + family + "-meeting";
  const answered = homeMeetings[family].start.choices.find(([key]) =>
    w.tags.includes("home:" + family + ":meeting:" + key));
  const canVisit = w.atHome !== false;
  if (canVisit && inLessons && answered && since(meetingId) >= 2) {
    const scene = meeting(family, answered[0]);
    if (!seen(scene.id) && (since(meetingId) >= 4 || w.roll("reply") < 0.64)) return scene;
  }
  if (inLessons && w.origin === "top-scorer") {
    if (w.returned && since(whyQuestion.id) >= 3) {
      const last = revisitWhy(w.tags, "return");
      if (last && !seen(last.id)) return last;
    }
    if (!w.returned && !seen(whyQuestion.id) && w.week < w.secondSchoolWeek &&
        records.some(r => r.week <= w.week && w.week - r.week <= 7 && r.moments?.some(m => m.schoolScores && m.title.includes("期中"))))
      return whyQuestion;
  }
  if (w.actions.includes("family-time")) {
    const topic = stats.familySupport < 45 ? "distant" : stats.san < 56 || stats.mindset < 45 ? "tired" : "plain";
    const canCall = family === "anxious" && topic !== "distant";
    const chat = talk(family, topic);
    if ((canVisit || canCall) && !seen(chat.id)) return chat;
    if ((canVisit || family === "anxious") && !seen(talk(family, "plain").id)) return talk(family, "plain");
  }
  if (inLessons && !w.examPending && !w.crisis && stats.san > 34) {
    const reaction = recentRankScene(w, family, records);
    if (reaction) return reaction;
  }
  // Leave time for the second half before a term ends or the final league starts.
  if (canVisit && inLessons && w.roomForMeeting !== false && !seen(meetingId) && !answered &&
      w.week >= w.firstSchoolWeek + 5 && w.week < w.secondExamWeek - 6 &&
      records.some(r => r.week <= w.week && w.week - r.week <= 4 && r.moments?.some(m => m.schoolScores && /月考|期中/.test(m.title))) &&
      w.roll("home-meeting") < 0.27) return meeting(family);
  if (seen(horizon.id) || w.tags.some(t => t.startsWith("horizon:"))) return null;
  if (w.origin === "wealthy-family") {
    if (!canVisit) return null;
    const start = planScene(family, "start");
    if (!seen(start.id)) {
      return w.week >= w.firstSchoolWeek + 3 && w.week < w.secondSchoolWeek - 12 &&
        w.roll("home-plan") < 0.16 ? start : null;
    }
    const follow = planScene(family, "follow");
    const agreed = earlyPlans[family].start.choices.some(([, , tag]) => tag && w.tags.includes(tag));
    return agreed && !seen(follow.id) && w.week >= w.secondSchoolWeek && w.week < w.secondExamWeek - 2 &&
      since(start.id) >= 12 && w.roll("home-plan-return") < 0.24 ? follow : null;
  }
  if (w.week >= w.secondSchoolWeek + 1 && w.week < w.secondExamWeek - 2 && w.roll("horizon") < 0.16) return horizon;
  return null;
}

export const horizon: GameEvent = {
  id: "campus-horizon", phase: "weekly", title: "复印室门口多了一本册子", label: "升学 · 另一张申请表",
  lowSanOptional: true, concealConsequences: true, trigger: { earliestWeek: 1, latestWeek: 120 },
  archive: { category: "常规校园", group: "升学 · 另一张申请表", order: 1, timingNote: "高二在校周，含校内停课和退赛回班" },
  body: [
    "册子的封皮上写着「上届申请经验，阅后放回」。里面一张港校面试的草稿，一页澳门的书院收费表。最厚的一沓是英国申请材料，订书钉只穿透了一半。",
    "有人在「请尽早联系写推荐信的老师」底下画了三道线，旁边另一个人的字小得可怜。「别挑老师刚改完你们班月考卷子的时候去。」",
    "复印室阿姨下班了，伸手来收册子。你问能不能借走一晚。她从抽屉里翻出登记本，叫你把班级也写上。",
  ],
  choices: [
    { id: "horizon-writing", title: "找篇旧文章，试着写写自己", preview: "", effects: { tags: ["horizon:writing"] },
      result: "第一稿从小学三好学生写起。语文老师读到第三行就把纸翻过来了，问背面那幅图是怎么回事。你给她讲了半节课，讲到后来她把笔递过来。「写这个。你刚才说的，照着写。」" },
    { id: "horizon-aid", title: "抄下费用，跟爸妈算笔账", preview: "", effects: { tags: ["horizon:aid"] },
      result: "你拨通家里的电话，照着抄下的数字念，爸爸在那头按计算器。按到第三遍，才发现一个人算的是一学期，另一个人算的是一年。纸上重新分了栏，哪些奖入学就评，哪些得自己递材料，还有一行，第二年要是拿不到呢？" },
    { id: "horizon-talk", title: "午休去找英语老师试讲", preview: "", effects: { tags: ["horizon:talk"] },
      result: "背好的稿子两分钟就念完了。隔壁桌的老师剥着橘子，用英语问你，为什么偏偏挑这个题目。等你把第一句话凑齐，橘子皮已经在桌上摊成一朵花了。晚自习前你把稿子交给同学，让他随便问，越偏越好。" },
    { id: "horizon-skip", title: "算了，借给后面的人吧", preview: "", effects: {},
      result: "后面的同学抱着册子跑去赶车，登记本上你的班级写了一半。阿姨拿橡皮替你擦了，说想看就再来，放暑假前她都在。" },
  ],
};
