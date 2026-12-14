import type { GameEffect, GameEvent } from "./game-data.ts";
import { treasureImpressions } from "./treasure-links.ts";

type Entry = {
  key: string;
  part: number;
  from?: string;
  title: string;
  body: string[];
  memory?: { borrow: string; list: string };
  options: [key: string, label: string, text: string, cost: GameEffect, echo?: string][];
};

const ink: Entry[] = [
  {
    key: "form", part: 1, title: "迟到原因，十二个字以内",
    body: [
      "早读铃在你头顶响起来。前脚明明已经迈进去了，值周生拿胳膊一拦，你只好把脚收回来。",
      "今天轮到他收迟到单。你写「经过一辆洒水车，躲了一下」，他说不行，算上标点刚好十二个字，可你把最后一个字写到装订线外面去了。旁边有个人还在数手指，想把楼上漏水、校服没干、下楼借吹风机三件事写在一行里。"
    ],
    options: [
      ["borrow", "「我帮你写。」", "你凑过去写了句「穿上湿衣服又脱了」。那人不乐意，非要把吹风机三个字加上，说借吹风机才是最耽误工夫的。你们商量了五分钟，值周生已经换了一个。新来的说都填睡过头就行。", { san: -0.6, social: 0.8 }],
      ["list", "看看别人都写了什么", "「修车」「拉肚」「家里有事」「同上」。有个名字你连着看见了三回，理由依次是「送妹妹」「妹妹哭」「给妹妹送饭」。你照着抄在自己的单子背后。进班时班主任把手一摊，你忽然很舍不得交。", { mindset: -0.4, reasoning: 0.4 }],
      ["run", "写个「堵」，赶紧跑", "你把这一个字写得特别大，能看清楚里面的每一横。跑上楼，教室里正齐声背最后两句。你站在后门跟着背完了。课代表转过头来，替你把门开了条缝。", { san: 0.6 }],
    ],
  },
  {
    key: "dryer", part: 2, from: "borrow", title: "吹风机后来怎么样了",
    body: [
      "隔壁班来借订书机的同学一见你就乐了。「你还记得替我写迟到单那回吗？我非要加上吹风机那三个字。」",
      "「你知道我拿它吹校服，吹成什么样了吗？」那人把胸口的校徽翻给你看。楼下理发店的吹风机太烫，把烫印的校徽吹化了。补一枚得交五块钱。新校徽底下还露着一小块旧的，两种蓝，一眼就能认出来。"
    ],
    options: [
      ["told", "「我能把这个写下来吗？」", "对方答应得倒快，只有一个条件，得把五块钱写进去。回去你写了三页，给理发店编了个学徒，让他赔了五块钱。晚自习快下了，你又把学徒删了。为了留下那五块钱，只好跑到隔壁班去问，后来到底谁付的？", { san: -1, reasoning: 0.6 }],
      ["kept", "把那两块蓝画下来", "你涂了两个小方块，一个用蓝黑墨水，一个用快写不出来的圆珠笔。那人拿到窗前比了比，说差得远。你索性在本子角上画了件校服。每翻一页，校徽就往下淌一点，末了剩一小摊蓝。那人抢过去倒着翻了一遍：「看，五块钱省下来了。」", { san: 0.6, social: 0.3 }],
    ],
  },

  {
    key: "sister", part: 2, from: "list", title: "第四张迟到单",
    body: ["校门口，值周生把前头那人的名字念了一遍。你记得这个名字。上次翻迟到单，他一个人就填过三张，送妹妹，妹妹哭，给妹妹送饭。你探头去看他刚填的迟到单，第四回，四个字：「妹妹送我。」", "铁门外，小姑娘骑在一辆童车上，两只脚撑着地，盯着她哥往教学楼走。等他拐过墙角，她喊：「出来吧，我看见你了！」一只手从墙后头伸出来，挥了两下。小姑娘才肯让旁边的大人把车头调过去。"],
    options: [
      ["told", "回去写他们俩", "作文课有四十五分钟。你写到那只手，往下就一句都写不出了。老师巡视到你身边，拿指甲在稿纸第八百格掐了一道。你的笔尖还停在第五百格。你问差三百字扣多少分。她说，先给我看看。", { san: -0.5, reasoning: 0.5 }],
      ["kept", "在书后画那只手", "你在最末一页画一只摊开的手，倒数第二页画到一半，再往前只有两根手指。试着拿拇指一拨，手伸出来了，冲你挥一下。旁边的人没看够，又从前往后拨了好几遍。", { social: 0.4, san: 0.5 }],
    ],
  },
  {
    key: "page", part: 3, from: "told", title: "一页半",
    memory: {
      borrow: "那枚吹化的校徽值五块钱。你答应过隔壁班那位，写文章时不能漏了这笔账。",
      list: "你想起校门口那对兄妹。文章最后，哥哥已经拐过墙角了，一只手又伸出来，朝妹妹挥了两下。",
    },
    body: ["语文组在楼梯底下摆了张桌子，收学生自己写的东西。摊开一看，各种纸都有，最短的一篇写在挂号条上。", "你回去翻出那篇写迟到的文章，改了两遍，誊在稿纸上，正好一页半。收稿的人问能不能留个真名，编完要给作者寄一本。旁边印着一行小字，入选作品将作为下届学生的阅读材料。"],
    options: [
      ["print", "「能不能别出阅读题？」", "老师笑得把水呛进了衣领。她给你找了个干净的信封，叫你把这句话也写上。样书送到班里的时候，作者介绍那一栏，别人的都是爱好和获奖经历，只有你的写着「本人恳请不要出题」。", { social: 1, mindset: -0.5, tags: ["文艺青年"] }, "几年后，一个新生给你寄来一张照片。那篇文章底下果真没有题，页边却有铅笔写的小字：「这句话必考。」"],
      ["private", "拿回去，再写一篇", "交稿那张桌子第二天就撤了。你照旧趴在窗台写，每逢晚自习，总有两三个脑袋挤过来看。写到第三篇，有个人替你把窗户擦了，说上面全是你胳膊肘蹭出来的印子。", { san: -0.8, mindset: 0.8, tags: ["文艺青年"] }, "上大学后你偶尔还写。每回写完，先把手机横过来，给当年趴在窗台上的那几个人各拍一张。"],
    ],
  },
  {
    key: "flip", part: 3, from: "kept", title: "翻得再快点",
    memory: {
      borrow: "镜头里，校服上的蓝校徽一点点化成了一摊水。你想起隔壁班那人，头一回看完，马上抢过去倒着翻了一遍。",
      list: "画里那只手从墙后面伸出来，朝妹妹挥了两下。你在校门口只见过那一回，倒在书角上画了几十遍。",
    },
    body: ["美术社摆了台旧相机，来拍课本角上的涂鸦。你把那本翻页画交给他们，他们一页一页地拍。负责剪片的人说开头还缺几句话，想知道你那天为什么会画这个。", "镜头的小红点亮了。边上有人提醒，赶紧的，电池只剩一格。"],
    options: [
      ["script", "「明天我写给你。」", "你从那张迟到单写起，怕他们嫌长，把每一行都掐着秒表念过。成片里一句也没听见。你有点恼火，正要关掉，黑底上冒出一行小白字。接着又是一行。那帮人请了个写字漂亮的，把整篇誊成了字幕。", { san: -1, social: 1, tags: ["文艺青年"] }, "你重看过许多回那段短片。片尾静了三秒钟，字幕底下有一声很轻的「翻吧」。"],
      ["draw", "拿过本子，翻给镜头看", "你没出声，镜头倒跟着你越凑越近。看到最后大家都在笑。你低头一看，自己一紧张，把右手拇指上那道倒刺拍得特别清楚，抢了好几秒的戏。", { san: 0.9, tags: ["页边画手"] }, "后来买书，你总要先捻一捻书页下角。纸太软，翻得快了，两幅画容易粘在一块儿。"],
    ],
  },
];

function inkEvent(entry: Entry): GameEvent {
  const id = "ink-" + entry.key;
  const from = entry.from && "ink:" + entry.from;
  const gap = entry.part === 2 ? 5 : 12;
  return {
    id, phase: "weekly", label: "迟到单背面", title: entry.title, body: entry.body,
    visualNovel: true, concealConsequences: true, lowSanOptional: true,
    archive: { category: "常规校园", group: "迟到单背面", order: entry.part,
      clusterKey: "ink-" + entry.part, variantKey: entry.key, variantLabel: entry.title,
      timingNote: from ? "至少间隔" + gap + "周，在校上课" : "高一在校上课" },
    trigger: { earliestWeek: 1, latestWeek: 120, ...(from ? {
      requiredTags: [from], minimumWeeksAfterTags: { [from]: gap }
    } : {}) },
    choices: entry.options.map(([key, title, result, effects]) => ({
      id: id + "-" + key, title, result, preview: "", effects: { ...effects, tags: ["ink:" + key, ...effects.tags ?? []] },
    })),
  };
}

export function inkCatalog() { return ink.map(inkEvent); }

const column: Entry = {
  key: "column", part: 4, title: "请删到九十个字",
  body: ["学校旁边有家小馆子要关了。午饭回来，有人扒着后门问，咱班谁会写东西，给老板娘写张海报？你还埋头挑饭盒胶圈里的米粒，七八个人一齐喊了你的名字。", "放学你去了趟小馆子。老板娘一边剥蒜一边说，你记了两大页。哪年租的门脸，招来过几个伙计，第一个孩子在哪口锅边上摔破了头。你问贴哪儿。她指指门口那张九十格的红纸，明早贴，底下得留地方写转让电话。"],
  options: [
    ["editor", "「您挑，哪两句最舍不得删？」", "她挑来挑去，留下「有饭卡的来退钱」和「毕业了也给退」。你一算，还富余七十来个字。她看了一眼，把笔拿走，在下面抄了七个名字，说这几个小孩不知道考到哪儿去了。", { social: 1, san: -0.6 }, "你进了校报，头回负责删稿，拿着红笔琢磨了半个钟头。小馆门口那七个名字，换你来删，恐怕一个也剩不下。"],
    ["listen", "另抄一份长的，给她自己留着", "第二天，你带了两张纸去。她把短的贴在门上，长的拿进厨房。等了好一阵，她又跑出来，手上沾着面粉。「这儿得改，摔破头的是老二。老大那会儿会走路了。」", { san: -1, mindset: 0.7 }, "后来你借了台录音笔，回家请几个老邻居讲讲那条街。头一个下午，全用来争论一家小店究竟开在哪边。"],
    ["price", "「要不，咱们谈谈稿费？」", "她说给你算一碗面。你说那得加个蛋。她说成。面端上来，蛋沉在碗底，连着一片煎得起泡的焦边。你埋头吃了半碗，才想起来，海报上忘写转让电话了。", { san: 1, social: 0.3 }, "你领过几次稿费。说起头一笔，同行总问那碗面值多少钱。你也想知道。那天墙上的价目表已经摘下来了。"],
  ],
};
export const columnScene = {
  ...inkEvent(column), phase: "ending" as const,
  archive: { category: "高考与后续人生", group: "迟到单背面", order: 4, timingNote: "高三上学期，已在高二写作或编字幕" },
  trigger: { earliestWeek: 1, latestWeek: 200, requiredTags: ["文艺青年"] },
};
export function columnEcho(choice: string | undefined) {
  return column.options.find(([key]) => choice === columnScene.id + "-" + key)?.[4];
}

export function inkEpilogue(tags: readonly string[]) {
  return ink.flatMap(scene => scene.options).find(([key, , , , echo]) => echo && tags.includes("ink:" + key))?.[4];
}

export function inkForWeek(input: {
  week: number; secondSchoolWeek: number; tags: readonly string[]; resolved: readonly string[];
  inClass: boolean; roll: (key: string) => number;
}) {
  const { week, secondSchoolWeek, inClass, tags, resolved, roll } = input;
  if (!inClass) return null;
  let previous: string | undefined;
  for (const chapter of ink) {
    if (chapter.from !== previous) continue;
    const scene = inkEvent(chapter);
    const played = chapter.options.find(([key]) => tags.includes("ink:" + key));
    if (played) { previous = played[0]; continue; }
    if (resolved.includes(scene.id)) return null;
    if (chapter.part === 1 && week >= secondSchoolWeek - 10) return null;
    if (chapter.part === 3 && week < secondSchoolWeek) return null;
    for (const [tag, gap] of Object.entries(scene.trigger.minimumWeeksAfterTags ?? {})) {
      const prefix = "tag-week:" + tag + ":";
      const date = Number(tags.find(t => t.startsWith(prefix))?.slice(prefix.length));
      if (!Number.isSafeInteger(date) || date < 1 || date + gap > week) return null;
    }
    // 两份迟到单在第二幕共用写作、画画标签，原来的素材要从第一幕找。
    if (chapter.memory) {
      const memory = tags.includes("ink:borrow") ? chapter.memory.borrow : chapter.memory.list;
      scene.body = [scene.body[0], memory, ...scene.body.slice(1)];
    }
    return roll(scene.id) < (previous ? 0.38 : 0.07) ? scene : null;
  }
  return null;
}


const impressions: Record<string, string> = {
  文艺青年: "文艺青年", 页边画手: "页边画手",
  "origin-story:coach-family:turn:meal": "惦记一家人吃饭",
  "origin-story:top-scorer:turn:blank": "肯给人看空白处",
  "origin-story:elite-school:turn:voice": "不甘心当布景",
  "origin-story:county-school:turn:wait": "愿意等等落在后面的人",
  "origin-story:wealthy-family:turn:alone": "一个人也能开饭",
  "school-serial:admit": "愿意重掐一次表",
  "school-serial:cross": "会给人找台阶",
  "school-serial:sorry": "记得叫人大名",
  "school-serial:thread": "随手添一卷线",
  "school-serial:cover": "早读打掩护的那个人",
};

export function storyImpressions(tags: readonly string[]) {
  const school = Object.entries(impressions).filter(([tag]) => tags.includes(tag)).map(([, label]) => label);
  return [...new Set([...school, ...treasureImpressions(tags)])];
}

