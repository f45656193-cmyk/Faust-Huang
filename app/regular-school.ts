import type { GameEvent, WeeklyAction } from "./game-data.ts";
import { monthMonday, schoolExamForWeek } from "./school-calendar.ts";
import type { LowSanHistory, LowSanScene } from "./low-san.ts";

const returnPrefix = "regular-return-week:";

export function regularReturnTag(week: number) {
  return `${returnPrefix}${week}`;
}

export function regularReturnWeek(tags: readonly string[]) {
  const tag = tags.find((item) => /^regular-return-week:[1-9]\d*$/.test(item));
  return tag ? Number(tag.slice(returnPrefix.length)) : undefined;
}

export function regularSchoolHealthHistory(history: LowSanHistory): LowSanHistory {
  // 离队后保留病史和已有预约，未完成的队内干预不再发生。
  return !history.exit && ["coach", "conflict", "conference"].includes(history.next)
    ? { ...history, next: "recovery" }
    : history;
}

export function regularSchoolHealthScene(scene: LowSanScene | undefined, inClass: boolean): LowSanScene | undefined {
  if (scene?.stage === "collapse") return { stage: "collapse", variant: "regular-school" };
  if (scene?.stage === "school") return inClass ? { stage: "school", variant: "teacher" } : undefined;
  if (scene?.stage === "followup" && (scene.variant === "coach" || scene.variant === "teacher" && !inClass)) {
    return { stage: "followup", variant: "self" };
  }
  return scene;
}

export function regularActionAllowed(action: WeeklyAction) {
  return action.id !== "coach-talk" && action.id !== "peer-time" && action.category !== "study" &&
    !action.bookEffect && !action.experimentModule && !action.supplementaryBookEffect;
}

export const regularSchoolActions: WeeklyAction[] = [
  { id: "regular-office-hour", category: "regular", title: "去办公室问两道题",
    description: "带上写过的草稿，请老师看一下卡住的步骤。", cost: 1, effects: { academics: 4.2, san: -1.2, mindset: 0.3 } },
  { id: "regular-walk-together", category: "relationship", title: "和同学一起走回去",
    description: "放学后绕一段路，聊聊这几天班里的事。", cost: 1, effects: { san: 1.7, social: 1.4 } },
];

export function regularSchoolWeek(start: Date, weekStart: Date) {
  const year = start.getFullYear();
  const fall1 = monthMonday(year, 9);
  const fall2 = monthMonday(year + 1, 9);
  const fall3 = monthMonday(year + 2, 9);
  // Calendar Mondays use local noon. A save restored at midnight is the same school day.
  const monday = new Date(weekStart);
  monday.setHours(12, 0, 0, 0);
  const gradeThree = monday >= fall3;
  const schoolYear = gradeThree ? 3 : monday >= fall2 ? 2 : 1;
  const spring = monthMonday(year + schoolYear, 2, 2);
  const fastTrack = gradeThree && monday >= spring;
  if (fastTrack) return { label: "高三下学期", inClass: false, gradeThree, fastTrack };
  const grade = gradeThree ? "高三" : schoolYear === 2 ? "高二" : "高一";
  if (monday < fall1) return { label: "高一入学前的暑假", inClass: false, gradeThree, fastTrack };
  const winter = gradeThree ? monthMonday(year + 3, 1, 2) : new Date(spring);
  if (!gradeThree) winter.setDate(winter.getDate() - 28);
  if (monday >= winter && monday < spring) return { label: grade + "寒假", inClass: false, gradeThree, fastTrack };
  const summer = monthMonday(year + schoolYear, 7);
  const summerStart = new Date(summer);
  summerStart.setDate(summerStart.getDate() + 7);
  const finalMonth = new Date(summer);
  finalMonth.setDate(finalMonth.getDate() - 28);
  if (monday >= summerStart) return { label: `${grade}结束后的暑假`, inClass: false, gradeThree, fastTrack };
  return {
    label: `${grade}${monday >= spring ? "下" : "上"}学期`,
    inClass: true, gradeThree, fastTrack, term: (schoolYear - 1) * 2 + (monday >= spring ? 2 : 1),
    nearSummerFinal: monday >= finalMonth,
    exam: schoolExamForWeek(year, monday),
  };
}

type Scene = {
  id: string;
  title: string;
  body: string;
  choices: Array<[id: string, title: string, result: string, effects: GameEvent["choices"][number]["effects"]]>;
};

const scenes: Scene[] = [
  {
    id: "return-desk", title: "课表先夹在语文书里",
    body: "班主任拿出一张折过的课表，把你这几天要交的作业划了出来。你翻到背面，还印着第一次排座时用的表。旁边的同学伸手把那张纸转正，说下午要换教室，暂时别照表上那间找。还有几分钟上课，你得先决定今天从哪件事补起。",
    choices: [
      ["assignments", "问清最近要交的作业", "你把老师划的几项按日期抄进本子，把更早的卷子留在书包里。第一节下课，课代表来问你要不要补领上周的习题。你拿了一份，夹在当天作业后头，答应周五再交。说完你才想起来问，下午换到的那间教室在几楼。", { academics: 2, san: -1 }],
      ["desk", "跟着同桌去认教室", "同桌领你从另一侧的楼梯下去，说走正门会跟隔壁班挤在一起。你们在楼梯口遇见来收作业的人，你把记不准的两样直接问了。放学时你只做完了眼下要交的那份，旧卷收进书包，没把它们全摊在桌上。", { social: 1.5, san: 2 }],
    ],
  },
  {
    id: "office-hour", title: "答疑和班赛撞在一起",
    body: "数学老师在卷子背面写了个周三，说最后两问可以来办公室讲。回教室时，同桌正挨个问谁能替班赛记分。本来是他自己记，体育委员刚把他排进了首发。两边都赶在放学后。你低头看看卷子，一问还没动笔，另一问写了两页草稿。",
    choices: [
      ["office", "带两道题去办公室", "办公室里有两个老师在改卷，讲题讲到一半还换了次桌子。老师把你算错的那行折到最上面，让你回去试试另一种写法。出校门时球场已经散了。晚上回家，同桌发来一张记分牌的照片。比分糊成一片，铁丝网倒是根根分明。你只好问，赢了没？", { academics: 2.5, san: -2, tags: ["school-life:asked-math"] }],
      ["score", "帮同桌去球场记分", "你把那张数学卷翻到背面，挨着老师写的「周三」画了个记分格。临结束有人非说自己队还少记一分，你只好拿着纸从头跟他对。回教室时办公室已经关灯，那两题还在书包里。你请同桌明早帮你看看第一问。他翻了翻那张记分表，指给你看。「不用等明早，你把图画反了。」", { san: 2.5, social: 2, tags: ["school-life:scored-match"] }],
      ["one-question", "课间先问一道，放学去球场", "你趁下课追到办公室门边，把卡住的一问圈给老师看。老师叫你先换一个符号试试，第二问没来得及展开。你到球场时比赛已经开始，同桌把水杯交给你，说记分有人了，过来坐就行。回家以后你把那一个符号换了，式子刚好少了一行。", { academics: 1, mindset: 1, tags: ["school-life:asked-math"] }],
    ],
  },
  {
    id: "borrowed-corner", title: "桌角放着一本摊开的习题册",
    body: "「这个你是不是问过数学老师？」午饭铃刚响，同桌就把习题册横在你桌上。还真像班赛那天你去问的那道题，不过这回条件和结论换了个位置。你朝门外望了一眼，去食堂的人已经跑得差不多了。",
    choices: [
      ["compare", "留下来各写一遍", "你们把本子横过来，一人用一头。写到中间，两支笔碰了个正着。下楼吃饭时，汤桶已经见了底。同桌拿勺子在自己碗里捞了半天，分给你一块豆腐。", { academics: 2, san: -1, social: 1 }],
      ["later", "午饭后再帮他看第一步", "你先下去吃饭，给他带了瓶水。回来时他已经照自己的方法试了一遍，正好赶上老师从后门进来。你赶紧给他圈出第一行写反的不等号。他把本子留在两张桌子的缝上，瓶盖拧开了也没顾上喝。", { academics: 0.6, san: 1.5, mindset: 1 }],
    ],
  },
  {
    id: "noticeboard", title: "板报只剩最上面一行",
    body: "放学铃响了，值日生把椅子叠到窗边，班长还踩在最后一把椅子上改板报。粉笔短得夹不住，他问你能不能帮忙把那句标题重抄一遍。回家的公交还有两班。现在出门正好赶上前一班，等末班得多吹半小时冷风。",
    choices: [
      ["lettering", "留下来抄完标题", "你写到倒数第二个字，粉笔断了。班长在讲台底下摸了半天，找到半截红的。你赶着坐末班车，捏着粉笔就上了车。晚上写练习，一掏口袋，指头红了一片。", { social: 2.5, san: -1, tags: ["school-life:helped-board"] }],
      ["font", "把标题排好，让他们照着抄", "你把字数重新数了一遍，在废纸背面标了四个落笔的位置。班长踩着椅子比了一下，说这样最后两个字不用再挤到边上。你把纸搁到水桶下面压好，走到校门外刚好看见公交打灯进站。", { social: 0.8, san: 1 }],
    ],
  },
  {
    id: "spare-print", title: "课代表给你多印了一张",
    body: "「那天你们留下来出板报，老师临时讲了两道题，没赶上吧？」课代表发完讲义，又递给你一张复印的笔记。背面第二道题跳了好几步。你顺着他的指头往下看，纸边还印着另一班没裁干净的页码。",
    choices: [
      ["keep", "先把讲义收下，自己补两行", "你回座位把缺的那一步算了两遍，午休后把演算拿给课代表看。他发现自己抄错了一处，拿你的纸改好，借给后排传看。晚自习前最后一个人把讲义还给你，页码让课代表划掉了，边上多了个用铅笔写的「谢」。", { academics: 2, san: -1 }],
      ["lend", "夹进和同桌共用的订正本", "同桌往里腾了半页，把两道题各抄了个开头。你们趁课间对了第一问，第二问到上课铃响也没写完。你把本子留在两张桌子中间，同桌出门时替你把水杯拧紧了。", { social: 1.8, mindset: 1.2 }],
    ],
  },
  {
    id: "exam-walk", title: "卷子装好了，再去吃饭",
    body: "放学前同桌把发回来的卷子各折了一次，拿夹子别到一起。他说隔一条街的面店今天开门，问你要不要去。你的订正还有几道没动，夹在中间那张卷子的边角被磨白了。到店吃碗面用不了很久，排队长不长却得到了才知道。",
    choices: [
      ["meal", "把卷子放下，先去吃面", "面店没位置，你们端着碗站到窗边。他点的那碗太咸，喝完水才提起卷子，说第一科做完就想去洗把脸。你这才说有一道题自己也没写。等一碗面吃到底，你们绕回学校取车，没把卷子从夹子里拆出来。", { san: 3, social: 1.5 }],
      ["check", "先订正一科，再去找他", "你挑了最短的一张卷子，写到最后一问时把书合上，剩下那半步标了个问号。到店时同桌已经吃完，给你在靠墙的地方留了把凳子。你边吃边和他说了问号在哪儿，他等你放下碗，才从校服兜里翻出草稿。", { academics: 1.8, mindset: 1, san: -1 }],
    ],
  },
  {
    id: "reading-room", title: "阅览室的窗边还有两个座",
    body: "放学时，图书委员托你顺路送一叠借书卡回阅览室。你到门口才发现里面还有两张空椅子，窗边摆着一本翻开的校刊。外面雨还没停，学校门口的车堵到小卖部。你手上有今晚的卷子，也可以等雨小一点再走。",
    choices: [
      ["sit", "进去坐一会儿", "你随手翻了两页校刊，有篇文章写食堂最早那锅馄饨几点下。门口后来又来了个躲雨的同学，把湿伞放在你那把旁边。雨小的时候你才看表，比本来想在这里待的久了些。出门前你把借书卡推到值班老师手边。", { san: 2, social: 1 }],
      ["worksheet", "借张桌子写几题再走", "你用书包压住卷角，刚写完两问，外面的雨声就小了。铃还没响，值班老师已经来关窗，说伞别忘在暖气旁边。你收卷子时把那页校刊抚平，借书卡留在窗口，给晚到的同学空出整张桌子。", { academics: 1.5, mindset: 0.7 }],
    ],
  },
  {
    id: "lab-partners", title: "物理课要换一组搭档",
    body: "物理老师进门时抱着一盒旧电表，叫大家把凳子挪到实验桌两边。坐你后面的同学已经把夹子理好，另一边的人还在找掉到桌脚的接线头。你做过类似的实验，但这回记录纸上有个格子没见过。老师没定分组，让大家自己挪一下。",
    choices: [
      ["old-bench", "和熟悉的同学一起接线", "他把电表推到你手边，自己去找备用电池。你先按平时的习惯接了两根线，读数出来才发现该记的是两次变化。你们趁老师经过时问了那个格子怎么填，拆线前他把两个读数抄到你那张折起来的纸上。", { academics: 1.8, mindset: 0.7 }],
      ["new-bench", "到另一张桌子帮忙找接线头", "接线头就卡在桌腿的横杆底下。你蹲着摸出来时，对方已经在记录纸上画了个跟电表一模一样的刻度盘。两个人试了半节课，第一轮数没记齐。下课前他借走你那张空白格纸，说回去多复印一份。", { social: 1.8, san: 1, academics: 0.5 }],
    ],
  },
  {
    id: "summer-packet", title: "假期题册没有统一答案",
    body: "老师发下期末前最后一册练习，说暑假补作业可以从里面挑。你翻了几页，上半册有以前没练熟的题，后面是下学期才会讲的内容。同桌已经把新题圈得差不多，问你要不要各挑几页，到开学时换着看。一张新的借书单夹在封底。",
    choices: [
      ["review", "把以前总做错的几页留下", "你撕不下装订钉，只好把页码抄在封面。挑到最后还剩一页最怕碰的题，你原本想把它一并划掉，想了想换成只做第一问。同桌把自己挑的页码抄在旁边。约好了，假期里谁先做出来，就把草稿发过去。", { academics: 2, san: -1, mindset: 0.7 }],
      ["loose", "只约开学对一次，暑假先留空", "你把书放回桌肚，说不用现在就替整段假期排好。你们只约开学第一周带两道做过的题来，做错的也行。放学时你从封底抽走借书单，顺便问了值班老师，假期里借书是不是还走侧门。", { san: 2.2, social: 1 }],
    ],
  },
];

const eventId = (id: string) => `school-life-${id}`;

export function regularSchoolDeveloperCatalog(): GameEvent[] {
  return scenes.map((scene) => ({
    id: eventId(scene.id), phase: "weekly", label: "常规校园",
    title: scene.title, body: [scene.body], concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    archive: { category: "常规校园", group: scene.id === "return-desk" ? "退赛回班" : "课堂与同学", timingNote: "普通在校周，按实际课表和先前选择触发" },
    choices: scene.choices.map(([id, title, result, effects]) => ({ id: `${eventId(scene.id)}-${id}`, title, result, effects, preview: "" })),
  }));
}

export function regularSchoolEvent(context: {
  allowOpening?: (id: string) => boolean;
  week: number; inClass: boolean; returningSince?: number; resolved: readonly string[];
  tags: readonly string[]; recentSchoolExam: boolean; draw: number; term?: number; nearSummerFinal?: boolean;
}): GameEvent | null {
  const { week, inClass, returningSince, resolved, tags, recentSchoolExam, draw, term, nearSummerFinal } = context;
  if (!inClass) return null;
  const catalog = regularSchoolDeveloperCatalog();
  const take = (id: string) => catalog.find((event) => event.id === eventId(id) && !resolved.includes(event.id));
  if (returningSince !== undefined) {
    const reentry = take("return-desk");
    if (reentry) return reentry;
  }
  const elapsed = (tag: string) => {
    const prefix = `tag-week:${tag}:`;
    const saved = tags.find((item) => item.startsWith(prefix));
    return saved ? week - Number(saved.slice(prefix.length)) : -1;
  };
  if (elapsed("school-life:asked-math") >= 2 && take("borrowed-corner")) return take("borrowed-corner")!;
  if (elapsed("school-life:helped-board") >= 2 && take("spare-print")) return take("spare-print")!;
  if (draw >= (returningSince === undefined ? 0.24 : 0.42)) return null;
  const options = ["office-hour", "noticeboard", "reading-room", ...(recentSchoolExam ? ["exam-walk"] : []),
    ...((term ?? 0) >= 3 ? ["lab-partners"] : []), ...(term === 4 && nearSummerFinal ? ["summer-packet"] : [])]
    .filter(id => context.allowOpening?.(id) ?? true)
    .flatMap((id) => take(id) ?? []);
  return options[Math.floor(draw * 1000) % options.length] ?? null;
}
