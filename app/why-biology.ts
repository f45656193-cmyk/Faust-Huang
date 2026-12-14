import type { GameChoice, GameEvent } from "./game-data.ts";

type Path = "miss" | "national" | "return";
const question = "origin-why-biology";
const answerTag = "why-biology:";
const answers = {
  love: ["「因为我喜欢。」", "「喜欢哪一块？」你讲起课本里那行小字，讲到一半发现他已经放下了笔。你问是不是耽误他改卷子了。他说没事，接着讲。隔壁桌的英语老师挎上包，临出门又退回来，把你们头顶那排灯打开了。", "喜欢"],
  try: ["「我想试试自己能走多远。」", "「多远算远？」你拿手比了一下，觉得这动作有点傻，赶紧把手收回来。老师笑了。他初中也进过数学队，你头一回听说。「哪一级啊？」他拧上杯盖，想了一会儿。「反正到我这一级，就不再往下发卷子了。」", "试一试"],
  place: ["「万一我能保送呢？」", "这话在心里排过好几遍，说出来还是有点难为情。数学老师倒是很痛快。「那咱俩想的差不多。就是我觉得走我这条路，兴许把握大些。」他把笔帽咬在嘴里，腾出手替你把成绩单上卷起来的那个角抻平。", "保送"],
  unsure: ["「老师，其实我最近也在想这个问题。」", "楼下在喊跑操集合，你往窗外看了一眼。你们班的队尾已经拐过了花坛。「要不我给你开张条？」你以为他要替你请掉晚上的训练，半天没敢接。低头一看，写的是课间操迟到，任课教师谈话。", "没想好"],
} as const;

type Answer = keyof typeof answers;
export const whyQuestion: GameEvent = {
  id: question, label: "中考状元 · 数学办公室", phase: "weekly", title: "你到底图什么",
  visualNovel: true, concealConsequences: true, lowSanOptional: true,
  trigger: { earliestWeek: 1, latestWeek: 120, requiredTags: ["origin:top-scorer"] },
  archive: { category: "开局与路线", group: "中考状元 · 你到底图什么", order: 1, timingNote: "高一实际参加期中考试后，在校上课、仍在竞赛队时" },
  body: [
    "数学老师把你叫到办公室的时候，你以为是上周那张没交的卷子。",
    "他从抽屉里翻出两张纸。上面是这次期中考试的成绩单，底下那张纸边已经起了毛，抬头印着你们这届的中考成绩。",
    "「你知不知道，开学那个月，年级组开会的时候，几个班主任为了把你要到自己班上，差点吵起来？」",
    "你笑了。这件事你还是头一回听说。",
    "「我当时跟他们说，这孩子三年以后是可以冲清北的。」",
    "他把两张纸叠在一起，用笔帽敲了敲桌沿。「我也问过你们生物老师了。他说你学得挺好的，就是进省队这个事，他也没法跟我打包票。」",
    "办公室里有人在批卷子，红笔划过纸面的声音断断续续。",
    "「老师有件事一直想不明白。你成绩这么好，为什么非要去学生物竞赛呢？」",
  ],
  choices: Object.entries(answers).map(([key, [title, result]]) => ({
    id: question + "-" + key, title, result, preview: "", effects: { tags: [answerTag + key] },
  })),
};

const settings: Record<Path, [string, string, string]> = {
  miss: ["最后一张名单", "第二次联赛正式落选，离队手续前", "省队名单从头看到尾，又倒着看了一遍。你把纸放回教练桌上。竞赛教室里只剩了你一个人。收拾抽屉的时候，第一本生物笔记掉在地上，扉页夹着半张数学卷子。"],
  national: ["从国赛回来", "第二次国赛颁奖后", "国赛的证件还挂在包上。你收拾行李，从夹层里抽出那本生物笔记。出发前嫌它沉，想想又带上了。比赛的几天里，你一次也没翻过。"],
  return: ["又坐回了原来的教室", "退出竞赛回班，重新上课后", "数学老师发下一叠练习，走到你桌前，顺手把上回没领的那份也捎给了你。你在书包里找草稿本，摸出来的却是那本生物笔记。"],
};

type Reply = [string, string, string, string];
const now: Record<Answer, [string, ...Reply[]]> = {
  love: ["高一那天，他问你为什么非要学生物竞赛。你答得很快，还给他讲了半天书上的小字。现在再问一遍呢？",
    ["still", "我还是喜欢。", "书页边上有个问号。你读了两遍，没想通当时怎么会觉得这里有问题。再读第三遍，手已经往笔袋里伸了。", "许多年后你还记得那道题。有人问你最后选了什么，你只记得当年为了两个都说得通的选项，和人争了一路，坐过了站。"],
    ["tired", "有一阵子，真的不太喜欢了。", "你把书合起来。最不想碰它的那段日子，连翻书的沙沙声都嫌烦。偏巧那时候，逢人问起，你答得比哪一年都响亮。", "搬家时你把旧笔记留了下来。压箱底压了好几年，某天想查个东西，翻着翻着，饭凉了。"]],
  try: ["你说想试试自己能走多远。老师反问，多远算远。那次你拿手比了半天。现在呢？",
    ["here", "到这儿也挺远的。", "你翻到第一页。那时连目录里的字也要查，铅笔标着读音。一个字还标错了。你找橡皮擦了两下，纸上留着个浅坑。", "后来你也给人讲过题。有个学生指着讲义问你这个字怎么念，你没笑，特意找了本字典来。"],
    ["more", "还想往前走。", "笔记本背后列着一串没借到的书名。你用指甲把折进去的一角挑出来，又看见了被遮住的最后一本。", "上大学办完借书证，你去找过高中那张书单上的最后一本书。馆藏两册，一册在架，一册借出。"]],
  place: ["你那天把保送两个字说得很小声。好几个同学从办公室门前走过去，谁也没往里看。今天还愿意把那句话再说一遍吗？",
    ["yes", "当然想过保送。", "你用手指比了比本子里夹的那张旧课表。早读、午休、晚自习，哪一格里都挤得下两个小字。为了给自己争个好去处，有什么不好意思的。", "后来有个学弟私下问你，冲着保送去学会不会很丢人。你回得很快。你说，我也想过。"],
    ["changed", "后来想的已经是别的事了。", "上回同桌问起，你讲了十分钟一起买夜宵的那几个人。等人家又问了一次，你才听清，问的是保送要考到第几名。", "毕业聚餐有人提议按入学时想去的学校分桌。你端着碗，去找当年一起吃夜宵的那帮人。"]],
  unsure: ["你说自己也没想明白。数学老师给你写过一张课间操的迟到条，字挤得厉害，签名比理由还长。你现在想明白了吗？",
    ["days", "那时候，我挺盼着去上课的。", "你记起有一回生物课临时取消。白捡了两节自习，旁边的人高兴得要死。你在楼梯口站了好久，想找个人再确认一下。", "后来你偶尔会很想念一个普通的下午。数学课刚下，离生物课还有十分钟，刚好够去食堂买个热包子。"],
    ["unknown", "还是不知道。", "你翻到本子最后一页。上面写着「原因有三」，下面一大片空白。你把这一页折了个角，跟从前遇到不会做的题一样。", "有次老同学问你当年怎么想起来学生物的。你说不知道。对方笑了半天，说那会儿还以为你什么都想好了。"]],
};

function recall(path: Path, answer: Answer): GameEvent {
  const id = "why-again-" + path + "-" + answer;
  const [title, timingNote, opening] = settings[path];
  const [body, ...options] = now[answer];
  const choices: GameChoice[] = options.map(([key, title, result]) => ({
    id: id + "-" + key, title, result, preview: "", effects: { tags: ["why-again:" + key] },
  }));
  return {
    id, phase: "weekly", label: whyQuestion.label, title, visualNovel: true, concealConsequences: true,
    body: [opening, answers[answer][0], body], choices,
    archive: { category: "开局与路线", group: whyQuestion.archive!.group, order: 2, clusterKey: "why-again-" + path,
      variantKey: answer, variantLabel: answers[answer][2], timingNote },
    trigger: { earliestWeek: 1, latestWeek: 120, requiredTags: [answerTag + answer] },
  };
}

export function revisitWhy(tags: readonly string[], path: Path) {
  if (tags.some(tag => tag.startsWith("why-again:"))) return null;
  const answer = (Object.keys(answers) as Answer[]).find(key => tags.includes(answerTag + key));
  return answer ? recall(path, answer) : null;
}

export function whyMemory(tags: readonly string[]) {
  for (const [, ...replies] of Object.values(now)) {
    for (const [key, , , line] of replies) {
      if (tags.includes("why-again:" + key)) return line;
    }
  }
  return null;
}

export function whyCatalog() {
  return [whyQuestion, ...(Object.keys(settings) as Path[]).flatMap(path =>
    (Object.keys(answers) as Answer[]).map(answer => recall(path, answer)))];
}
