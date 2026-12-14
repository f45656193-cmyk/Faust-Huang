import type { GameEffect, GameEvent } from "./game-data.ts";

type ReturnWeek = {
  week: number; returningSince?: number; firstExamWeek: number; secondExamWeek: number;
  secondSchoolWeek: number; inClass: boolean; term?: number;
  tags: readonly string[]; resolved: readonly string[]; roll: (key: string) => number;
};

type Scene = {
  key: string;
  when: string;
  title: string;
  body: string[];
  after?: string;
  choices: Array<[key: string, title: string, result: string, effects: GameEffect, echo: string]>;
};

const stories: Scene[] = [
  {
    key: "keyring", when: "高一联赛前离队，未临时停课", title: "谁家离学校近",
    body: [
      "班里那把教室钥匙掉进了下水道。班长去总务处领了一把，回来问谁早上来得早，后排有人报了你的名字。",
      "「你们搞竞赛的早上几点到啊？」你说你不去竞赛教室了。班长手里的钥匙已经递到你跟前，听完又转头问后面的人，那还有谁？",
    ],
    choices: [
      ["open", "「给我吧。」", "你把闹钟往前拨了一刻钟。头一天到校，门口靠着个人，蹲得两条腿都麻了。你赶紧跟人道歉。他扶着墙站起来，说没事，我爸送完我要去进菜，来得早。第二天他给你带了个还烫手的玉米。", { san: -0.6, social: 1.5 },
        "后来你也见过清早进城的菜车。天还没亮，路口开出去一车湿漉漉的葱。"],
      ["spare", "「我去配把备用的。」", "配钥匙的师傅嫌这把磨得太薄，问你有没有更新的。你说有，在下水道里。他笑得手一歪，锉坏了一个坯子。备用的那把后来放在门卫室，登记簿上借得最多的是晚自习后回去拿作业的人。", { san: 1, social: 0.4 },
        "离校那天，门卫在抽屉里翻了半天，把你高一配的钥匙还给了你。"],
    ],
  },
  {
    key: "recite", when: "高一临时停课后、联赛前离队", title: "先欠着",
    body: [
      "语文课代表拿来一本花名册。你停课的日子里，别人背过的篇目下面都盖了章，小猪、小狗、胡萝卜，轮到你那行，一溜铅笔写的「欠」。最后一格倒有个红印子。",
      "你指给她看。「这篇我背过了？」她凑近一看，说这个不算，我昨天刻坏了一个章，找地方试的。",
    ],
    choices: [
      ["stairs", "先去楼梯间背一篇", "你把书交给课代表，面朝墙背。隔壁班有人在罚站，背到一半，那个人给你提了个醒。课代表说这回算过，下回不能这样了。罚站的人挺受委屈，说我也背这个啊。", { academics: 1.1, san: -0.6 },
        "很久以后再背那篇古文，你还是会在同一个地方顿一顿，等楼梯间另一个声音接上来。"],
      ["stamp", "看看刻坏的那个章", "「兔子。」「耳朵呢？」「就在我手上这块创可贴底下。」你们蹲在过道上笑了半天。快上课了，她答应把你的名字挪到最后验收。你在手背上盖了只没耳朵的兔子，回去才发现印泥没干，校服袖口也有一只。", { san: 1.4, social: 0.7 },
        "语文课代表后来寄了张明信片。落款处蹲着只短耳朵的兔子，你翻到正面才去看她去了哪儿。"],
    ],
  },
  {
    key: "ticket", when: "参加过高一联赛，在高二开学前离队", title: "准考证背面",
    body: [
      "周末在家翻字典，掉出来一张联赛准考证。背面有几行铅笔字，出校门右拐，过天桥，第二个路口往里走，牛肉粉。",
      "你连自己坐第几排都忘了，倒还记得考完出来，站在天桥上往两边看，哪一边都有一家牛肉粉。",
    ],
    choices: [
      ["map", "把路补全，发到队群里", "画到天桥，你干脆把两家都标上了，左边那家旁边画了颗星。有人问好不好吃，你说不知道，右边那家我吃过，很难吃。群里安静了一阵，有人回了张空碗的照片，说我当时还加了份粉。", { social: 1.2, san: 0.5 },
        "上学时画的那张地图在几部手机间搬来搬去，最后只剩天桥和两团看不出字的红圈。"],
      ["keep", "还夹回字典里", "你想找的是「馔」，按拼音翻了半天，翻到卷舌音那边才找到。字典合上了，准考证露出白边。过了一会儿你又把它往里推了推，照片上那半张脸正好藏进去。", { academics: 0.6, mindset: 0.8 },
        "搬家时你把那本字典从旧书堆里挑了出来。里面还夹着一张去吃牛肉粉的路线图，翻面才看见十六岁上下的你。"],
    ],
  },
  {
    key: "uniform", when: "高二联赛前离队，尚未正式或统一停课", title: "去年的失物招领",
    body: [
      "高一有个男生抱着一件校服来找你，问你去年是不是在生物竞赛教室上课。新生去听介绍，坐下去才发现椅背上还套着一件外套，他说领口写的是你的名字。",
      "你翻过来看，姓是你的姓，名字差了一个字。你说已经退队了。男生抱着衣服没动。「那竞赛班现在在哪儿上课？我再去问问。」",
    ],
    choices: [
      ["walk", "领他去找教练", "教练正忙着给人调投影。你刚要介绍来意，他顺手把遥控器塞给你，让你帮他按两下。幕布亮了，第一页还是你当年见过的那只大蝴蝶，右边翅膀投到了墙上。你往左挪了一点机器。身后教练接过校服，念出一个名字。新生小声说，真就差一个字啊。", { social: 0.8, san: -0.5 },
        "有回你在台下听报告，屏幕偏了一截。想起高中那只大蝴蝶，你往旁边挪了个座，正好看全。"],
      ["directions", "给他指路，留在班里", "「往东走，第二幢。」男生没动。你改口说太阳晒不到的那边，等他走了，隔着栏杆看了一会儿。过了两分钟他又从楼底下走回来，举着校服喊，找到了，是你们楼上的！", { san: 1.2 },
        "同学聚会上，楼上那个跟你只差一个字的人也来了。你们合了张影，照片底下互相签了对方的名。"],
    ],
  },
  {
    key: "record", when: "高二正式或统一停课后、联赛前离队", title: "两个人的听说作业",
    body: [
      "停课那阵，英语老师让全班两人一组录对话。你回班以后正好剩下一个人。老师让你自己读两遍，第二遍捏着鼻子，回头她听得出来。",
      "晚饭前，你从英语老师那儿借了支录音笔，在楼道里试了一段。耳机里，售票员捏着鼻子问你要买几张票。你也捏着鼻子说，一张。",
    ],
    choices: [
      ["alone", "重录，只捏一回鼻子", "一句句录太费事。你给售票员换了个口音，乘客照常说。录到第三回才发现乘客买的是单程票，下文还得坐车回来。你翻到书的下一页。哦，回来那天，两个人了。", { academics: 1.2, san: -0.8 },
        "头一次独自出远门买票，售票员问你单程还是往返。那段英语课文的后半截，你一路上都没能想全。"],
      ["pair", "找同学再陪你录一次", "同桌说行，但我得吃饭了。你们端着盘子坐到食堂最里头，录音笔靠在醋瓶上。交上去的录音里，你问去伦敦最早的车几点开，打菜的阿姨在远处喊，没了，今天的鸡腿没了。", { social: 1.3, mindset: 0.5 },
        "后来你们总拿伦敦开玩笑。一说要去，就有人从群里翻出当年食堂的录音。"],
    ],
  },
  {
    key: "portrait", when: "高二联赛后离队，这一届有省奖记录", title: "请发一张近照",
    body: [
      "回家打开电脑，老师正挨个收照片，说要把这次联赛获奖的同学贴上宣传栏。问到你时，老师又补了一句，退了的也要。",
      "相册里最近一张能看清脸的，是你在校门口吃烤肠。另一张是进校那年拍的证件照，白衬衫，蓝底，摄影师让你把下巴收回去一点，你收得太多了。",
    ],
    choices: [
      ["snack", "裁掉烤肠，交近照", "老师回了个问号。你把原图也发过去，解释嘴张那么大是因为有点烫。那边显示了半天正在输入。晚上老师把排好的样张发来，让你看看名字对不对。照片用的原图。", { san: 1.2, social: 0.6 },
        "高中同学整理旧相册，翻出一张当年拍的宣传栏。你放大照片，先看见了那根烤肠。"],
      ["blue", "用入学那张", "你把证件照从电脑里找出来，跟它放在同一个文件夹的还有中考查分截图。家里人按年份给你建文件夹，明年的已经建好了。你点进去看了一眼，空的。", { mindset: 1 },
        "家里那台电脑换掉以前，你拷走了按年份排好的文件夹。高中头尾两张证件照穿的是同一件白衬衫，第二张没扣上领口。"],
    ],
  },
  {
    key: "alarm", when: "参加过高二联赛，离队时这一届尚无获奖记录", title: "周日，重复",
    body: [
      "放假回家的头一个星期天，手机在枕头底下响了。屏幕上五个字，带准考证啊。",
      "这回你没按掉接着睡。点进去往下翻，联赛那天怕自己起不来，一共设了四个，全选了每周重复。楼下有人开卷帘门，开一半，卡住了。",
    ],
    choices: [
      ["sleep", "四个都删了", "你等着那人把门拉上去，等了半天没动静。再睁眼已经快到中午，脸底下压出一道充电线的印子。刷牙的时候你去阳台看了一眼，卷帘门还是开着一半，一只狗趴在下面吹风。", { san: 1.8 },
        "有一阵你很爱在星期天醒得早。伸手去摸手机，看一眼时间，翻个身又能睡过去。"],
      ["rename", "留最后一个，改成背单词", "输入框里原来的字还在，你从末尾开始删，删到「带」字停下来，改成带英语书。周日不用往学校带书。你坐在床沿笑了一会儿，干脆把英语书拿到了床上。", { academics: 0.9, san: -0.5 },
        "换手机时闹钟也跟着搬了过去。有个星期天，人在外地，天刚亮，手机叫你带英语书。"],
    ],
  },
  {
    key: "books", when: "当届联赛已过，缺考或没有参赛记录", title: "九成新，内有少量笔记",
    body: [
      "在家收拾书架，你把竞赛书摞起来拍了张照，挂到二手平台上。第一个来问的买家只要最底下那本，想看看里面写了多少字。",
      "你把书抽出来。前几页画得满满的，再往后翻，纸张挨得很紧，书脊还没压开过。聊天框里又跳出来一句，「我就想买本有笔记的」。",
    ],
    choices: [
      ["show", "把前后几页都拍给对方", "对面回了条语音，听着年纪比你还小。说自己的书也是这样，前面都会了，就指望找个人从后面开始学。你们对了对各自停在哪儿，中间差一页。那一页是张整版的彩图。", { social: 1, san: 0.6 },
        "后来买旧书，你习惯从末页往前翻。偶尔真能碰上一个从后面开始学的人。"],
      ["shelf", "说明情况，先把书下架", "你说后半本是白的，对方回了个流泪的黄豆。把书放回去时，你从架子后面捡到一支没盖帽的笔。在手心画了几圈，居然还有墨。你拿它把封面上已经磨掉的名字描了一遍。", { mindset: 0.8 },
        "书架上的旧书捐出去一批。唯独有一本，名字写得太重，涂了好几遍，迎着光还是认得出笔画。"],
    ],
  },
  {
    key: "corn", when: "接过教室钥匙至少三周后，仍在上课", after: "keyring-open", title: "今天没带玉米",
    body: [
      "早上开门，常给你带玉米的同学没来。等早读铃响起来，他从后门挤进来，校服裤脚上都是泥。老师问他迟到几分钟，他看了一眼你，没说话。",
      "下课他跑来问你能不能把钥匙借他用几天。他爸的车坏了，往后要搭隔壁摊主的车，比从前还要早。",
    ],
    choices: [
      ["hand", "把钥匙从环上卸下来", "他戴着手套接过去，伸了两回才把钥匙塞进裤袋。你问明天几点到。他报了个钟点。你算了算，平常这时候，你的第一个闹钟都还没响。", { san: 1.6 },
        "后来那位同学加了你好友。验证消息写着，高一接你的班、早上来开门的那个。"],
      ["guard", "一起去问门卫能不能早些放人", "门卫说太早了，教学楼还没通电，你们进来干什么？同学说我想找个地方补觉。门卫指了指值班室里面的长椅。第二天路过那儿，你隔着玻璃看见一双沾泥的鞋摆在椅子底下。", { social: 1.3, san: -0.5 },
        "回学校的时候，门口添了道闸机。值班室那张够一个人蜷起来睡的长椅倒还在。"],
    ],
  },
  {
    key: "noodles", when: "给队群发过地图，次年联赛结束后的两周内", after: "ticket-map", title: "左边那家",
    body: [
      "今年的联赛考完了。周末回家登上 QQ，有人在旧消息底下回了张照片，天桥、路口，两家牛肉粉。你认出那是去年自己画在准考证背面的路。",
      "「专门绕过来吃的。你说得对，左边这家好吃。」",
    ],
    choices: [
      ["truth", "「我没吃过左边那家。」", "对方把你去年画的五角星放大，截了个图发来。你在屏幕上写了半天星星是怎么回事，还没发出去，那边又来了一张图。碗底捞出了一块姜，切得跟牛肉一样厚。", { social: 1.4 },
        "你再路过那座天桥时，两家店都换了招牌。左边那碗粉到底什么味道，你一直没尝到。"],
      ["more", "问今年的题难不难", "「等一下啊，我还没吃完。」你就等着。等到屏幕自己暗下去，才想起去年也有人在这个时候问你，考得怎么样。你又补发了一句，慢点吃，不急。", { san: -0.6, mindset: 1.1 },
        "后来有人托你问考得怎么样。你看一眼钟，说让人家先吃饭吧。"],
    ],
  },
  {
    key: "london", when: "在食堂录过英语作业，至少三周后放假", after: "record-pair", title: "寄往伦敦的语音",
    body: [
      "放假以后，同桌把那份英语作业剪了剪，去掉了中间的停顿，又配了一段火车开动的声音。你听了两遍才听清，火车进站那一声长笛，是食堂把铁凳子往回拖。",
      "还差一句到站广播。同桌问你，家里现在有人吗？",
    ],
    choices: [
      ["english", "躲进衣柜录英文报站", "你在一排衣服里蹲到腿麻，才把站名念顺。发过去，对方问你用的什么设备，怎么一点杂音都没有。你拍给同桌看。画面正中挂着一条秋裤。", { academics: 0.6, social: 1 },
        "好多年后同桌发来一段正经的伦敦报站录音。你戴上耳机，末尾有人在笑。"],
      ["canteen", "学食堂阿姨喊一声", "「到伦敦的下车啊！餐盘自己收一下！」门外有人跟着问，什么盘子？同桌把这句也剪进去了。文件名从英语作业最终版改成了开往伦敦的二楼食堂。", { san: 1.6 },
        "学校后来拆了二楼食堂。你们在群里商量了半天，找不到一张全景照，倒有一段录音。"],
    ],
  },
  {
    key: "lunch", when: "曾与先退赛的队友约过饭，回班故事至少三周后", after: "any", title: "你们几点放",
    body: [
      "以前有个队友比你先退赛。那时候你问过，以后还一不一起吃饭。两个人对了好几回时间，五点，五点半，六点十分。谁先下课谁占座，谁晚了都只用解释两个字，拖堂。",
      "现在你也回班了。晚饭铃一响，你照旧往食堂跑。到了门口才想起，今天谁也没约谁。你停下脚步，前面一排人端着盘子找座位。",
    ],
    choices: [
      ["wait", "看看门口有没有熟人", "没等到想见的那个人，倒是班里几个刚从办公室出来的，正排着队挨个揉脖子。你问怎么了，他们说老师坐着讲，他们站着听，听了半小时。你跟他们挤到一张桌上，听完了后半道题。", { social: 1.1, academics: 0.3 },
        "好多年以后，碰到高中同学，你还是爱问那时候你们班一般几点放。"],
      ["sit", "端到窗边去吃", "桌子对面坐着个高一的学生，用一张对折的英语报隔开两只碗。你吃完饭，顺便读完了朝你这面的半版完形填空。撤盘子时才发现对面的人已经睡着了，手里还攥着一只剥了一半的鸡蛋。", { san: 1.2 },
        "后来在外边吃饭，有人问你对面有没有人。你看一眼表，偶尔还会算算，按从前的钟点，哪一班该下课了。"],
    ],
  },
];

const eventId = (key: string) => `return-story-${key}`;
const choiceTag = (key: string) => `return-story:${key}`;
const wait = 3;

function storyEvent(scene: Scene, week?: number): GameEvent {
  const id = eventId(scene.key);
  const prior = scene.after && scene.after !== "any" ? choiceTag(scene.after) : undefined;
  return {
    id, phase: "weekly", label: "回班以后", title: scene.title, body: [...scene.body],
    lowSanOptional: true, concealConsequences: true, inspiration: "原创",
    archive: {
      category: "常规校园", group: "退赛回班", clusterKey: id, order: stories.indexOf(scene) + 2, timingNote: scene.when,
    },
    trigger: {
      earliestWeek: week ?? 1, latestWeek: week ?? 120,
      ...(prior ? { requiredTags: [prior], minimumWeeksAfterTags: { [prior]: wait } } : {}),
    },
    choices: scene.choices.map(([key, title, result, effects]) => ({
      id: `${id}-${key}`, title, preview: "", result, effects: { ...effects, tags: [choiceTag(`${scene.key}-${key}`)] },
    })),
  };
}

export function returnStoryCatalog(): GameEvent[] {
  return stories.map(scene => storyEvent(scene));
}

// 前夜住宿不能证明次日到场。只认交卷后的选择、评议和正式结果。
function satLeague(tags: readonly string[], attempt: 1 | 2) {
  const prefix = `第${attempt}次省赛`;
  return ["后-实验路线", "后-理论路线", "后-准备退赛", "-提交申诉", "-接受评议稿", "-最终名单确认",
    "-进入省队", "-省一等奖", "-省二等奖", "-省三等奖", "-未获奖"].some(suffix => tags.includes(prefix + suffix));
}

function openingFor({ firstExamWeek, secondSchoolWeek, secondExamWeek, tags }: ReturnWeek, since: number) {
  if (since < secondSchoolWeek) {
    if (since >= firstExamWeek && satLeague(tags, 1)) return "ticket";
    if (since > firstExamWeek) return "books";
    return tags.includes("临时停课") ? "recite" : "keyring";
  }
  if (since >= secondExamWeek && satLeague(tags, 2)) {
    return tags.some(tag => /^第2次省赛-省[一二三]等奖$/.test(tag)) ? "portrait" : "alarm";
  }
  if (since > secondExamWeek) return "books";
  return tags.includes("正式停课") || tags.includes("统一停课") ? "record" : "uniform";
}

export function returnStoryForWeek(input: ReturnWeek): GameEvent | null {
  const { week, returningSince: since, secondExamWeek, inClass, term, tags, resolved, roll } = input;
  if (!since || !Number.isSafeInteger(since) || since < 1 || !Number.isSafeInteger(week) || week <= since ||
      (term !== undefined && ![1, 2, 3, 4].includes(term))) return null;

  // 离队周决定故事，跨学期才读到也不改写离队时的经历。每局最多一段开场、一次回响。
  const opening = openingFor(input, since);
  const entry = stories.find(scene => scene.key === opening);
  if (!entry) return null;
  const chosen = entry.choices.map(([key]) => choiceTag(`${opening}-${key}`)).find(tag => tags.includes(tag));
  if (!chosen) {
    if (resolved.some(id => id.startsWith("return-story-")) || tags.some(tag => tag.startsWith("return-story:"))) return null;
    const atHome = ["books", "ticket", "portrait", "alarm"].includes(opening);
    if ((!inClass && !atHome) || week - since > 12 || (week - since < 2 && since < secondExamWeek)) return null;
    return roll("opening") < (week - since >= 5 ? 0.8 : 0.44) ? storyEvent(entry, week) : null;
  }

  // 排进队列但没有选过的事件不会产生日期。缺记录的旧档不补一段虚构的往事。
  const prefix = `tag-week:${chosen}:`;
  const when = Number(tags.find(tag => tag.startsWith(prefix))?.slice(prefix.length));
  if (!Number.isSafeInteger(when) || when <= since || week - when < wait) return null;
  if (stories.some(scene => scene.after && (resolved.includes(eventId(scene.key)) ||
      tags.some(tag => tag.startsWith(choiceTag(`${scene.key}-`)))))) return null;

  const next = stories.find(scene => scene.after && choiceTag(scene.after) === chosen);
  if (next?.key === "noodles") {
    // 事件在周初打开，不能提前泄露周日的考试。
    return inClass && week > secondExamWeek && week <= secondExamWeek + 2 && roll("map") < 0.8
      ? storyEvent(next, week) : null;
  }
  if (next?.key === "london") {
    return !inClass && week - when <= 24 && roll("recording") < 0.4 ? storyEvent(next, week) : null;
  }
  if (!inClass || week - when > 10) return null;
  if (next) return roll("follow") < 0.32 ? storyEvent(next, week) : null;
  const lunch = stories.find(scene => scene.key === "lunch");
  return lunch && tags.some(tag => /^[^:]+-退赛后保持联系$/.test(tag)) && roll("lunch") < 0.24
    ? storyEvent(lunch, week) : null;
}

export function returnStoryEpilogue(tags: readonly string[]): string[] {
  // 回响比开场优先，后日谈只留一句。
  for (let index = stories.length - 1; index >= 0; index--) {
    const scene = stories[index];
    const choice = scene.choices.find(([key]) => tags.includes(choiceTag(`${scene.key}-${key}`)));
    if (choice) return [choice[4]];
  }
  return [];
}
