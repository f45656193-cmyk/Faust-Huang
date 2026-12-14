import type { GameEffect, GameEvent } from "./game-data.ts";

type Reply = [title: string, result: string, effect: Pick<GameEffect, "san" | "mindset" | "social">, next: string];
type Chapter = { title: string; body: string[]; choices: Reply[] };
type Thread = {
  name: string;
  autumn: Chapter;
  april: Record<string, Chapter>;
  summer: Record<string, Chapter>;
  echoes: Record<string, string>;
};

const spare: Thread = {
  name: "草稿纸背面",
  autumn: {
    title: "第十七回",
    body: [
      "文印室把印坏的纸裁成四份，搁在窗台上让学生拿回去打草稿。你这摞纸背面印的全是同一部小说，页码倒是裁得一个不剩。",
      "「第十七回，冯大官人夜出北门。」你跟同桌把纸片拼了半节自习。冯大官人牵一匹马走到井边，往井里一看，底下接的是一道圆锥曲线。剩下半张只拼出一幅人物关系图，县令和那匹马之间画着个双向箭头。"
    ],
    choices: [
      ["去文印室找下一张", "师傅抬眼看你。「你们怎么都来找马？」他把纸箱往外一推。你翻了一中午，没找到井里有什么，倒翻出一张夹在废稿里的退稿单。校刊编辑用红笔写着，篇幅有限，建议从第一回投起。", { san: -1, social: 1 }, "hunt"],
      ["把井底下的事编完", "你接着写，井里也有个冯大官人，岸上这个才是真的。同桌把纸抢了过去，在旁边批了句「井底那位才是真的」。你们争到午休结束，本子传了一圈又回到你手里。有人拿修正带把两个「真」字全盖了。", { san: 1, mindset: -0.4 }, "write"],
    ],
  },
  april: {
    hunt: {
      title: "找到写第十七回的人了",
      body: ["隔了半年，你去文印室拿卷子，师傅一见你就朝里屋喊，「上回来找马的又来了。你自己跟人家说吧。」", "一个高二男生正低头订材料。你问起冯大官人，他把订书机按了两下，没按出钉来。「那是我初中写的。今年拿来投校刊，早就退稿了。能不能别传了？」"],
      choices: [
        ["问他能不能只讲给我听", "他盯着那盒钉子看了半天。「其实我也没想好。」你说那匹马跟县令的关系总该想好了吧。他笑出声来，找了张废纸让你写下邮箱。「等我把井里那段写完，一起寄给你。」", { social: 1, san: -0.5 }, "mail"],
        ["「好，我去把纸收回来。」", "同桌交出来的那张已经打了三遍草稿。你把能找着的都塞进信封，在封口写上「十七」。交还给他时，他捏了捏厚度，小声说，原来印坏了这么多份。", { mindset: 0.6, social: -0.3 }, "box"],
      ],
    },
    write: {
      title: "第十八回上了校刊",
      body: ["四月的校刊登了你们续的第十八回，署名「佚名」，末尾还印着「未完待续」。同桌承认是他投的，说只投了两段，没想到编辑连人物关系图也照着描了一遍。", "第二天，校刊编辑领了个高二男生来找你们。男生指着图上那道双向箭头说，「这小说是我写的。马是县令他爹。」"],
      choices: [
        ["请原作者一起续写", "你俩跟他讲起那天怎么争论井里的人是真是假。他笑了半天，问，「我想把你们写的这段接进去，行吗？」你把你和同桌的邮箱都给了他，另外叮嘱了一句，写完得先给我们看。", { social: 1.2, san: -0.6 }, "mail"],
        ["请编辑把下期连载撤了", "你问那男生还想不想往下登。他把校刊翻到署名那页，说先别登了，下回想从第一回投。编辑答应把下期的位置留给别人。你们找了个大信封，把草稿和人物图收好，交还给他。", { mindset: 0.5, san: -0.3 }, "box"],
      ],
    },
  },
  summer: {
    mail: {
      title: "冯大官人出了北门",
      body: ["毕业那阵子，你每天都去看几遍邮箱。有天早上，第十七回的作者一连寄来三封信。前两封都忘了加附件，第三封总算带上了整部小说。", "你从第一回看到天暗。第十七回只剩一个回目，第十八回开头，冯大官人已经爬上来，在路边拧裤子。信末问你，读起来还顺吗？"],
      choices: [
        ["「不顺。井里呢？」", "他回了你一个压缩包，里头七个版本。你连着看了三个，越看越觉得还是拧裤子好。第四个文件打不开。你回信说不用再寄了，就从拧裤子那句接着写吧。", { social: 0.7 }, "seven"],
        ["给他写封长信", "你写了四百多字，讲那天你和同桌怎么拼纸片，画到县令和马中间那道双向箭头，自己在电脑前笑出了声。回信只有一句话。「那张退稿单上说读者可能看不懂，看来是我低估你们了。」", { mindset: 0.6 }, "reader"],
      ],
    },
    box: {
      title: "借阅期限，十分钟",
      body: ["离校那天，写第十七回的高二男生在文印室门口拦住你。他从你还给他的那个旧信封里抽出一本手订的册子。「我重写了一遍。你可以在这里看，看完还我。」", "家里来电话催，车在校门口只能再停十分钟。"],
      choices: [
        ["翻到第十七回", "井里空空的。冯大官人喊了一声，四面八方都有人应。你跟着念了一遍，才读出应声的全是他的名字。男生伸手来拿册子，你捏着纸角不放，问那匹马呢。他说那是第二册的事。", { san: 0.5 }, "horse"],
        ["请他把开头念给我听", "他念得太快，头两句你没听清。念到第三句，一辆运纸的板车从你们中间过去。你请他陪你走到校门口。这回他放慢了点，你刚好听完第一段。", { social: 0.8 }, "read"],
      ],
    },
  },
  echoes: {
    seven: "后来清理邮箱，你始终没舍得删掉第十七回的七个版本。打不开的那个也还在。",
    reader: "有一年你收到一本样书。翻到致谢，你认出了自己的班级，后面跟着一句，感谢当年印歪了的那一面。",
    horse: "书店里有几套书一直没出下册。每见到这样的空缺，你就惦记一次那匹马。",
    read: "你听过许多有声书。只有一篇小说，开头那一段永远伴着板车轮子碾过水泥地的响声。",
  },
};


const clock: Thread = {
  name: "最后一排的钟",
  autumn: {
    title: "老师，我看不见了",
    body: ["高三的座位一个月排一次。班主任照着上次考试的名次念，念到谁，谁就上去挑。等教室里只剩几张空桌，最后一排有个同学举手说看不见，老师说那你下回努力点。", "放学时你经过那张桌子，才发现教室中间那根柱子上支出来一只双面钟，正好挡住黑板右上角。那人试了两次，得把脸贴到靠墙那位的肩膀上，才看得到今天的作业。"],
    choices: [
      ["陪人去办公室说一声", "你在门口演了一遍那个人看黑板的姿势。办公室有人笑了，班主任也笑。他翻出座位表，指着你的名字说，既然你这么热心，往后这两列的作业都归你转达。你抱了块小黑板回教室，挂在后门边。", { social: 1, san: -1 }, "pass"],
      ["借把螺丝刀，挪钟", "梯子是从清洁工那里借的。你们把钟转了九十度，贴着柱子挂好，班主任转过身来找了半天，问谁干的。没人吭声。那天放学，你和最后一排那个人留到七点，把原先伸出来的两颗螺丝卸干净。", { mindset: 0.6, san: -0.7 }, "wall"],
    ],
  },
  april: {
    pass: {
      title: "少抄了一个「不」",
      body: ["自从接下给后排抄作业的差事，你每晚都要在两块黑板之间来回跑。昨晚你在后门那块小黑板上写的是「选做题交」。今早来了十几份作业，数学老师却说他明明写了「选做题不交」。", "上回跟你一起去办公室的同学递过来三页订在一起的草稿。「你知道我几点睡的吗？」你昨晚也做了，最后一题到现在还空着。"],
      choices: [
        ["把作业一块儿交上去", "老师不肯收。你捧着本子站到上课铃响，他终于从最上头抽了一本，说只能批这份，让大家传着看。偏巧抽中你的本子，最后一题空了一整页。传到后排，那位熬了夜的同学把三页草稿贴了进去。", { san: -0.8, mindset: 0.4 }, "book"],
        ["「我抄错了，对不起。」", "那人把本子拿走了。你以为这事到此为止。下午小黑板挂上去，边上多夹了一张登记表，上头用红笔画了两道横线，一道写「抄写人」，一道写「核对人」。你签完名，那人接过笔，把后一栏也签了。", { mindset: -0.6, social: 0.4 }, "duty"],
      ],
    },
    wall: {
      title: "慢了七分钟",
      body: ["挪到柱子旁的那只钟越走越慢。冬天还只差半分钟，到了四月，九点的下课铃响了，钟上还指着八点五十三。", "第二天晚自习，班主任拿来一节电池，说谁挪的钟谁负责换。上次跟你挪钟的同学把电池推到你桌上，指指手里的卷子。还有两大题。"],
      choices: [
        ["「你做吧，我去换。」", "你又去借了梯子。清洁工让你先在本子上签名，你往前翻，去年那一页还在。上回借梯子，签名的是后排那位。你在那一栏底下把自己的也补上了。", { san: -1, social: 0.6 }, "duty"],
        ["把卷子分了，一人做一道", "你们趴在窗台上把两题算完，赶在清洁工下班前把梯子搬来，换了电池又一路小跑送回去。回来时晚自习已经下了，门也锁了。两人的书包都在里面，幸好窗台上还摊着你的数学本。两道题挨在一起，一道是你的字，另一道是他的。", { san: -0.5, mindset: 0.5 }, "book"],
      ],
    },
  },
  summer: {
    book: {
      title: "旧本子最后一页",
      body: ["清桌肚那天，后排那位找你借了四月的数学本，说里头有道题想再看一眼。还回来时，封底上多了一张表，记着全班四十来个人高三这一年每个月都坐在哪儿。", "你问做这个干什么。他指着表上的最后一排，一月一月往下数。「你看，换了这么多回座位，后面一直就我们几个。」"],
      choices: [
        ["「能给我拍一张吗？」", "对方说行，先拿笔把几个外号涂掉。拍完你们才发现，用力太重，墨水透到背面，把前头一道题的辅助线淹掉了。", { social: 0.6 }, "grid"],
        ["翻到前面找那道题", "他伸手把本子按住了。「其实那道题我早会了。我就想让你看看这个。」你把本子翻回封底，陪他从九月看到了六月。搬最后一摞书时，你把本子放到了最上头。", { mindset: 0.4 }, "quiet"],
      ],
    },
    duty: {
      title: "签字的地方",
      body: ["毕业前最后一次大扫除，后排那位在教室门口的废纸堆里翻出两沓旧登记表。一沓是班里的，一沓是总务处送来扔的。你俩蹲下去翻了几页，还真找到你们签过的字。", "「你有没有发现，咱们这届，干什么都得有人签个名。」窗台上一叠同学录还等着传到你手里。"],
      choices: [
        ["拿一张表当同学录", "你沿着表格画了几条线，改成「姓名、去向、还欠我什么」。转了一圈，去向那一栏没填满，欠账那栏倒是加了一页。", { social: 0.8 }, "debt"],
        ["把纸撕了，去扔垃圾", "楼下风大，你俩守着个快破的黑袋子，一路捡纸。最后一张怎么也够不着，挂在铁栏杆外面。那人看了一眼，说幸好这张没我的字。", { san: 0.7 }, "wind"],
      ],
    },
  },
  echoes: {
    grid: "你在一部旧手机里翻到一张手画的座位表。细看才发现，每个月最后一排靠墙的那一格，名字都没换过。",
    quiet: "后来有人问起高中坐第几排，你只记得最后一排坐过哪几个人。那天你跟人趴在数学本上，把他们的名字念过一遍。",
    debt: "毕业好几年，还有人拿着那张登记表来找你还钱。两块五，连本带利，凑了个三块。",
    wind: "偶尔在铁栏杆上见到一张吹不掉的纸，你会想起高三最后那次值日。那天没有人催着你们回教室。",
  },
};


const threads = { spare, clock };
export type SeniorThread = keyof typeof threads;

export function drawSeniorThread(roll: number, tags: readonly string[]): SeniorThread | undefined {
  if (roll < (tags.includes("文艺青年") ? 0.68 : 0.34)) return "spare";
  return roll < 0.78 ? "clock" : undefined;
}

function event(thread: SeniorThread, slot: string, chapter: Chapter): GameEvent {
  const id = `senior-story-${thread}-${slot}`;
  return {
    id, label: threads[thread].name, title: chapter.title, phase: "ending", body: chapter.body,
    archive: { category: "高考与后续人生", group: threads[thread].name,
      order: slot === "fall" ? 1 : slot in threads[thread].april ? 2 : 3 },
    trigger: { earliestWeek: 1, latestWeek: 200 },
    visualNovel: true, concealConsequences: true,
    choices: chapter.choices.map(([title, result, effects, next]) => ({
      id: `${id}-${next}`, title, result, effects, preview: "",
    })),
  };
}

export function seniorFictionCatalog(): GameEvent[] {
  return (Object.keys(threads) as SeniorThread[]).flatMap(key => {
    const { autumn, april, summer } = threads[key];
    return [event(key, "fall", autumn),
      ...Object.entries(april).map(([slot, chapter]) => event(key, slot, chapter)),
      ...Object.entries(summer).map(([slot, chapter]) => event(key, slot, chapter))];
  });
}

// Rebuild the path from the actual buttons, not from a generic "finished" flag.
function path(thread: SeniorThread | undefined, choices: readonly string[]) {
  if (thread !== "spare" && thread !== "clock") return null;
  const t = threads[thread];
  let chapter = t.autumn;
  let slot = "fall";
  for (const [i, choice] of choices.entries()) {
    const branch = chapter.choices.find(reply => choice === `senior-story-${thread}-${slot}-${reply[3]}`);
    if (!branch) return null;
    slot = branch[3];
    if (i === 2) return choices.length === 3 ? { echo: t.echoes[slot] } : null;
    chapter = (i === 0 ? t.april : t.summer)[slot];
    if (!chapter) return null;
  }
  return { scene: event(thread, slot, chapter) };
}

// 排戏、恋爱也写入这份记录。只数连载章节，保留跨线记录供 path 校验。
function chapterChoices(history: readonly string[]) {
  return history.filter(id => id.startsWith("senior-story-"));
}

export function seniorScene(thread: SeniorThread | undefined, stage: string, history: readonly string[] = []) {
  const choices = chapterChoices(history);
  return ["first-review", "application", "admission"][choices.length] === stage
    ? path(thread, choices)?.scene ?? null : null;
}

export function seniorEcho(thread: SeniorThread | undefined, history: readonly string[] = []) {
  return path(thread, chapterChoices(history))?.echo;
}
