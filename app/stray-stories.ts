import type { GameEvent, GameEffect, GameChoice } from "./game-data.ts";
import { traitOptions, type TraitId } from "./challenge-traits.ts";

function pick(id: string, title: string, result: string, effects: GameEffect): GameChoice {
  return { id, title, result, preview: "", effects: { ...effects, tags: ["challenge-choice:" + id] } };
}
function stray(key: string, traits: TraitId[], title: string, body: string[], choices: GameChoice[]): GameEvent {
  const id = "challenge-stray-" + key;
  const label = traits.map(t => traitOptions.find(o => o.id === t)!.title).join(" × ");
  return {
    id, title, body, choices, label, phase: "weekly", visualNovel: true, concealConsequences: true,
    trigger: { earliestWeek: 10, latestWeek: 100, requiredTags: traits.map(t => "challenge:" + t) },
    archive: { category: "日常生活", group: "开局词条 · " + label, clusterKey: id, order: 3, timingNote: "正常上课，偶遇" },
  };
}

export const strayStories = [
  stray("bus", ["bus"], "儿童票", [
    "司机让你再投一块。你说上个月不就涨过一次吗。他拿下巴往后排一指，说你俩每回都这么讲。",
    "末排坐着没学竞赛的你。个头差不多，倒还留着初三暑假那头长短不齐的头发。书包摊在膝盖上，里面塞着一双钉鞋，红塑胶的碎屑一路颠一路往车厢里掉。",
    "“明天下午四乘一百，第二棒。咱俩换一天吧。”",
    "你问为什么。那人把裤腿撩起来，膝盖上好大一块青。"
  ], [
    pick("owed-swap", "把鞋给我", "接棒的手往后一伸，掌心里啪的一下。后来你常想，原来跑道那头一个人喊你的名字，你是能从一千个人里听出来的。第二天教练拿着考勤表来找你。你缺了一节自习，假条上端端正正签的是你自己的字。", { san: 6, peerFavor: 2, coachFavor: -1 }),
    pick("bus-ticket", "替那人付车费", "司机撕了一张儿童票。那人嫌丢脸，把票塞给你，拎着鞋一瘸一拐地下了车。你把晚上要交的卷子摊在膝上，填了两行，窗外响起一声发令枪。车上的人全站了起来。你也站了起来。", { academics: 3, mindset: -1 }),
  ]),
  stray("ninth", ["pact"], "第九节晚自习", [
    "值日生擦掉最后一个字，把黑板翻过来，背面已经写好了明天的作业。墙上的钟又退回七点。你从来没上过第九节晚自习，没想到还要跟明年的自己合用一张桌子。",
    "那边的胳膊肘上有道很深的印子。你忍不住去摸自己的，摸了个空。",
    "“快抄。我替你把数学写了。明天这节，借我一下。”"
  ], [
    pick("owed-ninth", "把本子推过去", "你们各自咬着一支笔，肩膀挨着肩膀，谁也没有打听成绩。第二天数学老师在班上念你的第二种解法。你低头数课表，往下数八格，倒过来数，只有七格。", { academics: 8, reasoning: 1, san: -1 }),
    pick("ninth-sleep", "你先睡会儿", "明年的你倒头就睡。你慢慢把尺子从那只胳膊底下抽出来。原来那条印子是这么来的。等你把最后一道大题空着交上去，印子已经淡得快看不见了。", { san: 3, mindset: 1, academics: -2 }),
  ]),
  stray("sunday", ["borrow"], "失物招领", [
    "门卫老蒋用一根晒衣绳把捡来的周日晾在传达室后面。小一些的只剩半天，大的拖到地上，沾了煤灰。你一眼就认出自己那个。那天下午家里包饺子，面粉蹭到了纱窗上，留了半个巴掌印。",
    "“领走要押个下午。”老蒋戴上花镜，蘸了点口水，替你一页一页翻下个礼拜。"
  ], [
    pick("owed-sunday", "就押下回自习吧", "家里人往你手里塞了一张皮，嫌你站在案板边挡光。你包得慢，锅都开了，掌心还躺着一只怎么也捏不拢的饺子。回校后你想把面粉拍干净，拍了一路。晚自习的铃一直没响。", { san: 7, familySupport: 2 }),
    pick("sunday-pin", "给我个夹子", "你踮起脚把周日往高处夹了夹。老蒋说春天风大，怕吹跑了。打那以后，每次经过传达室，你都朝里头望一眼。赶上家里吃饭，玻璃上就蒙起一层热气。", { mindset: 2, san: -1 }),
  ]),
  stray("duty", ["duty"], "试音", [
    "中午十二点整，你按下话筒的开关，全校的喇叭一齐响起咀嚼声。起先你以为是自己嘴里那口饭。咽下去，声音还在，里头夹着筷子刮饭盒的动静。",
    "楼下有人拉开窗户喊：“慢点吃！我们还没排上呢！”",
    "接班的同学说，轮到你播心里话了，别老播肚子里的。"
  ], [
    pick("duty-hungry", "“我还饿。”", "下午第一节课，你从抽屉里往外掏了七只馒头。一只包在几何试卷里，还有一只咬过一口。老师叫你起来答题，你刚说了个“设”，远处操场上的喇叭跟着说，设。", { peerFavor: 3, san: 2, mindset: -1 }),
    pick("duty-off", "切到音乐", "校歌响到第三小节，整栋楼的人同时咽了口唾沫。你关掉返听，吃完剩下那半盒饭。值班簿上，上一届的站长在同一格也写了四个字：机器正常。", { coachFavor: 1, san: -1 }),
  ]),
  stray("focus", ["focus"], "那一页", [
    "早读时你翻了一页书，还是昨天那一页。再翻，还是。图上那只蛾子被你看得烦了，收拢翅膀，露出腹部一小块从没见过的斑。",
    "你叫同桌来看。同桌说前两排也有人读到这一页，已经一个礼拜了。"
  ], [
    pick("focus-draw", "照着画下来", "你用铅笔把每个斑点都描了一遍。快下课的时候它抖了抖身子，飞到你画的那只旁边。你终于翻到下一页。纸很薄，两只蛾子隔着纸背，一直在轻轻地碰头。", { reasoning: 1.8, san: -2 }),
    pick("focus-cup", "拿杯子罩住它", "一页一页的书从杯口底下抽过去，发出洗牌的声音。等你把杯子揭开，蛾子已经走了。杯口印了一圈白粉，你想背的那一段也跟着没了。", { san: 2, mindset: -1 }),
  ]),
  stray("tide", ["tide"], "水位线", [
    "午休醒来，教室里的水涨到膝盖。大家把鞋带打了个结，挂在椅背上。前座正在捞一张往门口漂的答题卡，姓名栏里三个字泡得好大。",
    "班主任卷着裤腿走进来，在墙上去年那道水印的下方又划了一道。“这一届还行。”"
  ], [
    pick("tide-net", "帮前座捞一把", "你们用两把三角尺把答题卡夹上来。水退后它牢牢粘在讲台边，撕下来一看，背面印着你的名字。老师只好让你们分了那张卷子的分数。单数归你，双数归前座。", { peerFavor: 2, academics: -2 }),
    pick("tide-shoes", "先把鞋挂好", "水退到脚踝，你把鞋放下来，里头干干爽爽，只有一条透明的小鱼在鞋垫上打转。你用瓶盖盛着它，整整一节政治课都在猜，它是从哪年哪月的午休里游来的。", { san: 3, academics: -1 }),
  ]),
  stray("rush", ["rush"], "橡皮屑", [
    "你背过的东西夜里从耳朵里掉出来，早上一抖枕巾，扑簌簌洒一地。扫地的时候捡出半个英语单词，三个年代，还有小学时候背得滚瓜烂熟的一首诗。",
    "你拿簸箕去倒，楼道里已经排起了长队。"
  ], [
    pick("rush-poem", "把那首诗留下", "回教室的路上你试着念了两遍，到第三句，总是忘。午睡时有人在你耳朵边小声提醒，第三句是“儿童相见不相识”。你认得这个声音。那时候你的两颗门牙还没长全。", { san: 3, reasoning: -.4 }),
    pick("rush-word", "找另半个单词", "你蹲在楼梯口挑了足足十分钟。快迟到的时候，后头有人递来半截，说试试我的。居然对上了。英语听写时你把那个词写得很大，给两种笔迹各留了半行。", { academics: 4, san: -1.5 }),
  ]),
];

export function strayMemory(tags: readonly string[]) {
  const has = (id: string) => tags.includes("challenge-choice:" + id);
  if (has("owed-sunday")) return "搬家时，你从冬天的校裤里摸出一张收条，上头写着“收下午一个，欠找两刻钟”。老蒋早退休了。你把那两刻钟花在厨房里，包了三只饺子。";
  if (has("owed-swap")) return "后来你也去操场跑步。每回跑到第二棒起跑的地方，右手都会不由自主地往后伸一伸。";
  if (has("owed-ninth")) return "后来有人问你，高中晚上究竟上几节自习。你一节一节数，数到第九节，手指摸到胳膊肘上一道淡淡的印子。";
  if (has("tide-shoes")) return "你回学校去，教室刚粉刷过。新漆底下隐约有一道水线，和你记得的差不多高。";
  return "";
}
