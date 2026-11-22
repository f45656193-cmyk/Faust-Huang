import type { GameEvent } from "./game-data.ts";

type Script = { title: string; body: string[]; choices: Array<[id: string, title: string, result: string]> };

const theory: Script = {
  title: "集训队群里发了第一次选拔的日程",
  body: [
    "你点开集训队群里的文件，第一场是理论，实验的日期在后面。班主任也刚发过常规复习进度，两个通知里有几天重合。坐你旁边的人抽出一页数据题，问结束以后要不要去空教室对一下，讲义还剩一份，你正好能拿。",
    "理论和实验成绩合并后公布国家队名单。",
  ],
  choices: [
    ["selection-theory-focus", "去空教室，把集训理论题集中做一轮", "你带着那份数据题去了空教室。做到第二页，有一张图的坐标没标明单位，两个人翻了前面的材料才弄清。考场上又遇到一页很长的图，你读完图例才动笔。回学校时，班里早就开始讲另一份练习了，课代表把留给你的那一张放在桌上。"],
    ["selection-theory-balance", "集训题带走，晚上还是留一段给六科", "你把那一页夹进要带回去的作业，晚上做完一半才翻到它。碰见读不顺的图，你先写下自己能确定的条件，第二天再问人。理论场有一问用到了相近的图，你只来得及写个开头。回到班里，你昨天借的卷还在桌面，能接着做下一页。"],
  ],
};

const experiment: Script = {
  title: "第二次选拔的实验台按号码排好",
  body: [
    "老师在门口发实验训练的单子。每次结束后要轮换台面，桌上还会换一套新的记录纸。你拿了一张样表去看，发现最右边那栏很窄，写错一行就得挪到背面。第二天有一场加练，那一格正好挨着班里约好的答疑时间。",
  ],
  choices: [
    ["selection-exp-focus", "把集中加练排满，班里的答疑晚些再补", "你连着几天都去加练，轮到清台时还会再念一遍样品号。上场那天，监考来收记录纸，你赶在递出去之前找回了一个写错行的数。等回到常规教室，老师已经换了例题。你从自己的资料里抽出上周那张，把漏听的一段留到第二天问。"],
    ["selection-exp-balance", "留一场校内答疑，其余用来练实验", "你把答疑前的一段拿来做记录，找同伴帮忙喊了两次换台。还剩一组没练完，铃响以后你收好样表，回班听了后半节。正式考试中途你写到背面，复查多花了一点时间。交卷时理科答疑那页还折在书里，回去就能从昨天没讲完的地方接上。"],
  ],
};

const selected: Script = {
  title: "报到单边上又多了一张集训安排",
  body: [
    "接收学校让你核对名字和报到信息，领队也发来了国家队下一次集合的日期。班主任把班里备考的日程拿来，问你高考还要不要参加。有几天两份安排都写了时间，你看了半天，才发现他等你说话，笔尖一直悬在那一栏上。",
    "是否参加高考不影响已确认的保送。",
  ],
  choices: [
    ["recommendation-focus-team", "不参加高考，照国家队的时间报到", "你把国家队集合的日期单独记进手机，请老师把班里后续的模拟安排从你的单子上划掉。拿新表走的时候，前排同学叫住你，问最后一张卷还要不要留。你本来都走到门边了，又回头留了张空白的，等下次见面的时候再和他聊。"],
    ["recommendation-experience-gaokao", "训练之外，跟班里一起考完", "你把老师要核对的那一栏填上，又开手机确认哪几天要集合。撞在一起的答疑得换个时间，你拿两份日程去问了一遍。领队说可以先告诉他哪天有考试，班主任也把校内安排给你多印了一张。回座位以后，你把两张纸分开夹在同一本讲义的两头。"],
  ],
};

const notSelected: Script = {
  title: "保送手续办妥后，老师来问高考安排",
  body: [
    "接收学校发来消息，请你确认报到信息。你核好那一页，顺手把以前的集训日程从文件夹最上面挪开。班主任问你还去不去考，起初以为你早已定好，见你还在看高考那一栏，就把本子留下，让你想好再拿去办公室。",
    "保送录取已确认，不受高考成绩影响。",
  ],
  choices: [
    ["recommendation-focus-team", "不参加高考，先准备入学", "你去办公室说了自己的决定，又给接收学校回信，问暑假有没有推荐先看的东西。班主任从本子里撕下一张空白的去向表，让你自己把学校的联系方式抄上。回教室时正有人发新卷，你帮课代表传完那一排，自己只从桌上带走了原来做过的那几张。"],
    ["recommendation-experience-gaokao", "名字先留着，跟大家一起参加高考", "你把名字填在高考那一栏，请课代表下次也给你留一份卷。相熟的同学问保送以后还要不要对答案，你说遇到算不清的照样过来问。他翻回现在要交的那一页，说正好有一问怎么也抄不对数，你把椅子挪过去，两个人又从第一行重新对起。"],
  ],
};

export function selectionStoryEvent(stage: string, onNationalTeam = false): GameEvent | undefined {
  const entry = stage === "selection-theory"
    ? { script: theory, group: "国家队选拔 · 理论", variant: "default", label: "第一次选拔", order: 5, timing: "取得国家集训队资格后" }
    : stage === "selection-experiment"
      ? { script: experiment, group: "国家队选拔 · 实验", variant: "default", label: "第二次选拔", order: 12, timing: "理论选拔和期中谈话之后" }
      : stage === "recommendation-choice"
        ? { script: onNationalTeam ? selected : notSelected, group: "保送后的高考安排", variant: onNationalTeam ? "selected" : "no-team", label: onNationalTeam ? "进入最终国家队" : "没有国家队训练安排", order: 19, timing: "确认保送后，按实际国家队入选状态分流" }
        : undefined;
  if (!entry) return undefined;
  const { script, group, variant, label, order, timing } = entry;
  return {
    id: `post-career-editor-${stage}-${variant}`,
    phase: "ending", label: group, title: script.title, body: script.body, concealConsequences: true,
    trigger: { earliestWeek: 105, latestWeek: 160 },
    archive: {
      category: "高考与后续人生", group, clusterKey: `post-career-${stage}`, variantKey: variant,
      variantLabel: label, order, timingNote: timing,
    },
    choices: script.choices.map(([id, title, result]) => ({
      id: `${stage}-${variant}-${id}`, title, preview: "", result, effects: {},
    })),
  };
}

export function selectionStoryCatalog(): GameEvent[] {
  return [
    selectionStoryEvent("selection-theory")!, selectionStoryEvent("selection-experiment")!,
    selectionStoryEvent("recommendation-choice", true)!, selectionStoryEvent("recommendation-choice")!,
  ];
}
