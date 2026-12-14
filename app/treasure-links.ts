import type { TraitId } from "./challenge-traits.ts";
import type { GameEffect, WeeklyAction } from "./game-data.ts";

export const badmintonAction: WeeklyAction = {
  id: "badminton", category: "recovery", title: "约场羽毛球", cost: 1,
  description: "带上那支尤尼克斯，去找人打半场。", effects: { san: 2.4, social: .6 },
};

export type Activity = "school" | "slack" | "rest" | "company" | "lessons" | "entomology" |
  "read" | "composition" | "study" | "results" | "badminton";
export type Page = {
  key: string; item: string; title: string; body: string; after?: string; needs: Activity[];
  insteadOf?: string; effects?: GameEffect; remove?: boolean;
  trait?: TraitId; companion?: string; requires?: string; wealthy?: boolean;
  timing?: string; impression?: string; echo?: string; order?: number;
};

export const court: Page[] = [
  {
    key: "racket-single", item: "racket", needs: ["school", "badminton"], wealthy: false,
    title: "能拆开卖吗", timing: "第一次约球 · 普通开销",
    body: "捡了球拍，第一次约体委打球，你俩才发现谁也没带球。文体店的老板从柜台底下拿了桶出来。你听完价钱，隔着玻璃又看了看外面卖的烤鸡。够买三只，还找钱。\n\n「能拆开卖吗？」\n\n体委说拆开也没用，照你俩这个打法，一场得打坏好几个。你说我还头一回听说球比拍贵。他说废话，你拍子又没花钱。\n\n他回班翻出一只亮黄的塑料球。你俩隔着球网对抽了半天，打到晚自习预备铃响，球好好的，体委的校裤开了线。",
  },
  {
    key: "racket-tube", item: "racket", needs: ["school", "badminton"], wealthy: true,
    title: "体育组的快递", timing: "第一次约球 · 富裕家庭",
    body: "经过门房，大爷把你喊住了。「来，帮体育组搬一下。」\n\n纸箱上印着尤尼克斯。你弯腰去抱，正好跟快递单上自己的名字打了个照面。\n\n昨天家里问你捡了球拍还缺什么，你说缺球。眼下一整箱尤尼克斯羽毛球，拆开，十几筒，码得整整齐齐。\n\n体委来接你打球。你俩把拍子靠在门房窗台下，一人抬一头。走到半路，体委说等会儿，咱俩把拍忘门房了。",
  },
  {
    key: "racket-yellow", item: "racket", needs: ["school", "badminton"], after: "racket-single",
    title: "还差一分", timing: "带着塑料球再赴约", impression: "野生球友",
    body: "体委这回穿了条短裤。说好这回二十平就一球定胜负。偏偏打到二十平，你一拍把那只塑料球挂上了香樟树。\n\n两个人仰着脖子看了一阵，他说你去找根长点的杆子。等你扛着跳高架的横杆回来，他还站在原地，头都没敢动。\n\n「全是黄叶子。我一低头，就再也找不着它了。」\n\n你顺着他指的方向捅了两下。掉下来一只黄球，半截粉笔，还有一把不知道哪个班的钥匙。体委接住球，往发球线后一站。「刚才那分不算，再来。」",
    echo: "好多年后，体委给你发来一张母校的照片，问你还记得不。你把树冠放大了，在满树黄叶子里找了半天。他说你看下面啊，咱们那块水泥地，终于给铺上塑胶了。",
  },
  {
    key: "racket-share", item: "racket", needs: ["school", "badminton"], after: "racket-tube",
    title: "单打改双打", timing: "第二次约球 · 富裕家庭", impression: "野生球友",
    body: "上回那箱球的事传开了。今天你拎了两筒下楼，几个平时叫不动的人，连球网都给你架好了。\n\n才打了几轮，场边等着上场的又多了四个。体委拿粉笔在墙上排双打的次序。你站到他身后看，找了两遍，没找着自己。\n\n「我呢？」\n\n「你不是跟我一组吗？」他把写着自己名字的那一格擦宽了点，往旁边添了个你。",
    echo: "后来毕业照发下来，体委来问你还有没有空球筒。你翻开床底下那只尤尼克斯纸箱，找出最后一筒球。两个人在空教室里一人占一头，隔着中间一排课桌，打到老师来锁门。剩下的球往书包里一倒，刚好腾出个筒，把两张毕业照卷在一起装进去。",
  },
];

export const crossings: Page[] = [
  {
    key: "duty-ticket", item: "ticket", trait: "duty", needs: ["school", "slack"],
    title: "领唱的同学，关一下窗", timing: "众目睽睽 · 上课周摸鱼，带着校庆票", impression: "没上台的领唱",
    body: "你拿捡来的校庆票扇风，翻到背面，才见上头抄着半行歌词。上回晚会停电，台上的人就唱到这儿。\n\n头顶的日光灯闪了两下，也灭了。你顺嘴哼完了下半句，后排跟着唱起来，唱到副歌，另外几个班也加入了。走廊里一阵皮鞋响，大家戛然而止，你还独自唱了好长一个拖音。\n\n值周老师敲敲门。「领唱的同学，关一下窗。隔壁楼还在考英语听力。」你赶紧去关窗。手刚搭上窗闩，外头又唱起来了。",
  },
  {
    key: "borrow-dream", item: "dream", trait: "borrow", after: "book-dream", needs: ["rest"],
    title: "下回换我叫你", order: 2, timing: "有借有还 · 读过香菱学诗，完整休息", impression: "替人守过一场梦",
    body: "你枕着《红楼梦》睡了一觉。醒来，书里多了张借阅卡。借书人一栏签着香菱，借的是你今天中午那一觉。到期日写着五更。\n\n卡片背面还有一串名字。借过午觉的人大多还了一首诗，末一行是你同桌。上回你睡过了头，怪他没叫你。那天借阅栏里写的是「借给同桌，两节课」。\n\n你翻到卡片正面，在香菱底下添了他的名字。往后一个星期，你的午觉全借给他。旁边又添了一行，「下回换我叫你。」",
  },
  {
    key: "focus-blue", item: "moon", trait: "focus", after: "book-moon", needs: ["study"],
    title: "这题用蓝笔", order: 2, timing: "孤注一掷 · 读到孔雀蓝，再坐下来学习", impression: "只画过一种蓝",
    body: "你拿《月亮与六便士》里那张小票当尺子，给题干画了道线。小票上的孔雀蓝蹭到了纸上。你索性照着书里那幅画，在蓝线上添了三只橘子。\n\n写到第三问，那道蓝线已经涨成了一片海。水漫过装订线，你赶紧把笔袋往高处推。\n\n你拿手掌按着卷角，还是漏了一只橘子。它顺着桌缝漂过去，停在隔壁那张卷子的填空题里。\n\n卷子传回来时，橘子叫人剥了皮，给你留了一半。",
  },
  {
    key: "tide-star", item: "star", trait: "tide", after: "book-star", needs: ["read"],
    title: "日落靠窗，日出靠墙", order: 2, timing: "潮汐 · 读过《小王子》，再摸鱼或休息", impression: "看日落的人",
    body: "你又试了一回《小王子》里那个看日落的办法。椅子往窗边挪一块地砖，太阳落到楼顶。往墙边退一块，它又升了上来。你往返推了十来次，对面楼顶晾的白床单干了，湿了，又干了。\n\n楼上有人开窗喊，「同学，能不能先停在六点半，别让太阳下去？我这边晒一下被子。」\n\n你答应了。后来两个人都忘了这回事。很晚了，街上开了灯，楼顶还有一床被子晒着太阳。",
  },
  {
    key: "bus-faust", item: "faust", trait: "bus", after: "faust-mark", needs: ["school", "read"],
    title: "等一下", order: 3, timing: "时不我待 · 读过赌约，放学前又翻书", impression: "末班车上的常客",
    body: "你读《浮士德》读到那句要时间停下来的赌约，抬头一看，放学铃早就响了。你合上书，跑到校门口，末班车刚关门。你拍着车门喊等一下。\n\n司机说，行，给你停一分钟。\n\n你坐到后排，才发现操场上空那只足球也停了。食堂的师傅正往下倒泔水，半桶汤悬在桶口。整条街上，还有个拄着双拐的男生正往这边赶。\n\n他上车，把两根拐杖靠在座位旁。球落了地。司机说，「往后你早点喊，他从楼上下来，一分钟哪够。」",
    echo: "后来你坐过好些趟末班车。有一回听见有人拍门，你赶在司机前头喊了声等一下。车上一个拄拐杖的年轻人回过头来，冲你点了点头。",
  },
  {
    key: "pact-essays", item: "essays", trait: "pact", after: "essays-pen", needs: ["composition"],
    title: "准予兼报", order: 3, timing: "一心二用 · 读过《两张表》，再学常规或语文", impression: "身兼两席",
    body: "摊开《两张表》写读后感，作文纸底下多了一张选课单。你把两门撞了时间的课全勾上了。教务处竟盖了章。\n\n周五下课，两间教室的课代表各交给你一份随堂练习。都是你的字。靠窗那份在卷尾写，「坐门口那个我，记得还我涂改带。」靠门那份写，「我没借。」\n\n你把笔袋倒在桌上。两卷。都叫你用得只剩一截透明塑料。",
  },
  {
    key: "rush-chang", item: "chang", trait: "rush", after: "book-chang", needs: ["read"],
    title: "同年，爸爸也有一行", order: 2, timing: "过目即忘 · 写过自己的年表，再摸鱼或休息", impression: "家里的修史人",
    body: "夹在《张爱玲传》里的那页年表褪了字。七岁那一栏，正反两面写得满满的，如今就剩下「同年」。连那辆自行车是什么颜色，你都得找爸爸问。\n\n「红的。」\n\n「我怎么记得是蓝的？」\n\n「蓝的是我的。你下了坡就没影了，我把车往路边一靠，跑着去追你。回来车没了。」\n\n第二天再翻，那两个字后面接上了半行你没写过的小字。\n\n「同年，父遗失蓝色自行车一辆。」",
  },
  {
    key: "court-score", item: "racket", companion: "calculator", requires: "野生球友", needs: ["school", "badminton"],
    title: "十九比十", order: 3, timing: "野生球友 · 带上旧计算器再约球", impression: "兼职记分员",
    body: "体委又把比分记岔了。你去书包里拿了旧计算器，约好你得一分就加一，他得一分加零点零一。\n\n十九比九。这一个来回打得格外长，他连救两拍，扑到网前，把球勾了过去。好不容易上了两位数，他亲手给自己加上那零点零一，照着后盖的嘱咐，使劲按了一下等号。\n\n屏幕上，19.1。你说计算器把最后那个零省了。他不肯，非得你拿笔在屏幕旁添上。\n\n他蹲在场边，汗从下巴一滴滴往下掉。「我打到一分的时候，地上还没这么湿。」",
  },
  {
    key: "map-roads", item: "map", companion: "pen", needs: ["school", "company"],
    title: "出了车站往哪边拐", timing: "手绘地图和黑笔芯 · 上课周和同学待一会儿",
    body: "那叠描图纸上，山一张，河一张，城一张。你在最上头添了一张，画放学回家的路。画着画着，旁边几个人都从你那只饼干盒里拿了笔芯。\n\n靠墙的住校生画得最远。出了县城，纸不够了，他拆开作业本，接着画到镇上的车站。\n\n「再往下得问我爸。」\n\n他爸骑电动车来接他。每回他抱住爸爸的腰，头盔往人家背上一抵，再睁眼，家里的狗已经在舔他的鞋了。",
  },
  {
    key: "map-detour", item: "map", companion: "pen", after: "map-roads", needs: ["school", "company"],
    title: "这儿以前有棵树", order: 2, timing: "回家的路 · 另找一个上课周和同学待一会儿", impression: "给家乡画过地图",
    body: "「你们地理老师要得急吗？」\n\n上回画地图的男生把他爸这句话学给你听。你说你怎么跟家里说的。他说不说是作业，谁给我画啊。\n\n一张快递纸箱剪下来的硬纸板，从车站到他家，两个弯。沿路标着他出生的卫生院，外婆以前住过的房子，还有一行小字，「这儿以前有棵树，你妈在这儿等我」。\n\n你借他的那盒笔芯也一块儿还了回来。他按住那张地图，「我爸问，老师看完了能不能还他。」",
    echo: "好些年后，那个住校的男生结婚，给你寄了请帖。背面是他爸画的路，这回起点改成了高铁站。车开到半途，你认出了卫生院。又过了一个弯，司机还没减速，你就说，麻烦在前面那棵树那儿停一下。司机说，哪有树？",
  },
  {
    key: "paper-notes", item: "paper", companion: "notes", needs: ["study"],
    title: "详见第八页", timing: "改过三遍的卷子和生物笔记 · 安排学习",
    body: "卷子上那个大笑脸底下有行小字，「这题太长，详见笔记第八页」。\n\n你认出了那个写得格外扁的「题」字，找出高三楼捡来的生物笔记。还真是同一个人。\n\n第八页，半页空白。正中间一行字。\n\n「图太难画了，见原卷。」",
  },
  {
    key: "kite-fourth", item: "dictionary", companion: "kite", after: "book-kite", needs: ["school", "read"],
    title: "第四个", timing: "红皮词典和《追风筝的人》 · 读过蓝纸上的单词，在校再翻书", impression: "红皮词典第四任",
    body: "同桌看《追风筝的人》，看见蓝书皮上你给 imbecile 注的「聪明」，问你是不是写错了。\n\n你正想告诉他，自己也上了阿米尔的当。见他不信，你把捡来的红皮词典推过去。他查到那一页，笑得前仰后合。你说行了，知道我是笨蛋了。\n\n他把词典掉了个头。「笨蛋」底下签着三个人的名字。你翻回扉页看了一眼，连顺序都一样。\n\n你找同桌借了支红笔。在这两处都签了名。",
  },
  {
    key: "moon-wings", item: "butterfly", companion: "moon", after: "book-moon", needs: ["school", "company"],
    title: "你过来坐", timing: "蝴蝶标本和《月亮与六便士》 · 读过孔雀蓝，上课周和同学待一会儿", impression: "看过两种蓝",
    body: "美术课代表看了《月亮与六便士》里夹的那张小票，说她有这管颜料。你问，能画我这只蝴蝶吗？\n\n她挤了一点在调色盘里，拿到标本盒旁边比了比，「正好。」\n\n你说差得也太远了。\n\n她把你赶起来，自己坐到你这边。刚坐下就说，「哎？怎么变绿了？」你换到她那边，蝴蝶翅膀的蓝果然和盘子里的一样。\n\n午休快结束了，路过的人还得跟你们换一次座位。等你想起来要借的那点孔雀蓝，已经干在盘子里了。",
  },
];

export const treasureImpressions = (tags: readonly string[]) =>
  [...new Set([...court, ...crossings].flatMap(page => page.impression && tags.includes(page.impression) ? [page.impression] : []))];
