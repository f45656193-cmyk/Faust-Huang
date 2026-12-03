import type { GameEffect, GameEvent } from "./game-data.ts";
import { monthMonday } from "./school-calendar.ts";

type Mode = "open" | "split" | "blocked";
type Choice = [id: string, title: string, result: string, effects: GameEffect];
type Story = { title: string; body: string; choices: Choice[] };

const activities = {
  sports: {
    label: "校运会", timing: "十月中下旬", order: 1,
    stories: {
      open: {
        title: "接力队还缺一个号码",
        body: "体育委员拆开装号码布的信封，发现替补那一张还在。隔壁班已经在操场上试交接棒，有人跑错了道，体育老师吹了两声哨。你们班还得有人去终点接人，顺便替下一组保管校服。体育委员拿着那张号码布，问你想跑还是想去终点等。",
        choices: [
          ["run", "把号码布别上", "别针从领口穿过去，跑第一步就扎了你一下。你接棒时比自己练过的那次晚，过弯只顾着听鞋底有没有踩线。回到看台，体育委员问你累不累，你说先把别针拿掉。他找了半天，最后从你歪出来的袖口里摸出另一枚。", { san: 2, social: 2.5, mindset: 0.5 }],
          ["finish", "去终点给大家看东西", "你在终点捧着一叠校服，最上面那件的主人冲过线又跑了好几步才停。你们坐在草坪边分一瓶常温水，后面那组发令前还有人来借发圈。等看台上的人散得差不多，你才发现那叠校服里留了自己一直找不到的那件。", { san: 3.5, social: 1.5 }],
        ],
      },
      split: {
        title: "只赶得上最后一场接力",
        body: "广播念到你们班的道次，教练在黑板角上写了收卷时间，说交了卷就可以下去。同桌替你把看台上的包挪到墙边，发来消息说接力是最后一项。你看不见操场那头的起点，只能听见有人在试麦。卷子上还留着两问，一问已经写了半页。",
        choices: [
          ["catch", "按时交卷，下去看接力", "你把那一问的草稿留在卷上，跑下楼时最后一棒刚出弯。同桌在人缝里抬手，给你指出你们班的道。名次好像念了两遍，你一遍也没听清。等大伙去抬水桶，你又想起那道没改完的题，拿手机把题号记在接力视频下面。", { san: 2.2, social: 1.8 }],
          ["redo", "留在教室把这道题订完", "操场最后一声哨响过，你正把前一行的条件移到式子里。晚上同桌给你看撞线的照片，拍到的人只剩半边。他说自己举手机时也跟着跳了一下。你看了几遍，直到有人来关窗，才把桌上那张改完的卷交给教练。", { reasoning: 1, san: -2, coachFavor: 0.8 }],
        ],
      },
      blocked: {
        title: "你的号码布留在讲台里",
        body: "班长夹着报名表来问你，还能不能跑第二棒。教练刚在门口说过，竞赛组这次不能报名，校运会两天照常训练。你们在原来的教室写卷，窗外正对操场弯道。班长把笔搁在你桌上，等你告诉他要换谁。那张号码布已经写了你的班级。",
        choices: [
          ["cross", "把名字划掉，请同桌替跑", "你把号码布还给班长，顺手帮他把两枚别针夹在边上。后来交接棒的地方传来一阵喊声，你抬头太晚，只看见几个人往终点走。晚饭时别针又回到了你手里。同桌说跑成了什么样他也记不清，只顾着别掉棒。你把针扣上，没再往窗边坐。", { san: -1.2, social: 1.5 }],
          ["ask", "再问一次能不能换个时段", "教练指了指训练表，说讲卷的人下午不在，没法换。你发消息让体育委员先找下一棒。课间你站在楼梯口看了一会儿，体育委员正蹲下给替跑的人别号码布。回到座位上，你把那条打了半截的「要不再等等」删了。", { san: -2.8, mindset: 0.8 }],
        ],
      },
    },
  },
  newyear: {
    label: "元旦晚会", timing: "十二月下旬", order: 2,
    stories: {
      open: {
        title: "元旦晚会的歌从第二段开始",
        body: "班长借来一只插线板，明明试过两回，音箱还是自己从第二段开始播。几个排合唱的人把歌词折成窄条，商量干脆就从那里唱。你的位置靠过道，一边能去后台帮忙按歌，一边是同桌留下的空椅子，椅背上还挂着一袋没拆的橘子。",
        choices: [
          ["sound", "去后台帮忙放歌", "你把进度条拖回第一拍，前排几个人已经开了口。唱到第二遍时音箱终于跟上，他们回头朝你比了个手势。散场后班长拿半片纸板来帮你绕线，绕错了方向又全拆掉。你俩最后把音箱抬回办公室，走廊上还能听见有人在哼那段前奏。", { san: 1.8, social: 2.5, mindset: 0.6 }],
          ["seat", "留在台下，和同桌分橘子", "同桌剥了一半就伸手去鼓掌，橘子皮掉在你鞋面上。你把另一半拆开，留一瓣在手心，等台上的人把忘掉的词唱回来。节目散得比预想的早，回家前同桌问你跨年那晚还看不看节目单。你把揉软了的那张递给他，上面沾了一点橘子汁。", { san: 3.5, social: 1.4 }],
        ],
      },
      split: {
        title: "还有一首歌就散场",
        body: "教练把晚上的题改成一张短卷，说交了就可以去礼堂，有没弄懂的也能留下来问。你算完最后一问时，群里刚发了班级合唱的视频，里面的人唱得比伴奏快。节目单只剩一首歌，礼堂还得下楼穿过操场。门口有人问你要不要一起走。",
        choices: [
          ["late", "交卷，去听最后一首", "你赶到时前排已经有人拉着椅子要走，只好靠在侧门。最后那首歌没有伴奏，唱到一半隔壁班也接进来两句。同桌散场才看见你，把留的橘子塞进你手里，问你看到他唱没有。你说只看到视频，他说里头连个正脸都没拍到。", { san: 2.5, social: 1.3 }],
          ["finish", "把卷子留到最后一题订清", "你等教练从另一桌回来，把写了一半的式子往前推。讲完之后你去礼堂拿包，地上还有一截金色的彩带，卡在折叠椅的腿里。你捡起来放到包侧袋，回家路上才点开合唱视频。它从第三句开始，前两句谁也没录上。", { reasoning: 1, san: -1.5, coachFavor: 0.7 }],
        ],
      },
      blocked: {
        title: "走廊那头在唱歌",
        body: "班里把窗玻璃用彩纸贴了一圈。教练说元旦晚会和这次套卷撞了，训练名单上的人今晚留在另一栋楼。开考前，同桌来给你一张手画的节目单，说照片回头发。最下面原来还留了你的名字，写的是负责摆椅子，他已经用铅笔擦过一次。",
        choices: [
          ["video", "让同桌拍一小段发来", "收卷以后你才把手机从书包里拿出来。视频拍歪了，屏幕一半是窗，另一半是站起来挡了镜头的人。有人在镜头外笑，叫坐下，你听出是同桌。你没有把声音关掉，一直听到它自己停，然后去回那条早些时候发来的消息。", { san: -0.5, social: 1.4 }],
          ["paper", "把节目单夹好，先写卷", "节目单夹进书里，刚好隔着答案那一页。交卷之前你听见外头搬椅子的声音，一阵过去就没了。回教室时窗上的彩纸还在，讲台下留着扫成一团的纸屑。你把那张折皱的节目单拿出来，没有往上面补没听到的歌名。", { reasoning: 0.8, san: -2.2, coachFavor: 0.6 }],
        ],
      },
    },
  },
  studytrip: {
    label: "春季研学", timing: "三月下旬", order: 3,
    stories: {
      open: {
        title: "研学大巴上得按座位点名",
        body: "班主任把名单卷成筒，上车后从前门叫到最后一排。你们今天去旧车站改成的展馆，小组要交一份自己选题的记录。同桌想去听老站长讲那只停走的钟，另一组准备抄旧车票上的站名。集合铃还没响，讲解员正在给第一批人发耳机。",
        choices: [
          ["listen", "跟同桌去听旧站的事", "老站长说那只钟以前每天有人上发条，讲到一半又想起周一换班时会晚一点。你们本来分了工，一个录音一个写字，最后两个人都在翻他指过的照片。回程点名时忘了关录音，名单从前门念到后排，也一起留在了那段录音里。", { san: 2.2, social: 2, reasoning: 0.4 }],
          ["tickets", "和另一组去抄旧车票", "玻璃下有张蓝车票被票夹盖了一个字，你们换了几个角度也没看清。讲解员从柜台底下翻出一张复印件，顺便指给你们看背面的盖章。回去写记录时，你把缺的站名留了一个空，让拍了复印件的同学等到下车后再帮你补。", { san: 1.4, social: 1.5, mindset: 1.2 }],
        ],
      },
      split: {
        title: "研学少了一站，你下午得回来",
        body: "班主任给你换到了靠前的座位，说上午展馆可以跟去，中午有老师顺路送你回校，下午还要补竞赛组的计时练习。班里下午去旧站台，你等这一段有两天了。同桌把活动单翻过来，问记录是你们各写半份，还是干脆一起换成展馆里的题。",
        choices: [
          ["morning", "跟车去上午那站", "你和同桌挑了展馆里一张带票孔的车票，拍的时候老有人从玻璃上反光出来。中午你提前走了。后来同桌发来站台的视频，最前头是风声，后面才听见他报站名。订正前你把上午记的一行发给他，托他照原话写，不用替你补上没去的那段。", { san: 1.4, social: 1.8 }],
          ["stay", "留在学校，赶完下午的练习", "上午教室没有广播，比平时容易听清教练讲到哪儿。午后人少，教练让几个人轮着把一道题讲完。散场时同桌把多领的导览纸塞到你笔袋下，问要不要连同完整的记录一起看。你把那张压扁了的纸展开，第一次看清原来下午还有一站。", { reasoning: 1.1, san: -1.3, coachFavor: 0.7 }],
        ],
      },
      blocked: {
        title: "点到你时，老师说留校",
        body: "车停在校门外，司机挨个把举起来的车窗关下去。班主任点到你的名字，低头看了一眼，把那格改成留校。竞赛组上午讲卷、下午计时，学校没放人。你站在队伍边上，书包里还有昨晚装进去的面包。同桌把自己的小组记录纸抽出来，问你要不要留一张。",
        choices: [
          ["photos", "把记录纸留下，请他们拍几张", "你说不用专门拍有字的，同桌回了句好。中午教室只有讲卷的人，空调还没开，你拆了本来打算在车上吃的面包。傍晚收到的照片里有张老站台，还有一张是沿路卖烤肠的摊子。同桌说第二张拍得更清楚，问你下回经过要不要一起买。", { san: -0.8, social: 1.8 }],
          ["quiet", "先把面包装回去，回教室", "楼梯口贴着今天的集合时间，回去的时候已经过了那一栏。你把面包塞到抽屉里，头一份卷写完才想起来吃。下午收卷后班里的人才回来，有人拿纪念票在桌上比谁的编号大。你把自己的草稿收好，桌面刚擦过，边上还沾着粉笔灰。", { reasoning: 0.9, san: -2.4, coachFavor: 0.6 }],
        ],
      },
    },
  },
  hike: {
    label: "春季远足", timing: "四月中下旬", order: 4,
    stories: {
      open: {
        title: "沿河走，走到下一个桥洞",
        body: "远足还没出校门，已经有人问能不能半道买水。老师把路线画在一张背过单词的纸上，指给大家看沿河哪一段在修。你可以跟走得快的同学先到桥洞，也可以跟着收队的人慢慢走。老师摇了摇手里几只多带的纸杯，问谁方便帮忙拿着。",
        choices: [
          ["ahead", "跟前面的人走到桥下", "前面的人过了红绿灯就开始比谁先认出那座桥。你没跑，还是出了一身汗。到桥下有人把包垫在台阶上，一起看河里几个吹出气泡的地方。回去时你有一只袜子开始滑，走几步提一次，最后索性停下来让同学等等。", { san: 3, social: 1.4 }],
          ["cups", "帮老师拿杯子，跟收队慢慢走", "最后几个人经过急弯时，你在栏杆边分纸杯，把两瓶水倒完。走在最后的同学跟你聊起前晚的球赛。等你们赶上队伍，他还没讲到第四节，倒是前面有人回头报出了比分。他喊了一句别说，连值班老师都笑了。", { san: 2.4, social: 2.4 }],
        ],
      },
      split: {
        title: "他们回来时你可以到补水点等",
        body: "远足群里说六点五十集合。教练同意你上午训练完去帮忙收水桶，出发那段还是得留在教室。班长说队伍下午会从河边绕回操场，补水的桌子放在侧门，少一个人看。参加的名单不用改，你只需要回一句下午会不会过去。",
        choices: [
          ["water", "训练一结束就去补水点", "你把塑料杯掰开，一转身就看见同桌从侧门进来，脸上晒出一条口罩印。他接水时先喝了一口，才有力气告诉你桥底有人走错了方向。收桌子时班长问你要不要跟他们走最后一小截，你把空水桶提起来，说这段还赶得上。", { san: 2, social: 2 }],
          ["home", "告诉班长不用等，放学直接回家", "班长看了消息，去问另一个想早点回来的同学。你没有再开那张远足图，把没订完的卷在教室里写掉，包里只剩一小瓶水。回家的公交开过侧门时队伍已经到了，你认出同桌借给别人的帽子，又看了一会儿才想起来自己坐过了站。", { reasoning: 0.7, san: -0.7, mindset: 0.5 }],
        ],
      },
      blocked: {
        title: "拉窗帘时还听得见哨声",
        body: "远足那天有太阳，早来的同学把水瓶放在走廊上排了一长排。教练昨晚说过，联赛冲刺这阵学校不批竞赛组出校，今天留下写整卷。等其他人出发，教室空了大半。靠窗那张桌子正晒着，你可以把卷子挪过去，或者坐回原来的位置。",
        choices: [
          ["window", "坐在窗边，写到他们回来", "你把窗帘拉到一半，光刚好照到题号。中午远处传来的哨声已经听不清，下午教练走过一回，指了指你没翻面的那张卷。大家回来时鞋上有干泥，同桌从外套兜里掏出一颗路边摊剩的薄荷糖，把它放到你草稿纸的角上。", { reasoning: 0.8, san: -2.4, social: 0.5 }],
          ["door", "坐回原处，收卷后去侧门等", "你在第三节课前交了卷，走到侧门才发现远足的人还没回来。值班老师借你一把短扫帚，你扫到最后一块砖时听见了脚步声。同桌先问今天留的卷难不难，问完自己又打了个哈欠。你抬手帮他拎包，没急着把那道最难的题讲给他。", { san: -1, social: 2, coachFavor: 0.3 }],
        ],
      },
    },
  },
} satisfies Record<string, { label: string; timing: string; order: number; stories: Record<Mode, Story> }>;

type Kind = keyof typeof activities;
const kinds = Object.keys(activities) as Kind[];
const modes: Mode[] = ["open", "split", "blocked"];
const modeLabels: Record<Mode, string> = { open: "可以参加", split: "只能赶半程", blocked: "竞赛留校" };

function entry(kind: Kind, mode: Mode, schoolYear?: number, week = 1): GameEvent {
  const activity = activities[kind];
  const story = activity.stories[mode];
  const alias = `campus-activity-${kind}`;
  const id = schoolYear === undefined ? alias : `${alias}-${schoolYear}`;
  return {
    id, textAlias: alias, phase: "weekly", label: `校园活动 · ${activity.label}`,
    title: story.title, body: [story.body], concealConsequences: true, lowSanOptional: true,
    trigger: { earliestWeek: week, latestWeek: schoolYear === undefined ? 120 : week },
    archive: { category: "常规校园", group: activity.label, clusterKey: alias,
      variantKey: mode, variantLabel: modeLabels[mode], timingNote: activity.timing, order: activity.order },
    choices: story.choices.map(([key, title, result, effects]) => ({
      id: `${id}-${key}`, textAlias: `${alias}-${key}`, title, result, effects, preview: "",
    })),
  };
}

export function campusActivityDeveloperCatalog() {
  return kinds.flatMap((kind) => modes.map((mode) => entry(kind, mode)));
}

function mondayOnOrBefore(date: Date) {
  date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return date;
}

export function campusActivityForWeek(input: {
  weekStart: Date; week: number; inSchoolTerm: boolean; offCampus: boolean; retired: boolean;
  competitionLeave: boolean; competitionExamWeek: boolean; schoolSupport: number; coachFavor: number;
  resolved: readonly string[]; roll: (key: string) => number;
}): GameEvent | null {
  const { weekStart, week, inSchoolTerm, offCampus, retired, competitionLeave,
    competitionExamWeek, schoolSupport, coachFavor, resolved, roll } = input;
  if (!inSchoolTerm || offCampus) return null;
  const year = weekStart.getFullYear();
  const schoolYear = weekStart.getMonth() >= 8 ? year : year - 1;
  const newYear = mondayOnOrBefore(new Date(schoolYear, 11, 31, 12));
  const previousWeek = new Date(newYear);
  previousWeek.setDate(previousWeek.getDate() - 7);
  const later = (kind: Kind) => Number(roll(`${kind}-${schoolYear}-date`) > 0.5);
  const windows: Record<Kind, [Date, Date]> = {
    sports: [monthMonday(schoolYear, 10, 2 + later("sports")), monthMonday(schoolYear, 10, 4)],
    newyear: [later("newyear") ? newYear : previousWeek, newYear],
    studytrip: [monthMonday(schoolYear + 1, 3, 3 + later("studytrip")), monthMonday(schoolYear + 1, 3, 4)],
    hike: [monthMonday(schoolYear + 1, 4, 2 + later("hike")), monthMonday(schoolYear + 1, 4, 4)],
  };
  for (const kind of kinds) {
    const [start, end] = windows[kind];
    if (weekStart < start || weekStart > end || resolved.includes(`campus-activity-${kind}-${schoolYear}`)) continue;
    const fullDay = kind === "studytrip" || kind === "hike";
    const pressure = (competitionExamWeek ? 0.32 : 0) + (fullDay ? 0.16 : 0.03) +
      (schoolSupport >= 75 ? 0.18 : 0.05) + (coachFavor < 5 ? 0.1 : 0);
    const draw = roll(`${kind}-${schoolYear}-permission`);
    const mode = retired ? "open" : competitionLeave || draw < pressure ? "blocked" :
      draw < pressure + 0.32 ? "split" : "open";
    return entry(kind, mode, schoolYear, week);
  }
  return null;
}
