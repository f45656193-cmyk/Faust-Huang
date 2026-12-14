import type { GameEvent } from "./game-data";
import type { KeepsakeFamilyKey } from "./causal-life-events";

type Speaker = KeepsakeFamilyKey | "coach";
type Talk = { title: string; body: string; talk: string; refuse: string };

export const intervention: Record<Speaker, Talk> = {
  anxious: {
    title: "厨房里还亮着灯",
    body: "你去厨房接水，妈妈正背对着门刷锅。煤气灶上两口锅都洗干净了，她还在拿钢丝球蹭锅底那一小块黑。“我今天去问你们班主任了。”水龙头一关，声音高得吓了你一跳。“你要是现在不学竞赛了，回班还跟得上。再拖，我怕人家连这句话都不肯说了。”",
    talk: "你说想先问问教练。她急着去找纸，把两只手往睡衣上一抹，笔尖还是洇出个黑点。你把想问的几句话写在旁边。临睡前，她从门缝里递进来一张抄干净的。",
    refuse: "“我还想再考一次。”你说。她把锅翻过来，黑的地方小了一圈。“考完不许瞒我。”你答应了。半夜起来上厕所，那口锅倒扣在池沿，底下垫着你小时候用的洗脸盆。",
  },
  results: {
    title: "发票背面的三行数",
    body: "饭吃了一半，爸爸把钱包里攒的几张票据摊在桌上。你以为他要算钱。他翻到背面，念出来的却是你几次报给他的分数。你想说这几次考的东西差得远，他把筷子往碗沿一搁。“那你告诉我，拿什么看得出你学得怎么样？要是照现在这么学，我看不如趁早退了。”",
    talk: "你说得把卷子拿回来摆在一块儿看。爸爸把票据又塞回去，塞了两次，纸角一直露在外面。“行，找个你们教练在的日子，我去请半天假。”",
    refuse: "“不退。下次把卷子也给你看。”他问下一次是什么时候。你说还没通知。他把三行数指给你看，叫你先把每一回的满分添上去。",
  },
  longterm: {
    title: "两份作息表",
    body: "爸爸去学校办事，顺道从年级组要了份普通班的作息表。两张纸头顶对齐，晚饭以下的格子全错开了。他拿尺子横着比了一阵。“你自己瞧，哪天还有空补前头落的课？”你指了指星期天。他把尺子挪过去。星期天那栏里，写着你刚加的两节自习。“咱们商量商量，竞赛要不就学到这儿吧。”",
    talk: "你把两张表都折好，说明天带去给教练看看，能挪的先挪。爸爸把那把尺子也递给你。上头用圆珠笔点了七八个点，都是他刚才替你找出来的空当。",
    refuse: "你摇摇头。他等了一会儿，把星期天那两格用铅笔轻轻框住。“那下回考完再算算，这两节到底留给哪头。”你把纸贴在桌前，尺子忘在了饭桌上。",
  },
  open: {
    title: "路口绕了一圈",
    body: "走过小卖部，你才发觉妈妈领你绕了远。小区后门早就封了，开学前你们还在这儿白走过一回。“你是不是怕跟我说不学了呀？”你笑了一声，她没跟着笑。“我倒真想让你退。你现在回家，往床上一躺，连鞋都懒得脱。我有时候在门口站半天，不知道该不该叫你起来吃饭。”",
    talk: "你说得找教练谈谈，自己一个人也没想清楚。她说那就慢慢讲。你们沿着围墙又走了一趟，这回是谁先拐的弯，你没留意。",
    refuse: "“我想学。就是累。”妈妈没再往前走。你俩靠着封死的铁门站了一会儿，她说下回考完一块儿出来吃碗面，考成什么样都去。回家的路上，你问她还开不开那家老店。",
  },
  coach: {
    title: "教练把你的椅子勾了回来",
    body: "你刚把椅子推进桌肚，教练用鞋尖勾住横杠，叫你坐一会儿。人走光了，走廊上有人挨间教室落锁。“下学期还给你留座吗？”你说留啊。他把手里的笔帽按得咔咔响。“我看你这样耗着，倒不如回班。今天咱俩把话说开。”",
    talk: "你说想知道回班得办什么手续。教练把笔帽按了回去，从抽屉里摸出张旧表，姓名那一栏用手捂着。“先拿回去跟家里商量。看格式就行，别照着人家的理由抄。”",
    refuse: "你说还来。他用笔帽点了点你手里那摞卷子。“那就下回考完，咱俩单独对一遍。”锁门的师傅在外面催了两声。你把椅子推进去，这次他把脚收了回去。",
  },
};

type Reply = [string, string, NonNullable<GameEvent["choices"][number]["effects"]>];
type ReturnVisit = { title: string; body: string; choices: Reply[] };

const returns: Record<Speaker, ReturnVisit> = {
  anxious: {
    title: "还没问，你就先说了",
    body: "上次在厨房里答应过妈妈，出了分就告诉她。你一口气报完，她嗯了一声，低头把豆角掰成两截。你等着她问考了第几。掰到最后一根，她才说：“我昨晚排练了好几遍，想好了不问排名的。你要不还是告诉我吧。”",
    choices: [
      ["从第一题讲起", "你摘了根豆角当笔，在桌上给她画图。妈妈听了半天，问你，卷子上也印得这么小吗？你俩都笑了。等你讲到排名，锅里的水已经烧下去半指。", { familySupport: 3, san: -0.6 }],
      ["“咱俩再忍一晚上。”", "妈妈把空袋子团了团，扔进垃圾桶。吃饭的时候她几次抬头，你就往她碗里夹豆角。最后她把碗捂住，说真吃不下了。", { san: 1.6, mindset: 0.5 }],
    ],
  },
  results: {
    title: "那张票快褪成白纸了",
    body: "你照约定把这次的题摊给爸爸看。他掏出那张票，背面的圆珠笔字还在，正面买过什么已经看不清了。你挑了道题念给他听。念到第三行，他说慢点，前两个条件他还没记住。",
    choices: [
      ["给他找张草稿纸", "爸爸把题里的条件抄了两遍，终于发现自己把两组数字看串了。你把自己划得乱七八糟的草稿翻给他看，两个箭头正好交了个叉。那张草稿被他折成四折，跟发票放在了一起。", { familySupport: 2.5, reasoning: 0.3 }],
      ["先把这回的分记上", "你替他写下分数和满分，顺手把笔揣进兜。爸爸翻了一会儿卷子，喊住你。你都想好怎么回答了，他伸出手：“笔。明早上班要用。”", { familySupport: 1, san: 1.1 }],
    ],
  },
  longterm: {
    title: "星期天的铅笔框",
    body: "成绩出来后，爸爸又把那两张作息表找了出来。你看见星期天框起来的两格，想起那晚你俩争了好久。如今真把这两节课交给你，你倒想往里填个“睡”字。爸爸把橡皮推过来：“自己改吧。”",
    choices: [
      ["写个大大的“睡”", "字写得太大，最后一横越过了表格。爸爸拿橡皮擦掉那截尾巴，在空白处写上“别叫”。你把纸往门上一贴，字朝外。", { san: 2.2, familySupport: 0.8 }],
      ["留一节给落下的功课", "你去找那几本很久没翻的书，爸爸蹲在地上帮你拆捆书的绳子。抽出第一本，你就看到一张夹扁的糖纸。原来那会儿你爱吃这个味儿。", { familySupport: 2.8, mindset: 0.4 }],
    ],
  },
  open: {
    title: "说好要吃的那碗面",
    body: "出了成绩，你和妈妈去找那家面馆。招牌换了，老板还是原来那个。妈妈要了两个小碗，老板隔着热气看你一眼：“还跟小时候一样分一碗啊？都多大了。”你记起小时候，碗底最后一个肉丸永远是你的。",
    choices: [
      ["点两碗，说说这次考试", "你讲到考场上最慌的那几分钟，妈妈停下筷子听，面条一根根滑回汤里。你把肉丸夹给她。这回她没夹回来，咬了一口，嘶地吸了好久的气。", { familySupport: 3, mindset: 0.7 }],
      ["“一碗，再来盘锅贴。”", "第二锅锅贴出炉，你们聊到隔壁店铺都换过几任老板了。走到路口，妈妈忽然说：“今天这条路近多了。”你俩谁也没提成绩。", { familySupport: 1, san: 2 }],
    ],
  },
  coach: {
    title: "这回椅子是拉开的",
    body: "上回谈完，你还以为教练早忘了那句“单独对一遍”。这次成绩一出来，他就在旁边摆了张空椅子。你坐下，他把答案翻到背面：“等会儿再看这个。你先说，当时从哪儿开始犹豫的？”",
    choices: [
      ["照考场上的顺序讲", "讲到一半，你把前面说过的一句话又说了一遍。教练敲敲桌子：“就这儿，你刚才绕回来了。”你在纸上画了个圈。下一题，他把笔递给你，叫你自己找。", { coachFavor: 3, reasoning: 0.5, san: -0.8 }],
      ["把最没底的那题翻出来", "题边画满了小问号。教练看了一眼说这题他也得想想。你们并排坐了十来分钟，走廊的灯亮了。他把你那页折了个角：“明天上课先讲它。”", { coachFavor: 1.5, mindset: 1 }],
    ],
  },
};

type Actor = "coach" | "family";
export const interventionTag = (actor: Actor) => actor === "coach" ? "教练单独谈过退赛" : "家里谈过退赛";
export function hasIntervened(tags: readonly string[], actor: Actor) {
  // Pre-split saves didn't record who spoke. Don't replay the old opening.
  return tags.includes(interventionTag(actor)) || (tags.includes("曾被家长或教练劝退") &&
    !tags.includes(interventionTag(actor === "coach" ? "family" : "coach")));
}
export const promiseTag = (actor: Actor, week: number) => `${interventionTag(actor)}·等成绩:${week}`;

export function returnVisit(speaker: Speaker, week: number): GameEvent {
  const scene = returns[speaker];
  const id = "intervention-revisit-" + speaker;
  return {
    id, phase: "weekly", label: speaker === "coach" ? "教练约谈" : "家庭生活",
    title: scene.title, body: [scene.body], concealConsequences: true, visualNovel: true,
    archive: { category: "离队与退赛", group: "家长与教练劝退", order: 1,
      clusterKey: speaker === "coach" ? id : "intervention-revisit-family",
      variantLabel: { anxious: "焦虑波动型", results: "结果导向型", longterm: "长期规划型", open: "包容沟通型", coach: "教练" }[speaker],
      timingNote: "拒绝退赛后，等新的考试成绩出来" },
    trigger: { earliestWeek: week, latestWeek: week },
    choices: scene.choices.map(([title, result, effects], i) => ({ id: id + "-" + i, title, preview: "", result, effects })),
  };
}

type History = { week: number; moments?: { kind: string; assessmentType?: string }[] };
export function dueVisit(family: KeepsakeFamilyKey, tags: readonly string[], resolved: readonly string[],
  records: readonly History[], week: number, onLeave: boolean) {
  for (const actor of ["family", "coach"] as const) {
    const since = Number(tags.find(tag => tag.startsWith(interventionTag(actor) + "·等成绩:"))?.split(":").at(-1));
    const speaker = actor === "coach" ? actor : family;
    if (!since || resolved.includes("intervention-revisit-" + speaker)) continue;
    // A pending exam from the week before the promise does not count.
    if (records.some(r => r.week >= since && r.moments?.some(m => m.kind === "assessment" &&
      (m.assessmentType === "competition" || (m.assessmentType === "school" && !onLeave && actor === "family"))))) {
      return returnVisit(speaker, week);
    }
  }
  return null;
}

