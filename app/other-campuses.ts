import type { GameEvent } from "./game-data.ts";
import type { AdmissionResult, PostCareerInput, PostCareerState, PostScene } from "./post-career.ts";

// Fictional courses. Budgets are estimates in 万元 RMB per year, not exchange-rate quotes.
const courses = {
  hk: { school: "港湾大学", city: "香港", major: "生态与生物多样性", routeLabel: "香港独立招生",
    title: "开往码头的巴士", years: 4, fees: 25, living: 6,
    echo: "去泥滩上课的第一天，你把巴士坐到了总站。老师发来一张照片，指给你看下车的地方，那棵歪脖子树就在你背后。后来你给下一届写集合地点，特意在末尾加上，别急着过马路，先回头。"},
  mo: { school: "莲岛大学", city: "澳门", major: "生物医学", routeLabel: "澳门独立招生",
    title: "两个人的书院房间", years: 4, fees: 11, living: 4,
    echo: "书院的床靠着窗。室友睡觉要拉严窗帘，你早上又听不见闹钟。商量到第三天，各自拿晾衣夹夹了半扇。假期离校，两排夹子收下来，朝阳那头的塑料已经褪了色。"},
  uk: { school: "榆河大学", city: "英国·莱斯特", major: "生物化学", routeLabel: "英国本科直申",
    title: "晚饭赶上了早饭", years: 3, fees: 23, living: 13,
    echo: "冬令时开始的那个星期日，家里按老时间打来视频，你还在厨房里找锅盖。妈妈端着饭碗，看你给一个平底锅试了三只盖子。她说买一只吧。你说不用，等楼上那个人起了床，我问问他。"},
};

type Place = keyof typeof courses;
type Decision = { place: Place; note: string; due?: number };
type Roll = (key: string) => number;
export type Horizon = {
  uk?: "writing" | "language" | "speaking";
  ielts?: number;
  conditional?: boolean;
  applications?: Place[];
  budget?: number;
  requestedAid?: boolean;
  replies?: Decision[];
  held?: Place;
  domestic?: AdmissionResult;
};

export function withUKChoice(event: GameEvent): GameEvent {
  return { ...event, choices: [...event.choices, {
    id: "first-review-default-horizon-uk", title: "拿英国本科的申请表去找英语老师", preview: "", effects: {},
    result: "老师把门背后一把折叠椅撑开给你坐。她愿意写推荐信，先问你要了一份成绩单。你问要不要翻译。她说得译，尤其是教务处盖的那个章，去年有人漏了，来来回回又跑了三趟。",
  }] };
}

// The editor keeps every fork. Runtime filters unaffordable or unavailable choices;
// no offer, monetary amount or school name is taken from editable text.
function chapter(stage: string, order: number, label: string, title: string, body: string, replies: string[][]): GameEvent {
  return {
    id: "post-" + stage, phase: "ending", label, title, body: [body],
    trigger: { earliestWeek: 105, latestWeek: 160 }, concealConsequences: true,
    archive: { category: "高考与后续人生", group: "另一张申请表", clusterKey: "post-" + stage,
      order, timingNote: label },
    choices: replies.map(([key, title, result]) => ({ id: "horizon-" + key, title, result, preview: "", effects: {} })),
  };
}

const chapters = [
  chapter("horizon-draft", 4, "高三秋冬 · 英国本科", "借我用几个晚自习",
    "英语老师把你的个人陈述和雅思样卷摊在一起。前一份只批了五个字，举个例子呢？后一份你只来得及做完阅读。离考试还有三个星期，老师答应替你写推荐信，问你晚自习想上她这儿来干点什么。",
    [
      ["language", "借耳机，限时练听力和阅读", "老师桌上那副耳机右边接触不良，线得绕在食指上。练了三个星期，到考场上听见两边一起响，你才松开手。考完回来，你照老师的批注改完最后一段，在机房递了申请。\n\n雅思总分 {雅思总分}"],
      ["speaking", "请老师陪练口语，帮忙改作文", "第一晚她问你，家附近有什么好玩的。你说没有。她把表一停，笑得直咳嗽。后来你给她讲那条挖了两年还没修好的路，讲到第二个红绿灯，时间到了。考完交申请那天，她问，通车了吗？\n\n雅思总分 {雅思总分}"],
      ["writing", "重点改个人陈述，雅思自己复习", "你去翻高一的旧本子，想找一道漂亮的例题。翻到半夜，倒是有道错了三遍的题，旁边写满了当时不服气的理由。你把它写了进去。递交申请那天，书包里还剩半本崭新的雅思练习册。\n\n雅思总分 {雅思总分}"],
      ["back", "把表带回去，先不递交", "你把椅子折好，靠门放回去。老师追出来还你两张原件，提醒你明天别忘了把借阅证从机房领走。"],
    ]),
  chapter("horizon-plans", 24, "高三春天 · 另寄一份申请", "挂历背面的四年",
    "家里拿了张旧挂历，在背面算四年的钱。第一遍漏了住宿。第二遍，爸爸指着暑假那一格问，放假回来一趟，路费是谁出的？你说头一年先欠着，等我挣了钱还你。他给你添上一笔，又问，那我想去看你的路费算谁的？",
    [
      ["hk", "报香港，准备英文面试", "机房老师让你先别关窗口。递交回执得打印，高考出分还要回这个系统补成绩。你在背面抄下了登录号。"],
      ["mo", "五月报澳门，把生物医学填第一", "五月，班主任把你从自习课上叫出来。教务处有电脑空着。你填到志愿顺序，往上挪了一行，又把报名费收据夹进准考证袋。"],
      ["uk-only", "回复英国的条件录取", "你在 UCAS 选定了第一志愿，把信上要补交的成绩逐项抄到便利贴上。有一项要求由考试机构直接寄送。"],
      ["several", "港澳两边都报", "两所学校的账号差了一个字母。妈妈拿来两只旧文件袋，按你念的日期把一张张回执分开放好。"],
      ["cancel", "先回去看看其他志愿", "桌上放着摊开的招生目录。你拿两本字典压住书脊，把刚才翻过的几页再看了一遍。"],
    ]),
  chapter("horizon-aid", 25, "高考前 · 奖助申请", "最难借到的是一间安静的屋子",
    "校友会今年有一笔异地求学补助，申请表要附一段两分钟的自述。班主任给你借了个空教室，隔壁在练合唱。你们等了半节课，刚架好录像机，第二个班又进去了。",
    [
      ["fund", "换到楼梯下，录完再走", "这一遍录进去了两声车喇叭。班主任听了听，说话能听清，传吧。家里的证明材料就压在她手边，最下面那张，妈妈连工资卡号都拿纸条挡好了。"],
      ["skip", "不交补助材料，回班上课", "你把那一袋家庭材料收回书包。班主任把钥匙送还总务处。第一节晚自习快结束了，你坐下来，前桌把今天发的卷子从椅背后递给你。"],
    ]),
  chapter("horizon-interview", 41, "高考出分后 · 香港面试", "轮到你说，还剩四十秒",
    "屏幕那头，老师用英语问，一片滩涂要修步道，怎么知道它会不会影响鸟？前面的人已经把你想说的数鸟说完了。你听见耳机里有人把笔放下。",
    [
      ["tide", "问他们打算几点去数", "你找不到退潮那个词，拿手在镜头前比了两次水位。快结束时，有个同学接了一句，那下雨的日子怎么算？"],
      ["map", "请刚才的同学再打开地图", "那位同学把图放大，你指着另一块没修步道的泥滩。两个人试着约定在那里也数一遍。还没商量好怎么分组，主持人就收了屏。"],
    ]),
  chapter("horizon-hk-answer", 42, "六月下旬至七月初 · 香港回信", "香港那边回信了",
    "你爸把眼镜摘下来，脸快挨着屏幕了。他叫你再念一遍回信，念到日期，喊停，拿出桌历翻了一页。内地普通批的结果要等得更久。",
    [
      ["accept-hk", "确认入读香港，退出内地统招", "你按时签回确认书，办完留位手续。班主任打电话来核对时，爸爸把听筒交给了你。"],
      ["pass-hk", "先等其他学校的消息", "你合上电脑，和爸爸各拿一本志愿目录。那张写着回信日期的纸还压在键盘下面。"],
    ]),
  chapter("horizon-hold", 43, "暑假 · 留位期限", "收件箱旁边的数字",
    "一到七月，爸爸学会了刷邮箱。你在外面理个头的工夫，他把学校的回信打出来，拿红笔圈了日期。你刚进门，他就往旁边挪了半张凳子。",
    [
      ["hold-mo", "签回澳门的入学声明并缴费", "银行柜台的阿姨把汇款回单递给你。你爸说这张给他收好，过了一会儿，又让你自己拿着。"],
      ["hold-uk", "确认去英国，预订宿舍", "到账邮件进了垃圾箱。你找了两天，点开时看见日期，正是你们从银行回来的那天下午。"],
      ["pass", "等内地的录取通知", "你在挂历背面算了一遍从家到省城要坐几站车。纸快写满了，只剩十二月那一格还空着。"],
    ]),
  chapter("horizon-compare", 44, "普通批录取后 · 定去向", "两张报到须知",
    "班主任来问报到日期。你说了两个。电话那头停了片刻，随后传来拖椅子的声音。她说，行，我坐下了，慢慢讲。",
    [
      ["stay", "去内地报到，放弃已留的名额", "你把退出邮件寄出去，回过头给班主任报了车次。留位款按约定扣下，家里那张汇款单还在。"],
      ["go", "去留了位置的学校", "你和家里办完放弃内地名额的手续，重新核对出发前要交的证件。这一回，班主任只记了一个日期。"],
    ]),
];

const plans = chapters.find(c => c.id === "post-horizon-plans")!;
function familyPlan(key: string, label: string, title: string, body: string): GameEvent {
  return { ...plans, id: plans.id + "-" + key, title, body: [body],
    archive: { ...plans.archive, variantKey: key, variantLabel: label } };
}
const springPlans = {
  open: { ...plans, archive: { ...plans.archive, variantKey: "open", variantLabel: "开放支持型家长" } },
  anxious: familyPlan("anxious", "焦虑保护型家长", "半夜还有一班车",
    "你妈拿铅笔从家门口一路画到口岸。要是半夜发烧呢？你说学校有医务室。她说我问的是我怎么过去。等你俩算出最快的走法，已经十点多了。她去洗脸前把纸翻了个面，让你把学费写上。"),
  results: familyPlan("results", "结果导向型家长", "锅盖旁边的简章",
    "亲戚吃饭，爸爸当着一桌人说，考得上好学校，砸锅卖铁也供。回了家，你把简章摊在锅盖旁边，问哪几所算好学校。他没恼，抽了把椅子坐下来，说这话是我说大了，咱俩把账算明白。"),
  longterm: familyPlan("longterm", "长期规划型家长", "第四年怎么办",
    "爸爸列了一张表，头一年家里能出多少，第二年定期能取多少。你说兴许能拿奖学金。他在第一栏给你留了个空，笔尖落在第四栏，问要是有一年没拿到呢。你把招生简章翻回去找续领条件。"),
};

export function horizonCatalog(): GameEvent[] {
  return chapters.flatMap(c => c === plans ? Object.values(springPlans) : [c]);
}

const prepared = (input: PostCareerInput, kind: string) => input.lifeTags?.includes("horizon:" + kind) ?? false;

const requiredBand = 6.5;
// Older saves with a letter but no recorded score still take their original check in June.
export function canConfirmUK(h?: Horizon) {
  return !!h?.conditional && (h.ielts === undefined || h.ielts >= requiredBand);
}

/** Lock both the academic review and the one language sitting to the autumn application. */
export function fileUK(input: PostCareerInput, state: PostCareerState, uk: NonNullable<Horizon["uk"]>, roll: Roll) {
  const file = state.subjects.英语 + (state.subjects.化学 + state.subjects.生物) / 3
    + (prepared(input, "writing") ? 8 : 0) + (uk === "writing" ? 7 : 0)
    + Math.min(10, (input.lifeMemories?.length ?? 0) / 5);
  const conditional = file >= 130 + roll("file") * 50;
  const focus = uk === "writing" ? 0 : uk === "language"
    ? 8 + (state.reasoning - 60) * 0.12
    : 8 + (state.social - 60) * 0.12;
  const practice = prepared(input, "talk") || prepared(input, "english") ? 6 : 0;
  const margin = state.subjects.英语 + practice + focus + 6 - (98 + 38 * roll("language"));
  const ielts = Math.max(0, Math.min(9, requiredBand + Math.floor(margin / 12) * 0.5));
  return { uk, conditional, ielts };
}

export function springLetter(h?: Horizon) {
  if (!h?.uk) return "";
  if (!h.conditional) return "榆河大学回信了。老师帮你读完那段英文，拿铅笔在校名上划了一道。第一封申请没过，报名费也不退。";
  if (!canConfirmUK(h)) return "榆河大学寄来了条件录取。你把雅思成绩单挨着信放好，英语老师看了看，说还差一点。你们把这封信收进了抽屉。";
  return "榆河大学寄来了条件录取。" + (h.ielts === undefined ? "还得补交高考成绩和语言证明。" : "雅思过了，接下来等高考成绩。") +
    "若改走保送、强基或只填普通志愿，就不再跟进这封信。";
}

export function householdBudget(input: PostCareerInput, _state: PostCareerState, roll: Roll) {
  const base = input.originId === "wealthy-family" ? 34 : input.originId === "county-school" ? 4 :
    input.originId === "elite-school" ? 11 : input.originId === "coach-family" ? 10 : 8;
  return base + Math.floor(roll("reserve") * (base > 20 ? 9 : 4));
}

export function invitedToInterview(state: PostCareerState, roll: Roll) {
  return !!state.gaokao && state.gaokao.subjects.英语 >= 115 && state.gaokao.total >= 575 + 42 * roll("invite");
}

function decision(place: Place, state: PostCareerState, input: PostCareerInput, roll: Roll, interview?: string): Decision {
  const { total, subjects } = state.gaokao!;
  const comparable = state.gaokao!.standardTotal ?? total;
  const course = courses[place];
  const reject = (note: string) => ({ place, note: course.school + " · " + note });
  let award = 0;
  const talk = prepared(input, "talk");
  if (place === "hk") {
    if (!interview) return reject("补交成绩后没收到面试邀请。");
    const oral = interview === "horizon-map" ? state.social : state.reasoning;
    const review = comparable + (subjects.英语 - 115) + (oral - 50) * 0.4 + (talk ? 10 : 0)
      + (state.biologyMastery - 50) / 4 + (roll("discussion") - 0.5) * 55;
    if (review < 640) return reject("面试结束后等了几天，录取名单里没有你。");
    award = review >= 715 ? course.fees : review >= 690 ? 12 : 0;
  } else if (place === "mo") {
    if (subjects.英语 < 110) return reject("英语 " + subjects.英语 + " 分，没过这所学校的 110 分线。");
    const merit = comparable + (subjects.英语 - 110) * 0.5;
    if (merit < 565 + roll("places") * 52) return reject("第一志愿的名额排完了。");
    award = merit >= 685 ? course.fees : merit >= 650 ? 6 : 0;
  } else {
    if (!state.horizon?.conditional) return reject("申请未获通过。");
    if (total < 563 || subjects.化学 < 75 || subjects.生物 < 75)
      return reject("补交的高考成绩没达到信上的学业要求，条件录取失效。");
    const passed = state.horizon.ielts === undefined
      ? state.subjects.英语 + (talk ? 6 : 0) + (state.horizon.uk === "language" ? 8 : 0) >= 98 + 38 * roll("language")
      : canConfirmUK(state.horizon);
    if (!passed) return reject("语言考试没达标，没能换到正式录取。");
    const essay = (state.horizon.uk === "writing" ? 8 : 0) + (prepared(input, "writing") ? 10 : 0);
    award = comparable + essay >= 680 && roll("award") < 0.2 ? course.fees : comparable + essay >= 630 ? 5 : 0;
  }
  // Independent local alumni grant. Neither family wealth nor a grant can change admission.
  const uncovered = course.fees + course.living - award - state.horizon!.budget!;
  const alumni = uncovered > 0 && state.horizon?.requestedAid &&
    roll("alumni") < 0.16 + (prepared(input, "aid") ? 0.32 : 0) + (input.originId === "county-school" ? 0.16 : 0)
    ? Math.min(8, course.living, uncovered) : 0;
  const due = course.fees + course.living - award - alumni;
  const gap = due - state.horizon!.budget!;
  const funding = [award === course.fees ? "免学费" : award ? "学费减免" + award + "万" : "无减免",
    alumni ? "校友补助" + alumni + "万" : state.horizon?.requestedAid && uncovered > 0 ? "补助未获批" : ""].filter(Boolean).join("，");
  return { place, due, note: course.school + " · " + course.major + "录取。" + funding +
    "，家里每年需付" + due + "万" + (gap > 0 ? "，还差" + gap + "万。" : "。") };
}

export function receiveReplies(state: PostCareerState, input: PostCareerInput, roll: Roll, interview?: string) {
  const applications = state.horizon!.applications!;
  const replies = applications.map(place => decision(place, state, input, roll, interview));
  const stage = applications.includes("hk") ? "horizon-hk-answer" : "horizon-hold";
  return { ...state, horizon: { ...state.horizon, replies }, stage };
}

export const hasOtherReplies = (h: Horizon) => h.replies?.some(r => r.place !== "hk");

export const needsFunding = (h: Horizon) => h.applications?.some(place => {
  const course = courses[place];
  return course.fees + course.living > (h.budget ?? 0);
});

export function outsideAdmission(place: Place, state: PostCareerState): AdmissionResult {
  const { school, major, city, routeLabel, title, years } = courses[place];
  const due = state.horizon!.replies!.find(r => r.place === place)!.due!;
  const paragraph = {
    hk: "宿舍还得另申请。你把那张印有港铁线路的纸打开，在离学校近的几个站旁做了记号。",
    mo: "随信寄来书院的入住须知。衣柜宽度印得很小，妈妈找出皮尺，先量了一遍家里那只箱子。",
    uk: "录取条件已经全部满足。开学前还有签证、资金证明和住宿要办，妈妈给每件事配了一只透明文件袋。",
  }[place];
  return { school, major, city, routeLabel, title, admitted: true, ordinaryLine: 0,
    letter: school + "录取你进入" + major + "专业，学制" + years + "年。" + paragraph +
      "按眼下的奖助和开销，家里一年约需承担" + due + "万元。" };
}

export function campusEcho(state: PostCareerState, admission: AdmissionResult) {
  const course = Object.values(courses).find(c => c.school === admission.school);
  if (course) return course.echo;
  if (state.horizon?.held) return "你把那所没去成的学校从邮箱的收藏夹里移了出来。退位回执还留着。开学后爸爸来电问生活费，你本来要说句够了，又把食堂饭卡的余额和下周买书的钱念给他听。";
  if (state.horizon?.replies?.some(r => r.due !== undefined && r.due > state.horizon!.budget!))
    return "收拾高中的旧书时，挂历背面那道减法还在。你把纸翻过来，圈出寒假可以回家的日子，正好圈在当年一家人怎么也凑不齐的那个数上。";
  return undefined;
}

export function applicationsFor(h: Horizon, id: string, wealthy: boolean): Place[] {
  if (id === "horizon-uk-only") return canConfirmUK(h) ? ["uk"] : [];
  const picked: Place[] = id === "horizon-several" ? ["hk", "mo"] : id === "horizon-hk" ? ["hk"] : ["mo"];
  if (wealthy && canConfirmUK(h)) picked.push("uk");
  return picked;
}

export function horizonScene(state: PostCareerState, input: PostCareerInput, edit: (e: GameEvent) => GameEvent) {
  const source = state.stage === "horizon-plans" ? springPlans[input.familyProfileKey ?? "open"]
    : chapters.find(c => c.id === "post-" + state.stage);
  if (!source) return;
  const event = edit(source);
  const h = state.horizon ?? {};
  const reply = (p: Place) => h.replies?.find(r => r.place === p);
  const canPay = (p: Place) => (reply(p)?.due ?? Infinity) <= (h.budget ?? 0);
  const wealthy = input.originId === "wealthy-family";
  const visible: Record<string, boolean> = {
    "horizon-uk-only": canConfirmUK(h), "horizon-several": wealthy,
    "horizon-accept-hk": canPay("hk"), "horizon-hold-mo": canPay("mo"), "horizon-hold-uk": canPay("uk"),
  };
  const hints: Record<string, string> = {
    "horizon-fund": "另报校友补助，学校奖学金单独评选",
    "horizon-accept-hk": "签回即结束内地录取，不能改选其他学校",
    "horizon-hold-mo": "须按期预缴首期费用，改选内地不退",
    "horizon-hold-uk": "按期预缴，入住抵房费，主动改选不退",
    "horizon-stay": h.domestic ? h.domestic.school + " · " + h.domestic.major : "",
    "horizon-go": h.held ? courses[h.held].school + " · " + courses[h.held].major : "",
  };
  const available = event.choices.filter(c => visible[c.id] !== false);
  const details = event.body.slice(1);
  if (state.stage === "horizon-draft") {
    details.push("榆河大学 · 生物化学，三年。高考直申，雅思总分要求 " + requiredBand + "。学费约23万，食宿等约13万人民币/年。申请费不退。");
  } else if (state.stage === "horizon-plans") {
    details.push("家里每年能出" + h.budget + "万元。两校均读四年，另交报名费；保留内地普通志愿，不另报强基。");
    hints["horizon-hk"] = "港湾大学 · 生态与生物多样性 · 约31万/年";
    hints["horizon-mo"] = "莲岛大学 · 生物医学 · 约15万/年，英语须达110分，按成绩和志愿择优，无面试";
    hints["horizon-several"] = "多备两套材料，留位时再选";
    if (canConfirmUK(h)) details.push(wealthy ? "报港澳的同时，还会在 UCAS 确认英国的条件录取。" : "家里只能跟进一份。改报港澳就放弃英国。");
  } else if (state.stage === "horizon-aid") {
    for (const p of h.applications ?? []) {
      const c = courses[p];
      details.push(c.school + " · " + c.years + "年，学费" + c.fees + "万，食宿等" + c.living + "万/年。");
    }
    details.push("按人民币估算，家里每年能出" + h.budget + "万。奖助按年评，续领要看在校表现。");
  } else if (state.stage === "horizon-hk-answer" || state.stage === "horizon-hold") {
    for (const r of h.replies ?? []) if ((r.place === "hk") === (state.stage === "horizon-hk-answer")) details.push(r.note);
    details.push("以上按每学年人民币估算，家庭预算" + h.budget + "万。");
    if (state.stage === "horizon-hk-answer" && canPay("hk")) hints["horizon-pass-hk"] = "放弃香港名额";
  } else if (state.stage === "horizon-compare" && h.held) {
    details.push(reply(h.held)!.note + " 放弃留位不退预付款。");
  }
  const scene: PostScene = {
    title: event.title, kicker: event.label, lead: event.body[0], detail: details.join("\n\n"),
    choices: available.map(c => ({ id: c.id, title: c.title, hint: hints[c.id] ?? "" })),
  };
  return { scene, available };
}
