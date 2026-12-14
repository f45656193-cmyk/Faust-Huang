import type { GameEffect, GameEvent } from "./game-data.ts";
import { readingShelf } from "./treasure-books.ts";
import { badmintonAction, court, crossings, type Activity, type Page } from "./treasure-links.ts";

export type Find = { name: string; hint: string; text: string; effect?: "reasoning" | "academics" | "san" | "mindset"; atlas?: number };
export const basics: Record<string, Find> = {
  dictionary: { name: "一本红皮词典", hint: "书脊泛红", effect: "academics", atlas: 6,
    text: "一本红皮词典。合起来有半块砖厚，扉页上写了三个人的名字，年份一个挨一个。第四行只写了个冒号。" },
  pen: { name: "一盒黑笔芯", hint: "铁盒直响", effect: "san", atlas: 4,
    text: "饼干盒里不是饼干。整整齐齐两排黑笔芯，尖上那点红蜡还在。你捏起一根试了试，跟你那支正好配套。" },
  map: { name: "一叠手绘地图", hint: "卷起的纸", effect: "academics", atlas: 7,
    text: "几张薄薄的描图纸，第一张是山，第二张是河，第三张才是城市。你把它们叠起来，对着窗户一看，那几座城全落在了河湾里。" },
  ruler: { name: "透明直尺", hint: "一角反光", effect: "san", atlas: 9,
    text: "尺子上拿圆规刻了个倒计时，从一百往回数，刻到十九就没地方了。你在背面发现了剩下十八道。" },
  paper: { name: "改过三遍的卷子", hint: "蓝色夹子", effect: "reasoning", atlas: 3,
    text: "最后一道题问「不正确的是」，那个「不」字下头画了三道红杠。旁边三次订正，头两回都在选正确的。第三回总算改对了，底下画了个特别大的笑脸。" },
  ticket: { name: "校庆晚会的旧票", hint: "桌缝有纸", effect: "mindset", atlas: 8,
    text: "桌缝里卡着一张校庆晚会的票。你记得那天停了电，台下的人替台上的人唱完了后半首。你拿指头在票面敲了两下，竟然还接得上。" },
  notes: { name: "装订好的生物笔记", hint: "厚厚一沓", effect: "reasoning", atlas: 2,
    text: "一整套生物笔记，连目录都编好了。你循着目录翻到最难的那一章，第一行字是「我尽量说人话」。" },
  calculator: { name: "旧计算器", hint: "硬壳方盒", effect: "reasoning", atlas: 5,
    text: "你按了两下开关，屏幕没动静。拿到窗边一照，冒出个零。后盖上贴着张小纸条，写着「等号得使劲按」。" },
};

export const curios = {
  letters: {
    name: "一盒情书", hint: "曲奇铁盒",
    text: "盒盖很紧。你拿尺子撬开一角，里面的橡皮筋已经化了，粘着一摞叠成三角形的信。每封信右上角都编了号，从一到四十七，唯独少了十六。",
  },
  confession: {
    name: "一封没封口的信", hint: "信封透光",
    text: "信封背面有个很大的蓝勾，跟英语老师改默写时打的一模一样。你拿指头比了比，连往回带的那一下都像。",
  },
  essays: {
    name: "一打高分作文", hint: "红格稿纸",
    text: "一打作文纸对折在一起，露在外头的那篇，五十七分。你翻了翻，底下还有五十八的。走廊里有人喊谁要整套的数学卷子，你先把这一打塞进了书包。",
  },
  photo: {
    name: "上一届的毕业合照", hint: "长纸筒",
    text: "照片卷得太紧，你和同桌一人压一头才摊得平。校长端坐在正中央，最后一排人后面露出小半个脑袋，八成是拍照的时候垫脚垫晚了。",
  },
  usb: {
    name: "挂着校牌的 U 盘", hint: "蓝色挂绳",
    text: "校牌套子里塞了张剪得歪歪扭扭的纸。正面写着「英语听力，第三套」，翻过来又有四个小字，别开音响。",
  },
  butterfly: {
    name: "没送出去的蝴蝶标本", hint: "棉絮白边",
    text: "透明盒上还扎着丝带，底下压着张小卡片。写到「祝你」，就空在那里了。你把盒子转了个方向，蓝色从左边那片翅上跑到了右边。",
  },
  form: {
    name: "一张报名表复印件", hint: "半寸黑白照",
    text: "高考报名表的复印件。右上角贴的是白底证件照，白衬衫印不出来，就剩个脑袋悬在半空。你在空白的背面列了两行式子，顺手把纸夹进了数学书。",
  },
  racket: {
    name: "昂贵的尤尼克斯羽毛球拍", hint: "拍柄露在外头",
    text: "柜门一开，一支尤尼克斯滑下来。体委接住，看了眼中杆上的型号，叫你先别往包里塞。这价钱，丢了要回家挨打的。\n\n班主任在毕业班群里问了一声。过了一会儿，原主托老师带话，说是特意留给下届的，谁爱打谁拿走。还有一句，「拍套在隔壁柜子里。」",
  },
  faust: {
    name: "《浮士德》", hint: "黑底烫金",
    text: "捡到的《浮士德》在第一部的「书斋」那一场摊开了，书页间夹着一张一模成绩条。书快翻到头，又掉出一张。同一个名字，同一所学校，日期差了一年。头一张背面写着「赌什么」，另一张写着「他赢了吗」。",
  },
};


const pages: Page[] = [
  ...court,
  {
    key: "letters-open", item: "letters", needs: ["slack"], title: "十六在盒底",
    body: "你打开那只曲奇铁盒，把信按编号排在腿上。第一封是借饭卡，落款还有班级学号。到第十五封，开头已经敢写「亲爱的」了。第四十七封只有两行。「志愿表照你自己的填。你真去了南京，我爸那辆破车也开得到。」你翻过铁盒，发现盒底还粘着一张饭卡。缺的第十六封信就包在卡外面。「中午小卖部后头等我。去照相。」",
    effects: { san: 1 },
  },
  {
    key: "letters-pass", item: "letters", after: "letters-open", needs: ["school", "company"], insteadOf: "letters-away",
    title: "传到第四组",
    body: "本来说好只给同桌看一封。等铁盒传回你手里，第四组已经在赌这两个人最后去了哪儿。班主任在窗外看了一会儿，往前门走。有人慌了，「信上有真名，别让老师拿去念！」你把信分给一排人，赶在老师进门前撕掉。撕到最后，坐过道的女生一直攥着一小块纸。「能不能等一下，我想把这句看完。」",
    remove: true, effects: { social: .6, mindset: -.5 },
  },
  {
    key: "letters-away", item: "letters", after: "letters-open", needs: ["rest"], insteadOf: "letters-pass",
    title: "一模一样的铁盒",
    body: "家里人看中了你带回来的曲奇盒，想拿来装针线。你把盖子掀开，给他们看了看那四十七封信。下午你用了一卷细线，照着旧橡皮筋留下的印子，把信一沓一沓捆好。找地方收的时候，才发现自家床底下也有一只这样的铁盒。你把两只并排推进去。",
    effects: { mindset: .5 },
  },
  {
    key: "confession-name", item: "confession", needs: ["school", "slack"], title: "英语老师还不知道",
    body: "你和同桌拆开那封打着蓝勾的信。\n\n「我想当你男朋友。毕业照那天能不能单跟我拍一张？我爸会拍，你们班运动会就是他拍的。」\n\n你拿胳膊肘顶了顶同桌。落款正是英语老师常挂在嘴边的那个名字。他每回给你们看运动会的照片，都要先把他儿子指给大家认。同桌憋得满脸通红，最后在草稿纸上写，「老头还不知道自己有儿媳妇了。」你在底下补了一行，「人家答应了吗？」",
  },
  {
    key: "confession-class", item: "confession", after: "confession-name", needs: ["school", "lessons"],
    title: "你们班这两天怎么了",
    body: "那封信的事传到了后排。英语老师一进门，靠窗那排就开始笑。老师把教案往讲台上一放，拿粉笔在脸边比了比，「这回又蹭哪儿了？」有人说没有。他接着讲虚拟语气。他让大家把这句话译成英文，「要是我儿子早告诉我，我就把相机带来了。」这下连你也趴到桌上去了。",
    effects: { san: 1 },
  },
  {
    key: "essays-pen", item: "essays", needs: ["composition"], title: "这人作文写得真漂亮啊",
    body: "你翻出从高三楼捡来的那一打作文，想抄两个论据。头一篇的材料说，许多高中生选科时一味从众，缺乏独立判断。学长给文章起了个题目，叫《两张表》。\n\n「去年选科，学校发过两张表。头一张问我想学什么，第二张问我打算报哪个班。我在第一张表上勾了物理、生物、地理。全校只有十一个人这样选，没开成班。到了第二张表上，我也跟着大家勾了物理、化学、生物。\n\n「倘若仅凭第二张表就能断定我们缺乏主见，那么，学校每少开一个班，学生便要随之少一点主见。\n\n「说我们不敢选自己喜欢的科目，至少该先拿出第一张表，看看我们敢不敢。再拿出第二张，看看我们能不能。」\n\n你在第二段旁边标了个『举例论证』。又读一遍，划掉，改成『归谬』。这人作文写得真漂亮啊。等你把那一打作文全读完，自己的议论文还只写了个题目。",
    effects: { academics: .5 },
  },
  {
    key: "essays-poet", item: "essays", after: "essays-pen", needs: ["read"], title: "《幻肢痛》",
    body: "你想再看一遍《两张表》。把那一打作文抖开，里面滑出几张折得更小的作文纸。还是那位学长的字。题目是《幻肢痛》，底下标着『短篇小说』。\n\n「在希腊，人人都说我美。只有泉水里的那个人，见到我，先看我的断臂。\n\n「阿母坐在牛车里，替我缝短了空袖子。建康昨夜落雨，她怕我一下车，又兜一袖子泥。\n\n「车轮一颠。阿母问，扎着你了？\n\n「扎着了。我把眼睛从显微镜上挪开。生物实验室里只剩我一个人。刚才我还在看水仙的花粉。那朵花正开在希腊，开在我断了多年的右手里。\n\n「我俯身去看。泉水里的少年也俯下身来。阿母，慢些缝，你把他的手也缝进去了。\n\n「他在水里，替我保管着另一只手。」\n\n你把三页纸摊开，又沿着阿母那一针读了一遍。牛车上缝的是空袖子，实验室里的少年却疼得抬起了头。再往前翻，希腊的泉水里，那只手还握着一朵水仙。\n\n小说里还包着几首诗。读到末一首，你把最里面的那张作文纸展开。整张纸上，正中间一行大字。\n\n「我以后一定会成为伟大的诗人！」",
    effects: { mindset: 1, tags: ["treasure:poetry"] },
  },
  {
    key: "photo-circle", item: "photo", needs: ["school", "company"], title: "你选第几排",
    body: "前桌把尺子横在上一届的毕业合照上，提议每排选一个最好看的人。数到倒数第二排，大家为穿白鞋的学姐和她身边短头发的学姐吵了半天。一直没说话的体委把尺子拿开了。「你们能换一排吗？穿白鞋的那个是我姐。你们再往下评，就该问我要她电话了。」",
    effects: { social: .5 },
  },
  {
    key: "photo-taken", item: "photo", after: "photo-circle", needs: ["school"], title: "老师也认出一个",
    body: "你们又把那张毕业合照摊开了。班主任走到跟前，照片太长，卷到一半还露着半个校长。班主任拿起来，先问哪儿来的，问到一半，自己把眼镜推到了头顶。「哎，这个以前在我班上。他休了一年学，我还以为他没赶回来拍毕业照。」下课去讨，班主任说想给那孩子也寄一张。你说那您替我们寄这张吧。",
    remove: true,
  },
  {
    key: "usb-play", item: "usb", needs: ["slack", "school"], title: "第三套听力",
    body: "班主任出去开会，电教委员关了音响，把写着「英语听力，第三套」的 U 盘插上讲台电脑。文件夹里只有一个《植物大战僵尸杂交版》。电脑连着白板，教室后排很快站起来七八个人。有人主张先攒阳光，有人坚持花盆得种在水里。守门的那个比谁都急，跑上来抢了鼠标。",
    effects: { san: 1, peerFavor: .4 },
  },
  {
    key: "usb-curtain", item: "usb", after: "usb-play", needs: ["school"],
    title: "「谁再玩，回家一周。」",
    body: "上回在教室打游戏，明明有人守着门，班主任还是知道了。他进来警告了一句，指指窗外。对面办公室的玻璃上，连你们白板里的向日葵都看得清。下午电教委员拿粉笔画了张光路图，算出前面三排全在反射范围里。物理老师进来一看，顺着他画的图给你们出了一道题。",
    effects: { reasoning: .2 },
  },
  {
    key: "butterfly-look", item: "butterfly", needs: ["entomology"], title: "多出来一个针眼",
    body: "《昆虫学》翻到鳞翅目那一页，你把标本盒拿来，对着图认翅脉。底板上有个多余的针眼。挑开边角的棉花，掉出一张比指甲盖大不了多少的标签。采集地点，学校北门。日期是去年的四月。背面有一行更小的字，「她说活的好看。」",
    effects: { reasoning: .3 },
  },
  {
    key: "butterfly-away", item: "butterfly", after: "butterfly-look", needs: ["school", "rest"],
    title: "北门的水管又漏了",
    body: "想起标本盒里那张写着「学校北门」的标签，午饭后你特意去绕了一趟。水泥地洇湿了一大片，一群小黄蝶挤在那儿喝水。你蹲着看了半天。保安大叔出来关水龙头，你说等会儿吧。他朝地上看了一眼，说这根管子关不住，你明天来还有。",
    effects: { san: 1 },
  },
  {
    key: "form-name", item: "form", needs: ["results", "school"], title: "跟报纸上是同一张照片",
    body: "宣传栏里贴了篇报纸上的采访。省里第一名，白底白衬衫，怎么跟你捡到的报名表上那颗脑袋一模一样？你跑回教室翻数学书，跟着跑回来一群人。报名表在桌上传了一圈，回来时右上角多了个方洞。斜后桌拿透明胶把那颗脑袋贴在桌角，朝它拜了两拜。「借我用到期末。」",
    remove: true, effects: { mindset: .5 },
  },
  {
    key: "faust-mark", item: "faust", needs: ["read"], title: "拿什么跟魔鬼打赌",
    body: "你抽出写着「赌什么」的那张成绩条，往下读。浮士德跟梅菲斯特打赌。倘若有一天，他舍不得让眼前这一刻过去，开口求它留下来，魔鬼就赢了。\n\n页边有人拿铅笔写，「这也能输？我从早上六点就在盼下课。」\n\n你也觉得输不了。可你想起有一天晚自习还剩十分钟，老师把教案合上，说剩下的时间自己安排。你刚把两条胳膊垫好，脸埋进去，铃响了。\n\n你把书翻回赌约那一页，看他有没有说过，想多睡两分钟也算。",
  },
  {
    key: "faust-margin", item: "faust", after: "faust-mark", needs: ["study", "read"], title: "他听见了什么",
    body: "做完题，你顺着第二张成绩条翻到末尾。浮士德老了，眼睛也瞎了。他听见铁锹响，以为人们正照他的吩咐挖沟排水。等到那片沼泽上住满了自由的人，他想，到了那时，我就可以叫这一刻停一停了。\n\n你翻回半页，才看清舞台说明。那些铁锹在给浮士德挖坟。你又看了一眼手里的成绩条。「他赢了吗？」\n\n你想起上一届高三最后一节晚自习那天，你从楼下经过，听见一片沙沙声，还跟人说，都这时候了，他们还在做题。后来从楼梯口望进去，一屋子人低着头，拿校园卡刮桌上的胶。",
    effects: { reasoning: .4, tags: ["treasure:faust-reader"] },
  },
  ...Object.entries(readingShelf).map(([item, entry]): Page => ({
    key: "book-" + item, item, needs: ["read"], title: entry.readTitle, body: entry.read,
    effects: { [entry.effect]: entry.effect === "reasoning" ? .3 : entry.effect === "academics" ? .5 : 1 },
  })),
  ...crossings,
];

const faustNotes = {
  list: ["名单翻到底", "你把名单从末尾往上看。读《浮士德》那晚，你还笑过那个从早上六点就盼着下课的人。今天倒好，你很想把放榜前那十分钟再过一遍。那时候还有人问，进了队能不能帮忙带一件国赛的短袖。你连他穿多大号都问好了。"],
  offer: ["留在哪一刻", "拿到保送资格那天，你想，这回要是梅菲斯特在场，自己大概要把命输给他了。今天班主任问你到底签不签。你把意向表折了一下，折到只剩下专业那一栏。学校的名字挡住以后，你发现自己得重新想一遍。"],
  major: ["借来的长袍", "填到专业那一栏，家里人又念起别人替你打听来的意见。你记起《浮士德》里那个登门求教的学生。梅菲斯特披上教授的长袍，坐在书斋里，法学、神学、医学，样样能给他指点一番。你当时最想问那学生一句，来敲门以前，你自己想读什么？"],
} as const;

function faustNote(key: keyof typeof faustNotes): GameEvent {
  const [title, text] = faustNotes[key];
  return {
    id: "desk-reading-" + key, phase: key === "list" ? "exam" : "ending",
    label: "重读《浮士德》", title, body: [text], choices: [],
    archive: { category: "高考与后续人生", group: "重读《浮士德》",
      order: ["list", "offer", "major"].indexOf(key) + 1,
      timingNote: { list: "第二次联赛落选", offer: "有保送资格，提交升学意向前", major: "填写普通志愿" }[key] },
    trigger: { earliestWeek: 80, latestWeek: 160 },
  };
}
export const faustNoteCatalog = () => [faustNote("list"), faustNote("offer"), faustNote("major")];

export function faustAside(key: keyof typeof faustNotes, tags: readonly string[] = [],
  edit: (event: GameEvent) => GameEvent = e => e) {
  if (!tags.includes("treasure:faust-reader") &&
      (key === "major" || !tags.includes("treasure:page:faust-mark"))) return "";
  return edit(faustNote(key)).body.join("\n\n");
}

export const faustRehearsal: GameEvent = {
  id: "post-faust-rehearsal", phase: "ending", label: "高三 · 散场以前", title: "只有十分钟",
  body: [
    "隔壁班编毕业短剧的女生来还《浮士德》。她把剧本摊在你桌上。剧里的浮士德也念高三，天天嫌晚自习长。他跟同桌打赌，要是哪天自己求着别下课，就把灵魂卖给他。",
    "「他同桌是魔鬼。」她指给你看演员表，「演魔鬼的倒是好找，半个班都报了名。」",
    "剧本写到高中最后一节晚自习，离下课还有十分钟。再往下翻，空白。",
    "「我们想让他输。可我昨天上晚自习，盯着那个钟想了一晚上，巴不得它走快点。换了你，得出什么事，你才肯求他让铃晚点响？」",
  ],
  archive: { category: "高考与后续人生", group: "高三楼寻宝", timingNote: "读过《浮士德》并在学习间隙又翻过书，高三二模前", order: 4 },
  trigger: { earliestWeek: 100, latestWeek: 160 }, concealConsequences: true,
  choices: [
    { id: "desk-faust-play", title: "「他同桌还没吃完饭。」", result: "你说，就演我们班那个来不及吃晚饭，天天躲在书后头吃夜宵的。彩排那天，演魔鬼的端了盒炒面上台。浮士德问他，毕业以后你还坐我旁边吗？魔鬼嘴里塞满了面，含含糊糊地说了句什么。浮士德没听清。眼看着分针就要走到头了，他急了，「你先让钟停一停，吃完了再说！」", effects: { social: 1, san: -1 }, preview: "" },
    { id: "desk-faust-river", title: "「让他们把桌上的名字刮掉。」", result: "你给她讲了去年高三楼里那阵沙沙声。彩排时你们关了灯，拿校园卡刮桌上的姓名贴。浮士德以为大家还在赶作业，开口就催同桌，快点，马上下课了。灯一亮，他看见同桌的名字已经刮掉了一半。他伸手把翘起的半张纸捋平了。「再坐一会儿吧。」魔鬼抬头看了看钟。「你可想好了，叫它停下来，你就输了。」浮士德说，「我知道。再坐一会儿。」", effects: { mindset: 1 }, preview: "" },
    { id: "desk-faust-keep", title: "「我也盼着下课。」", result: "她叹了口气，抱着剧本去问后桌。你倒想出了另一桩买卖，在《浮士德》页边那个盼下课的人旁边写，魔鬼答应替我上完明天的课，条件是明天我也得替他去一趟地狱。写完觉得这买卖很亏。过了一会儿，你在下面又添了一行。明天星期一，要交六张卷子。", effects: { san: 1 }, preview: "" },
  ],
};

export function deskEcho(tags: readonly string[], choices: readonly string[] = []) {
  const parts: string[] = [];
  if (tags.includes("treasure:poetry")) {
    parts.push("多年后，写《两张表》的学长回母校讲诗，你也回去听了。海报上印着他新出的诗集，你枕头边就有一本。讲到大学，他说自己念的工科，当年诗社开会得等他做完实验。有人问为什么。他说，社长没来，谁给开门？散场时你挤到签售桌前，问他《幻肢痛》里，阿母那一针究竟缝在哪只手上。他拿着笔等你递书，等了好一会儿，问，「我那一打作文在你那儿？」");
  }
  if (choices.includes("desk-faust-play"))
    parts.push("后来有一年，你去看一出戏。换景时灯没灭，一个场工在台口坐下吃盒饭。他刚扒了两口，催场的铃响了。全场只有你鼓了掌。坐在旁边的人问演的是哪一出。你说，演我们高三。");
  if (choices.includes("desk-faust-river"))
    parts.push("那年排戏的女生后来做了舞美。你去看她的戏，灯灭了，台上响起一阵很熟的刮擦声。散场你去后台找她，她从工具箱里掏出张磨白了边的校园卡。照片上，十七岁的她还戴着牙套。");
  if (choices.includes("desk-faust-keep"))
    parts.push("你的第一篇小说投出去，编辑要你删掉头一句。你说，那是我高三时就写在《浮士德》上的，删了这句，谁替我去上课？编辑隔了一天才回，「那就留着吧，反正星期一总得有个人去。」");
  for (const page of pages) {
    if (page.echo && tags.includes(stamp(page.key))) parts.push(page.echo);
  }
  return parts;
}

export const narcissusAchievement = {
  id: "desk-narcissus", title: "纳西索斯", category: "校园",
  description: "他在水里，替我保管着另一只手。",
  unlockMethod: "捡到一打高分作文，学常规或回班后学语文。之后摸鱼或休息，读完《幻肢痛》和诗，翻到最里面的作文纸。",
};
const stamp = (key: string) => "treasure:page:" + key;
export function readToLastSheet(tags: readonly string[]) {
  return ["treasure:found:essays", stamp("essays-pen"), stamp("essays-poet"), "treasure:poetry"]
    .every(tag => tags.includes(tag));
}
const itemName = (item: string) => (item in curios ? curios[item as keyof typeof curios] : basics[item] ?? readingShelf[item]).name;
function memory(p: Page): GameEvent {
  const group = "桌洞里 · " + itemName(p.item);
  return { id: "treasure-page-" + p.key, phase: "weekly", label: group, title: p.title, body: [p.body],
    archive: { category: "常规校园", group, order: p.order ?? (p.after ? 2 : 1),
      timingNote: p.timing ?? (p.item !== "essays" ? "寻宝后 · 每周插曲" : p.after
        ? "读过作文后，另找一周摸鱼或休息" : "捡到作文后，竞赛线学常规，回班后学语文") },
    trigger: { earliestWeek: 1, latestWeek: 120 }, choices: [] };
}
export const treasurePageCatalog = () => pages.map(memory);

type ReadingWeek = {
  tags: readonly string[]; week: number; inClass: boolean; campus: boolean; actions: readonly string[];
  resultsOut: boolean; regularSchoolOnly?: boolean; study: boolean; entomology: boolean;
};

export type TreasureMemory = { item: string; title: string; result: string; effects: GameEffect };

export function treasureMoment(w: ReadingWeek, edit: (e: GameEvent) => GameEvent = e => e): TreasureMemory | undefined {
  const has = (key: string) => w.tags.includes(key);
  if (!w.tags.some(t => t.startsWith("treasure:found:")) || has("treasure:week:" + w.week)) return;
  const slack = w.actions.includes("slack-off"), rest = w.actions.includes("recovery");
  const flags: Record<Activity, boolean> = {
    school: w.inClass, slack, rest, results: w.resultsOut, read: slack || rest,
    badminton: w.actions.includes(badmintonAction.id),
    composition: w.actions.includes(w.regularSchoolOnly ? "regular-focus-0" : "regular-study"),
    company: w.actions.some(a => ["peer-time", "regular-walk-together"].includes(a)),
    entomology: w.entomology, study: w.study, lessons: w.inClass && w.study,
  };
  const owns = (id: string) => has("treasure:found:" + id) && !has("treasure:gone:" + id);
  const p = pages.find(p => owns(p.item) && !has(stamp(p.key)) &&
    (p.wealthy === undefined || p.wealthy === has("origin:wealthy-family")) &&
    (!p.trait || has("challenge:" + p.trait)) && (!p.companion || owns(p.companion)) &&
    (!p.requires || has(p.requires)) &&
    (!p.insteadOf || !has(stamp(p.insteadOf))) && (!p.after || has(stamp(p.after))) &&
    p.needs.every(activity => flags[activity]) && (!p.needs.includes("school") || w.campus));
  if (!p) return;
  const event = edit(memory(p));
  return { item: p.item, title: event.title, result: event.body.join("\n"),
    effects: { ...p.effects, tags: [stamp(p.key), "treasure:week:" + w.week, ...(p.effects?.tags ?? []),
      ...(p.impression && !has(p.impression) ? [p.impression] : []),
      ...(p.remove ? ["treasure:gone:" + p.item] : [])] } };
}
