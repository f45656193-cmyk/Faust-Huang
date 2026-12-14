import type { GameChoice, GameEffect, GameEvent } from "./game-data.ts";
import { peerOpportunity, peerOpportunityCatalog } from "./opportunity-voices.ts";
import { coachOpportunity, coachOpportunityCatalog } from "./opportunity-coach.ts";
import { homeOpportunity, homeOpportunityCatalog } from "./opportunity-home.ts";

type Roll = (key: string) => number;
type Origin = "county-school" | "elite-school" | "top-scorer" | "coach-family" | "wealthy-family";
type Coach = Parameters<typeof coachOpportunity>[0];
type Network = { coach: Coach; resources: boolean; informed: boolean };
type Week = {
  origin: string; week: number; firstSchoolWeek: number; firstExamWeek: number;
  secondSchoolWeek: number; secondExamWeek: number; inClass: boolean; onCampus: boolean;
  offCampus: boolean; returned: boolean; leave: boolean; atHome: boolean;
  tags: readonly string[]; resolved: readonly string[]; roll: Roll;
};
type Context = {
  blocked: boolean; family: Parameters<typeof homeOpportunity>[0]; hasStudied: boolean; studyWeek?: number;
  month: number; day: number; network: Network;
  peer?: Parameters<typeof peerOpportunity>[0];
  other?: { name: string; school: string };
};

export function networkFor(temper: number, draw: Roll, origin: string, support: number): Network {
  const coach = temper < .29 ? "hands-off" : temper > .69 ? "strict" : "balanced";
  const familyContact = origin === "coach-family" ? .88 : origin === "wealthy-family" ? .65 :
    origin === "county-school" ? .24 : .42;
  return { coach, resources: draw("room") < .12 + support * .007,
    informed: draw("home") < familyContact };
}

export function schoolIllustration(school: string) {
  if (school === "云泽县中学") return "campus-county";
  if (school === "明理书院" || school === "望岳外国语学校") return "campus-private";
  if (school === "栖川实验中学" || school === "临江第一中学") return "campus-public";
  return "campus-commons";
}

function option(key: string, title: string, result: string, tag: string, gains: GameEffect): GameChoice {
  return { id: "access-" + key, title, preview: "", result, effects: { ...gains, tags: ["access:" + tag] } };
}
function chapter(key: string, group: string, order: number, title: string, timingNote: string, body: string[],
  choices: GameChoice[]): GameEvent {
  return {
    id: "access-" + key, title, body, label: group, phase: "weekly", choices,
    concealConsequences: true, visualNovel: true, lowSanOptional: true,
    trigger: { earliestWeek: 1, latestWeek: 105 },
    archive: { category: "开局与路线", group, order, timingNote },
  };
}

const first = "高一开学后，在校学过竞赛教材";
const openings: Record<Origin, GameEvent> = {
  "county-school": chapter("county", "县中 · 寄件人", 1, "寄件人这一栏", first, [
    "你在走廊上追了教练半层楼，问别的学校讲题，咱们能不能也交一道。教练胳膊底下夹着三个班的作业，叫你先抽出最上头那张纸。",
    "是张印坏了的通知。左半边写着「校际生物竞赛答疑」，右边白花花的。你最想看的收费那一格，正好在右边。",
    "教练踢开办公室的门，接着打刚才没打通的电话。这次有人接了。",
    "「不收钱啊？那就好。那个……我们学校要是就一个人问，也给回吗？」",
  ], [
    option("one", "等教练挂了电话再走", "「行，人家说一张也给讲。」你把压在书底下的卷子抽出来。教练拿尺子量了量那摞作业，把你这张夹到顶上。「先在边上写清楚你要问哪儿。等你写好了，我去文印室借他们的机器扫一下。」", "enter", { coachFavor: .6, san: -.4 }),
    option("next", "「再凑几个吧，我也没想好。」", "教练把通知翻过来，在背面画了个表，第一行留给你。到周五放学，第一行还是空的，第二行倒有了个名字。你认得，是隔壁班那个每次来问问题都先在门口张望半天的。", "pass", { san: .8 }),
  ]),
  "elite-school": chapter("elite", "名校 · 候补席", 1, "后排可以坐吗", first, [
    "校际讲题的教室换了三回。第一回嫌小，第二回投影偏色，第三回总算定了。你和同桌去看座位表，好家伙，连你们初中参加过哪场比赛，后头都留了一列。",
    "你们俩在纸上找了半天。名单下面还有一张，贴得低，早上值日的人拿垃圾桶挡住了。",
    "「旁听的把问题先交上来，轮到哪题，哪题的同学往前坐。」",
  ], [
    option("bench", "把最没把握的那道挑出来", "同桌问你，上去讲错了怎么办。你也在想这件事。回去的路上你俩试着从头讲了一遍，走过自己班两扇门都没发现。再往前就是厕所了。", "enter", { reasoning: .2, san: -.6 }),
    option("watch", "这回不排队了", "你俩把垃圾桶挪回墙角，去操场跑了两圈。回教室时门口多了个低年级模样的孩子，鞠了个躬，问这里是不是生物竞赛的候场室。同桌指给他看，拐过去，垃圾桶旁边。", "pass", { peerFavor: .4, san: .5 }),
  ]),
  "top-scorer": chapter("top", "中考状元 · 示范稿", 1, "请用黑色水笔誊清", first, [
    "老师想给两所学校的同学看一份讲题稿，顺手把这活儿派给了你。印好的抬头连你的名字都打上去了。",
    "「写写碰到没见过的题，你第一步怎么想。这个你在行。」",
    "你第一步就想错了。铅笔印擦得太多，纸已经起了毛，斜过来迎着窗户，能看出你先后选过三个不同的答案。",
  ], [
    option("rough", "「我能拿它去问吗？」", "老师对着光看了半天，叫你把擦掉的两处补回来。「等你写好，跟大家的一块儿交。」老师抓起红笔，把抬头的「示范」圈掉了。你等着他再往右圈两个字，他把笔帽扣上了。", "enter", { mindset: -.5, reasoning: .3 }),
    option("no-demo", "「换个人写吧。」", "老师把印着你名字的那一截裁下来，折了几折，拿去垫晃个不停的桌脚。你走到楼下想起来，刚才他连为什么都没问。第二天去交作业，你用膝盖抵了抵桌子，稳了。", "pass", { san: 1, coachFavor: -.3 }),
  ]),
  "coach-family": chapter("coach", "教练子女 · 称呼", 1, "上次来家里吃饭的那个人", first, [
    "你在校际讲题的通知上认出一个名字。过年坐在你家餐桌旁边，拿筷子给你演示怎么拿筷子的，就是他。你当时都十几岁了。",
    "家里人听说你有题想问，叫你周末把卷子带回去。「他也要来，咱们添双筷子就行了。」",
    "通知最底下一行写着，各校统一收题，按题号回复。",
  ], [
    option("number", "去领一个题号", "周末吃饭，叔叔果然问起你的竞赛。你说刚领了张表，六十七号。他从鱼肚子上挑了一块肉，半天没往嘴里送。「六十七？怎么都发到六十七了？他们跟我说就三十来道啊。」", "enter", { mindset: .5 }),
    option("supper", "等他来家里问", "你刚把卷子摊开，两位大人就为第二问吵起来了。你把碟子往中间挤了挤，给他们腾出地方画图。等你插得上话，汤里漂着一小片橡皮屑，第一问倒是真弄懂了。", "pass", { reasoning: .3, san: -.6 }),
  ]),
  "wealthy-family": chapter("wealth", "富裕家庭 · 排课", 1, "按次算", first, [
    "校际讲题不收钱。你在报名表上挑了个晚上，回家翻日历，发现正赶上家里请的老师给你上课。",
    "「这倒好办，跟老师换一天。」家里人打完电话回来，把日历摊平。「他能换。周日早上七点。你看呢？」",
    "你把手指头放在周日那一格上。这是你一个礼拜里唯一能睡到自然醒的早晨。",
  ], [
    option("swap", "「那就七点吧。」", "家里人帮你把课挪了。你在报名表上打好钩，忽然想到，题目可以先拿去给周日的老师看。想了想又把卷子抽了回来。等你自己问过一轮，还可以回来听听另一种讲法。", "enter", { san: -1, mindset: .5 }),
    option("sleep", "照原来的课表上", "星期天睁眼，窗帘缝里的光已经爬过床沿。你去客厅找吃的，碰见家里人踮着脚从门口经过，手上还提着拖鞋。看见你，啪嗒一声，两只鞋都扔地上了。", "pass", { san: 1 }),
  ]),
};

type Closing = [title:string, body:string[], share:string, shared:string, keep:string, kept:string];
const endings: Record<Origin, Closing> = {
  "county-school": ["第三节课后开门", [
    "又有人到文印室问能不能把题扫给外校。师傅拉开抽屉，掏出一张纸，问是不是还按这个样子来。",
    "是你的卷子。师傅说他没学过生物，看不懂，留一张照着调深浅。纸背上的铅笔字要透过来，他就往底下垫一张黑纸。",
    "「这学期我只上上午班。下回来的，跟他们讲一声啊。」",
  ], "在门上贴一张送题须知", "你一边问一边写，把教练收题的地方也标上了。午休有人敲你们班的窗，问高一还没进队能不能交。你跑回文印室，在「姓名、班级」后面补上「不用写获奖情况」。",
  "把原卷要回来", "师傅叫你等一分钟。他给自己留了张复印件，把带铅笔印的原件还给你。回去再做，第二问你还会错。你在旁边写下为什么，跟背面透过来的那行字恰好叠在一块儿。"],
  "elite-school": ["最下面那张名单", [
    "下次讲题的座次表又贴出来了。这回垃圾桶搬走了，下面站了个抱着书包的学生，见你过来就问，这上面找不到自己的名字，是不是就得走了。",
    "你蹲下去看。最底下那张纸换成了消防疏散图。",
  ], "去问旁听的坐哪儿", "值班老师从疏散图后面揭下一张纸，怪不得，今天后两排一个人也没有。你借了胶带，把自己交题时记的步骤也贴上。那人把书包往前一甩，先掏出一副眼镜。",
  "「我上次是交了道题。」", "对方点点头，问你上次交的哪道。你把卷子递过去，等了半天，那人说：「你这儿是不是多算了一遍？」你们把纸贴着墙，又算了一遍。还真是。"],

  "top-scorer": ["第二版", [
    "老师把上次讲题的材料拿去给新同学看。有人在你的稿子旁边批了句「这里跳得太快」。老师让你给补两行。",
    "你提笔就写「显然」。写完跟那句批语挨着读了一遍，自己也笑了。",
  ], "把三次改答案的过程画出来", "最后用了满满一页。老师说印都印了，背面还空着，顺手把去哪儿领题号也印了上去。过了几天，你去领新表，听见后头有人小声问：「前面那个就是改了三回的吧？」",
  "请写批语的人当面讲讲", "那人笔尖一点，你才看出他卡在上一行。你讲到这里总爱拿手比画，落到纸上就少了一张图。下次你独自对着压轴题发愣，试着把手势也画了下来。"],
  "coach-family": ["喊哪一个老师", [
    "走廊里有人喊你，小声问能不能帮个忙。「我想交一道题。听他们说，你家里跟讲题的老师熟。」",
    "你说可以直接交。那人把手里的卷子翻了一面。「我们班主任也这么说。可上回我去办公室，里头有五个老师。我喊了声老师好，五个人都看着我。」",
  ], "陪着去认一次人", "你刚喊了声老师好，五个人一齐抬头。你俩在门口笑得进不去。后来你们把哪一排第几个座位、交上去之后去哪儿听，抄在了办公室的值班表旁边。",
  "「我也有题，一块写吧。」", "各做各的，写完换过来检查。你在别人卷子上挑了两个错，心满意足地把自己的换回来。那人在你第一行旁边画了只小耳朵。「这个词是从哪儿听来的？题里没说啊。」"],
  "wealthy-family": ["周日七点零五", [
    "家里请的老师来早了五分钟。你和他讲起那回校际答疑，两人把同一道题做出了两个答案。争到最后，老师把眼镜搁在桌上，问你能不能替他也交一道。",
    "「下星期去给另一个学生讲。他上回来问，我也是这么讲的。」",
  ], "把交题办法附在解答后面", "老师带走两页纸。隔周还回来，纸上多了一行圆珠笔字：「我们那儿也能交，周四就收了，别照着你的星期五来。」底下画了个大得要命的惊叹号。",
  "「咱们现在就把它弄明白吧。」", "橡皮在两个人手里传来传去。等到楼下早餐铺开始收摊，老师指了指第二问里的「分别」。你伸手去够橡皮，他先一步把它揣走了。「留着，咱俩一人错了一半。」"],
};

const origins = Object.keys(openings) as Origin[];
function closing(origin: Origin) {
  const [title, body, share, shared, keep, kept] = endings[origin];
  return chapter("end-" + origin, openings[origin].label, 5, title, "答疑后又学过竞赛教材", body, [
    option(origin + "-share", share, shared, "shared", { peerFavor: .8, reasoning: .2, san: -.4 }),
    option(origin + "-keep", keep, kept, "tried", { reasoning: .5 }),
  ]);
}
const juneGroup = "县中 · 今年有几个";
function june(connected: boolean) {
  const event = chapter(connected ? "count-peer" : "count", juneGroup, 1, "今年有几个",
    "高一高考出分后，仍在校。认识外校同届且能联系时，可能看到另一头的消息。", [
      "去办公室还钥匙，进去十分钟，没人腾得出手来接。高三的老师在打电话，一个问分数，一个翻去年的一分一段表，还有一个站在白板前面，手掌侧边沾了一道蓝。",
      "「今年有几个能上985？」",
      "那位老师把白板上的姓一个个念过去。念到第三个，把笔帽拔下来。「小许说想读临床。要是只挑学校，倒是够了。」",
      connected ? "周末，你跟{学校}的{NPC}聊起出分。对面回得很快：「我们年级主任今天脸都是青的。说今年清北可能要比去年少十几个。」" :
        "电话又响了。老师摁了免提，里头一个女孩子问：「老师，临床那两所，您替我看了没？」",
    ], [
      option("ask", "后来再去问问小许", "过了两天你去送作业，正碰上她来填志愿的草表。你想看她第一栏写了什么，她拿手挡住了，笑着说：「等录了你再来问。我妈这两天也这么跟着我。」", "count-xu", { social: .3 }),
      option("board", "帮老师擦白板", "「先别动，我拍一张。」老师把手机举起来，又放下，朝你招招手。你懂了，先擦掉右边那列分数。擦到最后，白板上只剩几个姓，倒像晚自习请假的名单。", "count-board", { coachFavor: .4 }),
    ]);
  event.archive = { ...event.archive!, clusterKey: "access-count", variantKey: connected ? "peer" : "school",
    variantLabel: connected ? "有外校来信" : "办公室的电话" };
  return event;
}

function september(xu:boolean) {
  return chapter(xu ? "count-reply" : "count-list", juneGroup, 2, xu ? "那两所里的第二所" : "多出来的一个人",
    "高一见过办公室统计成绩，高二返校后", xu ? [
      "开学头几天，小许回学校找老师。你在楼梯上让了让，她走过去又折回来。「哎，你还想不想知道我第一栏填了什么？」",
    "她说填的是医科大学，第一所差两分，第二所录上了，临床。你问：「那老师说你能上的那所985呢？」",
      "「那所啊？我后来没填。」她低头看看自己脚边的行李箱，「快点儿，还想问什么，我爸车停在校门外头呢。」",
    ] : [
      "开学了，办公室那块白板上又写满了字。上学期你帮忙擦过的几个姓，只有两个留在「985」那一栏，底下却多了个董。",
      "「小董啊，报了专项。那几天我一下课就往他家打电话，生怕他忘了交材料。」",
      "老师在抽屉里翻了翻，把当年的报名通知递给你。纸角折了三道，每一道旁边都写着时间。",
    ], [
      option(xu ? "major" : "notice", xu ? "「你什么时候想好学医的？」" : "问问明年的通知在哪儿看",
        xu ? "「没想好。可我想去医院上班。」她把箱子提起来，你替她拉住楼道门。「我妈在医院窗口收费。小时候我坐她脚底下吃饭，特别想知道人家交了钱，上楼都干什么去了。」" :
          "「老地方，食堂门口。贴那儿你们都不看。」中午你特意绕过去一趟，才知道每天排队买饼的时候，自己后背就抵着那块玻璃。", "counted", { mindset: .6 }),
      option(xu ? "case" : "copy", xu ? "帮她把箱子抬下去" : "替老师把这张纸送回高三",
        xu ? "箱子比想象中轻。她说装了两床被套，别的东西都寄走了。出了校门她爸叫她许大夫，她大声答应了一句，回过头悄悄跟你说，在家叫了一个暑假了。" :
          "新的高三已经搬上楼。班长过来接纸，问你认不认识上一届的董同学。「他答应回学校讲讲这个。你见着他，帮忙催一声。」", "counted", { social: .5 }),
    ]);
}

export function accessCatalog(): GameEvent[] {
  return [...Object.values(openings), ...peerOpportunityCatalog(), ...homeOpportunityCatalog(),
    ...coachOpportunityCatalog(), ...origins.map(closing), june(true), june(false), september(true), september(false)];
}

export function accessForWeek(w:Week, c:Context):GameEvent | null {
  if (c.blocked || w.offCampus || w.returned || (!w.inClass && !w.leave) || !w.onCampus ||
    w.tags.includes("已退赛") || w.week < w.firstSchoolWeek + 2 || w.week >= w.secondExamWeek ||
    !origins.includes(w.origin as Origin)) return null;
  const origin = w.origin as Origin;
  const has = (key:string) => w.tags.includes("access:" + key);
  function when(key:string) {
    const prefix = "tag-week:access:" + key + ":";
    if (!has(key)) return 0;
    return Number(w.tags.find(t => t.startsWith(prefix))?.slice(prefix.length)) || 0;
  }
  const draw = (event:GameEvent, odds:number) =>
    !w.resolved.includes(event.id) && w.roll(event.id) < odds ? event : null;
  if (origin === "county-school" && w.week > w.firstExamWeek && !has("counted")) {
    const asked = when("count-xu") || when("count-board");
    if (w.week < w.secondSchoolWeek && !asked &&
      ((c.month === 6 && c.day >= 21) || (c.month === 7 && c.day <= 7))) {
      const scene = draw(june(!!c.other), .82);
      if (scene) return c.other ? { ...scene, textVariables: { NPC:c.other.name, 学校:c.other.school } } : scene;
    }
    if (asked && asked < w.secondSchoolWeek && w.week >= w.secondSchoolWeek &&
      w.week <= w.secondSchoolWeek + 4) {
      const scene = draw(september(has("count-xu")), .85);
      if (scene) return scene;
    }
  }

  if (has("shared") || has("tried") || has("pass")) return null;
  const start = when("enter"), peer = when("paired") || when("solo");
  const form = when("live") || when("paper"), reply = when("notes") || when("practice");
  if (!start) return !w.leave && (w.atHome || (origin !== "wealthy-family" && origin !== "coach-family")) && !w.tags.some(t => t.startsWith("access:") && !t.startsWith("access:count")) &&
    c.hasStudied && w.week < w.firstExamWeek - 6 ? draw(openings[origin], .21) : null;
  if (start >= w.week - 1) return null;
  if (!peer) return draw(peerOpportunity(c.peer), .52);
  if (peer <= start || peer >= w.week) return null;
  if (!form) return w.atHome ? draw(homeOpportunity(c.family, c.network.informed), .85) : null;
  if (form <= peer || form >= w.week - 1) return null;
  if (!reply) return draw(coachOpportunity(c.network.coach, c.network.resources, has("live")), .66);
  if (origin === "wealthy-family" && !w.atHome) return null;
  return reply > form && reply < w.week - 1 && (c.studyWeek ?? 0) > reply ? draw(closing(origin), .62) : null;
}
