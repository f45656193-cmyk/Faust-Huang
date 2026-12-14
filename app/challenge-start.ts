import type { GameChoice, GameEffect, GameEvent, WeeklyAction } from "./game-data.ts";

export type ChallengeId = "none" | "bus" | "pact";
type Challenge = Exclude<ChallengeId, "none">;

export const challengeOptions: { id: ChallengeId; title: string; description: string }[] = [
  { id: "none", title: "不加挑战", description: "" },
  { id: "bus", title: "赶末班车", description: "正常上课周，返家占 1 点时间。完整休息额外恢复 1 SAN。自主时间不足 2 点时免除。" },
  { id: "pact", title: "双线约定", description: "正常上课周，维持常规课可领 6 元资料费，否则家庭支持降 0.5。自主时间不足 2 点时免除。" },
];

export function challengeFromTags(tags: readonly string[]): ChallengeId {
  if (tags.includes("challenge:bus")) return "bus";
  if (tags.includes("challenge:pact")) return "pact";
  return "none";
}

type Phase = { isTraining: boolean; isLeave: boolean; fixed: readonly { title: string }[] };

export function challengeWeek(
  tags: readonly string[], phase: Phase, available: number, schedule: readonly WeeklyAction[], exempt: boolean,
): { cost: number; title: string; effects: GameEffect } {
  const mode = challengeFromTags(tags);
  if (mode === "none" || exempt || phase.isTraining || phase.isLeave || available < 2 ||
    !phase.fixed.some(item => item.title === "五天常规课程")) {
    return { cost: 0, title: "", effects: {} };
  }
  if (mode === "bus") {
    const rest = schedule.some(action => action.id === "recovery");
    return { cost: 1, title: "赶末班车 · 周末往返", effects: rest ? { san: 1 } : {} };
  }
  const studied = schedule.some(action => action.id === "regular-study");
  return { cost: 0, title: studied ? "双线约定 · 资料费到账 ¥6" : "双线约定 · 维持常规课",
    effects: studied ? { pocketMoney: 6 } : { familySupport: -0.5 } };
}

function choice(id: string, title: string, result: string, effects: GameEffect): GameChoice {
  return { id, title, result, preview: "", effects: { ...effects, tags: [`challenge-choice:${id}`] } };
}

function scene(mode: Challenge, title: string, body: string[], choices: GameChoice[], after?: string): GameEvent {
  const first = `challenge-${mode}`;
  const label = mode === "bus" ? "时不我待" : "一心二用";
  const id = after ? `${first}-after-${after}` : first;
  const prior = after ? `challenge-choice:${after}` : "";
  const step = after ? 2 : 1;
  return {
    id, label, title, body, choices, phase: "weekly", visualNovel: true, concealConsequences: true,
    archive: { category: "日常生活", group: `特殊开局 · ${label}`, clusterKey: id, order: step,
      timingNote: after ? "初遇至少五周后，正常到校" : "入学后正常到校" },
    causality: { chainId: first, step, ...(after && { requiresEvents: [first], closesChain: true, minimumWeeksAfterEvents: { [first]: 5 } }) },
    trigger: { earliestWeek: 1, latestWeek: 120, requiredTags: [`challenge:${mode}`],
      ...(after && { minimumWeeksAfterTags: { [prior]: 5 }, requiredTags: [`challenge:${mode}`, prior] }) },
  };
}

const busStart = scene("bus", "过道里的书包", [
  "周末放学，你从校门口跑到车站，一路提着松了腰带的校裤。末班车还在。挤过刷卡的那一堆人，你看见后排有个空座，丢着一只书包。",
  "「有人。」靠窗的女生说。你认得她，隔壁班领牛奶的。",
  "司机关上门。书包还在座位上。你站在旁边，等她把书包拿开。过了两个红绿灯，她在车窗的倒影里看了你一眼。",
], [
  choice("seat", "「他没赶上吧？」", "她抱起书包。你刚坐稳，她就说，「我同桌转学了。以前每回都是我先上车，顺手就给他占了。」你问转哪儿了。她说，管得松一点的学校。车上闷，玻璃上全是白气，她用袖口擦出一小块，给你指了指路边一张招生广告。", { social: 1, san: 1 }),
  choice("stand", "再往前挤挤", "前门有个穿工装的大叔，见你背得重，叫你把书包放他脚上。路上一刹车，你帮隔壁班捎的数学卷子从侧兜里滑出来，铺了一地。大叔弯下腰去捡，捡起一张念一句「又是八班的」。后排有个人在笑。", { san: -1, mindset: 0.5 }),
]);

export const challengeEvents: GameEvent[] = [
  busStart,
  scene("bus", "窗玻璃上写的字", [
    "这回是你先上的末班车。上次给转走的同桌占座的女生跑上来，拍了拍你搁在空座上的书包。你们两个坐到一块儿，她拆开一袋锅巴分给你。",
    "「你想过转学吗？」",
    "你记起她在这扇玻璃外头给你指过的学校。车开到那儿，广告换了，卖房子的。她把手指抵在玻璃上，写了个「转」，底下那个点滴下来，拖出很长的一道水。",
  ], [
    choice("ask", "「你同桌后来怎么样了？」", "「不怎么回消息。上个月倒是问我要了个英语听力的答案。」她翻了半天，给你看那几行聊天记录。她发过去的照片下面，还有一句周末要不要出来吃饭。已经是上上个周末了。", { social: 2 }),
    choice("admit", "「想过。今天就想。」", "她侧过身子，等你讲今天出了什么事。你从早自习讲起，讲着讲着嫌自己啰嗦，想省掉中间两节课。她说你刚才提到的那个老师也教她们班，别省，那两节课怎么了？", { san: 2, peerFavor: 1 }),
  ], "seat"),
  scene("bus", "八班的，往里走", [
    "车门还没开，你就看见上次帮你捡卷子的工装大叔在里面挥手。等挤上车，他朝你身后喊「八班的，往里走！」",
    "上回来不及解释，你替人捎了一摞八班的卷子，被大叔当成了八班的学生。现在全车都给八班的让出一条道。隔壁班领牛奶的女生把书包抱到腿上，拍了拍空位。",
  ], [
    choice("correct", "告诉大叔他记错了", "大叔把耳机摘下来，你只好又当着全车说了一遍。车开出好远，女生才贴着你的耳朵说，「我才是八班的。大叔刚才还嘱咐我，说你们班有个孩子，卷子上全是红叉，平时得多帮帮人家。」", { social: 1, san: -0.5 }),
    choice("ride", "「哎，来了！」", "靠窗的女生给你挪了挪地方。下车时司机问，你们八班下礼拜还补不补课？你正发愁，她替你答了。车门合上，她才说她就是八班的，还一本正经地通知你，「下礼拜八班补课。你不用来了，批准你转回原班。」", { san: 1, peerFavor: 1 }),
  ], "stand"),
  scene("pact", "复印店的赊账本", [
    "学校后门的复印店里，老板把账本推到你面前。前面一页全是各班课代表，翻过去，一张白纸，顶上单写了你的名字。",
    "你和家里说好，哪周抽了时间补常规课，就给六块钱印资料。家里人跟老板打过招呼，可以先记账，周末来结。至于这六块都印了什么，家里想看看。",
    "老板从嘴里取下圆珠笔帽。「写个总数？还是每张都给你写清楚？」身后排队的人伸长脖子看。",
  ], [
    choice("total", "「写一共多少就行。」", "老板写了个「6」，笔尖一顿，纸上洇出一团蓝。你把卷子夹到胳膊底下，听见后面的人也问能不能记账。老板说不能。那人指着你。老板说，他家里来过了，你家里来过吗？你把那页账本折了个角，提醒自己周末来结账。", { san: -1, mindset: 1 }),
    choice("detail", "「麻烦，按科目写。」", "老板写到语文停了笔。「你这个也算？」那是你托语文老师找的一篇小说。课本上只选了前半篇，刚说到有个人从外地回来了，就接了三道思考题。你说算的。老板把整篇小说记成了阅读训练。", { familySupport: 1, san: 0.5 }),
  ]),
  scene("pact", "两笔六块", [
    "周末去复印店对账，老板不在，店员把你那一页复印了一份让你带回去。纸上两个六块挨得很近，其中一个洇成了蓝疙瘩。家里人问，「上回给过六块了，怎么又欠了六块？」",
    "你记得自己只印过一回六块钱的卷子，赶紧把那一袋往桌上一倒。最上面一张印着「限时四十五分钟」，姓名栏空着。往下翻了好几张，还是空着。",
  ], [
    choice("count", "找出做过的那一摞", "你在做完的卷子里找到上回结账的小票，正好也是六块。再对日期，账上第二笔是收款。抽出小票时，夹着它的卷子从中间裂开了。正好有人拉开抽屉，递下来一卷胶带。你捏住一头，家里人捏住另一头，把那道错了三遍的题对得严丝合缝。谁也没提六块钱。", { familySupport: 1.5, san: -0.5 }),
    choice("phone", "把电话拨给老板", "老板那边吵得很，订书机咣咣响。他翻到账上那两个六，笑了。「前头是你欠我的，后头是你家还我的。还清了。」你听完松了口气，才发现手还压在姓名栏上。家里人把那张抽走，说正好，明天早上我给你计时。", { academics: 1, mindset: -0.5 }),
  ], "total"),
  scene("pact", "选文有删改", [
    "语文老师把你叫去。你以为是作业的事，走到办公桌旁，才看见那篇小说。上回你让复印店按科目记账，老板把它记成了语文阅读训练。现在纸上多了好几道铅笔线。",
    "「你家里来问我，这是哪年的高考题。」老师从卷子堆里抬头，「我说我也记不清了。」",
    "你俩都笑了。她把那几页纸摊开来，问你读到后面，觉得那个人回家是为了什么。",
  ], [
    choice("food", "「我觉得他就是回来吃顿饭。」", "「那他怎么一口都没吃？」你翻了两页，说饭还在锅里，他姐姐先问了他一句，这个月发了多少钱。他把钱全掏出来搁在灶台上，人就走了。老师又翻回开头，指着他一路揣在怀里的那副筷子。「这个细节我倒没留意。」", { reasoning: 1, san: 1 }),
    choice("unread", "「我还没读到那儿。」", "她把纸翻过来扣在桌上，说那不讲了。你站着没动。她看看你，又看看墙上的钟，把旁边的转椅勾了过来。「坐这儿读。有人来找你，就说我罚的。」", { san: 2, mindset: 0.5 }),
  ], "detail"),
];

export function nextChallengeEvent(
  tags: readonly string[], resolved: readonly string[], week: number, ordinaryClass: boolean,
  catalog: readonly GameEvent[] = challengeEvents,
): GameEvent | null {
  if (!ordinaryClass) return null;
  return catalog.find(({ id, trigger, causality }) =>
    !resolved.includes(id) && week >= trigger.earliestWeek && week <= trigger.latestWeek &&
    trigger.requiredTags?.every(tag => tags.includes(tag)) &&
    causality?.requiresEvents?.every(event => resolved.includes(event)) !== false &&
    Object.entries(trigger.minimumWeeksAfterTags ?? {}).every(([tag, gap]) => {
      const prefix = `tag-week:${tag}:`;
      return tags.some(item => item.startsWith(prefix) && week >= Number(item.slice(prefix.length)) + gap);
    })
  ) ?? null;
}

export function challengeEpilogue(tags: readonly string[]): string {
  const has = (id: string) => tags.includes(`challenge-choice:${id}`);
  if (challengeFromTags(tags) === "bus") {
    if (has("ask")) return "你后来也给一个很久没见的同学发过一句周末要不要出来吃饭，等回音的时候，想起了末班车上那袋开了口的锅巴。";
    if (has("admit")) return "后来你讲起念高中最烦的那一天，总有人劝你往好处想，只有当年末班车上那个女生叫你别省，接着讲。";
    if (has("ride") || has("correct")) return "那一路车换了新站牌，你还记得有人挤在人堆里喊「八班的」，你连头也没抬就知道喊的是你。";
  }
  if (tags.includes("challenge:pact")) {
    if (has("unread") || has("food")) return "后来买到那篇小说的单行本，你翻到课文结束的地方，没忍住，替它补了一行「选文有删改」。";
    if (has("phone")) return "每逢有人把秒表搁在你面前，你就想起那个周末，早饭刚端上桌，旁边已经铺好了一张限时四十五分钟的卷子。";
    if (has("count")) return "搬书时翻出一张从中间裂开的卷子，胶带早黄了，你还记得那晚有人帮你捏住了另一头。";
  }
  return "";
}
