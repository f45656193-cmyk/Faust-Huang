import type { GameChoice, GameEffect, GameEvent } from "./game-data.ts";

const names = {
  bus: "时不我待", pact: "一心二用", duty: "众目睽睽", borrow: "有借有还", tide: "潮汐", focus: "孤注一掷",
};
type Trait = keyof typeof names;
type Story = {
  key: string;
  traits: Trait[];
  title: string;
  body: string[];
  choices: GameChoice[];
  after?: { event: string; choice: string; weeks: number };
};

const choiceTag = (key: string) => `challenge-choice:real-${key}`;

function pick(key: string, title: string, result: string, effects: GameEffect): GameChoice {
  return { id: `real-${key}`, title, result, preview: "", effects: { ...effects, tags: [choiceTag(key)] } };
}

function story({ key, traits, title, body, choices, after }: Story): GameEvent {
  const id = `challenge-${key}`;
  const label = traits.map(trait => names[trait]).join(" × ");
  const requiredTags = traits.map(trait => `challenge:${trait}`);
  const order = after ? 2 : 1;
  if (after) requiredTags.push(choiceTag(after.choice));
  return {
    id, title, body, label, choices, phase: "weekly", visualNovel: true, concealConsequences: true,
    archive: {
      category: "日常生活", group: `特殊开局 · ${label}`, clusterKey: id, order,
      timingNote: after ? `正常上课，前一次选择至少过去 ${after.weeks} 周` : "正常上课，随机发生",
    },
    trigger: {
      earliestWeek: 1, latestWeek: 120, requiredTags,
      ...(after && { minimumWeeksAfterTags: { [choiceTag(after.choice)]: after.weeks } }),
    },
    causality: after ? {
      chainId: `challenge-${after.event}`, step: 2, closesChain: true,
      requiresEvents: [`challenge-${after.event}`],
      minimumWeeksAfterEvents: { [`challenge-${after.event}`]: after.weeks },
    } : { chainId: id, step: 1 },
  };
}

export const realTraitStories: GameEvent[] = [
  story({
    key: "bus-terminal", traits: ["bus"], title: "终点站到了",
    body: [
      "学校离家远，周末放学你得跑着去赶末班车。今天总算没白跑，刚好坐上了靠窗的位置。你打算趁这一路把阅读理解做完。",
      "再睁眼，脸上粘了半张英语报。你撕下来，车里很亮，座椅全空了。司机站在过道里扫瓜子壳，扫到你跟前，把脚边那一小堆拢进簸箕。",
      "坐过了两站。家里人还在老地方等你，出门前吵了一架，你说不用接，没听你的。",
      "值班室的电话借给你了。那边一接起来就问，「车上坐倒数第二排、头靠着窗户睡觉那个，是不是你？」",
    ],
    choices: [
      pick("terminal-wait", "「是我。来接我吧。」", "人来得很快。路上你才听说，车过站时，家里人在下面使劲敲你的窗户，你眼睛都没睁，换了个方向接着睡。你说那肯定敲错人了。回到家洗脸，照见另一边脸上也印了半个单词。", { familySupport: 1, san: 1 }),
      pick("terminal-meet", "「往这边走，半路碰头。」", "街上关了一半的店，你走过一家报一家。电话早挂了，嘴里还在报。到了修电动车的棚子底下，两个人碰了面，各自想了一路要说的话，到头来只争论了一件事。这家修车铺是不是往前搬过。", { mindset: 1, san: -0.5 }),
    ],
  }),
  story({
    key: "pact-half", traits: ["pact"], title: "算哪一门",
    body: [
      "英语老师准许大家自己找篇东西，周末译完，抵两张练习卷。你挑了一篇讲候鸟的文章。头一天译到半夜，第二天早上读了一遍，发现自己把一群雁送反了方向。",
      "你和家里有个约定，参加竞赛可以，每周得另外抽时间补常规课，家里才肯出这笔资料费。你交出译文，纸上的鸟朝北飞，铅笔画的箭头还朝着南。",
      "「这算英语，还是算你那个竞赛？」",
    ],
    choices: [
      pick("half-credit", "「算半门吧。」", "你把纸拦腰一折，鸟在上面，单词在下面。家里人拿去看了半天，问中间那只翅膀归谁。你俩笑完，把词典搬到饭桌上重查了一遍。那群雁在北边过夏天，过完夏天，还得飞回来。", { academics: 1, familySupport: 1 }),
      pick("half-read", "把第一段念完", "念到地名卡了壳。家里人嫌你念得慢，伸手抽走了中文那张。你接着念，念完头一段，听见翻页的响声。「后面呢？装了个东西在鸟身上，后来找着它没？」你去书包里翻没交给老师的下半篇。", { reasoning: 0.6, san: 1 }),
    ],
  }),
  story({
    key: "duty-bell", traits: ["duty"], title: "这首歌只有七秒",
    body: [
      "当初广播站缺人，你在班里念课文念得好，语文老师替你报了名。从此每周有一顿午饭得赶在五分钟里吃完。今天轮你管点歌。",
      "点歌箱里有张纸，写着「请给三楼东头的英语老师点一首《下课铃》」。歌手那一栏填的是总务处。",
      "搭档笑得趴在桌上。一抖，底下又掉出来十几张，字迹各不相同。写得最工整的一张，背面算了一道减法。下课到食堂收掉便宜的那两样菜，中间还剩七分钟。",
      "值班老师划掉了英语老师的教室位置，把纸递还给你。「人名班级不能念。剩下的，你们自己看着办。」",
    ],
    choices: [
      pick("bell-record", "去录七秒钟的铃声", "你守在楼梯口，铃一响就按了录音。回来戴上耳机，两个人都没笑。铃响过三声，有个嗓子隔着门在喊「坐下，谁让你们收东西的」。你把文件改名叫《下课铃》，拷进了广播站那台旧电脑。", { san: -1, social: 1 }),
      pick("bell-slip", "把那道减法送去食堂", "食堂办公室没人，卖菜的阿姨摘了手套，拿过来给你验算。「你们这题漏了个条件。那两样菜，开饭还没半个钟头就卖光了。」她在七上头画了个叉，问你们那一层有多少人。你借了食堂的电话，打到年级组去问。", { social: 2, san: -1 }),
    ],
  }),
  story({
    key: "duty-tape", traits: ["duty"], title: "前面还有半句",
    after: { event: "duty-bell", choice: "bell-record", weeks: 3 },
    body: [
      "广播站征集校园里的声音，搭档把你录的下课铃剪进了片头。那句「坐下」删得很干净，铃一停，接一阵操场上的拍球声。",
      "试听的时候，坐在最后排的女生举起手来，说不对。",
      "「我们那栋楼，铃打完了还要上好久的课。球是谁在打？」",
    ],
    choices: [
      pick("tape-wait", "在中间留一段空白", "午间播出，铃响完，全校静了十几秒。你戴着耳机，听见隔壁老师推开窗户问广播站是不是又坏了。球落地的第一声把你也吓了一跳。播完去关窗，底下一个端饭盆的男生还抬头等着。", { san: -0.5, mindset: 1 }),
      pick("tape-court", "去问问打球的人", "球是体育老师一个人在拍。下午第一节轮到他上课，隔壁班数学老师说借十分钟。他把筐里十几个球挨个试过去，瘪的搁在一边。你问这段能不能录，他指了指教学楼，「去录那个，听听他借了多久。」", { social: 1.5, san: 0.5 }),
    ],
  }),
  story({
    key: "duty-dish", traits: ["duty"], title: "窗口右边还有一盆",
    after: { event: "duty-bell", choice: "bell-slip", weeks: 2 },
    body: [
      "三楼有人给广播站送来一只搪瓷缸，盖子盖不严，底下压了一片土豆。",
      "「阿姨现在给我们留菜了。她说你来数过人头，连你也数进去了。你怎么不去吃？」",
      "你刚播完最后一条通知，桌上是已经泡胀的面。值班老师在门外催你交钥匙。",
    ],
    choices: [
      pick("dish-walk", "端着缸下楼", "你拿钥匙换回饭卡，跟着送饭的同学跑下去。阿姨隔着老远就喊「就差你一个」。土豆片底下还埋了小半勺肉末。你吃完，阿姨把盆扣在水池边，解下围裙，坐到你对面来吃她的午饭。", { peerFavor: 1, san: 1.5 }),
      pick("dish-noodle", "把土豆片倒进面里", "你俩蹲在走廊尽头吃，轮着用缸盖接漏下来的汤。临走托人捎个口信，以后不用给你留了。送饭的同学说行，那下回我替你播一中午吧。你问会不会念稿子。对方说，你没听过我念检讨？", { social: 1, peerFavor: 1.5 }),
    ],
  }),
  story({
    key: "borrow-slow", traits: ["borrow"], title: "你怎么还在这一页",
    body: [
      "队里的书不够分，教练在每本封底贴了张借书表，轮到谁，谁就往上签个字。轮不到的那一周，抽屉里倒是有做不完的题。",
      "今天书又到了你手上。书签夹在原处，露在外头的半截已经起了毛。上回你读到这里，上上回也是。",
      "这次多了一行铅笔字，紧挨着书签。「你怎么还在这一页？」",
      "竞赛教室没开灯。你借走廊的光辨了半天，觉得那个「还」字的最后一捺，跟借书表上排你前面那位写得很像。",
    ],
    choices: [
      pick("slow-answer", "在书签背面回一句", "你写「因为看不懂」，写完觉得丢脸，又在底下补了一句「你倒是讲啊」。翻过来，书签正面印着校训。你拿它把那行铅笔字盖好，破例往下读了两页。翻到第三页，讲的还是刚才没懂的那张图。", { mindset: 0.5, san: -1 }),
      pick("slow-ask", "直接去问那个人", "对方正在水池边洗饭盒，嘴里还含着一口水。你把那句话念完，水全吐在了饭盒里。「我写给我自己的！我都借三回了。」你把书签从兜里掏出来给他看。他把饭盒又冲了一遍，问你礼拜几值日。", { social: 1.5, san: 0.5 }),
    ],
  }),
  story({
    key: "borrow-reply", traits: ["borrow"], title: "请把书倒过来",
    after: { event: "borrow-slow", choice: "slow-answer", weeks: 2 },
    body: [
      "书签背面的「你倒是讲啊」下面，有人挤了四个小字，倒过来看。",
      "你照做了。图下方原先朝着装订线的那支箭头，这下正对着你。页脚一行倒写的字也跟着正了过来。「这里印反了。去看教练手上的新版。我看了三个礼拜，气死了。」",
      "隔着两排座位，教练正拿那本新版垫泡面。",
    ],
    choices: [
      pick("reply-soup", "去借垫在下面的书", "教练一手端面，一手帮你翻。那支箭头果然掉了个向。你把两本书并在一块儿拍了照，发到借书群。很快有人问，老师吃的是哪个牌子，怎么还有这么大一块肉。教练说，那是我自己加的。", { reasoning: 1.2, coachFavor: 0.5 }),
      pick("reply-card", "拿张白纸，自己推一遍", "你把箭头蒙住，从头往下画，画出来跟旧书一模一样。晚自习快散了才找到原因，你连开头那个条件都抄反了。你在书签底下写「我自己又印错了一遍」。想再写句谢谢，纸用完了。", { reasoning: 1.6, san: -1 }),
    ],
  }),
  story({
    key: "borrow-clean", traits: ["borrow"], title: "值日生请关灯",
    after: { event: "borrow-slow", choice: "slow-ask", weeks: 3 },
    body: [
      "那天洗饭盒的男生跟人换了值日。教室里只剩你俩，一人拿一截快捏不住的粉笔，把卡了你们好几个礼拜的那张图放大到半面黑板上。",
      "箭头刚连好，值班老师在门上敲了两下，「关灯。明早我要在这里默写。」",
      "值日生每天得把头顶上「距高考还有」后面那个数换掉。",
    ],
    choices: [
      pick("clean-erase", "边擦边背", "他擦左边，你背左边。换到右边，轮他背，念着念着冒出一句「距高考还有」。你俩站在黑板前笑了半天，粉笔灰沾了满脸。临锁门他又折回来，把倒计时减了一天。", { reasoning: 1, peerFavor: 1 }),
      pick("clean-note", "借老师的笔抄下来", "借来的是支红笔，落在作业本上，满页都像批错了。你刚画完右半边，值班老师就把灯关了。男生在黑暗里问你抄到哪儿了。「那正好，左半边我记得。」回去路上他背给你听，果真只记得半边。", { reasoning: 1.4, san: -0.5 }),
    ],
  }),
  story({
    key: "bus-duty-roll", traits: ["bus", "duty"], title: "请以下同学留校",
    body: [
      "周末放学，广播站本来只要放一首歌，你值完班，跑到校门口坐末班车，来得及。",
      "年级主任赶在歌快唱完时塞了张纸进来。各班没交家长回执的，留下来补登记。你扫了一眼名单，四十几个人，有两个字不认得。主任说要念两遍。",
      "从广播室的窗户望出去，已经有几个坐你那班车的同学在操场上跑了。",
    ],
    choices: [
      pick("roll-fast", "请主任给生字注音", "主任写了两个拼音，笔刚离开纸你就开念。念到第二遍，主任一把夺过名单，说这个速度底下能听清什么。你抓起书包跑了。跑到站台上还听得见大喇叭里主任在念，正好念到他刚才注错的那个字。", { social: 1, san: -1.5 }),
      pick("roll-together", "「您也来念一半吧。」", "你俩一人念一行，到第二遍，主任熟练地报完姓名，顺嘴把其中一个的家长电话背了出来。幸亏你关得快。主任开车把你捎到下一站，等车的工夫，你听他说了一路那家电话有多难打通。", { social: 1.5, mindset: -0.5 }),
      pick("roll-window", "先开窗喊住赶车的", "一嗓子下去，操场上回了十来声「干吗」。你让他们去站牌底下替你跟司机说一声。念完第二遍，下楼，站台上蹲着一排穿校服的，车也在。司机见你上来就关门，「今天这么多人给你请假啊？」", { peerFavor: 1, san: -0.5 }),
    ],
  }),
  story({
    key: "pact-borrow-paper", traits: ["pact", "borrow"], title: "背面还能用",
    body: [
      "这周轮不到你拿那本教材。趁着还书前的课间，你复印了几页，打算晚上写完常规课的作业再看。复印店老板给你便宜了一点，用的是学校印废的单面纸。",
      "按家里的规矩，肯花时间补常规课才有资料费。周末，家里人来拿做过的语文卷子，顺手把这几页也拿走了，看的恰好是背面。",
      "「作文写得挺好。以前怎么没见你提过这件事？」",
      "你低头一看，题目是《我的父亲》。",
    ],
    choices: [
      pick("paper-read", "「我也没看过，念念？」", "写作文的那位有个开出租的爸爸。小时候坐副驾，下车非要打票，攒了一抽屉。读到一半，家里人替你翻页。第二页开头是「综上所述，手机进校园弊大于利」。剩下几张纸你们翻了两遍，也没找着那一抽屉车票。", { san: 1.5, familySupport: 0.5 }),
      pick("paper-turn", "翻过来，给家里看正面", "你讲得很快，家里人听完只问，这几张要是看完了能不能留下。你说要留就留吧。吃过晚饭去找那几张纸，它们摊在沙发上，有个人戴着老花镜，正在读别人家的爸爸。", { reasoning: 0.8, mindset: -0.5 }),
    ],
  }),
  story({
    key: "bus-duty-borrow-lost", traits: ["bus", "duty", "borrow"], title: "这本书我认识",
    body: [
      "周一中午，你在广播站念失物招领。念到一本没写名字的生物书，你照例翻到封底，预备把上头的特征念一念。",
      "贴着队里轮流借书的表，最后一个签名是你自己的。周末坐末班车回家，下了车才发现书包拉链开着口。你跑去终点站找过，司机说帮你留意。",
      "你对着话筒说了句「完了」。操场上也跟着响了一声「完了」。",
    ],
    choices: [
      pick("lost-owner", "「失主已经找到了。」", "搭档关掉话筒，慢慢把脸埋进胳膊里，肩膀直抖。吃完饭去还书，教练要你在借书表上补填归还地点。你写广播站，他看了一眼，说中午听见了，全校给你作证，算你准时还的。", { san: -1, coachFavor: 1 }),
      pick("lost-thanks", "「我得谢谢捡到它的人。」", "你在话筒前认领了自己的书，念了一遍送书来的同学的名字。过了午休，那位同学一路找来，叫你别谢错了人。末班车司机收车后又找了一趟，书卡在靠背跟车窗中间，今早托头班车上的学生带回学校了。", { social: 2, san: 0.5 }),
      pick("lost-music", "切到午间音乐", "你点错了文件。等换好歌，食堂里已经有一桌人摘了眼镜在等眼保健操第一节。下午去还书，排在你后头借的那个同学把两只手按在眉毛上，问你这儿能不能给操行分盖章。", { peerFavor: 1.5, mindset: -1 }),
    ],
  }),
  story({
    key: "tide-focus", traits: ["tide", "focus"], title: "隔着半间教室",
    body: [
      "晚自习刚坐下，水就从讲台底下漫了出来。班长忙着把插线板往高处挂，喊大家把书翻开，别让桌子乱漂。",
      "做数学的挤在窗边，背英语的绕着讲台缓慢地打转。你摊开生物讲义，连人带桌漂到了后门。门背后贴着上个月的座次表，你跟同桌的名字还挨在一起。",
      "同桌在讲台边朝你挥英语书。你摇头，指了指手里明早要交的那一叠。",
      "等那张桌子又转过来，书上多了几个马克笔写的大字。",
      "「我分手了，过来。」",
    ],
    choices: [
      pick("drift-cross", "翻开英语书", "两张桌子碰了一下。同桌低着头问你有没有纸，湿巾擦眼睛疼。你把最后一张面巾纸揭成两层，递过去一层。过了好久，同桌贴着你的耳朵说，「我现在最怕星期六。以前就指着过星期六。」你把剩下那层也递了过去。讲义底下几道大题，早读再补吧。", { peerFavor: 2, san: -1.5 }),
      pick("drift-wait", "写给同桌看，课间楼梯口见", "每转一圈，同桌就把英语书举给你看。一开始写的是「好」，后来添了「上次他还说」，再后来字太小，得等到下课才看得清。你赶完讲义，跑到楼梯口。同桌拿校服袖子擦着书皮，说不想讲了，陪我去趟小卖部吧。你们下了两层楼，那句话也没擦掉。", { reasoning: 1.2, mindset: -1 }),
    ],
  }),
  story({
    key: "tide-focus-listening", traits: ["tide", "focus"], title: "每段对话读两遍",
    after: { event: "tide-focus", choice: "drift-cross", weeks: 4 },
    body: [
      "英语听力第六题，录音里两张桌子磕了一下。接着是你撕开面巾纸的声音。",
      "「我现在最怕星期六。」",
      "教室里有人小声骂了一句，怎么考中文。你低头看题，问的是说话人周六有什么安排。逛街，看电影，在家写作业。",
      "同桌在答题卡背面写了几个字，推过来给你看。",
      "「这周六放了学，你有空吗？」",
    ],
    choices: [
      pick("drift-film", "圈出「看电影」", "你把听力卷推过去，同桌在那个圈旁边补了个问号。你又圈了一遍。周六中午，你们穿着校服去看了一场快下映的电影。前排有个小孩，每隔一会儿就站起来看放映机。散了场，同桌才敢告诉你，刚才睡着了。你说我也睡着了，那个小孩后来怎么样了？", { san: 3, peerFavor: 1, academics: -1 }),
      pick("drift-home", "「我想回家睡觉。」", "同桌把答题卡背面擦干净。第二遍录音里，你听见自己接了话。「你要是也想睡，就别定闹钟了。」星期六回到家，你睡到天黑，书包里那张限时卷还得连夜赶。摸到手机，上面有条消息，发来才两分钟。是同桌拍的半张脸，脸上全是枕巾印。", { san: 4, mindset: -0.5 }),
    ],
  }),
];

const recollections = new Map<string, string>([
  [choiceTag("drift-cross"), "好些年里，只要碰到一张揭不开的面巾纸，你就想起那晚剩下的半张，薄得能看见掌纹。"],
  [choiceTag("drift-wait"), "同桌搬家翻出一本英语书，拍给你看。书皮上还留着「上次他还说」，两个人拼了半天也没拼出下文。"],
  [choiceTag("drift-film"), "老同桌跟你提起当年看的那部电影。你们连片名都忘了，倒还记得前排那个小孩站起来的时候，后脑勺上有两个旋。"],
  [choiceTag("drift-home"), "老同桌至今还在星期六的傍晚找你聊天，开头常是同一句，「你也刚醒？」"],
  [choiceTag("terminal-wait"), "你在车上睡着过那么多回，家里人单记得那次隔着窗户敲了半天，你翻了个身。"],
  [choiceTag("terminal-meet"), "那家修车铺到底搬没搬过，逢年过节回家经过那条街，你们偶尔还争两句。"],
  [choiceTag("half-credit"), "高中那张译文还夹在词典里，折痕从一只雁的翅膀中间穿了过去。"],
  [choiceTag("half-read"), "家里人偶尔还托你查一查，当年英语作业里那群雁，最近一次飞到哪里去了。"],
  [choiceTag("tape-wait"), "听见广播里有一段空白，你至今还会等那一下篮球落地的声音。"],
  [choiceTag("tape-court"), "你记得高中那个体育老师一个人在球场上试球，等别人把借走的十分钟还给他。"],
  [choiceTag("dish-walk"), "毕业后你还认得食堂卖菜的阿姨。她端着碗坐到你对面吃过一次饭，那天你们俩吃得都很迟。"],
  [choiceTag("dish-noodle"), "有一回你拿搪瓷缸泡面，掀开盖子，忽然很想加两片食堂的土豆。"],
  [choiceTag("reply-soup"), "换手机清照片，翻出两本并排摊开的教材。你放大了半天，先看清了教练碗里的肉。"],
  [choiceTag("reply-card"), "你偶尔还想起旧书里那张写满的书签，最后一句谢谢一直没找着地方写。"],
  [choiceTag("clean-erase"), "有人问你高中那会儿离高考还有多少天开始倒计时，你记不清了，倒记得有个人背图背到一半，张嘴就是「距高考还有」。"],
  [choiceTag("clean-note"), "你把那张红笔画的图给人看过。左半边缺了几笔，得找当年跟你一起值日的人来补。"],
  [choiceTag("roll-fast"), "再遇见年级主任念错的那个姓，你把字典翻到那一页，倒替他委屈起来。一共四个读音。"],
  [choiceTag("roll-together"), "有一年回校听见年级主任喊集合，你想起在车站等末班车的那一小会儿，他跟你抱怨过，有一家的电话怎么打也打不通。"],
  [choiceTag("roll-window"), "后来聚餐几次，都没把那天蹲在站牌底下替你请假的人凑齐。"],
  [choiceTag("paper-read"), "旧作文里攒了一抽屉车票的那个人，后来怎么样了？你跟家里人各猜过一个结尾。"],
  [choiceTag("paper-turn"), "你后来也学会了把人家不要的单面纸翻过来，看一眼背面写了什么。"],
  [choiceTag("lost-owner"), "有人在同学群里提起你播过的失物招领，你回了句「失主已经找到了」。"],
  [choiceTag("lost-thanks"), "以后下车你都要往座椅和窗户的缝里摸一把，有回还真捡到了一张学生卡。"],
  [choiceTag("lost-music"), "同学们记得你在广播站干过的事，头一件是让大家在食堂里做眼保健操。"],
]);

export function realTraitMemory(tags: readonly string[]): string {
  for (let i = tags.length - 1; i >= 0; i--) {
    const memory = recollections.get(tags[i]);
    if (memory) return memory;
  }
  return "";
}
