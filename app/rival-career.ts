import { competitionDraw } from "./competition-sampling.ts";
import { turningPoint, turningPointCatalog, type RivalHistory } from "./rival-turning-points.ts";
import type { GameChoice, GameEvent, Rival } from "./game-data.ts";
import type { RelationshipCandidate } from "./relationship-content.ts";

type Personality = RelationshipCandidate["personalityKey"];
type Path = "academics" | "return" | "specialist" | "lab" | "breadth";
const updates = {
  academics: {
    competitive: "退队后盯上了数学单科榜，每回发卷子都要去看。",
    playful: "回班补文化课去了。现在中午能在学校广播里听见这个声音。",
    reserved: "把书搬回原班了。早上还是来得很早，坐在后门边背单词。",
    warm: "退了竞赛，最近和新同桌一起吃饭，还是坐靠柱子的那一桌。",
    curious: "回班上课去了，借书卡上最新的一本还是鸟类图鉴。",
  },
  pause: {
    competitive: "把晚课停了，周末只领卷子，不等别人对答案。",
    playful: "说是回班补两个月数学，周末领卷子还来找人打球。",
    reserved: "最近只来取讲义。平常坐的那张桌子，抽屉还没清。",
    warm: "和教练请了几周假，暂时回班跟同桌补课。",
    curious: "晚自习留在班里追物理进度，偶尔来队里听一道题。",
  },
  resuming: {
    competitive: "又回来上晚课了，第一件事是要一套没写过的卷子。",
    playful: "重新来上课，发现连队里发卷子的群都换了。",
    reserved: "晚上又坐回了那张桌子，按日期补之前没做的题。",
    warm: "已经销了假，午休常找队友补前阵子没听的课。",
    curious: "回来补课，刚听了两节就攒了整页的问题。",
  },
  return: {
    competitive: "追上了队里的进度，现在做卷子连检查要几分钟都记。",
    playful: "欠的卷子做完了。最近晚课间又有人张罗下楼打球了。",
    reserved: "缺课时攒的那摞空卷子已经订正完，和新讲义分开放着。",
    warm: "补完了缺的课，最近轮到给请假的队友留笔记。",
    curious: "晚课跟上了，课间还在跟教练争旧卷子上的一道判断。",
  },
  lab: {
    competitive: "开始加练实验了，桌角贴着自己每次做完的用时。",
    playful: "多排了半天实验课，最近常穿着白大褂来催别人交卷。",
    reserved: "常在实验室留到关灯前。切片盒上的标签全叫纸遮了。",
    warm: "每周和人搭伴加练实验，两个人轮着收拾最后一张桌子。",
    curious: "把一节刷题课换成了实验课，最近总追着老师借旧切片。",
  },
  breadth: {
    competitive: "和队友约好了专挑弱项互相考，输的人擦黑板。",
    playful: "把不熟的名词做成了猜词卡，午休总能凑齐一桌人。",
    reserved: "把最熟的课本收进柜子，腾出地方摊开两门弱科的错题。",
    warm: "最近在和队友换着讲题，碰上不熟的题还会多备一份。",
    curious: "借了队友的笔记，专翻以前跳过去没学的几章。",
  },
};
type LeagueAttempt = {
  attemptNumber: number;
  examWeek: number;
  finalRank?: number;
  enteredTeam?: boolean;
  teamPlaces: number;
  firstPrizeEnd: number;
  namedResults?: readonly { rivalId: string; rank: number; enteredTeam?: boolean }[];
};

export type RivalCareer = {
  rivalId: string;
  firstTeam: boolean;
  personality: Personality;
  path: Path;
  startWeek: number;
  retiredWeek?: number;
  summary: string;
  specialty: Rival["specialty"];
  levelDelta: number;
  previousLevelDelta: number;
  moduleDelta: Record<Rival["specialty"], number>;
  experimentDelta: number;
};

function draw(key: string) {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  return competitionDraw(hash);
}

// Weeks 29–31 lie inside both possible winter breaks (28–31 or 29–32). Use the
// same curve for the card, its three-week trend and the actual mock/league
// inputs. It is independent of whether the player ever meets this student.
export function rivalWinterDelta(rival: Rival, seed: string, week: number) {
  if (rival.scope !== "school-peer" || rival.gradeRelation !== "同届" || week < 29) return 0;
  const roll = draw(seed + "-winter-turn-" + rival.id);
  const change = roll < 0.15 ? 3 + roll * 16 : roll >= 0.85 ? -3 - (roll - 0.85) * 16 : 0;
  // An intensive month or a month away from the books leaves a smaller
  // difference once the others have had time to catch up.
  return change * Math.min(1, (week - 28) / 3) * Math.exp(-Math.max(0, week - 33) / 17);
}

// Percentage points, before answering. Disposition persists across seasons;
// recent form drifts over several weeks, the final draw is per sitting.
export function rivalComposure(rival: Rival, seed: string, week: number, career?: RivalCareer) {
  const key = `${seed}-nerves-${rival.id}`;
  const term = Math.floor(week / 6);
  const phase = (week - term * 6) / 6;
  const recent = (1 - phase) * draw(key + "-form-" + term) + phase * draw(key + "-form-" + (term + 1));
  const day = draw(key + "-day-" + week) - 0.5;
  const reaction = 0.7 + 0.6 * draw(key + "-reaction");
  const individual = 0.85 * (draw(key + "-disposition") - 0.5);
  let drift = 0;
  if (career && career.rivalId === rival.id && week >= career.startWeek) {
    drift = (draw(key + "-confidence-" + career.path) - 0.5) * (career.firstTeam ? 0.9 : 0.6);
    // Catching up already changes subject knowledge. It can settle nerves a
    // little, but some students still get anxious on their first paper back.
    if (career.path === "return") drift += 0.12 * Math.tanh(career.levelDelta / 4);
  }
  return individual + drift + 1.2 * (recent - 0.5) + 1.7 * day * reaction;
}

// A student's decisions survive reloads. Only their own published result is
// evidence; whether the player knows them or has qualified is immaterial.
export function rivalCareer(
  rival: Rival,
  seed: string,
  week: number,
  personality: Personality,
  firstAttempt?: LeagueAttempt,
  retiredWeek?: number,
): RivalCareer | undefined {
  if (rival.gradeRelation !== "同届" || rival.scope === "national" ||
    firstAttempt?.attemptNumber !== 1 || !firstAttempt.finalRank ||
    ![firstAttempt.examWeek, firstAttempt.finalRank, firstAttempt.firstPrizeEnd, firstAttempt.teamPlaces]
      .every(value => Number.isInteger(value) && value > 0)) return;

  const key = `${seed}-rival-career-${rival.id}`;
  // August's national competition is still part of the first season.
  const startWeek = firstAttempt.examWeek + 16 + Math.floor(3 * draw(key + "-start"));
  if (week < startWeek || (retiredWeek !== undefined && retiredWeek <= week)) return;
  const result = firstAttempt.namedResults?.find(row => row.rivalId === rival.id);
  if (!result || !Number.isInteger(result.rank) || result.rank < 1) return;

  const { teamPlaces, firstPrizeEnd } = firstAttempt;
  // A tied rank does not guarantee the last seat. Older saves only have ranks.
  const qualified = result.enteredTeam ?? result.rank <= teamPlaces;
  const gap = Math.max(0, result.rank - teamPlaces) / Math.max(1, firstPrizeEnd - teamPlaces);
  const exit = (qualified ? 0.018 : 0.055 + 0.22 * gap / (1 + gap)) *
    ({ competitive: 0.65, reserved: 1.1, playful: 1.25, warm: 1.15, curious: 0.8 })[personality];
  const comeback = (qualified ? 0.06 : 0.18 + 0.12 / (1 + gap)) *
    ({ competitive: 1.4, reserved: 0.9, playful: 1.2, warm: 0.8, curious: 0.7 })[personality];
  const practical = (qualified ? 0.49 : 0.12) * (personality === "curious" ? 1.3 : 1);
  const focus = ({ competitive: 0.4, reserved: 0.7, playful: 0.5, warm: 0.3, curious: 0.75 })[personality];
  const roll = draw(key + "-choice");
  const path: Path = roll < exit ? "academics" : roll < exit + comeback ? "return" :
    roll < exit + comeback + practical ? "lab" : draw(key + "-focus") < focus ? "specialist" : "breadth";
  const { specialty } = rival;
  const base = { rivalId: rival.id, firstTeam: qualified, personality, path, startWeek, specialty,
    moduleDelta: { module1: 0, module2: 0, module3: 0, module4: 0 },
    levelDelta: 0, previousLevelDelta: 0, experimentDelta: 0 };
  const elapsed = week - startWeek;
  const past = Math.max(0, elapsed - 3);
  const pace = draw(key + "-pace");
  const progressAt = (t: number) => (1 - Math.exp(-t / 18)) * (0.8 + 0.4 * pace);
  const progress = progressAt(elapsed);

  if (path === "academics") return { ...base, retiredWeek: startWeek, summary: updates.academics[personality] };
  if (path === "return") {
    const pause = 7 + Math.floor(draw(key + "-pause") * 5);
    const training = Math.max(0, elapsed - pause);
    const recovery = (t: number) => -0.57 * Math.min(t, pause) +
      (9 + 5 * pace) * (1 - Math.exp(-Math.max(0, t - pause) / 18));
    return { ...base, levelDelta: recovery(elapsed), previousLevelDelta: recovery(past),
      experimentDelta: 0 - 2 * progress,
      summary: updates[elapsed < pause ? "pause" : training < 6 ? "resuming" : "return"][personality] };
  }
  if (path === "lab") return { ...base, levelDelta: 0 - 2.5 * progress, previousLevelDelta: 0 - 2.5 * progressAt(past),
    experimentDelta: 7.5 * progress, summary: updates.lab[personality] };

  // Training hours move between subjects. Keep the sum of the reallocations
  // zero, so specialising doesn't also buy a free overall score increase.
  const other = path === "specialist" ? 0 - 2.5 * progress : 2 * progress;
  const moduleDelta = { module1: other, module2: other, module3: other, module4: other };
  moduleDelta[specialty] = 0 - 3 * other;
  const concentration = {
    module1: "借了一摞细胞生物学的书，最近连午休都在翻图。",
    module2: "又找来两本动植物图鉴，书包快拉不上了。",
    module3: "最近迷上了动物行为，午饭后常去操场边看鸟。",
    module4: "在收集往年的遗传题，连别人算错的草稿也要。",
  };
  const growth = path === "specialist" ? 0.5 : 2;
  return { ...base, moduleDelta, levelDelta: growth * progress, previousLevelDelta: growth * progressAt(past),
    experimentDelta: 0 - 1.5 * progress,
    summary: path === "specialist" ? concentration[specialty] : updates.breadth[personality] };
}

type Story = {
  key: string;
  title: string;
  body: string[];
  choices: Omit<GameChoice, "preview">[];
};
type Scene = Story & { personality: Personality; path: Path; specialty?: Rival["specialty"] };
type RivalContact = { rival: Rival; name: string; career?: RivalCareer; retiredWeek?: number };

// Each vignette belongs to a particular decision and temperament. Other
// students can make the same decision without inheriting this conversation.
const scenes: Scene[] = [
  {
    key: "rank-slip", personality: "competitive", path: "academics", title: "年级榜",
    body: [
      "教学楼门口新贴了张数学单科榜。{NPC}挤到最前面，顺着红纸往下找，找到自己的名字，又从头数了一遍。",
      "「哎，你来一下。前面两个同分的，算一个人还是两个？」",
      "退队那天，教练问以后还看不看联赛的榜，{NPC}说再也不看了。倒是没说别的榜。",
    ],
    choices: [
      { id: "count", title: "「你想排第几？」",
        result: "「想排第一。问你话呢。」你们各数了一遍，差一个人。争到最后才发现红纸边上有一道折痕，摊平又多出一行。那人考得还比{NPC}高。你俩看着那个名字，谁也没忍住。",
        effects: { peerFavor: 1, san: 1 } },
      { id: "paper", title: "借来卷子看看",
        result: "你蹲在窗台边算最后一道大题。算到第二问，{NPC}伸过手想指，你说别吵。铃打了两遍才算出来。卷子还回去时，旁边多了两行铅笔字，{NPC}看了一会儿，说你这办法省了半张纸。",
        effects: { academics: 1.5, san: -0.5 } },
    ],
  },
  {
    key: "commentary", personality: "playful", path: "academics", title: "今日失物招领",
    body: [
      "午饭吃到一半，广播里念起失物招领。「一件白大褂，左边口袋有半包山楂片，已经不能吃了。请失主下次把口袋掏干净再送洗。」",
      "食堂里笑了一片。你听出是{NPC}的声音。自从退了队，空出来的中午都归了广播站。",
      "走出食堂，手机上多了一张白大褂领口的照片。上面歪歪扭扭写着你的姓，后面画了一只猪。",
    ],
    choices: [
      { id: "reply", title: "「那只猪是你画的吧」",
        result: "「你有证据吗？」你翻出去年队里发衣服的照片，放大，圈住那只握着记号笔的手。对面正在输入了半天，发来一条语音。「下面为您播送一则更正声明。」背景里有人在抢话筒，喊你疯了这回真开着呢。",
        effects: { san: 1.5 } },
      { id: "visit", title: "去广播站领衣服",
        result: "你上去的时候，{NPC}正跪在转椅上往墙上钉值班表。窗台上摊着数学卷，压着半包新买的山楂片。「赔你的。」你接过来吃了一片，酸得眯起眼睛。门外有人叫站长，{NPC}应了一声。你还以为会是别人。",
        effects: { peerFavor: 1, social: 0.5 } },
    ],
  },
  {
    key: "key-ring", personality: "reserved", path: "academics", title: "多配的那把",
    body: [
      "晚自习下课，{NPC}在楼梯拐角等你，说有把竞赛教室的钥匙忘了还。",
      "你说教练今天没来。{NPC}说知道，来找你的。",
      "钥匙圈上还挂着一枚小铁牌，背面用圆规刻了个「早」。以前来开门的人里，数{NPC}最早，你偶尔能赶上第二。",
    ],
    choices: [
      { id: "keep", title: "把钥匙穿进自己的钥匙圈",
        result: "铁圈太紧，指甲都掰疼了。{NPC}拿过来，借着楼道的灯，用一把尺子帮你撬开。第二天你想起这回事，提早了十分钟出门。走到教室门口，地上蹲着个背书包的学弟，问你怎么才来。",
        effects: { coachFavor: 1, san: -0.5 } },
      { id: "tag", title: "「牌子你留着吧」",
        result: "「字刻歪了。」{NPC}把铁牌翻来覆去看了看，还是拆下来，穿到了校卡的挂绳上。你们顺着楼梯往下走。走到一楼，空荡荡的楼道里听得见那块小铁牌一下下磕在塑料卡套上。",
        effects: { peerFavor: 1, mindset: 0.5 } },
    ],
  },
  {
    key: "lunch", personality: "warm", path: "academics", title: "靠柱子的老位置",
    body: [
      "你把餐盘放下，对面那张椅子上有一包纸巾。等了一会儿，{NPC}端着两碗汤回来，见了你又去拿了一碗。",
      "「我们班同桌，刚去排糖醋里脊了。往里坐一点？」",
      "从前这包纸总归你。竞赛课拖到食堂只剩两样菜，{NPC}也能给你占住这个位置。退队以后，你们头一回在饭点碰上。",
    ],
    choices: [
      { id: "stay", title: "挪一挪，坐下吃",
        result: "同桌把盘子往中间一推，招呼你们快吃。你刚夹了一块，{NPC}就说起去年食堂给里脊裹了三层面、你去意见簿上画剖面图的事。你纠正说只有两层。新同桌停下筷子，很认真地掰开了一块。",
        effects: { social: 1, san: 0.5 } },
      { id: "walk", title: "「我去找队里的人，汤归我了」",
        result: "你端着汤坐到另一头。吃完饭出门，{NPC}正站在树底下等你，问你们现在几点下课。你说说不准，得看教练。「那我还把纸放那儿。你来就坐，没来我拿它擦嘴。」",
        effects: { peerFavor: 1, mindset: 0.5 } },
    ],
  },
  {
    key: "library", personality: "curious", path: "academics", title: "续借",
    body: [
      "图书馆的人托你带句话，生竞队借走那本鸟类图鉴该还了。翻借阅登记，最后一栏写着{NPC}。",
      "人倒好找。你去班门口一招手，{NPC}就抱着图鉴出来了，里头还夹着数学作业。",
      "「我退队的时候问过，借书证还能用。你能不能帮我问问，续借怎么算？后操场来了两只鸟，我才认出一只。」",
    ],
    choices: [
      { id: "birds", title: "先去看看那两只鸟",
        result: "后操场只有一群跑圈的人。{NPC}领你绕到看台底下，指着横梁上两团毛。你俩轮流踮脚，争那道白纹到底长在眼睛上边还是下边。跑圈的班级都散了，两团毛还在原处。你们约好明天带望远镜。",
        effects: { san: 1, peerFavor: 0.5 } },
      { id: "library", title: "一起去图书馆",
        result: "管理员戴上眼镜，翻到书后面，指了指学校的章。你们这才看见底下印着一行小字，非竞赛队学生也可借阅。{NPC}趴在柜台上，把借书单位从生竞队涂成了自己的班级。笔尖在纸上停了一会儿，又问能不能再借一本。",
        effects: { social: 0.5, mindset: 1 } },
    ],
  },
  {
    key: "watch", personality: "competitive", path: "return", title: "借我块表",
    body: [
      "开学那阵，{NPC}只在周末来拿卷子，领了就走。最近又回来了。今天刚坐下就伸手问你借表，说想看看一套题到底要做多久。",
      "你指了指墙上的钟。",
      "「那个慢五分钟。」",
      "「你算用时，慢五分钟有什么关系？」",
      "{NPC}把卷子翻了个面。「我不想做完了还要抬头看，别人都走光了。」",
    ],
    choices: [
      { id: "lend", title: "把表摘下来",
        result: "表还回来的时候，表带上多了个新折痕。{NPC}报了用时，你没听清，又问了一遍。「算了，下次快一点再告诉你。」晚上你翻卷子，末页的空白处写着一行小字，连秒都记下来了。",
        effects: { peerFavor: 1, mindset: 0.5 } },
      { id: "race", title: "「咱俩一块儿计时」",
        result: "你先做完，正要起身，{NPC}头也没抬，伸手拽住了你的衣角。你只好坐下，又检查了一遍。等旁边传来一声「好了」，你已经改了三个选项。对完答案，改对一个，改错两个。",
        effects: { problemSpeed: 0.6, san: -1 } },
    ],
  },
  {
    key: "old-password", personality: "playful", path: "return", title: "进群要回答问题",
    body: [
      "队里换了个发卷子的群。{NPC}补了两个月文化课，回来发现自己还在旧群，往里发了句「有人吗」，只有教练回了个问号。",
      "你把新群名片推过去。入群验证是「教练最常说的一句话」。过了半天，{NPC}把驳回申请的截图递给你看。",
      "填的是「我再讲五分钟」。驳回理由是「我什么时候说过」。",
    ],
    choices: [
      { id: "answer", title: "「你再试试这道题很简单」",
        result: "申请又被驳了。这次教练从讲台上探出头来，问后排两个笑得那么开心的能不能上来把这道简单题讲一下。你们在黑板上写到一半，下课铃响了。教练接过粉笔，说大家等一下，我再讲五分钟。",
        effects: { san: 1.5, reasoning: 0.2 } },
      { id: "invite", title: "帮忙找群主拉人",
        result: "群主就是教练。你去讲台边说明来意，教练翻了翻申请记录，说这个答案已经收到了七回，能不能想点新的。等{NPC}进群，你发现上个月发的卷子已经有人全部打好包，文件名叫《我再讲五分钟》。",
        effects: { social: 0.5, peerFavor: 1 } },
    ],
  },
  {
    key: "spare-copy", personality: "warm", path: "breadth", title: "这回轮到你讲",
    body: [
      "这学期{NPC}在队里找人换着讲题。今天轮到你，摊开那张卷子才发现，要讲的是你上回听了半节课也没懂的那道。",
      "「要不，咱俩换一道？」",
      "你刚把话说完，{NPC}从书包里拿出另一张纸。上面连题号都替你写好了。你有点过意不去，问是不是早就猜到你不会。",
      "「我怕我听不懂。上一回人家给我讲了三遍，我到第三遍就没敢再问了。」",
    ],
    choices: [
      { id: "try", title: "从第一处看不懂的地方讲起",
        result: "你把自己的疑问圈出来。{NPC}说这一步倒会，拿过笔，往下推了两行，又把笔还给你。半张草稿纸写满，两个人恰好卡在同一行。晚饭时你俩端着盘子去堵教练，这回总算有人问了第四遍。",
        effects: { reasoning: 0.6, san: -0.5 } },
      { id: "swap", title: "翻到备用的那道",
        result: "备用题你会，讲起来也快。剩下的时间，{NPC}教你把图上的字用空白纸条盖住，轮流猜是哪一段。你连错三次，第四次总算对了。揭开纸条，底下另有一行小字，写着「这里我也老记反」。",
        effects: { peerFavor: 1, mindset: 0.5 } },
    ],
  },
  {
    key: "blind-slide", personality: "reserved", path: "lab", title: "别出声",
    body: [
      "实验室只剩靠窗那盏灯还开着。你进去还东西，{NPC}把食指竖在嘴边，指给你看桌上一排用白纸包住标签的切片。",
      "你抽出一张，刚撕开纸角，椅子就往后退了半尺。",
      "「你看。别念。」",
      "练了几个星期，盒子里的片子按顺序都能背出来了。今天{NPC}想请人重新排一遍。",
    ],
    choices: [
      { id: "shuffle", title: "打乱了再放回去",
        result: "你打乱了两遍，{NPC}却连镜头都没看，直接挑出了要找的那张。你正想问，眼前递来一块玻片。靠边的位置，贴标签的人留了个蓝墨水指印。于是你们又去找老师，借了隔壁柜子里的一盒。",
        effects: { peerFavor: 1, reasoning: 0.3 } },
      { id: "join", title: "「给我也留几张」",
        result: "你俩背对背，各自在纸上写答案。轮到最后一张，身后的椅子响了几回。交换答案时，你看见对方画了个很小的问号。你那张纸上同一个位置，原先写了四个字，擦完还剩一个「疑」。",
        effects: { experiment: 0.6, san: -0.5 } },
    ],
  },
  {
    key: "margin", personality: "curious", path: "specialist", title: "图外面还有什么",
    body: [
      "「这半张去哪儿了？」",
      "{NPC}最近在追一篇旧论文，追到了城里大学的图书馆。复印回来的原图比讲义上宽出一截。讲义上只有一个小写的 a，跟它配对的 b 在你们的卷子上消失了整整一年。",
      "你问右半张考不考。{NPC}把纸往回一折，又翻开。「我就想知道，出题的人看见这半张没有。」",
    ],
    choices: [
      { id: "read", title: "找来卷子，再做一次",
        result: "你遮住右半张，选了跟去年一样的答案。再把纸展开，怎么看都有另一种解释。{NPC}正要开口，你抢在前面把理由说了。对面那支笔在桌上敲了两下。「我想的是第三种。」",
        effects: { reasoning: 0.6, san: -0.5 } },
      { id: "ask", title: "去问问当年是谁裁的",
        result: "教练从电脑里翻出当年的文件，右半张好端端地躺在第二页。再往下翻，整份讲义只有这页是横版。{NPC}盯了好半天，问老师能不能把后面那几份也发来看看。你凑近屏幕，还真有一页只剩下个 b。",
        effects: { social: 0.5, peerFavor: 1 } },
    ],
  },
  {
    key: "ruler", personality: "reserved", path: "specialist", specialty: "module4", title: "压在尺子下的字",
    body: [
      "一把长尺子横在你桌上。尺子底下压着一张遗传题的草稿，写到半截断了。你抬头看，{NPC}又拿出一张。",
      "「这两张都是你写的。你怎么从这里跳到这里的？」",
      "最近{NPC}在收集遗传题的各种解法。你认出了自己写得东倒西歪的字，也想起来那天为什么写得那么急。那天食堂有炸鸡腿。",
    ],
    choices: [
      { id: "retrace", title: "「等我想一下」",
        result: "你从头算了两遍，两遍的答案都和纸上不一样。快到饭点时，{NPC}用尺子比着两页草稿的边缘，往中间一合。透过窗外的光，你看见背面还有一行铅笔字。那行才是你最后交上去的答案。",
        effects: { reasoning: 0.5, san: -0.5 } },
      { id: "forget", title: "「当时赶着吃饭，猜的」",
        result: "你担心这张草稿要进废纸篓，伸手去拿。{NPC}没松手，低头在那一步旁边端端正正补了两个字，猜的。后面另起一行，写了自己的解法。你第一次看见有人把你的瞎猜抄进笔记里。",
        effects: { mindset: 0.5, peerFavor: 1 } },
    ],
  },
  {
    key: "scorekeeper", personality: "competitive", path: "breadth", title: "输一把擦一天黑板",
    body: [
      "竞赛教室门背后贴了张值日表，从周一到周五全是{NPC}。你问是不是又跟谁打赌了。",
      "「互相出题，输的擦黑板。」{NPC}从水池里捞出一条抹布，「我说了不准出我擅长的。谁知道他们下手这么重。」",
      "今天的题还没出。讲台上排着几张折好的纸条，留了个空给你。",
    ],
    choices: [
      { id: "challenge", title: "写上自己错得最多的那道",
        result: "纸条展开，{NPC}念到一半就报出了答案，连你准备追问的那一小问也答了。你拿过抹布，听见背后有人说这道上周出过。你回头问怎么不早说。几个人笑得直拍桌子，指着擦得最干净的那一块说，上周就写在这儿。",
        effects: { reasoning: 0.4, peerFavor: 0.5 } },
      { id: "reverse", title: "「你来出，我答」",
        result: "「先说好，我出拿手的。」你答错了，认命地爬上凳子擦黑板。擦到顶上，粉笔灰落了满头。{NPC}去水池洗了条干净抹布回来，一人擦一半。那张表上星期五的位置，总算挤进了你的名字。",
        effects: { peerFavor: 1, san: 0.5 } },
    ],
  },
  {
    key: "postcard", personality: "playful", path: "specialist", specialty: "module2", title: "校园植物挂牌处",
    body: [
      "食堂旁那排树上挂起了新牌子。最靠门的一棵，牌子背面另贴了张防水的小纸条，写着「本人无毒。上学期掉下来的虫子不归本人管」。",
      "你往前走了几步，看见{NPC}踩在花坛沿上，嘴里咬着一截棉线。那两本快把书包撑破的图鉴摊在长椅上。",
      "「来得正好。这棵归你写。」",
    ],
    choices: [
      { id: "rent", title: "「南向枝杈招租，限鸟类」",
        result: "你把字写到最后一行，{NPC}说要不要再添一句，近食堂，包早饭。隔天中午去看，牌子上多了个铅笔画的鸟窝。下头有一行更小的字，问期末考试那几天能不能短租。",
        effects: { san: 1.5 } },
      { id: "identify", title: "「你先告诉我这是什么树」",
        result: "「我要是认出来了，能等到你来？」你俩捧着书绕树走了两圈。花期过了，果子还没结出来。{NPC}在正面工工整整写下「待定」，你在背面补了一句「本人也很着急」。",
        effects: { reasoning: 0.3, peerFavor: 1 } },
    ],
  },
];

const standings = {
  neighbor: {
    key: "league-1-neighbor", title: "裁掉的一行",
    body: [
      "学校公众号发了省队喜报。你把图片放大，最下面是{NPC}。再往下拉，图片跟着手指动了动，松开，又弹回去。",
      "省里那张表你早看过了。队里最后一个名额给了{NPC}，下一行是你。",
      "晚上，{NPC}发来一张照片。你们入队那天站在一块儿拍的，教练没调好焦，身后那行禁止停车倒拍得清清楚楚。",
      "「校报想要张刚入队时候的照片。我能把你也放上去吗？」",
    ],
    choices: [
      { id: "both", title: "「用吧，我这儿有张清楚的」",
        result: "你在相册里翻到那天连拍的十几张，挑出一张发过去。{NPC}说还是喜欢糊的。你问为什么。过了一会儿，照片传回来，画了个红圈。圈里，你们两个人都在笑，露出一模一样的两排牙。",
        effects: { peerFavor: 1.5, san: -0.5 } },
      { id: "crop", title: "「麻烦把我裁掉吧」",
        result: "对面回了个好。你怕这句话太生硬，又补了一句，说校报上版面不够，两个人挤在一起，脸都看不清。{NPC}发回来一张裁好的给你过目。剩下的半边画面里，肩膀上还搭着你的一只手。你没再说什么。",
        effects: { san: 1, mindset: -0.5 } },
    ],
  },
  missed: {
    key: "league-1-missed", title: "没人来取的那一份",
    body: [
      "复印店的阿姨给你打电话，说有份资料一直没人来取，封面上写着生竞队，能不能替她问一声。",
      "你点开照片，是一册省队暑训用的实验讲义。扉页的名字写了又划，认得出是{NPC}。这次名单里，{NPC}排在省队线外第一位。",
      "电话打过去，对面先问了价钱。「还好，没让她印彩的。你现在去拿吗？」",
    ],
    choices: [
      { id: "fetch", title: "「我帮你带回来」",
        result: "阿姨说钱早付过了，还送了个透明书皮。你把讲义交过去，{NPC}用指甲刮着书皮的边，问了句能不能把今年两个字揭掉。你找来一卷胶带，试了两回，揭下来一个年字。",
        effects: { peerFavor: 1, san: -0.5 } },
      { id: "walk", title: "「放学一起去？」",
        result: "放学时雨下得大，你们在复印店里躲了好久。{NPC}把书翻到最后，发现装订反了。阿姨要拆开重订，{NPC}说不用，倒过来看也行。到雨停的时候，你们已经从最后一页往前看了小半本。",
        effects: { experiment: 0.3, peerFavor: 0.5 } },
    ],
  },
  junior: {
    key: "league-2-junior", title: "叫不出口的那声恭喜",
    body: [
      "消息列表里，{NPC}还排在第一行。前几天问你省队名单在哪儿看，你把网址发了过去，顺手把那页收藏到了浏览器首页。",
      "现在名单出来了。高一的{NPC}拿了最后一个名额，你在下面一行。对面发来了一声谢谢，隔了几分钟又撤回了。",
      "你把「恭喜」打进对话框，觉得单发两个字有点冷淡，加了个感叹号。又觉得太热情。",
    ],
    choices: [
      { id: "send", title: "发出去",
        result: "「恭喜！」消息发出去，界面落了满屏的小彩带。你根本不知道这两个字还会触发这种东西。等彩带落完，{NPC}回了个谢谢。这次没撤回。",
        effects: { peerFavor: 1, san: -0.5 } },
      { id: "wait", title: "先留在草稿里",
        result: "这回你把收藏的网址删了。手机搁在一旁，去洗了个澡，回来一看，{NPC}的名字已经让好几条群消息挤了下去。旁边红色的「草稿」两个字，还在。",
        effects: { san: 1 } },
    ],
  },
  dropped: {
    key: "league-2-dropped", title: "去年那趟车",
    body: [
      "去年{NPC}进省队的时候，在群里发过一段火车过桥的视频。今年新进队的同学打听怎么去集训，往上翻出那段视频，问满屏的黑里到底有什么。",
      "你戴上耳机，听见哐当哐当的车轮声。快到末尾，有个人在很远的地方说，明年咱俩还买这两个铺。",
      "今年的名单里没有{NPC}。群里已经有人开始报车次了。",
    ],
    choices: [
      { id: "ask", title: "私下问问，去年过的哪座桥",
        result: "「我也不知道。那时候都熄灯了。」过了一会儿，{NPC}发给你一张旧车票，问能不能照着发车时间和视频的拍摄时间推算。你们对着地图查了半宿，找出三条河。没有一条能让两个人都同意。",
        effects: { peerFavor: 1.5, san: -0.5 } },
      { id: "listen", title: "再听一遍",
        result: "第二遍你听清了，上铺有人在剥橘子，问底下的要不要吃。{NPC}说要。紧跟着一阵笑，有人大喊一声接好。你把进度条往前拖了一点，想听听那瓣橘子接住了没有。",
        effects: { mindset: 0.5 } },
    ],
  },
} satisfies Record<string, Story>;

const timing: Record<Path, string> = {
  academics: "退队回班后", return: "恢复晚课后", specialist: "选定专攻方向后",
  lab: "增加实验课后", breadth: "开始补弱科后",
};
const character = { competitive: "好胜", reserved: "内敛", warm: "温和", playful: "活泼", curious: "好奇" };

function careerScene(scene: Scene | Story, name?: string): GameEvent {
  const text = (value: string) => name ? value.replaceAll("{NPC}", name) : value;
  const season = scene.key.startsWith("league-2") ? 2 : 1;
  const isCareer = "path" in scene;
  return {
    id: "rival-career-" + scene.key, phase: "weekly", label: isCareer ? "同届近况" : "放榜以后",
    title: scene.title, body: scene.body.map(text),
    textVariables: name ? { NPC: name } : undefined,
    trigger: isCareer ? { earliestWeek: 61, latestWeek: 95 }
      : { earliestWeek: season === 1 ? 48 : 100, latestWeek: season === 1 ? 70 : 109 },
    archive: { category: "人物关系", group: isCareer ? "同届的第二年" : "联赛放榜以后",
      timingNote: isCareer ? "高二在校期间 · " + character[scene.personality] + " · " + timing[scene.path] :
        "第" + season + "次联赛正式名单公布后" },
    lowSanOptional: true, visualNovel: true, concealConsequences: true, inspiration: "原创",
    choices: scene.choices.map(choice => ({ ...choice, preview: "", result: text(choice.result) })),
  };
}

export function rivalCareerCatalog(): GameEvent[] {
  const existing = [...scenes, ...Object.values(standings)].map(scene => careerScene(scene));
  return existing.concat(turningPointCatalog());
}

function afterStandings(attempt: LeagueAttempt, week: number, candidates: readonly RivalContact[], history: RivalHistory) {
  const { attemptNumber, teamPlaces, finalRank, enteredTeam, examWeek } = attempt;
  if (![1, 2].includes(attemptNumber) || !Number.isInteger(examWeek) ||
    !finalRank || !teamPlaces || typeof enteredTeam !== "boolean" ||
    week < examWeek + 4 || week > examWeek + (attemptNumber === 1 ? 24 : 10)) return null;
  const known = new Map(candidates.filter(c => c.name && week >= c.rival.revealWeek &&
    (c.retiredWeek === undefined || c.retiredWeek > week)).map(c => [c.rival.id, c]));
  const rows = (attempt.namedResults ?? []).flatMap(row => {
    const person = known.get(row.rivalId);
    return person && person.rival.scope !== "national" && typeof row.enteredTeam === "boolean" &&
      Number.isInteger(row.rank) && row.rank > 0 ? [{ ...row, ...person }] : [];
  }).sort((a, b) => a.rank - b.rank || a.rivalId.localeCompare(b.rivalId));

  if (!enteredTeam && finalRank === teamPlaces + 2) {
    const partner = rows.find(row => row.enteredTeam && row.rank <= teamPlaces &&
      history.relationships?.[row.rivalId]?.route === "dating");
    if (partner && history.personalityOf)
      return turningPoint(attemptNumber === 1 ? "league-1-partner" : "league-2-partner", partner, history.personalityOf(partner.rival));
  }

  // The final seat is an actual allocation, not a guess based on equal marks.
  if (!enteredTeam && finalRank === teamPlaces + 1) {
    const last = rows.find(row => row.enteredTeam && row.rank === teamPlaces &&
      (attemptNumber === 1 ? row.rival.scope === "school-peer" :
        row.rival.scope === "school-other" && row.rival.gradeRelation === "下届"));
    if (last && attemptNumber === 2 && history.personalityOf) {
      const personality = history.personalityOf(last.rival);
      if (history.storyTags?.includes("taught:" + last.rivalId + ":" + personality))
        return turningPoint("league-2-taught", last, personality);
    }
    if (last) return careerScene(attemptNumber === 1 ? standings.neighbor : standings.junior, last.name);
  }
  if (attemptNumber === 2) {
    const medals = history.nationalAttempts?.find(item => item.attemptNumber === 1)?.namedResults;
    for (const row of rows) {
      if (row.enteredTeam || row.rival.scope !== "school-peer" || !row.career?.firstTeam ||
          row.career.rivalId !== row.rivalId) continue;
      const previous = medals?.find(item => item.rivalId === row.rivalId);
      if (previous && Number.isInteger(previous.finalRank) && previous.finalRank > 0 &&
          ["金牌", "银牌", "铜牌"].includes(previous.medal))
        return turningPoint("league-2-medalist", row, row.career.personality, previous.medal);
    }
  }
  const missed = rows.find(row => row.rival.scope === "school-peer" && !row.enteredTeam &&
    (attemptNumber === 1 ? row.rank === teamPlaces + 1 : row.career?.firstTeam));
  if (missed) return careerScene(attemptNumber === 1 ? standings.missed : standings.dropped, missed.name);
  return null;
}

export function nextRivalCareerEvent({ week, seed, resolvedEvents, candidates, officialAttempt, ...history }: RivalHistory & {
  week: number;
  seed: string;
  resolvedEvents: readonly string[];
  candidates: readonly RivalContact[];
  officialAttempt?: LeagueAttempt;
}): GameEvent | null {
  // These scenes involve direct conversations; the public ranking stays intact.
  candidates = candidates.filter(({ rival }) => !history.relationships?.[rival.id]?.friendshipBoundary);
  if (officialAttempt && !resolvedEvents.some(id => id.startsWith("rival-career-league-" + officialAttempt.attemptNumber + "-"))) {
    const story = afterStandings(officialAttempt, week, candidates, history);
    if (story) return story;
  }
  const { springSchoolWeek: spring, personalityOf } = history;
  const alreadySeen = (group: string) => resolvedEvents.some(id => id.startsWith("rival-career-" + group + "-"));
  if (spring && personalityOf && week >= spring && week <= spring + 6) {
    const peers = candidates.filter(c => c.name && c.rival.scope === "school-peer" &&
      c.rival.gradeRelation === "同届" && week >= c.rival.revealWeek);
    const left = peers.find(c => c.retiredWeek !== undefined && c.retiredWeek >= spring - 4 && c.retiredWeek < spring);
    if (left && !alreadySeen("winter-left"))
      return turningPoint("winter-left", left, personalityOf(left.rival));
    const studying = peers.find(c => (c.retiredWeek === undefined || c.retiredWeek > week) &&
      rivalWinterDelta(c.rival, seed, spring) > 0);
    if (studying && !alreadySeen("winter-studied"))
      return turningPoint("winter-studied", studying, personalityOf(studying.rival));
  }
  if (week < 61 || week > 95) return null;
  if (personalityOf && week >= 69 && week <= 86 && !alreadySeen("mentor")) {
    const junior = candidates.find(c => c.name && c.rival.scope === "school-other" && c.rival.gradeRelation === "下届" &&
      week >= Math.max(c.rival.revealWeek, 69 + Math.floor(draw(seed + "-mentor-" + c.rival.id) * 9)) &&
      (c.retiredWeek === undefined || c.retiredWeek > week));
    if (junior) return turningPoint("mentor", junior, personalityOf(junior.rival));
  }
  const eligible = candidates.flatMap(({ rival, name, career, retiredWeek }) => {
    if (!career || rival.scope !== "school-peer" || career.rivalId !== rival.id ||
      rival.gradeRelation !== "同届" || !name || week < rival.revealWeek ||
      (career.path !== "academics" && retiredWeek !== undefined && retiredWeek <= week)) return [];
    const scene = scenes.find(item => item.path === career.path && item.personality === career.personality &&
      (!item.specialty || item.specialty === rival.specialty));
    if (!scene || resolvedEvents.includes("rival-career-" + scene.key)) return [];
    const key = seed + "-meeting-" + rival.id;
    const delay = career.path === "return" ? 12 : 2;
    const due = career.startWeek + delay + Math.floor(draw(key) * 12);
    if (week < due || week > due + 12) return [];
    return [{ scene, name, due, id: rival.id }];
  });
  const next = eligible.sort((a, b) => a.due - b.due || a.id.localeCompare(b.id))[0];
  return next ? careerScene(next.scene, next.name) : null;
}
