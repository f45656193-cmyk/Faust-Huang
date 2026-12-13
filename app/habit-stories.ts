import type { GameEvent } from "./game-data.ts";
import type { Temperament } from "./temperament.ts";

type Chapter = Pick<GameEvent, "body" | "title" | "choices"> & { when: string };
const chapters: Record<string, Chapter> = {
  margin: {
    title: "草稿纸右上角",
    when: "开学后，已经做过几回练习题",
    body: [
      "你们那间教室有两只钟。前门上头那只快七分钟，后门上头那只走得准。教练每次掐时间都看后面，坐在底下的人要看一眼，非得把脖子扭断不可。",
      "今天他出去听课，临走说卷子自己做，时间自己记。做到第三页，前边的钟停了。秒针卡在八上头，哒，哒，哒，一次都没迈过去。后桌拿笔捅你：「你记的几点开始？」",
    ],
    choices: [
      { id: "habit-clock", title: "往前算七分钟", preview: "",
        result: "「你有病吧，白扔七分钟。」后桌又捅了你一下。你已经把到点的时间写在草稿纸上了。最后一页还有一整面，扫到眼熟的就往下填。铃一响，你俩举起来一比，最后八个空填得一模一样。后桌说他掷的橡皮。", effects: { problemSpeed: 2.2, san: -1, tags: ["早交七分钟"] } },
      { id: "habit-pencil", title: "「先把这道看完。」", preview: "",
        result: "题干里的「各」字被订书钉压住一半。你把钉脚掰开，果然，白算了两大行。后桌凑上来骂了一句，拿你的铅笔在他那份上也圈了个圈。下课后你们俩在教室里补最后一面，食堂今天有鸡排，谁都没提。", effects: { reasoning: 1.3, san: -0.5, tags: ["订书钉底下的字"] } },
      { id: "habit-swap", title: "「咱俩对一下？」", preview: "",
        result: "后桌把自己的卷子倒着推过来。你们刚好卡在不同的两道上，讲的时候都很有耐心，轮到自己听就不停地说「懂了懂了」。有人来关灯，你犹豫了好久，还是指着第三行说，从这儿起，再来一遍吧。", effects: { peerFavor: 1, reasoning: 0.7, tags: ["从第三行再来"] } },
    ],
  },
  late: {
    title: "晚饭单",
    when: "平日习惯和人结伴，最近在学校里有些累",
    body: [
      "平时你一下课就挨桌问吃不吃饭。今天实在困，趴在胳膊上睡着了。再抬头，整层楼的人都走光了，远处食堂的窗玻璃一扇一扇亮起来。",
      "手心粘着一张从英语本上撕下来的纸。一列是名字，一列是要带的饭，最后一行写着你的名字，后面空着。门口探进来一个脑袋：「醒了？还差你一个。」",
    ],
    choices: [
      { id: "habit-together", title: "「等等我。」", preview: "",
        result: "你们去晚了。窗口只剩豆皮，不知道谁出的馊主意，六份全要，阿姨索性把不锈钢盆递出来让你们端走。回去的路上对方忽然问你这几天怎么了。你说你也不知道。盆太烫，换了只手，那句话又说了一遍。", effects: { san: 1.2, peerFavor: 1.2, tags: ["端回一盆豆皮"] } },
      { id: "habit-alone", title: "「我一会儿去。」", preview: "",
        result: "纸条从窗缝里递出去。你在位子上又坐了十分钟，听清洁工把铁簸箕从走廊这头一路拖到那头。去食堂时碰见他们端着饭回来，你主动挥了挥手。饭点快过了，阿姨从底下捞出半勺肉给你。", effects: { san: 2.4, tags: ["一个人的饭点"] } },
    ],
  },
  steps: {
    title: "锅炉房后边",
    when: "习惯独处，最近在学校里有些累",
    body: [
      "锅炉房后边有一截水泥台阶，通到一面堵死的墙。傍晚六点以后，宿舍楼替它挡太阳，你常来坐着吃饭。盛汤的塑料袋就挂在墙缝里露出来的那截铁丝上。",
      "今天铁丝上已经挂了一袋汤。底下那人把饭盒搁到膝盖上，挪出半级台阶。你认识他，隔壁班的，平时两个人在楼梯上碰见，总得有一个先低头看鞋。",
    ],
    choices: [
      { id: "habit-together", title: "「挤挤。」", preview: "",
        result: "两双筷子碰了一下。你们各自报了菜价，发现同样的菜他少花五毛。吃完饭，他带你绕到食堂背面，从一扇小气窗指给你看：「就那个，戴花袖套那个。明天跟我排她的队。」", effects: { social: 1.5, san: 1, tags: ["戴花袖套的阿姨"] } },
      { id: "habit-alone", title: "到楼后去吃", preview: "",
        result: "你走了半圈也没找着能坐的地方，最后在一辆锁住的三轮车上吃完了。有人从楼上喊你的名字，你仰起头，四层楼的衣服都在滴水。那人喊了好几遍，你一声没应，筷子从头到尾没停。", effects: { san: 2, social: -0.4, tags: ["三轮车上的晚饭"] } },
    ],
  },
  call: {
    title: "还差几分钟",
    when: "最近竞赛成绩起伏，临考时容易紧张",
    body: [
      "晚自习前，有人排着队往家里打电话。前面一个男生握着话筒背单词，背完一页，又倒回去背。轮到你，电话那头一接通就说：「还差几分钟就到家了，买菜呢。」",
      "旁边有个卖鱼的在吆喝。你忽然很想回去，拎一条鱼，从菜场南门走回家，书包都不用带。那头又问了一遍，最近考得怎么样？",
    ],
    choices: [
      { id: "habit-open", title: "「我有点怕。」", preview: "",
        result: "卖鱼的问杀不杀。那头先喊了一声「杀」，又赶紧喊「等下」，过了好久才问你怕什么。你把刚才在队伍里想好的话说完。再想起那条鱼，电话已经断了。你在话筒旁边靠了一会儿，给下一个人让开地方。", effects: { san: 1.5, familySupport: 0.6, tags: ["菜场的电话"] } },
      { id: "habit-bet", title: "「下次等我报喜。」", preview: "",
        result: "「那买条大的？」你说成。挂完才想起离下回考试还有一阵，鱼总不能一直养在洗脸盆里。你把下次想考的名次写在英语书的封皮背面，用拇指蹭了两下，蓝墨水在指纹沟里待了好几天。", effects: { mindset: 1.4, san: -1, tags: ["英语书背面的数"] } },
    ],
  },
};

export function habitCatalog(): GameEvent[] {
  return Object.entries(chapters).map(([key, { when, ...scene }], order) => ({
    ...scene, id: "habit-" + key, phase: "weekly", label: "课间", visualNovel: true,
    archive: { category: "常规校园", group: "日常习惯", order, timingNote: when },
    trigger: { earliestWeek: 10, latestWeek: 100 }, concealConsequences: true, inspiration: "原创",
  }));
}

export function habitStory(input: {
  week: number; resolved: readonly string[]; t: Temperament; drills: number;
  san: number; recentMiss: number; roll: number;
}) {
  const { week, resolved, t, drills, san, recentMiss, roll } = input;
  if (week < 10 || week > 100 || roll >= 0.24) return null;
  const meals = !resolved.some(id => id === "habit-late" || id === "habit-steps");
  const eligible = {
    margin: drills >= 3,
    late: meals && san <= 68 && t.company >= 0.56,
    steps: meals && san <= 68 && t.company < 0.44,
    call: recentMiss > 0 && week > recentMiss && week <= recentMiss + 5 && t.sensitivity >= 0.5,
  };
  return habitCatalog().find(e => !resolved.includes(e.id) && eligible[e.id.slice(6) as keyof typeof eligible]) ?? null;
}
