import { campusStoryEpilogue } from "./campus-stories.ts";
import { classmateStoryEpilogue } from "./classmate-stories.ts";
import { returnStoryEpilogue } from "./return-stories.ts";
import { schoolSerialEpilogue } from "./school-serials.ts";
import { originSerialEpilogue } from "./origin-serials.ts";
import { whyMemory } from "./why-biology.ts";
import { inkEpilogue } from "./ink-stories.ts";
import { confidantEpilogue } from "./confidant-serials.ts";
import { challengeEpilogue } from "./challenge-start.ts";
import { realTraitMemory } from "./real-trait-stories.ts";
import { strayMemory } from "./stray-stories.ts";

export type FutureRelationship = {
  name: string;
  route: "dating" | "friend" | "broken-up" | "strained" | "crush";
  bond: number;
  trust: number;
  conflict: number;
  personalityKey?: "reserved" | "warm" | "competitive" | "playful" | "curious";
  friendshipBoundary?: "civil" | "closed";
  reunionScene?: FutureRelationship["personalityKey"] | "province" | "national";
  reunionUsed?: boolean;
  forcedBreakup?: boolean;
  secretContact?: boolean;
};

export type FutureEpilogueInput = {
  seed: string;
  name: string;
  school: string;
  major: string;
  routeLabel: string;
  originId: string;
  retired: boolean;
  retiredWeek: number;
  academics: number;
  reasoning: number;
  biologyMastery: number;
  experiment: number;
  social: number;
  mindset: number;
  san: number;
  familySupport: number;
  medalTier: string;
  nationalRank: number | null;
  internationalMedal?: string;
  nationalTeamSelected?: boolean;
  modules?: [number, number, number, number];
  relationships?: FutureRelationship[];
  fantasyJoined?: boolean;
  fantasyChats?: number;
  abnormal?: "pause" | "withdrawal";
  afterGaokao?: boolean;
  lifeMemories?: Array<{ eventId: string; week: number; choiceId: string; tags: string[] }>;
  lifeTags?: string[];
  futureLetterChoice?: string;
  postHistory?: string[];
  strongSetbackChoice?: string;
};

export type FutureEpilogue = {
  routeId: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
};

type Route = {
  id: string;
  title: string;
  subtitle: string;
  score: (input: FutureEpilogueInput) => number;
  paragraphs: (input: FutureEpilogueInput) => string[];
};

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

const avg = (values: number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
const moduleValue = (input: FutureEpilogueInput, index: number) =>
  input.modules?.[index] ?? input.biologyMastery;
const hasMajor = (input: FutureEpilogueInput, words: string[]) =>
  words.some((word) => input.major.includes(word));

const routes: Route[] = [
  {
    id: "basic-research",
    title: "在尚无答案的地方",
    subtitle: "基础研究 · 实验室与漫长问题",
    score: (i) => i.reasoning * 0.8 + i.biologyMastery * 0.7 + i.experiment * 0.45 + (hasMajor(i, ["生物", "生命"]) ? 20 : 0),
    paragraphs: (i) => [
      `进入${i.school}后，你给实验室发了一封很长的申请邮件，把读过的文章列在最后。第一次组会，老师没有问竞赛名次，只问其中一个结论还能怎样验证。你准备好的介绍没用上多少，回宿舍以后，把那张图重新看了一遍。`,
      "大三的一个课题连续几周没得到预期结果。你先怀疑操作，换了试剂，后来和同组的人一起查记录，发现假设本身也有问题。约好的汇报不能取消，你把空白结果放进幻灯片，讲清哪些解释已经试过，剩下的下周再继续。",
      "后来你读了研究生，在同一个问题上花了比预计更久的时间。毕业论文里有几张并不好看的图，原始记录倒保存得很全。新同学接手时，你把失败过的条件也一起交给他，特意圈出一页，让他别再按那次写错的浓度配液。",
    ],
  },
  {
    id: "wet-lab",
    title: "手会记得",
    subtitle: "实验科学 · 台面、移液枪与可靠数据",
    score: (i) => i.experiment * 1.15 + moduleValue(i, 1) * 0.45 + i.mindset * 0.25,
    paragraphs: (i) => [
      `进入${i.school}以后，你常常在实验楼待到门禁响起。${i.nationalRank !== null ? "参加国赛时练过的操作还能派上用场。" : "第一次独立配溶液，你对着步骤单核算了三遍。"}学期末翻看实验记录，最占地方的是失败批次旁边的备注，下一次做实验时还得靠它们找原因。`,
      "有次同组的结果总是对不上，你们换了三种解释，最后发现两个人用的试剂批次不同。排查花了整个下午，当天没来得及做新实验。后来你多留了一栏登记批次，填起来很麻烦，过了几个月，确实又靠它找回一组看似无关的数据。",
      "工作后，你负责维护一间实验室的设备和记录。新来的同事第一次把样品编号弄乱，站在台边迟迟不说话。你让他先别继续操作，一起核对还剩哪些信息可以确认。那天两个人加了班，没能挽回的样品另列了一张单，第二天再向项目负责人说明。",
    ],
  },
  {
    id: "bioinformatics",
    title: "另一种显微镜",
    subtitle: "生物信息 · 数据与生命系统",
    score: (i) => i.reasoning * 0.95 + moduleValue(i, 0) * 0.65 + i.academics * 0.12 + (hasMajor(i, ["生物", "计算", "工程"]) ? 12 : 0),
    paragraphs: (i) => [
      "大学第一门编程课，你在读取文件时就卡住了。序列里的换行被算进长度，循环又少跑了一次，输出看起来还很像正确答案。助教让你先拿十行数据逐步检查。那份小文件后来一直留在电脑里，每次改程序，你都会先拿它跑一遍。",
      "第一次分析表达数据，你照着教程画出一张很漂亮的图，组会上却被问住了样本怎样分组。你回去找实验记录，重新整理标签，也删掉了不该合并的几份数据。图不如原先整齐，解释倒能接着问下去，你把处理过程一并交进了报告。",
      "毕业以后，你做与生物数据有关的工作。项目会上常有人问能否再快一些，你就把最费时间的几步列出来讨论。有些可以优化，有些得等实验补齐。电脑换过几台，那份最早用来核对十行数据的小文件，你仍习惯保留一个副本。",
    ],
  },
  {
    id: "field-ecology",
    title: "走出有空调的考场",
    subtitle: "生态与野外 · 山野不是背景板",
    score: (i) => moduleValue(i, 2) * 1.05 + i.mindset * 0.45 + i.san * 0.18,
    paragraphs: (i) => [
      "第一次野外实习，你把图鉴装进防水袋，第二天袋口就进了泥。几只在书上认得很熟的昆虫，到了林下却怎么也对不上。带队老师让你先记地点和特征，回去再查。那天的记录多了不少问号，晚饭以后还要和同学一起核照片。",
      "你后来参加长期调查，每年回到同一片地方。有人还记得你上次借过胶鞋，路边的店也认得那辆总装满器材的车。调查不总顺利，遇到大雨要重走样线，漏掉一个季节的数据也不能靠加班补齐，你渐渐把日程排得比最初宽松。",
      "工作与保护项目连在一起后，你常要给不同的人解释调查结果。有人问经费，有人问通行，有人只担心施工以后还能不能经过。会议有时争到很晚，你把没有解决的问题记下来，第二天带着地图再去现场看一遍。",
    ],
  },
  {
    id: "medicine",
    title: "题目变成具体的人",
    subtitle: "医学与健康 · 证据之外仍有生活",
    score: (i) => i.academics * 0.4 + i.social * 0.6 + i.mindset * 0.5 + moduleValue(i, 1) * 0.45 + (hasMajor(i, ["医学", "生物医学"]) ? 30 : 0),
    paragraphs: (i) => [
      "大学里，你逐渐对医学和健康研究产生兴趣。生理机制读起来熟悉，课程中的许多规范却需要重新学。第一次参加相关项目，你负责的只是整理资料，不能替别人解释检查结果，遇到不懂的缩写还要去问带教老师。",
      "有一回核对问卷，你发现同一个人前后填的答案不一致。原以为是漏填，进一步确认才得知两次调查时的生活条件变了。修改记录比重新统计更费时间，你把经过写进备注，项目会上专门留出几分钟讨论该怎样处理这份数据。",
      "后来你的工作继续与健康领域有关。有人关心统计结果，也有人先问参与研究需要耽误几天、路费能否报销。你开始提前准备这些说明，发出去之前请同事再读一遍，看看有没有术语让没有学过生物的人看不明白。",
    ],
  },
  {
    id: "biotech",
    title: "从论文到生产线",
    subtitle: "生物产业 · 让方法在现实里工作",
    score: (i) => i.experiment * 0.72 + i.reasoning * 0.55 + i.social * 0.4 + (hasMajor(i, ["工程", "技术"]) ? 25 : 0),
    paragraphs: (i) => [
      "毕业后，你进入一家生物技术企业。实验室里做得顺利的工艺，换到更大设备上却连续出现偏差。第一次开会，你带了反应曲线，生产同事另外带来一张耗材和工时表，两个人对着同一批结果说了很久才找到能一起修改的地方。",
      "项目临近交付时，有一批数据刚好擦着合格线。重做会拖延，直接通过又没有足够把握。你把原始记录和疑点发给负责人，等了一下午才收到决定。那次最终加做了验证，之后每逢有人说条件已经很成熟，你都会先问指的是哪一批。",
      "几年后，你参与过的产品开始有人长期使用。用户反馈里仍有抱怨，售后问题也常常绕回最早的一项工艺选择。你把那份旧记录重新找出来，和新同事一起看。电脑里的项目文件夹越分越多，有些早年的命名已经很难让别人理解。",
    ],
  },
  {
    id: "startup",
    title: "没有标准答案的创业题",
    subtitle: "创业 · 风险、团队与重新开始",
    score: (i) => i.social * 0.9 + i.reasoning * 0.5 + i.mindset * 0.55 + (i.originId === "wealthy-family" ? 18 : 0),
    paragraphs: (i) => [
      "大学的一次项目展示以后，有人来问能不能继续试用。你和几位同伴留下联系方式，约在周末讨论，才发现原来每个人说的继续都不一样。有人想做毕业设计，有人想成立公司。那顿饭吃得很久，最后先把下个月各自能投入多少时间写在纸上。",
      "第一批试用的反馈不太好，你们熬夜改过的功能，有人一次也没点开。争执时，有同伴提起已经花掉的钱，另一个人问是不是还值得做。你把退出和继续两种方案都算了一遍，散会后独自留了半小时，才给家里打电话说最近的情况。",
      "后来你仍在做项目，也换过合作的人。每次签新的协议，你会把时间、分工和退出条件读得很慢。公司有业务好的月份，也有需要削减支出的时候，周末偶尔约回最早的同伴吃饭，聊起那次展示，对方记得最多的居然是你们借坏的投影线。",
    ],
  },
  {
    id: "teacher",
    title: "站在讲台的另一边",
    subtitle: "教育 · 把路标留给后来者",
    score: (i) => i.social * 0.8 + i.biologyMastery * 0.65 + i.mindset * 0.48 + (i.retired ? 8 : 0),
    paragraphs: (i) => [
      "毕业后，你开始带学生。第一次备课，删到半夜仍觉得材料太多，第二天果然没讲完。坐在最后一排的学生下课来问，自己连第一页都没听懂是不是不适合。你翻回那张讲义，才发现省掉的几个基础步骤恰好都是他还没有学过的。",
      "模考结束，你给几名学生分别约了谈话时间。有人想多练，有人想回班，也有人说暂时不知道。家长等在门外，你得先把他们的课表和欠下的常规章节核清。聊完已经过了晚饭点，原本准备给全队的统一安排，最后改成了几张不同的清单。",
      "几年后，曾经的学生回学校找你。有人继续学生物，有人带来完全不同专业的课本，聊着聊着又开始抱怨当年题目出得太怪。送他们离开以后，你回办公室整理下周讲义，把旧版中跳过的那几个步骤重新补上，还多留了两道可以慢慢讲的例题。",
    ],
  },
  {
    id: "science-communication",
    title: "把复杂的事讲给更多人",
    subtitle: "科普与出版 · 知识也需要被翻译",
    score: (i) => i.social * 0.86 + i.reasoning * 0.55 + i.biologyMastery * 0.36,
    paragraphs: (i) => [
      "大学时，你帮学弟学妹整理过一份读图笔记。最初只是发给几个人，后来被转到别的学校，有读者私信问其中一条箭头为什么这样画。你回去查原文，发现自己也把两个过程写混了，只好重新发一版，并在首页注明改动的位置。",
      "你继续写文章，开始收到很多学过和没学过生物的人提出的问题。有的简单，有的根本无法一句话回答。编辑催过截稿，你仍为一个图注查了整个下午。发出去以后，评论里有人指出遗漏的条件，你把那条回复置顶，下一次写作时又翻回来读。",
      "后来你做编辑、写稿或参与科学传播项目。书架上留着几本自己经手的书，勘误夹在封底，有些页码已经背得出来。偶尔收到读者拍来的笔记，你会先放大看看批注，再回一条消息，问那一章有没有哪里仍然讲得不清楚。",
    ],
  },
  {
    id: "cross-major",
    title: "生物不是唯一的语法",
    subtitle: "跨专业 · 把竞赛留作一种观看方式",
    score: (i) => (hasMajor(i, ["生物", "生命", "医学"]) ? 0 : 35) + i.reasoning * 0.5 + i.academics * 0.25 + (i.retired ? 10 : 0),
    paragraphs: (i) => [
      `进入${i.school}后，你花了不少时间补新专业的基础。介绍自己时提过高中学过生物竞赛，同学问了几句，话题很快回到第二天要交的作业。那道作业你也不会，回宿舍查资料到很晚，才写出一个还需要请人核对的答案。`,
      "有次讨论课，你习惯性地追问一个例外条件，老师让你找材料下周再讲。准备时翻到高中留下的阅读笔记，你沿用其中几种标记，又改掉不适合新学科的部分。正式发言还是卡了壳，但讲义上列出的几个问题，后来确实有人接着做了下去。",
      "毕业后，你在另一个领域工作。向同事解释高中那段经历，常常要先讲清竞赛和高考生物的区别，说到一半也会觉得太长，干脆留到下次。偶尔帮朋友的孩子找入门书单，你仍认得几本熟悉的封面，版本号却已经换过不少。",
    ],
  },
  {
    id: "stable-career",
    title: "不传奇的好日子",
    subtitle: "稳定生活 · 工作不是全部叙事",
    score: (i) => i.mindset * 0.75 + i.san * 0.48 + i.social * 0.32 + (i.medalTier === "none" ? 8 : 0),
    paragraphs: (i) => [
      "大学毕业以后，你找到一份作息比较固定的工作。最初总想在下班后再排满几项任务，连买菜和洗衣服也算进效率表。过了几个月，你开始给周末留出没有安排的上午，有时候去市场转一圈，有时候把洗好的衣服晾完，坐着等一壶水烧开。",
      "同事偶尔提起升职和转行，你也认真算过收入与时间。有一次已经填好申请，晚上和家人谈完又放了几天，最后决定暂时不交。第二天照常上班，手头的问题并没有因此减少，中午倒能按原计划去见一位许久不见的朋友。",
      "搬家时，你把高中笔记装进较小的箱子。留下哪几本也犹豫了一阵，有的资料早已过时，页边的字却还认得。箱子最后放在柜子下面，旁边是工具和备用灯泡。新住处还有很多东西没收拾，你先去厨房看看晚饭该怎么做。",
    ],
  },
  {
    id: "overseas",
    title: "更远的实验楼",
    subtitle: "海外求学 · 离开熟悉坐标",
    score: (i) => i.academics * 0.42 + i.reasoning * 0.65 + i.social * 0.36 + (i.nationalRank && i.nationalRank <= 150 ? 15 : 0),
    paragraphs: (i) => [
      "大学以后，你到国外继续学习。第一学期选课时就填错过一项，发邮件改了几次才办妥。课堂讨论也比想象中快，你准备好的一段话往往等到散场还没说出口，只好带着问题去找老师，重新约一个能慢慢讲清的时间。",
      "新同学问起高中经历，你解释了很久比赛怎样选拔，对方听完又问你现在想做什么。那个问题反而更难回答。你换过选修课，也去旁听过不在原计划里的报告，月底给家里打电话，除了成绩，终于还能讲一些当地发生的小事。",
      "毕业临近，你把留下和回去需要办的事情分别列了一张表。签证、工作、家人和熟悉的朋友都在其中，谁也不能只凭一句前景好就替你定下来。最后寄走行李时，有个箱子特意留给这些年的记录，里面也还夹着从高中带来的几页纸。",
    ],
  },
  {
    id: "hometown",
    title: "把看见的东西带回去",
    subtitle: "返乡与公共实践 · 资源不应只向中心聚集",
    score: (i) => (i.originId === "county-school" ? 28 : 0) + i.social * 0.58 + i.mindset * 0.48 + i.biologyMastery * 0.25,
    paragraphs: (i) => [
      "毕业以后，你回到熟悉的地方参与课程和资源整理。新教室里的电脑仍不太好用，第一次放课件，接口怎么也接不上。你去隔壁借来转接头，顺便把能借到的教材记了一遍。下次回去，包里多装了几本重复的参考书，留给需要的学生轮流看。",
      "安排课程时，有学生说周末要回家帮忙，另一个人问培训费能否分次交。你和学校重新商量时间，也开始找可以免去的费用。进度因此改过几回，原来想好的整套安排没能照搬，几名老师倒慢慢熟悉起来，缺课材料可以彼此接着补。",
      "几年后，你收到学生寄来的录取消息，有的还附了一道问了很久的题。你逐个回复，把需要补充的书单整理好，又给原来的老师打电话问下学期是否继续开课。教材版本换了，最早借出去的那几本已经找不齐，你们打算把现有资料重新编一个目录。",
    ],
  },
  {
    id: "public-service",
    title: "证据进入公共决定",
    subtitle: "公共事务 · 科学之外的责任",
    score: (i) => i.reasoning * 0.62 + i.social * 0.65 + i.mindset * 0.5 + i.academics * 0.16,
    paragraphs: (i) => [
      "后来，你的工作涉及公共事务。第一次整理意见表，同一项安排收到了相反的反馈，双方都附了自己的材料。你原本想尽快得出结论，读完才发现他们说的适用范围不同，只好再列一组问题，分别找人确认，会议也跟着往后挪了一次。",
      "有次项目要在几个学校中分配有限的资源，你负责核对报名情况。表格上人数最少的一所学校，老师连续打来电话，解释学生为什么迟迟没交材料。你把原因另记在备注里，请同事一起看。最终怎么分仍需讨论，那几行空白至少没有直接被当成无人需要。",
      "工作几年后，你也开始带新人。有一份文件改到第六版，对方问为什么还不能发，你让他把读不懂的地方圈出来。两个人又删了几句习惯写却没人能解释的话。下班时文件还没定稿，你把剩下的问题发进工作群，约好明天继续核对。",
    ],
  },
  {
    id: "ordinary-restart",
    title: "回校要带哪些纸",
    subtitle: "恢复与复学",
    score: (i) => (i.abnormal === "pause" ? 130 : 0) + (100 - i.san) * 0.55 + i.mindset * 0.3,
    paragraphs: (i) => [
      i.afterGaokao
        ? "高考成绩单在抽屉里放了大半个暑假。到了亲戚常问去向的那几天，家里人改问你要不要一起下楼吃面。有个工作日你打电话给老师，才知道之前没交的几份材料各有去处。你记下号码，先回了其中一通，剩下的等另一个下午再问。"
        : "休学后的第一个星期，早晨不用赶早读，你仍会被原来的闹钟叫醒。课本留在桌上，家里人一开始还会问今天看了多少，后来把问题换成想吃什么。复学的安排要逐项商量，有几天你读得进书，也有几天只出门走了一圈，日历上还没有圈出一个确定回校的日期。",
      "重新安排学习时，你先从能够完成的一小段开始。原来同届的人已经去了别处，聊天里有些课和人名你接不上，只能直接问。有人回复得很细，也有人忙到忘记。你没有每天追进度，把要办的手续和想看的课程分开写，需要帮助时再逐项联系学校。",
      "后来有了新的课表或工作日程，你仍偶尔需要把一天排得松一些。以前带来的资料并没有全部补完，想做的事也改过几回。一个周末，你整理桌面，把早已不用的倒计时纸取下来，换上一张下周的便签，最下面留着和朋友见面的时间。",
    ],
  },
  {
    id: "alternative-path",
    title: "周四的那班车",
    subtitle: "离校后的课程和工作",
    score: (i) => (i.abnormal === "withdrawal" ? 140 : 0) + i.social * 0.45 + i.mindset * 0.42,
    paragraphs: (i) => [
      i.afterGaokao
        ? "你拿着领回的材料去问新的课程，第一处说得先等下一期，另一处愿意让你去旁听。那天下楼时正好错过一班公交，你站在站牌下面算起路上要花多久。后来选了周四那节，家里已经习惯给你留饭，你也记得提前查末班车。"
        : "离开原来的学校以后，你先花时间核对还能选择哪些课程和考试。问过几处，得到的回答并不相同，有人让你补材料，有人建议等下一期。你把日期记在手机里，家里也重新商量了开销，暂时做不到的安排先放着，留下几项可以开始准备的。",
      "同龄人的录取消息陆续发来，你有时候点开祝贺，有时候没有及时回复。自己手头的事情很少能用一句话介绍清楚，见亲戚前还会先想怎样回答。后来一次课程作业终于完成，你找人帮忙看，对方指出两个具体问题，你改到很晚，第二天又交了一版。",
      "再往后，你的生活渐渐有了新的固定安排。工作或学习仍会遇到卡住的时候，也不是每次尝试都能继续。旧同学来问近况，你可以讲最近在做的项目，聊起高中也仍有不想细说的部分。那次离开没有被改成一个轻松的决定，你只是已经有了别的事情可讲。",
    ],
  },
  {
    id: "creative-life",
    title: "把观察留下来",
    subtitle: "创作 · 另一种记录生命的方法",
    score: (i) => i.social * 0.55 + i.reasoning * 0.4 + (i.fantasyJoined ? 22 : 0) + (i.retired ? 7 : 0),
    paragraphs: (i) => [
      "大学里，你开始写东西、拍照或制作游戏。第一次认真整理高中生活，连训练室的桌子该放在哪边都想了很久。旧同学看过草稿，指出你把两次事情记混了，你们为那天究竟谁先离开争了几句，最后各自留下一个说法，没勉强合成同一段回忆。",
      "作品发出去以后，有人只谈好不好玩，有人专门发来自己相近的经历。你并不总知道怎样回复，尤其遇到和你记得完全不同的描述。下一次修改时，你删掉了一段替所有人下结论的话，把篇幅还给那间教室里几个人各自没能说完的事情。",
      "后来创作成了工作，也可能只是下班后一直保留的事情。文件夹里存着几版没有完成的稿子，有一份过了很久才重新打开。高中同学看到新作，仍会问里面某个人有没有原型，你有时承认一部分，有时只请他们先看看这次的结尾。",
    ],
  },
  {
    id: "academic-leader",
    title: "从选手到同行",
    subtitle: "长期学术 · 领导一个问题共同体",
    score: (i) => i.reasoning * 0.88 + i.experiment * 0.65 + i.biologyMastery * 0.62 + (i.medalTier === "training-team" ? 26 : 0),
    paragraphs: (i) => [
      "你继续留在学术界，经过多次申请和项目调整，开始独立负责一组研究。办公室里放着自己的论文，也堆着还没看完的申请材料。第一次给学生安排课题，你把题目改了几次，原以为可以一年做完的部分，写成计划后才发现需要更多准备。",
      "带学生以后，你常要判断何时应该再试一次，何时该换方向。有次会议上争执过，你回去重看记录，第二天主动改了原来的安排。学生并没有因此马上放心，接下来几周仍会反复确认，你也只能把能兑现的时间和资源逐项说清。",
      "某次组会，一名学生拿出与你原先判断不符的结果。你们围着那张图讨论到饭点，暂时没分出是操作问题还是新线索。散会以后你重新读了一篇旧文章，给对方发去页码，提醒保留所有原始文件，明天找另一位同事一起再看。",
    ],
  },
  {
    id: "industry-switch",
    title: "允许自己再次转向",
    subtitle: "职业转轨 · 成年人的第二次选科",
    score: (i) => i.reasoning * 0.45 + i.social * 0.5 + (i.retired ? 14 : 0) + (hasMajor(i, ["生物", "生命"]) ? 5 : 15),
    paragraphs: (i) => [
      "第一份工作做了一段时间，你开始翻看别的岗位。最初只是保存招聘信息，后来真的报了课程，下班后还得交作业。有几个晚上你觉得再学这些太晚，第二天又看见收藏夹里那几条始终没有投出的申请，索性先把简历改完给朋友看看。",
      "换工作前，你和家人算了几次积蓄，争论过收入，也问过最坏能承受多久。最后的安排比原来想象慢，你保留了一部分旧工作，把需要准备的内容分成几个月完成。过程里有过后悔，尤其在新任务连基础名词都听不懂的时候。",
      "后来你在新的行业里逐渐能独立处理事情。遇到刚入职的人，你有时会把自己早先整理的笔记发过去，里面也还有已经过时的部分。旧同事来问是否习惯，你回复了几件最近的麻烦，末尾才补一句已经好多了，下次见面可以再详细说。",
    ],
  },
  {
    id: "community-builder",
    title: "幻想乡不只存在于服务器",
    subtitle: "社群建设 · 让同行者彼此看见",
    score: (i) => (i.fantasyJoined ? 50 : 0) + (i.fantasyChats ?? 0) * 1.8 + i.social * 0.65 + i.mindset * 0.25,
    paragraphs: (i) => [
      "大学以后，你还会整理生竞相关的资料。起初只是修几个失效链接，后来有人把新群的整理工作也交给你。文件名、版本和来源占了不少时间，每次发出目录，仍会收到有人找不到文件的消息，你便再把入口往前挪一点。",
      "社群里发生过几次争执，有人说管理太多，有人认为问题根本没处理。你和其他维护者讨论到很晚，改过规则，也向处理失当的人补过解释。期末忙起来，你请别人接手几周，把待办留在共享文档里，考试结束再回来接着做。",
      "几年后，最早的一批人已经很少同时在线。有位新生问起资料是谁整理的，你往上翻了很久，找出几个应该一起署名的人。目录末尾又多了几项待核对内容，你把消息发给仍有联系的旧成员，问谁周末有空帮忙看一眼。",
    ],
  },
  {
    id: "family-and-life",
    title: "把期待还给生活",
    subtitle: "家庭与自我 · 不再以结果交换支持",
    score: (i) => i.mindset * 0.7 + i.social * 0.48 + Math.abs(i.familySupport - 50) * 0.18,
    paragraphs: (i) => [
      "离家以后，你和父母的联系有了新的时间表。打电话仍会聊到成绩、工作和吃饭，有些旧话题一提起来，语气还是会变。你试着挑彼此不赶时间的晚上谈，谈不下去时就先停，第二天也未必接着原来的话说。",
      "有一次回家，你们整理高中留下的收据和讲义。父母记得当时花过多少钱，你记得哪几晚吵过架，两种记忆并不总能对上。翻到后来，大家开始找一张不知放在哪里的车票，争论暂时搁下。那天没有把过去全部谈清，东西倒终于分好了箱。",
      "再往后，你也有需要独自决定的住处、工作和日常安排。父母有时赞同，有时仍然反对，你会解释能解释的部分，剩下的照自己的计划处理。周末电话接通，先聊的常常只是当地天气和晚上吃什么，碰上合适的时机，再问一句最近过得怎么样。",
    ],
  },
];

export const futureRouteCatalog = routes.map(({ id, title, subtitle }) => ({
  id,
  title,
  subtitle,
}));

function interruptedRelationship(input: FutureEpilogueInput) {
  const partner = input.relationships?.find((item) => item.route === "dating");
  if (partner) {
    const name = partner.name;
    const changed = partner.trust < 45 || partner.conflict >= 45;
    if (changed) return `${name}有次来问接下来还见不见面，你没立刻回复。过了两天，对方把同一个问题又发了一遍，这次附了一个实在能见面的钟点。你们到店以后谈了很久，中间还各出去接了一次电话。临走没把下一次定下来，店员来收空杯时，你们才发现两个人都坐到了关门。`;
    const scenes = {
      reserved: `${name}问你周末出不出门，随消息发来一个小书店的定位。到了店里，你们各自找了几页东西看，坐了半天才聊到近况。结账前对方让你等一下，回去把那本你在书架上多翻了一会儿的书拿过来，问下次见面能不能借走看两天。`,
      warm: `${name}有一阵总记得提醒你吃饭。后来有天你回问对方是不是也没吃，两边才约了到同一家店。菜放到桌上，对方伸手替你拿碗，又把自己最近忙着的几件事慢慢讲完。你们都点了吃不完的分量，最后请老板把各自那半份打包带走。`,
      competitive: `${name}最初问过你还打不打算参加考试，问完发现你半天没回，把消息撤了。隔几天你们才见面，对方掏出一张刚做过的题让你看看，过一会儿自己先把答案挡住。你答不上最后一问，对方也答不上，你们照样各自带回半张草稿。`,
      playful: `${name}找了条公交去看你，坐反方向以后拍了张站牌，说今天大约要横穿整座城。你发回一张纸画的路线，画得也不怎么样。等见到人，两个人在同一站又等了一班车，才一起去买吃的。那张路线图后来还留着，对方隔很久又发来一次，问你下次敢不敢信自己。`,
      curious: `${name}帮你找下一期课程，发来一长串网页。你只打开了两个，对方听完也没有催，挑出其中一页问要不要实地去看看。到了地方，原先讨论最多的讲座恰好停开，你们拐进隔壁的开放教室待了一节课，离开时还记得把刚领的纸还回门边。`,
    };
    return scenes[partner.personalityKey ?? "reserved"] ?? scenes.reserved;
  }
  const former = input.relationships?.find((item) => item.route === "broken-up");
  if (former?.forcedBreakup && former.secretContact) {
    return `你偶尔还会用原先约好的方式收到${former.name}的消息。有人问你最近常去哪儿，你没有顺口提起那条聊天。有天对方发来一条旧题，你打开才发现是自己的笔迹，只回了是哪年写的。两个人又聊了几句近况，停在一条还没有约好日期的见面上。`;
  }
  const friend = input.relationships?.find((item) => item.route === "friend");
  if (friend && friend.bond >= 45 && friend.trust >= 35) {
    return `${friend.name}问你还要不要留那份高中讲义。你本来想说随便，后来还是请对方帮忙把最后一页拍下来。照片拍得歪，右下角还有另一个人的草稿。过几天见面，你把那张拍歪的图拿给对方看，你们认出写草稿的人，一起猜他现在会不会还用同一支笔。`;
  }
  return null;
}

function relationshipParagraph(input: FutureEpilogueInput) {
  if (input.abnormal) return interruptedRelationship(input);
  const partner = input.relationships?.find((item) => item.route === "dating");
  if (partner) {
    const stable = partner.trust >= 45 && partner.conflict < 45;
    const scenes = {
      reserved: stable
        ? `开学后，${partner.name}把自己的课表发来，只圈了周末空出的两格。你问是不是约见面，过了一会儿才收到肯定的回复。后来你们开始提前确认车次，也学着把临时改变的安排说清，消息不算多，见面时倒有许多事情可以慢慢补上。`
        : `${partner.name}最近回消息仍然很短，和从前一样，可你已经分不清是忙，还是不想继续那天的话题。报到前你试着约一次见面，对方答应了时间，却没有接着聊。你把想问的事记在手机里，没有像以前那样凭几句回复替两个人先下结论。`,
      warm: stable
        ? `${partner.name}记住了你报到的日期，出门前还问行李有没有超重。你提醒对方自己的材料也别漏下，两个人隔着手机重新核对。后来忙起来，你们不总能按时接电话，有时就留一段语音，等另一人吃完饭再听，也逐渐肯承认今天没有力气照顾谁。`
        : `${partner.name}仍会提醒你吃饭，你却发现对方很少再讲自己的事情。有次你问最近是不是不太好，聊天里停了很久，才收到一句有点累。你们谈到照顾别人也会占去时间，报到前没有谈出完整办法，只先取消了每天必须互相叫醒的约定。`,
      competitive: stable
        ? `你和${partner.name}交换新学期课表，发现两个人终于不再学完全相同的内容。谁先适应大学也没法按一道题分出胜负，你们改成周末各讲一件学会的事。偶尔仍会互相比较，争上几句又去吃饭，回宿舍后把没讲完的材料发给对方。`
        : `${partner.name}问起你的去向，你报完学校和专业，又习惯性地追问对方。那顿饭几次说回谁的选择更好，最后两个人都没了胃口。分别前你们约好下次先聊近况，不急着比较课程和成绩，约定能否做到，还得等真的坐到一起再看。`,
      playful: stable
        ? `${partner.name}给你发来宿舍照片，先让你猜哪张床最容易撞到头。你回了一张乱成一团的行李，两个人聊到各自室友，忘了原本还要核对课表。大学里的笑话很快换了一批，有时你听不懂，就让对方从头讲讲，那通电话也常常因此多留十分钟。`
        : `${partner.name}发来一张熟悉的表情图，你看见后却没像以前那样接话。对方问是不是忙，你承认最近有几件事不想再用玩笑带过。聊天停了一阵，你们才把之前的争执重新说起，谁都不太习惯这种语气，那晚也没有靠一句好笑的话结束。`,
      curious: stable
        ? `${partner.name}入学后认识了新的老师，每次看见有趣的材料仍会先转给你。你不一定读得完，有时只回复其中一段，于是两个人约定把想讨论的问题先存起来。后来真正见面，清单已经很长，你们随便挑了一项，聊到饭凉了才记得动筷子。`
        : `${partner.name}给你发了好几段关于未来的想法，你读完发现自己只想先把这周过好。说清以后，对方有些失落，也问你是不是不愿再聊。你们把远处的问题暂时放下，重新商量联系时间，第一次认真讨论怎样在意见不同的时候继续说话。`,
    };
    if (partner.personalityKey && scenes[partner.personalityKey]) return scenes[partner.personalityKey];
    return stable
      ? `报到前，你和${partner.name}交换了各自的新课表。起初还照高中习惯约晚上一起学习，后来发现选修、社团和实验经常撞在一起，只好把见面时间重新商量。手机里留下的消息多了食堂和宿舍的琐事，偶尔才夹着一道生物题，话题已经足够让你们聊完一顿饭。`
      : `填完去向表，你和${partner.name}谈起以后怎么联系。两个人都有安排，有些问题当晚没能谈拢，约好的通话也有被临时取消的时候。高中时的喜欢仍在，只是接下来能否继续，还要看谁愿意解释迟到的回复，以及争执过后是否还想再拨一次电话。`;
  }
  const former = input.relationships?.find((item) => item.route === "broken-up");
  if (former) {
    if (former.forcedBreakup && former.secretContact) {
      return `你和${former.name}仍保留着那条没有公开的联系方式。离校前，聊天已经很少再提怎么避开老师，更多是在问各自会去哪里。有次对方很久没有回复，你没有换账号继续找，只等到第二天才看见消息。新的生活能给这段联系留下多少位置，你们还没谈妥。`;
    }
    return `换手机时，你看见与${former.name}的旧聊天记录。最后几条消息仍停在分开的时候，往上翻却还有讨论错题和约定见面的日期。你没有把联系人删掉，也没有趁着整理资料另找理由开口。大学报到材料已经摊在桌上，你把聊天窗口关掉，继续检查明天出门要带的证件。`;
  }
  const friend = input.relationships?.find((item) => item.route === "friend");
  if (friend) {
    return friend.bond >= 45 && friend.trust >= 35
      ? `${friend.name}在报到前发来新学校的地址，你把它记进通讯录。各自忙起来以后，消息经常隔一天才回，有时只来得及发一张食堂照片。放假能否见面也得提前约，几次日程没对上，你们便继续在聊天里交换近况，谁遇到一道眼熟的题，还会习惯性地转给对方。`
      : `你仍存着${friend.name}的联系方式，最近一次聊天已经要往上翻很久。新学期里各自认识了许多人，你也不再清楚对方每天几点下课。整理高中讲义时，你认出页边那行对方留下的字，拍了照，却暂时没有发出去。今晚是否开口联系，是一件还可以由你决定的小事。`;
  }
  return null;
}

function reunionMemory(input: FutureEpilogueInput) {
  const person = input.relationships?.find(p => p.route === "strained" && p.friendshipBoundary && p.reunionScene);
  if (!person?.friendshipBoundary || !person.reunionScene) return;
  const { name } = person;
  const scenes = {
    reserved: {
      civil: `有一年重读那本小说，你也疑心弟弟根本没走丢。翻到末页，也没找着当年在读书会上用来反驳人家的那句话。倒记得${name}跟你同时举了手，你俩客气了半天，都说让后面那位先讲。后面那位在挠头。`,
      closed: `新图书馆的还书口里铺了绒布。有回你投进一本厚书，没听见响，赶紧伸手去摸，叫管理员笑了一通。回去的路上你才想起，跟${name}在楼梯上说完最后那几句话，楼下一本接一本，响了好久。`,
    },
    warm: {
      civil: `难得凑齐一桌人吃饭，${name}拿筷子敲了敲醋碟：「咱们以前拿什么盛这个来着？」有人说塑料袋，有人说纸杯。你把打包盒的盖子揭下来，倒了浅浅一层醋。对面有人赶紧把袖子挽了起来。`,
      closed: `你在食堂吃了两年饺子，一直嫌醋太淡。后来有人在你面前拧开一瓶山西陈醋，你闻了一下就认出来了。那天${name}换桌以后，从你脚边一直洒到隔壁去的，就是这个味儿。`,
    },
    competitive: {
      civil: `周三打球的那拨人攒了个局。有人带来一对新拍，拆到一半，${name}忽然问你：「九平那球，你到底瞄了没有？」你说蒙的。好几个人一起嚷起来。原来当年为了你这一板，他们还赌过一顿早饭。`,
      closed: `有人拉你去打双打，问你习惯站哪边。你脱口说右边。换过几轮，对面那人忍不住问：「你站左边顺手得多，干吗非得往右去？」你也觉得怪。想了半天，才想起${name}推你的那半步。`,
    },
    playful: {
      civil: `那出戏的录像传进群里，演男主角的头一个跳出来，求大家把他下跪那段剪了。${name}回了句「行」，还真剪了，单剪下来九秒钟。你在公交车上点开，隔着耳机又听见自己在幕后拼死憋的那声笑。`,
      closed: `搬家清衣柜，校裤的裤脚翻出来一小片金纸。你把它捻在指头上，想起跟${name}躲在幕布后头打雷的那晚。台上那个人演的是谁，为什么要哭，你全忘了。倒还会学他那句「你走啊」，尾音打两个弯。`,
    },
    curious: {
      civil: `母校要翻修，群里有人贴了张楼梯的照片。${name}拿红笔在图上挨级标了数，你用蓝笔补了个零。十分钟后，四个人又吵起来了。最底下那块跟地砖一个颜色的，到底算不算一级？`,
      closed: `收拾旧卷子，你试着把一张对折，再对折。折到第四下，中缝就鼓了起来。你当年光顾着等${name}把话说完，竟没留意那张卷子是怎么折的，收在手心里，四个角齐得像裁过一样。`,
    },
    province: {
      civil: `旧书市搬进了体育馆。两所学校的人约着逛了一圈，出来一对书单，你和${name}各买了一本下册。摊主不肯退，同行的同学出了个主意，把两本摊开摆在地上，写了张纸条：「高价求购上册」。`,
      closed: `有本书的头一句你一直背得出。那年在旧书摊前，${name}说完不想再见你，你蹲下来读，余光里看得见一双双鞋走过去。等到敢抬头了，你还在读第一行。后来再没碰见过那本书。`,
    },
    national: {
      civil: `群相册搬了家，第一张还是那串车钥匙。新进群的小孩问，东西找着主人没？你翻了半天旧消息，正要给他看当年的投票，${name}已经在群里发了张新照片。门卫大爷换了辆电动车，钥匙还挂在老地方。`,
      closed: `翻到街拍群那期合照，你才看见校门口那辆小推车给印成了卖烤红薯的。照片上「烤肠」两个字比图注还大。那晚${name}说以后别联系了，你回了个好，接着坐在桌前，认认真真校了十来分钟的稿。`,
    },
  };
  return scenes[person.reunionScene]?.[person.friendshipBoundary];
}

function fantasyParagraph(input: FutureEpilogueInput) {
  if (!input.fantasyJoined) return null;
  if (input.abnormal) {
    return (input.fantasyChats ?? 0) >= 5
      ? "生竞幻想乡里还有人记得你以前用的头像。有一阵你没出现，后来点开消息，熟人正在问谁还存着一版旧教材。你从电脑里找出目录，把用得上的那几页发过去。对方在群里回了收到，私下又问什么时候有空出来吃面，你给了一个不用早起的日子。"
      : "整理电脑时你打开了生竞幻想乡，群里正有人给新生找教材。几个人的头像已经换过，你还是认得其中一个人发文件时爱把日期写在开头。你顺手把自己存坏的一份目录换成新版本，没有接着往下看，晚上出门之前想起来把群通知设回了静音。";
  }
  return (input.fantasyChats ?? 0) >= 5
    ? "大学报到那天，你在生竞幻想乡发了一张宿舍照片。有人认出床架的颜色，才发现你们到了同一座城市，约着开学后吃饭。群里照样有人问入门书单，你偶尔回复，也会被新课的作业打断。过了几天再上线，讨论已经翻了许多页，熟悉的头像仍夹在其中。"
    : "生竞幻想乡还在群列表里，你很少发言，偶尔点开看新生讨论教材。以前着急存下的资料如今大多用不上，几个文件却舍不得删。开学整理电脑时，你把它们移到高中文件夹，群通知继续保持静音，遇到熟悉的话题才多看一会儿。";
}

/** Only explicit recorded choices produce callbacks; possession alone is insufficient. */
export function lifeMemoryParagraphs(input: FutureEpilogueInput) {
  const memories = input.lifeMemories ?? [];
  const choices = new Set([...memories.map((memory) => memory.choiceId), ...(input.futureLetterChoice ? [input.futureLetterChoice] : [])]);
  if (input.abnormal) {
    const remembered: string[] = [];
    if (choices.has("camera-developed-share")) {
      remembered.push("找材料时，你又看见那张发给过队友的训练室合影。旧群已经沉到消息列表下面，你在相册里核对了两个人的名字，发现还存着没压缩的原图。有个队友隔很久才回你，说能再发一份吗，上次换手机没留下。你把日期补进文件名，挑个信号好的地方发了过去。");
    } else if (choices.has("camera-developed-keep")) {
      remembered.push("那张只留给自己的合影还夹在笔记里，取出来时角上多了一道折印。你没找到合适的相框，就先把桌上的文件重新分了一遍，给它换了个硬一点的信封。下次需要翻训练记录时，它也还在同一个地方，露出来的边上写着拍摄那天的日期。");
    } else if (choices.has("camera-outside-ask")) {
      remembered.push("整理相册时，你找出了当年在门外请人补拍的照片。有人正往边上挪，你记得自己也是听见招呼才往里站了半步。新手机把日期排错了，你按还留着的课表改回来，下一次翻到时，那张照片终于又在那天，而不是新相册的开头。");
    }
    if (choices.has("letter-future-do")) {
      remembered.push("信封上留着第二次联赛后的日期。信里的那件小事后来确实做过，你仍记得当时出门把纸放在哪儿。准备下回要办的材料时，你给那天下午留了半格空，回家顺路去看看原先写信时就想去的地方，先不定几点回来。");
    } else if (choices.has("letter-future-reply")) {
      remembered.push("那张回过信的纸被你从旧材料里拣了出来。补写的日期在反面，一处用笔写歪了，你原来一直没发现。翻到最后几行，你已经想不起当时有件事为什么那么急。回信还留在原处，你换了个文件夹，也顺手给现在要用的材料添了一页索引。");
    } else if (choices.has("letter-family-give")) {
      remembered.push("家里找旧材料时，把你交给他们的那封信翻了出来。父母问能不能先留着，你点了头，自己拿的是同一摞里另一张表。晚饭后有人提了一句信里的事情，你们说到一半就去找下次见老师的时间。隔天，那封信还留在桌角，没有夹进要交上去的文件里。");
    }
    if (choices.has("labels-return-layer")) {
      remembered.push("借来的资料里有两张写着同一个题号的纸，你留着各自的来处，像当年给那份标本保留两层记录一样。问清以后，你在其中一张背面补了出处。整理桌子时又碰到另一张，没核实的部分你还没删，旁边用铅笔留了一个问号。");
    }
    if (choices.has("bus-wait") && !memories.some((memory) => memory.eventId === "keepsake-bus-route-return")) {
      remembered.push("有次等车，你翻到从前在站台给旧友写过的那条消息。末班车的钟点已经改了，聊天里还留着原来那一版。你本来只是想问最近怎么样，先截了张新时刻表发过去。等车开了一站，才收到一句说改天可以坐到同一个地方碰面。");
    }
    return remembered.slice(0, 3);
  }
  const paragraphs: string[] = [];
  if (choices.has("camera-developed-share")) {
    paragraphs.push("入学后整理云盘，你又看见那张发给过队友的训练室合影。群里有人换了头像，有人改用真名，照片中的座位却还认得出来。你把原图重新备份，发消息问谁还需要，有人隔了很久才回复，先抱怨当时怎么把自己拍得这么模糊，再问起你的新学校。话题从那张照片重新接了下去。");
  } else if (choices.has("camera-developed-keep")) {
    paragraphs.push("整理高中笔记时，那张只留给自己的合影从末页滑出来。相纸边角被压弯，画面里有人闭着眼，有人的讲义还摊在桌上。你找了一个新信封装好，写下拍摄地点和当时能记住的名字。照片仍没有发到群里，搬宿舍时却和证件一起放进了随身的文件袋。");
  } else if (choices.has("camera-outside-ask")) {
    paragraphs.push("大学班级第一次合影，你把手机交给路过的人，自己走到队伍旁边。有人招呼再靠近一点，你便挪了半步。高中补拍的那张照片还在相册里，那次也是请路过的老师帮忙，你站到同桌旁边。回宿舍选照片时，你把两张放在一起看，顺手给新合影里的每个人都留了原图。");
  }
  if (choices.has("letter-future-do")) {
    paragraphs.push("拆过的信封还留在旧书包夹层，你认得背面写给第二次联赛后的日期。信里的那件小事已经做过，细节却比当时的估分更容易想起。大学第一次期末周，你又在日历上给考完那天留了半天空白，没有提前塞进新的学习任务，打算到时候再决定去哪里。");
  } else if (choices.has("letter-future-reply")) {
    paragraphs.push("你把写过回信的那张纸带进大学，两面的字迹挤得很满。有次期末复习找草稿纸，不小心又把它翻了出来，你读到以前担心的几件事，其中一件早已忘了，另一件至今没想好。你在页边补上现在的日期，没有再封第三次，折好后放回装证件的抽屉。");
  } else if (choices.has("letter-family-give")) {
    paragraphs.push("离家报到前，父母翻出你当时交给他们的信，问要不要带走。纸上的几句话仍让谈话停顿，你也没有趁机重谈整场争执，只说先留在家里。行李装好后，你们核对车次和到站时间。此后打电话，有些旧问题还会出现，但那封信没有像以往的争论一样被说成谁记错了。");
  }
  if (choices.has("labels-return-layer")) {
    paragraphs.push("大学第一次整理实验数据，你把无法确认来源的那一列另作标注，没有补上一个看起来合理的值。同组同学问起，你想起高中那份保留了两套记录的标本。报告因此多了一段说明，交稿前还要再核对一次；助教后来问到缺失项时，你们找得到原始记录，也说得清哪里仍然不知道。");
  }
  if (choices.has("bus-wait") && !memories.some((memory) => memory.eventId === "keepsake-bus-route-return")) {
    paragraphs.push("新城市的公交站牌与你高中时不同，末班车仍然不等人。有一次晚课拖堂，你赶到站台，想起从前等车时给旧友发过的那条消息。你没有把那次交谈当成此后一直亲近的保证，只在手机里翻到联系人，问了最近的去向。消息发出后，先抬头确认自己没有坐错车。");
  }
  return paragraphs.slice(0, 3);
}

function laterStudyParagraph(input: FutureEpilogueInput) {
  if (input.abnormal) return null;
  const history = input.postHistory ?? [];
  if (history.includes("普通强基止步笔试。") || history.includes("清北层级破格申请止步笔试。")) {
    if (input.strongSetbackChoice === "strong-setback-peer") return "大学第一次期末考试结束后，你在手机里又看到了没能进入面试的那场强基笔试之后存下的店名。有个同学刚好住得近，你问他有没有去过。过了几天，两个人还是去吃了一回。他记得哪盘菜好吃，你记得当时那几个人出考场后怎么找车站。";
    if (input.strongSetbackChoice === "strong-setback-review") return "搬宿舍时你找到一个旧文件袋，里面还留着没能进入面试的那场强基笔试的复试线。你重新看了看手抄的数字，折痕正好压在小数点上。旁边有人问要不要一起去查刚出的期末成绩，你把旧纸放回袋子，拿上电脑和他下楼。";
    if (input.strongSetbackChoice === "strong-setback-leave") return "你留着一张后来才开始细看的普通志愿名单，那是没能进入面试的强基笔试之后从家里重新找出来的。上面有一圈铅笔印，蹭了几次也没有掉。大学里第一次帮人找选课信息，你记得先问对方手边已经有什么，没把一整份表都推过去。";
    return "大学有一场考试公布了入围名单，你在旁边陪同学一起查号，想起以前那场没能进入面试的强基笔试。当天的细节已经记不齐，自己名字挨着的那几行仍能在脑子里排出来。等同学看完，你问要不要一起去食堂，晚点再回来核对卷上的两问。";
  }
  if (history.includes("保送后自愿回班参加高考体验。")) {
    return "入学登记时，有人听说你参加过高考，又问成绩是否决定录取。你解释接收安排早已确定，自己只是仍想回班考完。同学追问那几天紧不紧张，你想了一会儿，说在考场外等人时反而最记得以前的日程。那段经历没有再换来一份录取，却让你多了几个人可以一起聊起的六月。";
  }
  const classroom = input.lifeMemories?.find(({ eventId, choiceId }) =>
    eventId === "chain-classroom-09" && choiceId === "classroom-9-active");
  if (classroom && !input.abnormal) {
    return "大学有门课发错了习题，群里传出的两版连题干都不一样。你想起高中那次外培，大家半夜转传的文件都叫最终版。你从电脑里翻出当年留下的两个版本，照着旧笔记的办法，给这次的习题标上收到的时间。助教来核对时，你把两份都发了过去，顺便带上大家卡住的那一小问。";
  }
  if (input.retired && input.retiredWeek <= 20) {
    return "大学选社团时，你没有在第一次活动后就答应留满一年。高中很早离开竞赛的经历，让你想先把具体安排问清。负责招新的同学说可以再来几次，你便把名字写在体验名单上。后来是否继续，是看过日程、做过任务之后再谈的事，这次不用在门口就把后面的时间全部许出去。";
  }
  return null;
}

function internationalParagraph(input: FutureEpilogueInput) {
  if (!input.internationalMedal || input.abnormal) return null;
  if (input.internationalMedal === "优胜奖") {
    return "国际赛回程时，你把赛场地图塞进包里，后来一直用它夹实验课的讲义。有同学借书看到背面几行字，问是不是比赛给的参考答案。你说那是队友散场后各自说的做法，记得还不全。讲义还回来时多了张纸，同学把自己理解的那个步骤画在了上面。";
  }
  return "国际赛的奖牌后来留在家里，盒子里还夹着一张赛场发的地图。第一次回家收假，你找那张纸想核对队友当时说的话，先翻出来的却是闭幕式散场时的合影。你给其中一个人发了照片，对方很久才回，说那天忘了问你，最后那笔数据到底抄在哪儿。";
}

function nationalSelectionParagraph(input: FutureEpilogueInput) {
  if (input.internationalMedal) return null;
  if (input.nationalTeamSelected === false) {
    return "有次找旧讲义，你翻到了集训队发过的实验日程。国家队名单里没有你的名字，日程上几处临时调过的时间倒还记得。后来有人问你那一阵常练什么，你从同一个夹子里抽出一张写到背面的表。拿去复印前，你看了眼纸角，原先跟同伴换台时画的号码还在。";
  }
  if (input.nationalTeamSelected === true) {
    return "清理手机文件时，你翻到了选出国家队以后发来的第一张集合表。自己的名字和另外几个人列在一起，后面有一处时间后来改过。你把旧版留了下来，文件名末尾添了一个日期。关掉以后，才想起当时那位提醒你别抄错时间的人，不知道还用不用原来的号码。";
  }
  return null;
}

export function buildFutureEpilogue(input: FutureEpilogueInput): FutureEpilogue {
  const ranked = routes
    .filter((route) => input.abnormal || !["ordinary-restart", "alternative-path"].includes(route.id))
    .map((route) => ({
      route,
      score:
        route.score(input) +
        ((hashSeed(`${input.seed}-future-${route.id}`) % 1601) - 800) / 100,
    }))
    .sort((a, b) => b.score - a.score);
  const forcedAbnormal = input.abnormal
    ? routes.find((route) =>
        input.abnormal === "pause"
          ? route.id === "ordinary-restart"
          : route.id === "alternative-path",
      )
    : undefined;
  const pool = ranked.slice(0, 3);
  const picked =
    forcedAbnormal ??
    pool[hashSeed(`${input.seed}-future-pick`) % pool.length].route;
  const paragraphs = picked.paragraphs(input);
  const relation = relationshipParagraph(input);
  const fantasy = fantasyParagraph(input);
  if (relation) paragraphs.push(relation);
  const reunion = reunionMemory(input);
  if (reunion) paragraphs.push(reunion);
  if (fantasy) paragraphs.push(fantasy);
  paragraphs.push(...lifeMemoryParagraphs(input));
  paragraphs.push(...campusStoryEpilogue(input.lifeTags));
  paragraphs.push(...originSerialEpilogue(input.lifeTags), ...schoolSerialEpilogue(input.lifeTags ?? []));
  if (!input.abnormal && input.lifeTags?.includes("access:shared")) {
    paragraphs.push("教练说，照着你留下的跨校讲题报名办法，头一个来交题的高一学生找了半天才摸到竞赛教室。第二天他又来了，借走那页纸，在背面画了张地图，起点选在全校都找得着的地方：食堂卖烤肠的窗口。");
  } else if (!input.abnormal && input.lifeTags?.includes("access:tried")) {
    paragraphs.push("跨校讲题那回，你把题留给了自己。后来每想到一种问法，你就在旁边记下日期，头几行连星期几都写得清清楚楚，最后一行只写了六个字：「等水开的时候。」");
  }
  const oldQuestion = !input.abnormal && whyMemory(input.lifeTags ?? []);
  if (oldQuestion) paragraphs.push(oldQuestion);
  const ink = inkEpilogue(input.lifeTags ?? []);
  if (ink) paragraphs.push(ink);
  paragraphs.push(...confidantEpilogue(input.lifeTags));
  paragraphs.push(...returnStoryEpilogue(input.lifeTags ?? []), ...classmateStoryEpilogue(input.lifeTags ?? []));
  const commute = strayMemory(input.lifeTags ?? []) || realTraitMemory(input.lifeTags ?? []) || challengeEpilogue(input.lifeTags ?? []);
  if (commute) paragraphs.push(commute);
  if (input.lifeTags?.includes("预订光荣榜")) {
    paragraphs.push("后来有人把母校的新大门拍给你看。你把照片放大，往左挪，挪到头也没找到当年订好位置的那块宣传栏。拍照的人问你找什么。你说，花坛。");
  } else if (input.lifeTags?.includes("一起下楼买饼")) {
    paragraphs.push("同桌有回打电话，报了一串数，你问这回是名次还是饭卡余额。电话那头笑了好久，说你倒是记点有用的，这是快递取件码。");
  } else if (input.lifeTags?.includes("揭下半个姓")) {
    paragraphs.push("学弟后来给你发来一张照片。两排旧名字贴在竞赛教室的门背后，你那个姓歪得很。他说胶带换过几回了，照旧样贴的。");
  }
  const laterStudy = laterStudyParagraph(input);
  if (laterStudy) paragraphs.push(laterStudy);
  const international = internationalParagraph(input);
  if (international) paragraphs.push(international);
  const selection = nationalSelectionParagraph(input);
  if (selection) paragraphs.push(selection);
  if (input.abnormal === "pause") {
    paragraphs.push("又过了些时候，班主任换了办公室。你找旧号码核对一份记录，电话是个不认识的老师接的，他帮你转到了原来那间屋。班主任上来还是先问吃了没，说完才找资料。隔着电话你听见有人催他开会，就和他约了一个下周不赶时间的中午。");
  } else if (input.abnormal === "withdrawal") {
    paragraphs.push("一次报名表上有一格要填离开原学校的日期，你从袋里找出回执，核了半天才确定不是自己记的那天。表交出去后，工作人员问纸要不要带走，你又折好拿回家。过些日子领新课的资料，封面有块能写名字的白地，你先在那儿试了试新笔。");
  } else {
    paragraphs.push(
      "后来整理住处，高中资料被装进不同的纸箱，有些寄给需要的人，有些继续留着。偶尔有人问起竞赛，你会先确认对方想听考试，还是想听那几年怎么过。讲到一半也可能被晚饭或电话打断，剩下的话等下次见面再说，桌上已经有明天要处理的新事情。",
      `${input.name}这个名字后来又出现在课表、工作文件和朋友的通讯录里。有人认识你的高中经历，有人只知道你现在做的事。那一箱旧资料还在，想翻的时候找得到，忙起来也可以很久不打开。`,
    );
  }
  return {
    routeId: picked.id,
    title: picked.title,
    subtitle: picked.subtitle,
    paragraphs,
  };
}

export function futureRouteCount() {
  return routes.length;
}
