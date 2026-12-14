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
        body: "跑第二棒的同学扭了脚，体育委员翻遍信封，总算找到了替补的号码布。隔壁班已经在操场上试交接棒，有人跑错了道，体育老师吹了两声哨。你们班还得有人去终点接人，顺便替下一组保管校服。体育委员拿着那张号码布，问你想跑还是想去终点等。",
        choices: [
          ["run", "把号码布别上", "别针从领口穿过去，跑第一步就扎了你一下。轮到你接棒，后头的人喊了两声，你才敢攥紧棒子往前冲。直到过了弯，你还在低头看有没有踩线。回到看台，体育委员问你累不累，你说先把别针拿掉。他找了半天，最后从你歪出来的袖口里摸出另一枚。", { san: 2, social: 2.5, mindset: 0.5 }],
          ["finish", "去终点给大家看东西", "你在终点捧着一叠校服，最上面那件的主人冲过线又跑了好几步才停。你们坐在草坪边分一瓶常温水，后面那组发令前还有人来借发圈。等看台上的人散得差不多，你才发现那叠校服里留了自己一直找不到的那件。", { san: 3.5, social: 1.5 }],
        ],
      },
      split: {
        title: "只赶得上最后一场接力",
        body: "广播念到你们班的道次，教练在黑板角上写了收卷时间，说交了卷就可以下去。同桌临走前告诉你，接力是最后一项，到时候去看台靠墙那排找他。你看不见操场那头的起点，只能听见有人在试麦。卷子上还留着两问，一问已经写了半页。",
        choices: [
          ["catch", "按时交卷，下去看接力", "你把那一问的草稿也交了，跑下楼时最后一棒刚出弯。同桌在人缝里抬手，给你指出你们班的道。名次好像念了两遍，你一遍也没听清。等大伙去抬水桶，你又想起那道没改完的题，借了体育委员那支别在领口的笔，把题号记在手背上。", { san: 2.2, social: 1.8 }],
          ["redo", "交完卷，留下来把题算完", "操场最后一声哨响过，你正把前一行的条件移到式子里。同桌一回来就趴在桌沿给你演示最后半米，左手两根手指跑你们班的道，右手的两根跑隔壁班的。两只手一起按在了你的草稿纸上。你问到底谁赢了？他说还不知道，裁判在看录像。", { reasoning: 1, san: -2, coachFavor: 0.8 }],
        ],
      },
      blocked: {
        title: "你的号码布留在讲台里",
        body: "班长夹着报名表来问你，还能不能跑第二棒。教练刚在门口说过，竞赛组这次不能报名，校运会两天照常训练。你们在原来的教室写卷，窗外正对操场弯道。班长把笔搁在你桌上，等你告诉他要换谁。那张号码布已经写了你的班级。",
        choices: [
          ["cross", "把名字划掉，请同桌替跑", "你把号码布还给班长，顺手帮他把两枚别针夹在边上。后来交接棒的地方传来一阵喊声，你抬头太晚，只看见几个人往终点走。晚饭时别针又回到了你手里。同桌说跑成了什么样他也记不清，只顾着别掉棒。你把针扣上，没再往窗边坐。", { san: -1.2, social: 1.5 }],
          ["ask", "再问一次能不能换个时段", "教练指了指训练表，说讲卷的人下午不在，没法换。你请班长捎句话，叫体育委员先找人替你。课间你站在楼梯口看了一会儿，体育委员正蹲下给替跑的人别号码布。你本来还想叫他再等等。那人试着抻了抻号码布，你没再往下走。", { san: -2.8, mindset: 0.8 }],
        ],
      },
    },
  },
  newyear: {
    label: "元旦晚会", timing: "十二月下旬", order: 2,
    stories: {
      open: {
        title: "元旦晚会的歌从第二段开始",
        body: "班长把伴奏从头放了两遍，每回一连上礼堂的音箱，第一句出来就已经是第二段了。几个排合唱的人把歌词折成窄条，商量干脆就从那里唱。班长在后台朝你招手。同桌也在拍身旁的空椅子，椅背上还挂着一袋没拆的橘子。",
        choices: [
          ["sound", "去后台帮忙放歌", "你把进度条拖回第一拍，前排几个人已经开了口。唱到第二遍时音箱终于跟上，他们回头朝你比了个手势。散场后班长拿半片纸板来帮你绕线，绕错了方向又全拆掉。你俩最后把音箱抬回办公室，走廊上还能听见有人在哼那段前奏。", { san: 1.8, social: 2.5, mindset: 0.6 }],
          ["seat", "留在台下，和同桌分橘子", "同桌剥了一半就伸手去鼓掌，橘子皮掉在你鞋面上。你把另一半拆开，留一瓣在手心，等台上的人把忘掉的词唱回来。节目散得比预想的早，同桌问你刚才那首歌叫什么。你把揉软的节目单递过去，歌名上刚好滴了一点橘子汁。", { san: 3.5, social: 1.4 }],
        ],
      },
      split: {
        title: "还有一首歌就散场",
        body: "教练把晚上的题改成一张短卷，说交了就可以去礼堂，有没弄懂的也能留下来问。你算完最后一问时，礼堂的音响里传来一阵合唱，你们班的人唱得比伴奏快。节目单只剩一首歌，礼堂还得下楼穿过操场。门口有人问你要不要一起走。",
        choices: [
          ["late", "交卷，去听最后一首", "你赶到时前排已经有人拉着椅子要走，只好靠在侧门。最后那首歌没有伴奏，唱到一半隔壁班也接进来两句。同桌散场才看见你，把留的橘子塞进你手里，问你看到他唱没有。你说隔着操场听见了，有个人抢了半拍。他低下头使劲剥橘子，过了一会儿才问，很明显吗？", { san: 2.5, social: 1.3 }],
          ["finish", "留下来问清最后一题", "你等教练从另一桌回来，把写了一半的式子往前推。讲完之后你去礼堂拿包，地上还有一截金色的彩带，卡在折叠椅的腿里。你捡起来放到包侧袋，第二天班主任在投影上放了遍录像。合唱从第三句开始，前两句谁也没录上。", { reasoning: 1, san: -1.5, coachFavor: 0.7 }],
        ],
      },
      blocked: {
        title: "走廊那头在唱歌",
        body: "班里把窗玻璃用彩纸贴了一圈。教练说元旦晚会和这次套卷撞了，训练名单上的人今晚留在另一栋楼。开考前，同桌来给你一张手画的节目单，说照片回头发。最下面原来还留了你的名字，写的是负责摆椅子，他已经用铅笔擦过一次。",
        choices: [
          ["video", "拜托同桌留一段录像", "散场后同桌从班主任那儿借来相机，叫你快看，等下还得还。画面拍歪了，一半是窗，一半是站起来挡了镜头的人。有人在镜头外笑，叫坐下。你听出是同桌。他伸手想快进，你说等会儿，让我听完。", { san: -0.5, social: 1.4 }],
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
        body: "去研学的大巴上，班主任拿着名单，从前门一路点到最后一排。你们今天去旧车站改成的展馆，小组要交一份自己选题的记录。同桌想去听老站长讲那只停走的钟，另一组准备抄旧车票上的站名。车刚停稳，讲解员已经在门口给第一批人发耳机了。",
        choices: [
          ["listen", "跟同桌去听旧站的事", "老站长说那只钟以前每天有人上发条，讲到一半又想起周一换班时会晚一点。你们本来分了工，一个录音一个写字，最后两个人都在翻他指过的照片。回程点名时忘了关录音，名单从前门念到后排，也一起留在了那段录音里。", { san: 2.2, social: 2, reasoning: 0.4 }],
          ["tickets", "和另一组去抄旧车票", "玻璃下有张蓝车票被票夹盖了一个字，你们换了几个角度也没看清。讲解员从柜台底下翻出一张复印件，顺便指给你们看背面的盖章。回去写记录时，你把缺的站名留了一个空，让拍了复印件的同学等到下车后再帮你补。", { san: 1.4, social: 1.5, mindset: 1.2 }],
        ],
      },
      split: {
        title: "研学少了一站，你下午得回来",
        body: "班主任给你换到了靠前的座位，说上午展馆可以跟去，中午有老师顺路送你回校，下午还要补竞赛组的计时练习。你最想去的旧站台偏偏排在下午。同桌把活动单翻过来，问记录是你们各写半份，还是干脆一起换成展馆里的题。",
        choices: [
          ["morning", "跟车去上午那站", "你和同桌挑了展馆里一张带票孔的车票，拍的时候老有人从玻璃上反光出来。中午你提前走了。回家后，同桌发来一段站台的视频。最前头全是风声，过了一会儿，听见他清了清嗓子，一个站名一个站名地念给你听。", { san: 1.4, social: 1.8 }],
          ["stay", "留在学校，赶完下午的练习", "上午教室没有广播，比平时容易听清教练讲到哪儿。午后人少，教练让几个人轮着把一道题讲完。散场时同桌把多领的导览纸塞到你笔袋下，问要不要连同完整的记录一起看。你展开那张纸，旧站台的名字底下，同桌替你盖了一枚小小的火车头。", { reasoning: 1.1, san: -1.3, coachFavor: 0.7 }],
        ],
      },
      blocked: {
        title: "点到你时，老师说留校",
        body: "车停在校门外，司机沿着过道提醒大家关好车窗。班主任点到你的名字，低头看了一眼，把那格改成留校。竞赛组上午讲卷、下午计时，学校没放人。你站在队伍边上，书包里还有昨晚装进去的面包。同桌把自己的小组记录纸抽出来，问你要不要留一张。",
        choices: [
          ["photos", "把记录纸留下，请他们拍几张", "你说不用专门拍有字的，同桌回了句好。中午教室只有讲卷的人，空调还没开，你拆了本来打算在车上吃的面包。傍晚收到的照片里有张老站台，还有一张是沿路卖烤肠的摊子。同桌说第二张拍得更清楚，问你下回经过要不要一起买。", { san: -0.8, social: 1.8 }],
          ["quiet", "带着面包回教室", "路过楼梯口，你看了眼集合通知。按上头的时间算，大巴已经开出去十分钟了。你把面包塞到抽屉里，头一份卷写完才想起来吃。下午收卷后班里的人才回来，有人拿纪念票在桌上比谁的编号大。你低头看自己的答题卡，上面倒也印着一串编号。", { reasoning: 0.9, san: -2.4, coachFavor: 0.6 }],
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
        body: "班会课上说六点五十集合。教练同意你上午训练完去帮忙收水桶，出发那段还是得留在教室。班长说队伍下午会从河边绕回操场，补水的桌子放在侧门，少一个人看。参加的名单不用改，你只需要回一句下午会不会过去。",
        choices: [
          ["water", "训练一结束就去补水点", "你把摞在一起的塑料杯分开，一转身就看见同桌从侧门进来，脸上晒出一条口罩印。他接水时先喝了一口，才有力气告诉你桥底有人走错了方向。收桌子时班长问你要不要跟他们走最后一小截，你把空水桶提起来，说这段还赶得上。", { san: 2, social: 2 }],
          ["home", "告诉班长不用等，放学直接回家", "班长点点头，去问另一个想早点回来的同学。你把那张远足图折起来，把没订完的卷在教室里写掉，包里只剩一小瓶水。回家的公交开过侧门时队伍已经到了，你认出同桌借给别人的帽子，又看了一会儿才想起来自己坐过了站。", { reasoning: 0.7, san: -0.7, mindset: 0.5 }],
        ],
      },
      blocked: {
        title: "拉窗帘时还听得见哨声",
        body: "远足那天有太阳，早来的同学把水瓶放在走廊上排了一长排。教练昨晚说过，联赛冲刺这阵学校不批竞赛组出校，今天留下写整卷。等其他人出发，教室空了大半。靠窗那张桌子正晒着，你可以把卷子挪过去，或者坐回原来的位置。",
        choices: [
          ["window", "坐在窗边，写到他们回来", "你把窗帘拉到一半，光刚好照到题号。中午远处传来的哨声已经听不清，下午教练走过一回，指了指你没翻面的那张卷。大家回来时鞋上有干泥，同桌从外套兜里掏出一颗路边摊剩的薄荷糖，把它放到你草稿纸的角上。", { reasoning: 0.8, san: -2.4, social: 0.5 }],
          ["door", "坐回原处，收卷后去侧门等", "你在下午第三节课前交了卷，走到侧门才发现远足的人还没回来。值班老师借你一把短扫帚，你扫到最后一块砖时听见了脚步声。同桌先问今天留的卷难不难，问完自己又打了个哈欠。你抬手帮他拎包，没急着把那道最难的题讲给他。", { san: -1, social: 2, coachFavor: 0.3 }],
        ],
      },
    },
  },
} satisfies Record<string, { label: string; timing: string; order: number; stories: Record<Mode, Story> }>;

type Kind = keyof typeof activities;
const kinds = Object.keys(activities) as Kind[];
const modes: Mode[] = ["open", "split", "blocked"];
const modeLabels: Record<Mode, string> = { open: "可以参加", split: "只能赶半程", blocked: "竞赛留校" };

const secondYear: Record<Kind, Record<Mode, Story>> = {
  sports: {
    open: {
      title: "背跃式之前",
      body: "走过跳高垫子的时候，你们班最后一个还没淘汰的选手一把拉住你，问能不能请看台上那群人闭嘴。横杆刚升了一格，刚才还在喊加油的人都开始喊他的外号了。你顺着他手指的方向看过去，领喊的那位正用两只手给你比画，问还有多少人。",
      choices: [
        ["hush", "跑上看台叫他们别喊了", "“他还真生气啊？”你说是。领喊的把手里那两根充气棒收了起来。底下助跑的人冲着一片安静的看台，起跳，屁股带掉了杆。落在垫子上，他躺了一会儿，朝这边招招手。领喊的那位低头问你：“你看，他是不是喊我过去？”", { social: 1.6, mindset: 0.5, san: 0.8 }],
        ["clap", "拍起手，给他打拍子", "响到第三下，塑料棒就跟着敲起来了。他往回退了两步，踩着拍子跑，快到杆前突然收脚，从底下钻了过去。裁判问怎么了，他指着你说：“这祖宗越拍越快。”你笑得手都拍不到一块去了。", { san: 2.8, social: 1.1 }],
        ["sign", "拿纸板写「还剩一个」", "板子举高，看台上愣了一会儿，随即锣鼓齐鸣。你手忙脚乱翻到背面补了句“都别喊”，那人已经跳完了。他没过，下来就把板子拿走了。你以为要挨一下，谁知他径直走到看台前，把背面举了好久。", { mindset: -0.5, san: 1.1, social: 1.4 }],
      ],
    },
    split: {
      title: "三千米还剩几圈",
      body: "午饭后才轮到你去操场帮忙。三千米跑了有一阵了，负责记圈的同学急着去检录跳远，把笔往你手里一塞：“白鞋的还剩三圈，黑鞋的两圈。”你在跑道边站了一会儿，一双白鞋都没等到。倒是有个人提着两只白鞋，光穿着袜子跑了过来。",
      choices: [
        ["count", "扯着嗓子喊「还有三圈」", "“两圈！”他冲你伸出两根手指。下回过来还没等你说话，又抢着喊了一声“一圈”。你跑去跟终点那边对表，老师说他没算错。到最后一趟，他隔着老远就把两只鞋举了起来，你知道这声该你喊了。", { san: 2, social: 1.7 }],
        ["ask", "去翻裁判的记录", "桌上几张表压在半瓶水下，墨水洇花了一大片。你跟老师俩人把写得清的号码一个个排除，算出那双白鞋还剩一圈。你追出去报信，人家已经坐在草地上了，问你知不知道哪儿有干袜子卖。", { reasoning: 0.5, san: 0.6, mindset: 0.5 }],
      ],
    },
    blocked: {
      title: "广播站收稿，五十字起",
      body: "竞赛组不放人。体育委员从后门送来一沓稿纸，说每班交够二十篇通讯稿才不扣分，你们人虽到不了，稿还是要写的。他替你填好了开头：“看，矫健的身姿跃过横杆。”你往窗外一瞧，那一片刚搬来一张桌子，坐了两个卖水的。",
      choices: [
        ["shop", "写那两个卖水的", "你写他们一左一右抬着一箱水，写抬到一半，箱底烂了，二十四瓶矿泉水争先恐后冲向终点。教练停下来听广播，听到最后那句，抬头问这是谁的大作。前后三排同时低下了头。", { san: 1.8, social: 1.2, coachFavor: -0.5 }],
        ["return", "「我们也要交卷的。」", "体育委员把纸收回去，出门前还问能不能借支笔。过了两节课你去打水，见他盘腿坐在楼梯上，膝头垫着一本英语词典。二十张稿纸摊了一地，已经写到第十八张。你绕过去，水杯里的水一口都没喝。", { reasoning: 0.7, social: -0.5, san: -1.2 }],
      ],
    },
  },
  newyear: {
    open: {
      title: "请欣赏相声《请假条》",
      body: "有人在晚会上学班主任给家长打电话，连捂住听筒跟学生说“你妈妈不信，你自己解释”那个动作都学了。台下笑得快掀翻桌子。你笑着一扭头，看见班主任站在后门，端着切好的蛋糕，腾不出手来敲门。",
      choices: [
        ["warn", "站起来喊「老师来了」", "台上的顺势接了一句：“老师来了也得请假。”你还想再喊，班主任拿胳膊肘把门顶开了。他把蛋糕搁在离门最近的桌上，招手叫你过去，低声说：“你坐下呀，我还想听下头他妈怎么说。”", { social: 1.6, san: 1.8 }],
        ["cake", "悄悄接过蛋糕", "你把蛋糕传给前排，班主任在你旁边坐下。台上模仿到“我们就占用大家两分钟”，他跟着笑了一阵，忽然扭头问你：“我每次都说两分钟吗？”你嘴里一大块奶油，好不容易咽下去，台上已经替你答了：“有时候是五分钟。”", { san: 3.1, mindset: 0.5 }],
      ],
    },
    split: {
      title: "抽一个人来收拾教室",
      body: "教练只准你回班待半小时。你进门，黑板上六个大字“新年幸运大奖”，班长正把一把折好的纸条往帽子里塞。有人悄悄跟你说一等奖是免寒假作业一道，特等奖是留下搞卫生。话还没听完，主持人已经请你上去抽特等奖了。",
      choices: [
        ["self", "自己写一张", "你管主持人借了支笔，写上自己的名字，高高举起纸条，班里响起一阵欢呼。等你说完半小时以后要回竞赛组，欢呼声变成了嘘声。你只好现在就拿起扫帚，挨排从脚底下扫瓜子壳。扫到最后一排，前排那几个已经剥出了新的一堆。", { social: 2, san: 0.6 }],
        ["hat", "闭着眼，摸一张", "你念了班长的名字。全班哄堂大笑，班长也跟着笑，伸手来拿帽子。你慢了一步才觉出不对，把剩下的纸条倒在桌上，摊开一张，他的名字，再摊一张，还是。他说：“差不多行了，你再不走要迟到了。”", { san: 1.9, mindset: 0.6 }],
      ],
    },
    blocked: {
      title: "零点提前到九点四十",
      body: "离开竞赛教室得等晚自习下课。各班晚会还没散，楼上已经开始喊十、九、八。坐最后一排的人把电子表调快了两个钟头二十分钟，往过道上递：“一会儿凑合着过吧。”表背后贴了块创可贴，叮嘱你别揭，电池盖早没了。",
      choices: [
        ["clock", "把表摆在黑板槽里", "最后几分钟，教练在黑板上写一个分式，底下的头跟着往左歪，又往右歪。他终于发现了那只表，拿起来看了看，说：“还差十二秒，这题明年再讲。”你们笑了两声，他还真等足了十二秒，才把分母写完。", { san: 1.5, social: 1.3 }],
        ["pass", "看完传给下一桌", "表传到讲台跟前那一桌就不动了。你想提醒，教练恰好走过来，抽走你桌上那张纸，说这步算错了。等表再传回来，已经零点零七分。创可贴上多了一排细得要命的字：“明年别再来这里过年了。”", { reasoning: 0.8, san: -1.4, coachFavor: 0.4 }],
      ],
    },
  },
  studytrip: {
    open: {
      title: "你家在水底下",
      body: "研学的车停在水库边，老师叫大家找一处水利设施画下来。你刚在纸上描完半道坝，旁边那个人就抢过笔，往水面上点了个黑点，说：“我爸家。”你以为他开玩笑。他把纸转了半圈，又往下画了两间小房子：“小学。听我爸说，退水的时候能看见篮球架。”",
      choices: [
        ["map", "「还有呢？」", "他画了一棵树，一段石阶，画到桥头愣住了。你们借老师的手机给他爸打电话。他爸在那头指路，往左，再往左，走到粮站就对了。画完一看，整张纸上只有指甲盖大的一块地方还蓄着水。", { reasoning: 0.4, social: 2.1, san: 1.4 }],
        ["hoop", "去观景台找篮球架", "太阳晃得人眼睛疼。你用手围成两个圈，倒真看见水面上斜伸出一根铁家伙。你俩借了老师的相机，一人拍了十来张，回去放到教室白板上看，最清楚的那张上头，坐着一只正埋头理毛的鸟。至于底下什么东西，谁也没认出来。", { san: 2.6, social: 1.6 }],
      ],
    },
    split: {
      title: "炒饭比你先到了",
      body: "你把包往大巴行李架上一搁，车下就有人点你的名。教练让你上完竞赛组的早课，再跟中午那拨人去水库。第一趟车快开了，靠窗的人喊你，包要不要扔下来？包里装着你们小组四个人的午饭，连你的也在里面。",
      choices: [
        ["send", "「先吃，给我留一份。」", "你到水库边，塑料布上的午饭收得干干净净。乍一看只剩一包番茄酱，你连骂人的话都想好了。一个同学从怀里掏出饭盒，说好几个小时轮着揣的。你揭开盖，靠盒底那几口饭还真是温的。", { san: 2.2, social: 1.4 }],
        ["take", "「把我的拿出来。」", "你的饭盒从车窗传下来，里面是三明治。你记得装的是炒饭。车开了，有人贴着玻璃口型夸张地说着什么。中午你一到水库，他们就把相机塞到你手里。连翻八张照片，全是同一盒炒饭，夹在几个不同的景点正中央。", { san: 1.5, social: 1.8 }],
      ],
    },
    blocked: {
      title: "请概括今天的所见所闻",
      body: "大巴车开走了，你们留校上课。班主任临走交代，说研学手册也得收，上面盖着学校的章，交白本他没法跟年级交代。晚自习前，隔壁座在讲台电脑上点开班级群相册，说分工吧，你挑风景好的，他去找两张有背影的。",
      choices: [
        ["picture", "挑一张水边的", "你把坝上的栏杆画得一根不少，栏杆边上有个戴红帽子的人在扶眼镜。第二天同学借你的手册补作业，翻到那页就笑了：“往后翻，下一张他跳起来抓帽子那张呢？”你翻遍群相册，下一张已经是在停车场拍的了。", { reasoning: 0.5, san: -0.8, social: 0.8 }],
        ["real", "写今天坐过的这间教室", "你记下第三节停了七分钟电，午饭食堂只开了两个窗，下午有只鸽子撞过玻璃。班主任收上去看了会儿，叫你下课去一趟办公室。他单独给你印了一张表，题头是“未参加活动情况说明”。", { mindset: 0.8, san: -1.6 }],
      ],
    },
  },
  hike: {
    open: {
      title: "走到哪儿算哪儿",
      body: "远足走到半道，前面传下来一句话：“脚磨破的可以上车。”后勤车从队尾慢慢开上来。车门一拉开，里头已经坐了七八个人。你每抬一次脚，袜子都在后跟上粘一下。司机伸出一根指头，问你最后这个座要不要。",
      choices: [
        ["ride", "爬上去", "车里弥漫着橘子味。头一个喊脚疼的人坐在最里面，往你手里塞了一块橘子皮，说晕车就闻闻。司机开出去五十米，停下等队尾，再开五十米。你趴在车窗上，跟旁边走路的人聊完了整部电视剧。", { san: 2.9, social: 1.4 }],
        ["walk", "借个创可贴，坐路边贴好", "揭开袜子，后跟上亮晶晶的。你忙着低头吹气，没留神班里的人都走过去了。再站起来，身边一水儿高一的校服。有人叫你帮忙举会儿班旗。回校门时你们班站在两边鼓掌，齐声喊你叛徒。", { mindset: 0.8, social: 1.9, san: -0.3 }],
      ],
    },
    split: {
      title: "红灯那边是自己班",
      body: "学校只让你走到第一个路口，到那儿得跟老师折回去，下午赶竞赛组的课。一路上你们几个走在班级最后头，光顾着背地里学教练讲话。绿灯一闪，队伍断成两截。你们班齐刷刷回头，隔着六车道，谁也听不清谁在喊什么。",
      choices: [
        ["wave", "鞠个躬，往回走", "马路那头，前排几个人也跟着弯下了腰，你就又鞠了一次。这回他们弯下去就没再起来，个个捧着肚子笑。领你们回去的老师憋了半天，问：“怎么，咱们下午这课是回去拜堂？”", { san: 2.2, social: 1.6 }],
        ["wait", "等下一个绿灯", "前面的人都走了，路那边还有一个人不肯动。绿灯刚亮，那人就跑过来，把你肩上那只书包往下一扯：“我的！怪不得今天这么沉！”你俩手忙脚乱换回书包。再回头看，独自站在原地等你的，只剩领队老师。", { san: 0.8, mindset: -0.3, social: 2 }],
      ],
    },
    blocked: {
      title: "去不去打水",
      body: "远足队伍出了校门，竞赛组留下做限时练习。十分钟的课间，隔壁桌把水杯往你面前晃了晃。你说这一层的饮水机早修好了。对方说知道，想去最远那栋楼接，从东楼梯下去，西楼梯回来，一圈九百多米。",
      choices: [
        ["far", "拎上杯子", "到西楼梯底下就响预备铃了。你们俩往上跑，水从没拧紧的盖子里泼出来，一路泼到教练脚边。教练让你们下去拿拖把。又走了半圈，回来那人看了眼手环：“一千四百步，够不够报远足的？”", { san: 1.2, social: 1.8, coachFavor: -0.6 }],
        ["near", "「你去吧。」", "你靠着走廊这头的饮水机站了一会儿。平时得排到楼梯口，今天两盏灯都是绿的。你摁住出水的键，一直摁到满杯，把杯子里的水喝下去一半，又接满，慢慢走回教室。还有八分钟。", { san: 0.8, mindset: 0.6 }],
      ],
    },
  },
};

type Recall = { mode: Mode; firstMode: Mode; choice: string; when: string; story: Story };

const recalls: Record<Kind, Recall> = {
  sports: {
    mode: "open", firstMode: "blocked", choice: "cross", when: "去年同桌替跑",
    story: {
      title: "这回用不着替你了",
      body: "去年替你跑第二棒的同桌在操场上拦住你，问今天腿脚还好吧。你刚说行，那人从兜里掏出一条红布带，蹲下就往你脚脖子上系。两人三足，赛程五十米，已经叫过两次检录了。“今年你欠我的，跟我走。”",
      choices: [
        ["pair", "「你先迈哪只脚？」", "你喊一二，他喊一二一。第五步你俩就坐在了地上。前面的老师回头招手，叫慢慢来。等你们一瘸一拐地过线，下一组已经摆开了。你弯下腰拆布带，听见他气喘吁吁地说，下回我还是替你跑吧。", { san: 2.7, social: 2.2 }],
        ["decline", "「你先问问我行不行？」", "那人蹲着没动，手里的结倒是松了。你把脚抽出来。他跑回检录处，最后跟一个临时叫来的人搭了伙，俩人配合得很好。比完他冲你竖了两根指头。你问第二？他说两次，下次你替我跑两次。", { mindset: 0.9, san: 0.6, social: -0.4 }],
      ],
    },
  },
  newyear: {
    mode: "blocked", firstMode: "open", choice: "sound", when: "去年在后台放歌",
    story: {
      title: "音箱又来找你了",
      body: "班长抱着去年的音箱找到竞赛教室，跟教练打商量，借你五分钟。教练说人不能走，东西留下。两分钟后楼梯上传来班长的声音：「我怎么把音箱留那儿了？」后头有人大喊：「那你倒是拿回来呀！」",
      choices: [
        ["talk", "叫班长回来", "班长趴在门口。你在里面按一个键，他在外面跟着念一遍。试到第三遍教练忍不住了：「我都会了，长按，长按！」班长抱起音箱就跑。后来你们隔着两道门，听见第一句总算从头唱了。", { san: 1.1, social: 1.6, coachFavor: -0.3 }],
        ["note", "写张纸条贴到音箱上", "你把每个键的用法写在标签纸上，又单剪了一小条，贴在背面：“明年问别人。”班长来取的时候，你已经开始写卷了。散场后他把那张纸撕下来贴在你桌上，在“明年”下面写着：“明年我们高三，没有晚会。”", { reasoning: 0.6, san: -1.2, mindset: 0.4 }],
      ],
    },
  },
  studytrip: {
    mode: "split", firstMode: "blocked", choice: "photos", when: "去年收到烤肠摊的照片",
    story: {
      title: "照片里那家摊子",
      body: "去水库研学的车堵在老车站边上。玻璃被敲了两下，同学从过道那边挤过来，从研学手册里抽出去年拍给你的那张烤肠摊照片，贴到车窗上。摊子还在。摊主弓着腰，往烤肠上划花刀。你中午就得提前回校，回程跟大伙儿坐不上同一趟车。",
      choices: [
        ["ask", "「回来的时候替我买一根。」", "下午最后一节课，窗外有人拿竹签敲玻璃。你接过来，凉的，肠衣已经皱成了抹布。你说去年照片上看着挺大的呀。那人在外头笑：“去年你又没吃过，怎么知道？说不定我特意给你挑了根小的呢。”", { san: 1.1, social: 1.9 }],
        ["zoom", "「把去年的照片给我看看。」", "照片右下角有个探头看镜头的小孩，脑袋上斜扣着一顶红帽子。你俩一齐往窗外找，找着一顶小红帽，正扣在蘸料瓶上挡苍蝇。大巴发动，身后卖烤肠的摊子一点点往回退，你趴在椅背上，一直看见那顶帽子拐过了弯。", { reasoning: 0.5, san: 1.6, social: 1.2 }],
      ],
    },
  },
  hike: {
    mode: "open", firstMode: "blocked", choice: "window", when: "去年留校，收到薄荷糖",
    story: {
      title: "去年那颗糖是哪儿买的",
      body: "远足走到一排铁皮棚子前，你忽然想起去年留校那天，同桌搁在你草稿纸上的那颗薄荷糖。白底绿条，拧开糖纸，里面粘着一层细沙似的白糖。于是每过一个摊子，你都停下来多看一眼。同行的人问：“你到底找什么呢？”",
      choices: [
        ["sugar", "比画一下那张糖纸", "同路的人比你还起劲，挨个摊子问过去。最后一位大娘在围裙里掏了半天，掏出来一颗，说是自己含在嘴里提神的，就剩这么一颗。你们拿矿泉水瓶底砸了三下，糖劈成两半，一半还粘在纸上。", { social: 2.3, san: 1.9 }],
        ["tell", "说说去年那天", "你说写完卷子抬头，教室里全是汗味，地上到处是鞋印，你想，得走多远才弄得这么脏。说到这儿大家都低头看了一眼脚。走了半天，你们的鞋还干干净净。直到回校前拐过最后一个弯，迎面一辆洒水车。", { san: 2.6, social: 1.4 }],
      ],
    },
  },
};

function memoryTag(kind: Kind) {
  const { firstMode, choice } = recalls[kind];
  return "campus-memory:" + kind + ":" + firstMode + ":" + choice;
}

type Edition = "first" | "second" | "recall";

function entry(kind: Kind, mode: Mode, edition: Edition, schoolYear?: number, week = 1): GameEvent {
  const activity = activities[kind];
  const recall = recalls[kind];
  const story: Story = edition === "first" ? activity.stories[mode] : edition === "second" ? secondYear[kind][mode] : recall.story;
  const base = `campus-activity-${kind}`;
  const grade = edition === "first" ? "高一" : "高二";
  const alias = edition === "first" ? base : base + "-second";
  // Keep the per-school-year id stable for old saves. Copy and choices use a separate editor alias.
  const id = schoolYear === undefined ? alias : `${base}-${schoolYear}`;
  const condition = edition === "recall" ? " · " + recall.when : "";
  return {
    id, textAlias: alias, phase: "weekly", label: `校园活动 · ${activity.label}`,
    title: story.title, body: [story.body], concealConsequences: true, lowSanOptional: true,
    trigger: { earliestWeek: week, latestWeek: schoolYear === undefined ? 120 : week,
      ...(edition === "recall" ? { requiredTags: [memoryTag(kind)] } : {}) },
    archive: { category: "常规校园", group: activity.label, clusterKey: alias,
      variantKey: edition === "recall" ? mode + "-recall" : mode,
      variantLabel: grade + " · " + modeLabels[mode] + condition,
      timingNote: grade + activity.timing + condition, order: activity.order + (edition === "first" ? 0 : kinds.length) },
    choices: story.choices.map(([key, title, result, effects]) => ({
      id: `${id}-${key}`, textAlias: `${alias}-${key}`, title, result, preview: "",
      effects: edition === "first" && mode === recall.firstMode && key === recall.choice
        ? { ...effects, tags: [memoryTag(kind)] } : { ...effects },
    })),
  };
}

export function campusActivityDeveloperCatalog({ includeSecondYear = false } = {}) {
  const first = kinds.flatMap(kind => modes.map(mode => entry(kind, mode, "first")));
  return includeSecondYear ? [...first, ...kinds.flatMap(kind => [
    ...modes.map(mode => entry(kind, mode, "second")), entry(kind, recalls[kind].mode, "recall"),
  ])] : first;
}

function mondayOnOrBefore(date: Date) {
  date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return date;
}

export function campusActivityForWeek(input: {
  weekStart: Date; week: number; inSchoolTerm: boolean; offCampus: boolean; retired: boolean;
  term?: number; tags?: readonly string[];
  competitionLeave: boolean; competitionExamWeek: boolean; schoolSupport: number; coachFavor: number;
  resolved: readonly string[]; roll: (key: string) => number;
}): GameEvent | null {
  const { weekStart, week, inSchoolTerm, offCampus, retired, competitionLeave,
    competitionExamWeek, schoolSupport, coachFavor, resolved, roll } = input;
  if (!inSchoolTerm || offCampus || (input.term !== undefined && (input.term < 1 || input.term > 4))) return null;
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
    const second = input.term !== undefined ? input.term >= 3 : week > 52;
    const remembered = second && mode === recalls[kind].mode &&
      resolved.includes(`campus-activity-${kind}-${schoolYear - 1}`) && input.tags?.includes(memoryTag(kind));
    return entry(kind, mode, !second ? "first" : remembered ? "recall" : "second", schoolYear, week);
  }
  return null;
}
