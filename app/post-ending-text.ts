import type { GameEvent } from "./game-data.ts";

type Choice = [id: string, title: string, result: string];
type Script = { title: string; lead: string; choices: Choice[] };

const firstMeeting: Record<string, Script> = {
  "before-exam": {
    title: "班主任请你先把卷子合上",
    lead: "第三节课快结束时，老师从后门叫你出去，手里还拿着早读时没收齐的卷子。你本来要解释那张为什么空了半面，话没说完，他把卷子叠起来，领你到校医室坐下。等家里人过来的这段时间，校医问了几句这几天几点睡、早上吃过什么，让你从昨晚开始说。",
    choices: [
      ["crisis-leave", "先停课，和家里办休学", "你和家里把休学要交的材料一份份补齐。填写联系人时，班主任问以后有通知想不想自己收，你想了一会儿，让他先发给家里。送文件那天正好有人来收班里的练习，你在那里帮人按学号排完一摞，把自己的那份放进包里。下次见学校的人是什么时候，回去再约。"],
      ["crisis-continue", "先回班，眼下还想继续上课", "你还是想回班，把这几天没做完的事情一项一项写给老师看。老师等你写到第三行才开口，问明天哪一节可以不用硬跟。他把校医室的电话写在纸背面，让你带走。一出门就听见上课铃，你在走廊站了一会儿，才想起来刚才那份试卷还在老师手里。"],
    ],
  },
  "after-exam": {
    title: "放在文件袋里的材料先没交",
    lead: "高考已经结束，桌上的文件袋里还夹着接下来要交的材料。班主任打来电话，本来问哪天方便到学校，说了几句，听你连着两次没答到刚才那个问题，就改口问能不能让家里人一起过来。到了办公室，老师把成绩那页挪到旁边，先把椅子拖出来让你坐下。",
    choices: [
      ["crisis-leave", "请学校协助暂缓后面的手续", "老师找来一张空纸，把眼下要回的电话和可以等等的材料分开写。成绩还留在原来的页面，没有人让你把它关掉。你和家里约了下一次见面的日子，回去路过文具店，买了个薄文件袋把手头的纸重新装起来。袋子没有封死，里边还夹着一张没填完的表。"],
      ["crisis-continue", "留下材料，按原来的安排继续", "你把文件袋打开，问现在还有哪张表得优先交。老师拿笔圈了个日子，又请你把电话带回去，明天下午有空就打来。家里人出门时替你拿过那袋纸，你走到门口才发现手上轻了，折回来把自己要看的那一张抽出来，夹在随身带的书里。"],
    ],
  },
};

const secondMeeting: Record<string, Script> = {
  "before-exam": {
    title: "学籍室还有一扇门开着",
    lead: "上一次谈话后，你还是回了教室。没过多久，学校又来问这周还能不能照常来上课。今天见面的地方换到了学籍室，里面有个人在等着核对资料。他把两张表分开摆，说一张会把名字留在学校，另一张办完就要另找后面的安排，让你先看看各要带走哪份回执。",
    choices: [
      ["withdrawal-leave", "签休学申请，把学籍留在学校", "你签的是保留学籍那张。老师把回执印了两份，在其中一份背面写上以后来问复学可以找谁。离开前你去教室把抽屉里的东西取了一些，没能一趟拿完，同桌帮你把剩下的叠在墙角。你没有定下回来拿书的日子，先把那张回执夹进家里的文件袋。"],
      ["withdrawal-dropout", "办理退学，把材料领回去", "办手续的人问还有没有材料散在别处，你去办公室领回了自己的几页记录。老师记得你有一本借的书，你回去翻了一遍，找到时已经过了下班时间，只好请同学明天带过去。之后在哪里学还没选定，你在回执背面记了两个可以问的地方，等工作日再打电话。"],
    ],
  },
  "after-exam": {
    title: "档案袋还没有封口",
    lead: "老师记得你上次坚持把后面的安排走完，今天把成绩和手续分成两叠拿来。成绩单已经可以留档，接下来的去向还有材料没交。坐在对面的人拿了两个空袋子，问你是请学校继续留着后面的联络，还是把能领回的材料先一起带走。他把纸递过来，让你慢慢核对。",
    choices: [
      ["withdrawal-leave", "请学校保留材料，先停办后续手续", "你让老师把目前能留档的东西分出来，成绩单自己也多拿了一份。几处手续还没到最后一天，老师把各自的联系人写在一张纸上，总算没再让你当场决定去向。回到家你把成绩和那张纸放在同一层，关抽屉前把明天要回的电话摘到了便签上。"],
      ["withdrawal-dropout", "把材料领回，暂时不走原定安排", "老师把能交还的几份材料一张张念给你听，你听到有一张成绩单才问能不能留一份复印件。排队等打印时，走廊上还有人在填去向。轮到你拿纸，机器刚印出的那一面还热，你把它连同回执装进袋里，问清日后需要证明该打哪个电话。"],
    ],
  },
};

const international: Script = {
  title: "国际生物学竞赛的第一天",
  lead: "领队让你们五个人出门前再核一遍证件。比赛馆里有人摆错了桌签，工作人员拿着名单一张张对。你去找自己的座位，旁边的选手也在看同一张图，你们各自指了一个方向，走出几步才发现他找的是另一排。理论场收卷后还有实验，队友约你们晚点在入口见。",
  choices: [
    ["international-compete", "参加理论与实验考试", "实验卷收走时，你还在找最后一笔数据抄在了哪一栏。出了赛场，队友数了一遍人，把等在另一扇门边的那个也叫过来。回住处的车上，几个人说起同一道题，有人用的是另一套记法。你找纸想补一遍，翻到的第一张却是早上画过集合点的地图，就先把他们说的几行记在了背面。"],
  ],
};

const scenes: Record<string, { group: string; order: number; variants: Record<string, Script> }> = {
  crisis: { group: "身体不适后的第一次谈话", order: 70, variants: firstMeeting },
  withdrawal: { group: "再次中断学业", order: 71, variants: secondMeeting },
  international: { group: "国际生物学竞赛", order: 90, variants: { default: international } },
};

export function endingStoryEvent(stage: string, afterExam = false): GameEvent | undefined {
  if (!Object.hasOwn(scenes, stage)) return undefined;
  const { group, order, variants } = scenes[stage];
  const variant = stage === "international" ? "default" : afterExam ? "after-exam" : "before-exam";
  const script = variants[variant];
  return {
    id: `post-career-editor-${stage}-${variant}`, phase: "ending", label: group,
    title: script.title, body: [script.lead], concealConsequences: true,
    trigger: { earliestWeek: 105, latestWeek: 160 },
    archive: {
      category: "高考与后续人生", group, clusterKey: `post-career-${stage}`,
      variantKey: variant, variantLabel: stage === "international" ? "国家队参赛" : afterExam ? "已经参加高考" : "未参加高考",
      order, timingNote: stage === "international" ? "完成国家队选拔并查看录取后" : "取决于本局状态与此前介入记录",
    },
    choices: script.choices.map(([id, title, result]) => ({
      id: `${stage}-${variant}-${id}`, title, preview: "", result, effects: {},
    })),
  };
}

export function endingStoryCatalog(): GameEvent[] {
  return [endingStoryEvent("crisis")!, endingStoryEvent("crisis", true)!,
    endingStoryEvent("withdrawal")!, endingStoryEvent("withdrawal", true)!, endingStoryEvent("international")!];
}
