import type { GameEffect, GameEvent } from "./game-data.ts";

const serials = {
  paper: "废纸论斤卖",
  coat: "校服认领处",
  photo: "相纸还有一格",
  shade: "午睡公约",
};

type Option = readonly [key: string, title: string, result: string, effects: GameEffect, echo?: string];
type Chapter = {
  series: keyof typeof serials;
  key: string;
  title: string;
  body: string[];
  choices: Option[];
} & ({ part: 1 } | { part: 2 | 3; after: string; variant: string; wait: number });

const chapters: Chapter[] = [
  {
    series: "paper", key: "scale", part: 1, title: "九毛一斤",
    body: [
      "一捆试卷勒断了塑料绳，在车棚底下散了满地。你帮生活委员捡，捡到一张数学卷，四十七分，家长签名那栏来来回回描了好几个圈。",
      "“这张别卖。”背后有人小声说。生活委员正跟收废品的大爷讨价还价，九毛一斤，过了今天只给八毛五。那人又说：“好几张呢。能不能让我翻一下？”",
    ],
    choices: [
      ["sort", "帮忙拆绳子", "你把剩下几捆也拆了，十来个人围上来捡自己的卷子。有人连别人的也要，说等我妈打我，我就给她看这张。你把四十七分那张塞进失主怀里。上课铃响了，生活委员还蹲在地上守着空秤。你说：“下回大家把名字撕了再卖。”她点点头，说记住了。", { peerFavor: 0.6, san: -0.6 }],
      ["buy", "「这捆算我的。」", "十斤，九块钱。大爷替你捆好，还给你做了个拎手。那人一路陪你抬回教室，挑了七张出来，说我身上只有两块。你说算了，剩下的我打草稿。往抽屉里一推，课桌的盖子合不上了。", { pocketMoney: -9, peerFavor: 1 }],
    ],
  },
  {
    series: "paper", key: "shred", part: 2, after: "sort", variant: "在车棚拆了绳子", wait: 5, title: "沿虚线撕下",
    body: [
      "又要清抽屉。生活委员给你送来一把尺子，指指门后半人高的纸堆：“上回你说的，名字撕了再卖。来吧。”",
      "你记得自己说的是“下回大家把名字撕了再卖”。你朝教室里望了一圈。除了你，剩下那两个人都趴在桌上睡觉。",
    ],
    choices: [
      ["hire", "把两个人叫醒", "你刚说完“有偿”，两个脑袋就抬了起来。报酬是每人一支冰棍，从卖纸的钱里扣。三个人干得飞快，最后把一整盒人名交给了生活委员。她刚跟收废品的大爷过完秤，攥着一把零钱，满头大汗。你牙疼，顺手把自己那根塞给了她。", { social: 0.5, san: -0.3 }],
      ["strip", "只撕自己的", "你撕了四张，剩下的照旧捆上。有人在下面喊：“卖不卖了？”生活委员拎起一头，你只好去抬另一头。下楼时她说你还挺小气，第一张九十多也舍不得给人看。你说那张满分一百五。她在前面噢了一声，好半天又问：“那我上次多少？”", { san: 0.4, peerFavor: -0.3 }, "你们学校有些卷子满分一百，有些满分一百五。报成绩的时候你偶尔就少说这一句。"],
    ],
  },
  {
    series: "paper", key: "backs", part: 2, after: "buy", variant: "买回一捆卷子", wait: 6, title: "背面还有半张",
    body: [
      "你花九块钱买下那捆旧卷子，拿来打草稿，用到最后，剩下的全是两面印的。你认得四十七分那个人的字，一道大题底下，挨着红叉写了一行蓝字：“妈，看到这里请给我留一口锅里的饭。”",
      "你笑出了声。旁边伸过来一只手：“什么好东西？”",
    ],
    choices: [
      ["share", "递过去", "纸转了一圈，失主也看见了。你等着挨骂，那人翻到背面看了看日期，说：“哦，这天。她看见了，回了我一句自己煮。”全桌笑成一片。到下午，黑板上值日生的名字已经被改成了自己煮。", { peerFavor: -0.6, social: 0.4 }],
      ["save", "拿去还给本人", "那人不肯接，低头念完倒自己乐了，掏出一支笔，在下面画了个电饭锅。你问后来吃上了没。“吃了。饭上头还坐了个碗，碗里一条鱼。搁进去之前得把碗底擦干净。”你俩就着这条鱼，捱过了午饭前最饿的十分钟。", { san: 0.6, peerFavor: 0.3 }, "许多年后，你还会把剩菜搁在饭上一起热。有人教过你，碗底得擦干净。"],
    ],
  },
  {
    series: "paper", key: "audit", part: 3, after: "hire", variant: "用冰棍请了帮手", wait: 9, title: "其他支出三元",
    body: [
      "班费明细贴出来了。“其他支出三元”旁边，生活委员用铅笔补了个“冰棍”。有人在底下追问，谁吃了？上回帮你撕卷子的两个人都签了名，第三行空着。",
      "生活委员说：“你倒是去签啊。”你记得很清楚，自己那根给她了。",
    ],
    choices: [
      ["sign", "签上自己的名字", "她站在旁边看你写完，偷偷把第三行的姓改成了她的。班主任来收表，一眼就看见你俩拼出来的名字，问什么时候来的插班生，班费交了没有。", { peerFavor: 0.6, san: 0.3 }, "班费本末页有个查无此人的同学。毕业群里，生活委员一直拿那个名字当网名。"],
      ["explain", "写上「撕卷子工钱」", "你刚写完，就有人把下回的名字也报了上来。生活委员一点都不客气，连你的名字一块儿抄进了值日表。从此班上多了个工种，和扫厕所排在一起，每个月换一拨。", { social: 0.5, san: -0.2 }, "后来撕卷子的人涨过一回工钱。橘子冰停产了，最便宜的也要一块五。"],
      ["pay", "往班费盒里投一块", "生活委员把那块钱取出来，去小卖部买了支橘子冰，拆了纸，死活要看着你吃完。你牙疼，咬一口歇一阵。她问：“这笔账现在总算平了吧？”", { pocketMoney: -1, san: 0.6 }, "有一支橘子冰，你是当着生活委员的面，花了足足两个课间才吃完的。"],
    ],
  },
  {
    series: "paper", key: "nickname", part: 3, after: "share", variant: "把纸条递给了同学", wait: 8, title: "叫什么名字",
    body: [
      "自从你把那张写着“妈，看到这里请给我留一口锅里的饭”的卷子传出去，失主就多了个外号，叫“自己煮”。班上叫顺口了，连隔壁班来借球的人都这么喊。今天你抱着球，也跟着喊了一声。那人没回头，走到楼梯拐弯才停下来等你。",
      "“你知道我叫什么名字吧？”",
    ],
    choices: [
      ["sorry", "「知道。对不起。」", "你把人家的名字规规矩矩念了一遍。对方点了点头，问你还有什么事。你本来想叫人一起去玩的，手里抱着个球，倒想不起来了。等你说出那句“去不去”，那人已经下了一层楼。", { mindset: 0.4, san: -0.8 }, "偶尔有人在群里喊起那个外号，你知道谁会退出聊天。"],
      ["ball", "喊本名，传球", "那人一把接住，照你肚子来了一下，你疼得蹲了下去。两个人都愣住了。过了一会儿你听见一句：“你先别笑，我还挺生气的。”你说我知道，你拉我起来。", { san: -0.5, peerFavor: 0.4 }, "后来一起打球，你一直叫那个人的大名。别人在边上喊别的，球就传不过去。"],
    ],
  },
  {
    series: "coat", key: "zip", part: 1, title: "拉链一直到下巴",
    body: [
      "体育课下来，你把球场边的外套一披，手伸进口袋，摸出两张五块。可你那件校服的口袋破了快一个月，连根笔芯都存不住。",
      "架子上已经空了。操场另一头，有个人边跑边往袖口里缩手，背后一个你眼熟的墨点。",
    ],
    choices: [
      ["run", "追上去换回来", "你喊了半个操场的“衣服”，体育老师以为出了什么事，吹哨把那班人全叫停了。穿你外套的同学红着脸过来交换，低声问：“你跑这么快干什么，我还能穿着它上大学啊？”", { san: -0.5, social: 0.4 }],
      ["desk", "交到值班室", "值班老师把两张钞票也登记进去。你穿着短袖挨到放学，取回自己的外套，口袋让人拿订书机咬了五口。第五颗钉没压实，你一伸手，指头上就冒出一颗圆滚滚的血珠。", { san: -0.4, mindset: 0.3 }],
    ],
  },
  {
    series: "coat", key: "relay", part: 2, after: "run", variant: "跑了半个操场", wait: 5, title: "追衣服那个",
    body: [
      "那天穿错你校服的同学在走廊上堵住你，说他们凑了几个班的人，放学轮着跑四百。“还差一个人。你跑那么快，能不能来一趟？”",
      "你把推辞的话都想好了，那人才指了指你的手腕。“你这块表能计时吧？”",
    ],
    choices: [
      ["time", "「我帮你们掐。」", "大拇指按在计时键上，你把每个人冲线时的秒数报得整座楼都听得见。最后一个人跑到半圈就开始走，你怕他难堪，把表停了。等他慢慢挪到终点，头一句话就是问你，快了几秒。", { social: 0.6, san: -0.4 }],
      ["race", "「给我也排一棒。」", "起跑的时候你还记得留力气，拐过弯就什么都忘了。最后那截直道怎么也跑不完。有人在终点笑得弯下腰来：“早知道我还穿你那件，在前头跑。”你扶着膝盖，腾出一只手给了他一拳。", { san: 0.6, mindset: -0.3 }, "很久以后有人问你的四百米成绩，你还想得起那句：前面要有人穿走我的衣服，能再快些。"],
    ],
  },
  {
    series: "coat", key: "needle", part: 2, after: "desk", variant: "口袋上多了五颗钉", wait: 4, title: "双股线",
    body: [
      "校服口袋又漏东西了。你去值班室借针线，老师一看就认了出来：“订书机我出的主意，后来人家又来问了好几趟，怕扎着你。”",
      "老师取下墙上那只老花镜盒，里头五颜六色的线都穿好了针。你正挑那根深蓝的，上回穿错你校服的同学从门口探进头来：“第五颗钉，我后来想起来，好像没按到底。”",
    ],
    choices: [
      ["show", "把当时扎的手指伸过去", "“哪儿？”那人把你手指翻来覆去地看。你也找不着了，只好凭印象指了个地方。老师给你们一人一张矮凳，你缝，那人替你扳着台灯。手一松，灯头就垂下来，烫得你手背一缩。起身的时候，两个人的腿都麻了。", { san: 0.5, social: 0.3 }],
      ["sew", "「你给我缝。」", "对方接过针，反过来比你还理直气壮：“那你别催。”你等了整整一个午休。针脚细密，线头藏进夹层，口袋浅得刚好能塞进两张对折的五块钱。", { san: -0.5, mindset: 0.5 }, "那件外套洗得发了白，伸手到兜底，还摸得到一排紧紧挨着的针脚。"],
    ],
  },
  {
    series: "coat", key: "watch", part: 3, after: "time", variant: "给跑步的人停了表", wait: 10, title: "最后一个人的成绩",
    body: [
      "操场边有人喊你，是上次走完四百米的那个。“你现在还掐表不？这回能跑完了。”他从书包夹层拿出一张记录单，日期排得密密麻麻。第一格空着，想叫你补上。",
      "你那天按停的时候，他才过两百米线。",
    ],
    choices: [
      ["admit", "「上次我没掐完。」", "他骂了一句，绕开你跑了。你站了一阵，听见远处有人喊：“按呀！”表上白白少了好几秒。他冲线，你照实一说，又挨了一句骂。第三回，总算给他掐准了。", { san: -0.6, peerFavor: 0.5 }, "有个人的第一张跑步记录，最上面一格一直空着。最下面那个数，你给他掐过两遍。"],
      ["cross", "在第一格画一道横线", "“什么意思？”“非正式比赛。”他很吃这套，请你在后面签了个裁判。跑完你报出成绩，他把表拿过去，认认真真核了小数点后两位，自己在记录单上添了一行：第一次正式比赛。", { mindset: 0.5, social: 0.2 }, "你当过一回田径裁判。那场比赛只有一个选手，跑完还要亲自验表。"],
    ],
  },
  {
    series: "coat", key: "box", part: 3, after: "show", variant: "两个人在值班室补了衣裳", wait: 9, title: "请自取",
    body: [
      "值班室换人了。你去借打气筒，一眼看见窗台上那个老花镜盒，盒盖上贴着“请自取”。最后一根针横躺在角落，线已经用完了。",
      "墙上多了一张失物招领。照片里，两张矮凳上各摆着一只一模一样的书包。",
    ],
    choices: [
      ["thread", "去小卖部买卷线", "你买了卷深蓝的，坐在窗台底下，穿好那根针。剩下的线绕在一截饼干盒上，每绕一圈，硬纸板就往里凹一点。新来的老师看了一阵，拉开抽屉，里头满满一盒针。“别放窗台了，借针的来找我拿。上面来查，说放外头危险。”", { pocketMoney: -2, mindset: 0.4 }, "以后去值班室借东西，偶尔还能看见那块硬纸板。露在蓝线外头的半个草莓，颜色已经晒没了。"],
      ["tip", "「包里找找作业本呢？」", "老师把窗户推开，递出来两本物理。“你看。”同一个班，同一个姓名。你翻了七八页，连大题算错的步骤都对得上。你俩盯着两道一模一样的错题，决定还是等失主自己来。", { reasoning: 0.2, san: 0.4 }, "后来你见过不少重名的人，连物理最后一问都错得一样的，只有值班室那两个。"],
    ],
  },
  {
    series: "photo", key: "blue", part: 1, title: "借一件白衬衫",
    body: [
      "来学校拍证件照的师傅带了一件白衬衫，后背开着，往前一披，两只燕尾夹夹紧，照完脱下来给下一个。轮到你，领子湿了一圈。",
      "“戴眼镜的都先摘掉。哎，你别这个表情，照片跟你好久的。”排在后头的人跺起了脚，想赶在小卖部关门前去买两根烤肠。",
    ],
    choices: [
      ["grin", "冲镜头龇牙", "闪光灯亮过一回，师傅才笑骂着叫你闭嘴。你照了张规矩的，走出好远还听见后头有人说，我也要照刚才那种。师傅说没那种，刚才那个留着贴我店里辟邪。", { san: 0.7, peerFavor: -0.2 }],
      ["wait", "「我等领子干了再来。」", "你站到队尾，衬衫被几十个人穿过，更湿了。收摊时师傅把它翻过来给你披上。拍完才发现夹子夹了一截头发进去，师傅让你别动，替你一根一根往外挑。", { san: -0.4, mindset: 0.4 }],
    ],
  },
  {
    series: "photo", key: "sample", part: 2, after: "grin", variant: "龇牙拍过一张", wait: 4, title: "样片",
    body: [
      "校门口那间小照相馆换了橱窗。两排小孩中间，你龇着一口大牙，底下印着：学生证件照，十分钟取。",
      "那天说要赶去买烤肠的那位，把一张橱窗的照片递到你面前：“你收了多少钱啊？”",
    ],
    choices: [
      ["remove", "去找师傅撤下来", "师傅从椅子上弹起来，跟你一块儿出去揭。胶带在玻璃上晒久了，一撕，脸留在上面。你俩蹲在门口拿湿毛巾擦了半天，最后他把营业时间贴在了你原来那个位置。", { mindset: 0.7, san: -0.5 }],
      ["deal", "「走，讨两根烤肠去。」", "师傅听完，问你们要原味还是脆骨。你俩在橱窗前啃完两根脆骨肠，又照着那张脸各做了一遍。走的时候你捋了捋头发，突然觉得印在玻璃上的人比你好看。", { peerFavor: 0.5, san: 0.4 }, "你人生头一回靠脸吃饭，吃的是一根脆骨烤肠。"],
    ],
  },
  {
    series: "photo", key: "seam", part: 2, after: "wait", variant: "反穿了衬衫", wait: 5, title: "商标在外头",
    body: [
      "证件照发下来，胸前一枚雪白的小布标，洗涤说明清清楚楚。你原想拿修正带盖掉，凑近一看，连“不可漂白”都认得出。",
      "同桌说师傅欠你一次重拍。你把照片交给班长，班长又给你退回来，说：“你这儿怎么还有个二维码？”",
    ],
    choices: [
      ["redo", "放学去重拍", "师傅认得你，翻遍电脑想找张备用的。那天最后一个就是你，再往后一张，是他自己举着一盘红烧肉。“新买的相机，试试拍热气。”你说这肉拍得挺好，人就一般。他气得把你摁到蓝布前头，拍了五张给你挑。", { san: -0.3, social: 0.5 }],
      ["cut", "请班长剪掉下半截", "班长拿美工刀裁完，在登记表上比了比，露出一片空白。你俩合计半天，把照片贴在正中间，上下各留一道白边。往后翻了几页，全班只有你一个人拍出了宽银幕的效果。", { san: 0.4, peerFavor: 0.2 }, "在那本花名册里，你的照片最小。班长说好找，翻到有白边那页就行。"],
    ],
  },
  {
    series: "photo", key: "glass", part: 3, after: "remove", variant: "揭过橱窗上的样片", wait: 10, title: "十点开门",
    body: [
      "照相馆在清东西。师傅拿着把小铲子刮玻璃，见你来了，指指那张营业时间：“你来揭，有惊喜。”",
      "你从“十点开门”那头往下撕，撕到“八点打烊”，玻璃上露出你那张样片。只剩一颗没擦掉的门牙，白得发亮。",
    ],
    choices: [
      ["tooth", "把门牙铲下来", "师傅撕了截透明胶，把那点白粘在你的学生卡背后。“给你留个全的就好了。”他说。你问底片呢。他指了指门口那堆按斤收走的东西。", { mindset: 0.4, san: -0.3 }, "那张旧学生卡背面有一小块透明胶，底下的白点早磨没了。"],
      ["leave", "「这个就留给下一家吧。」", "师傅把小铲子搁下，说下一家卖煎饼，早上五点半就开门，十点来找他们得饿肚子。他管你借了根笔，把营业时间改好，又贴在了那颗门牙上。", { san: 0.5, mindset: -0.1 }, "煎饼店的玻璃上贴着照相馆的营业时间。开门那一栏，是你借出去的蓝笔改的。"],
      ["pose", "「来，再照一个。」", "师傅把手机倚在纸箱上，定了十秒，跑到你旁边。倒数最后一下，他龇出了牙。你光顾着看他，拍出来就一张侧脸，嘴咧到了耳朵根。", { san: 0.7, social: 0.2 }, "照相馆拆掉以前，你跟师傅合过一张影。整间店里数他笑起来最上相。"],
    ],
  },
  {
    series: "photo", key: "steam", part: 3, after: "redo", variant: "重拍时看过红烧肉", wait: 8, title: "照片仅供参考",
    body: [
      "食堂开了个盖饭窗口。你端着餐盘排队，灯箱上那碗红烧肉越看越熟，尤其碗沿上缺的那一小块。打菜的问你吃什么，后厨有人笑着喊：“这份多来点热气！”",
      "给你重拍证件照的师傅从帘子后头钻出来。“认出来没？上回你夸我拍得好的那碗肉，印在菜单上了。”",
    ],
    choices: [
      ["compare", "把碗举到菜单旁边", "队伍后面有人一块一块帮你数，差了四块。师傅把漏勺接过去，在锅底使劲刮了刮，往你碗里补了四块土豆。下一位把餐盘举起来的时候，他赶紧钻回了帘子里。", { san: 0.6, peerFavor: 0.3 }, "后来你们班管红烧肉叫四块土豆，刚转来的人听得一头雾水。"],
      ["honest", "「我想吃拍照那一碗。」", "“那你得上我家吃去。我老婆烧的。”师傅隔着玻璃喊。打菜的人白了他一眼，说我一天做八百份，回去还得单给你做一份。师傅赶紧给你舀了勺汤，叫你走。", { san: 0.5, social: 0.3 }, "你琢磨过，照相馆那张红烧肉，没准是食堂师傅一年里唯一只给两个人烧的那一锅。"],
    ],
  },
  {
    series: "shade", key: "cord", part: 1, title: "靠窗的人负责拉帘",
    body: [
      "你刚趴下，后背就被圆珠笔轻轻戳了一下。“晒。”你把窗帘拉严。没过两分钟，前排绕过半间教室来找你：“拉开点行吗？我想把今天的作业写完，晚上早点睡。”",
      "突击检查午休的老师从门口经过。你们仨同时把脸埋进胳膊。圆珠笔又来戳你。",
    ],
    choices: [
      ["gap", "开条缝给前排", "一道又窄又亮的光斜斜落在那人的练习册上。过一会儿太阳偏了，册子跟着往过道上挪。你刚有点睡意，听见前头一声闷响，人连椅子翻下去了。", { peerFavor: 0.5, san: -0.5 }],
      ["dark", "把笔夺过来，接着睡", "这回睡得死沉。醒来嘴角一条红印，圆珠笔攥在手里，帘子扣得严严实实。前排的座位空着。有人说那人搬了块板子去厕所写，被年级主任连人带板子请走了。", { san: 0.8, peerFavor: -0.4 }],
    ],
  },
  {
    series: "shade", key: "map", part: 2, after: "gap", variant: "给前排留了条缝", wait: 4, title: "一张日照表",
    body: [
      "摔过一跤的同学研究出了新办法。窗台上贴着几小段胶带，标了十二点半、十二点四十、十二点五十。只要你每隔十分钟挪一下帘子，光就正好落在那张桌上。",
      "你问：“那我什么时候睡？”对方说：“我给你带一星期早饭。你自己出钱。”",
    ],
    choices: [
      ["breakfast", "「行，豆浆不要糖。」", "第一天你没睡，第二天挪错了方向，第三天豆浆是甜的。到周五，你俩都困得不行，前排抱着作业走过来，把脑袋搁在了窗台上。你第一次看见太阳底下有人睡得这么香。", { san: -0.7, peerFavor: 0.7 }],
      ["trade", "「中午咱俩换座。」", "换完才发现，前排正对着后门玻璃的反光。每次有人从外头过，你都以为主任进来了。等到真有人拍你肩膀，你猛地站起来喊了声老师好，把来换回座位的那人吓了一跳。", { san: -0.3, social: 0.5 }, "后来你再也没抢过靠门的位置。那扇玻璃能把走廊里每个路过的人都照成年级主任。"],
    ],
  },
  {
    series: "shade", key: "board", part: 2, after: "dark", variant: "没给前排开帘", wait: 5, title: "那块板子还在",
    body: [
      "年级办公室外面立了块旧画板，上头贴了张条：午休期间违规学习。有人在下面写：板子知错了吗？",
      "你碰到那位失主，才知道板子是从美术教室借的。借条上留的是另一个同学的名字，美术老师已经催了三回。",
    ],
    choices: [
      ["claim", "「我陪你去要。」", "主任不记得收过什么画板，叫你俩自己去拿。板子一翻过来，背面歪歪扭扭写满了字，全是过路人代它写的检讨。失主念到“我身为一块三合板”，蹲在门口笑得直不起腰。", { peerFavor: 0.6, san: 0.3 }],
      ["peel", "先去撕掉那张条", "你撕得太急，连木皮都揭下一片。失主瞧着那道白茬，把纸接过去，又按回原处。后来美术老师亲自去领了板子，你们俩在美术教室磨了一中午砂纸。", { san: -0.6, peerFavor: 0.3 }, "你在美术课上学得最扎实的一样本事，是顺着木纹打砂纸。"],
    ],
  },
  {
    series: "shade", key: "milk", part: 3, after: "breakfast", variant: "挪帘子换了一周带饭", wait: 9, title: "今天没人催",
    body: [
      "窗台上那几道记号已经对不上太阳了。过去托你拉帘的人最近天天睡，一觉睡过两遍起床铃，今天早读也趴着。桌角搁了两杯豆浆，一杯插着吸管，另一杯凉透了。",
      "你问是不是晚上又熬夜。那人闭着眼说：“我家楼下修路，夜里两点还在挖。你听，就这动静。”说着用指节敲了三下桌面。",
    ],
    choices: [
      ["cover", "替人举着课本", "你把两本书支成一堵墙，跟着全班大声念。隔了一会儿墙那头传来很轻的鼾声。早读下课，嗓子哑了半边，你喝掉那杯凉豆浆。还是甜的。", { san: -0.4, peerFavor: 0.7 }, "后来谁提起那篇古文，你先记起的总是背到第三段时，有人在你手底下打起了小呼噜。"],
      ["tap", "在桌上跟着敲三下", "对方睁开一只眼，接着敲了两下。你俩把修路的声响从头排了一遍，连倒车请注意都有。早读老师走过来，一手一本书，把你们隔开了两排。", { san: 0.6, academics: -0.1 }, "有几年，听到街上有车倒车，你总想接着敲两下桌子。"],
    ],
  },
  {
    series: "shade", key: "ply", part: 3, after: "claim", variant: "一起领回了画板", wait: 10, title: "三合板的检讨",
    body: [
      "美术教室在清旧物，有人认出画板背后那篇检讨，举着它挨班找作者。你走过去一看，底下不知什么时候添了一句：“我身为一块三合板，三层都想睡觉。”",
      "上回午休躲去写作业、让主任没收了画板的同学也过来了，小声问你：“想不想要？”",
    ],
    choices: [
      ["keep", "「你去问，我来搬。」", "美术老师说拿去吧。你把板子扛回教室，原想塞到柜子后面，试了几回，最后搁在两张同高的空凳上。午休结束，板子上多了两枚端端正正的鞋印。", { peerFavor: 0.5, san: 0.3 }, "你们班有一阵午休能把腿伸直。那块板子后来又压裂了一层。"],
      ["add", "借支笔，往下续一句", "你在落款处写：准睡。失主嫌你批得太小，找了支红色记号笔，挨着描粗三遍。下午老师把板子放到了走廊外头，批复朝里。下课再看，已经有人把它翻过来了。", { san: 0.7, social: 0.2 }, "你批过的第一张假条，收件人是块三合板。"],
    ],
  },
];

const serialTag = (key: string) => "school-serial:" + key;
const serialId = (key: string) => "school-serial-" + key;

function makeEvent(scene: Chapter): GameEvent {
  const id = serialId(scene.key);
  const label = serials[scene.series];
  const timingNote = scene.part === 1 ? "高一、高二在校上课期间"
    : scene.variant + "，至少 " + scene.wait + " 周后在校遇到" + (scene.part === 3 ? "，须已跨过开篇学期" : "");
  return {
    id, phase: "weekly", title: scene.title, body: [...scene.body], label, lowSanOptional: true,
    concealConsequences: true, inspiration: "原创",
    archive: {
      category: "常规校园", group: label, order: scene.part, timingNote,
      clusterKey: serialId(scene.series + "-" + scene.part),
      ...(scene.part !== 1 ? { variantLabel: scene.variant, variantKey: scene.key } : {}),
    },
    trigger: {
      earliestWeek: 1, latestWeek: 120,
      ...(scene.part === 1 ? {} : {
        requiredTags: [serialTag(scene.after)], minimumWeeksAfterTags: { [serialTag(scene.after)]: scene.wait },
      }),
    },
    choices: scene.choices.map(([key, title, result, effects]) => ({
      id: id + "-" + key, title, result, preview: "", effects: { ...effects, tags: [serialTag(key)] },
    })),
  };
}

export function schoolSerialCatalog(): GameEvent[] {
  return chapters.map(makeEvent);
}

type Week = {
  origin: string; week: number; firstSchoolWeek: number; secondSchoolWeek: number;
  firstExamWeek: number; secondExamWeek: number; term?: number;
  inClass: boolean; offCampus: boolean; leave: boolean; returned: boolean;
  tags: readonly string[]; resolved: readonly string[]; actions: readonly string[];
  roll: (key: string) => number;
};

export function schoolSerialForWeek(input: Week): GameEvent | null {
  const { week, term, inClass, offCampus, leave, firstSchoolWeek, secondSchoolWeek, firstExamWeek, secondExamWeek, tags, resolved, roll } = input;
  if (!inClass || offCampus || leave || !term || term > 4 || term < 1 || week < firstSchoolWeek + 1 || week >= secondSchoolWeek + 52) return null;
  if (week === firstExamWeek || week === secondExamWeek) return null;

  const dates = new Map<string, number>();
  for (const tag of tags) {
    const match = /^tag-week:school-serial:([a-z]+):([1-9]\d*)$/.exec(tag);
    if (!match || !tags.includes(serialTag(match[1]))) continue;
    const when = Number(match[2]);
    if (when < firstSchoolWeek || when > week) continue;
    if (week - when < 3) return null;
    dates.set(match[1], when);
  }

  const seen = (scene: Chapter) => resolved.includes(serialId(scene.key)) || scene.choices.some(([key]) => tags.includes(serialTag(key)));
  const played = chapters.filter(seen);
  const starts = new Map(played.filter(c => c.part === 1).map(c => [c.series, c]));
  const open: Chapter[] = [];
  const later: Chapter[] = [];
  for (const chapter of chapters) {
    const first = starts.get(chapter.series);
    if (chapter.part === 1) {
      if (!first && starts.size < 2 && term < 4 && week < secondSchoolWeek + 12) open.push(chapter);
      continue;
    }
    if (!first || played.some(c => c.series === chapter.series && c.part >= chapter.part)) continue;
    const priorWeek = dates.get(chapter.after);
    if (priorWeek === undefined || week - priorWeek < chapter.wait) continue;
    const openingWeek = first.choices.map(([key]) => dates.get(key)).find(value => value !== undefined);
    if (openingWeek === undefined || openingWeek > priorWeek) continue;
    if (chapter.part === 3) {
      // Week +20 from September's first Monday falls inside the four-week winter break.
      const termStart = [firstSchoolWeek, firstSchoolWeek + 20, secondSchoolWeek, secondSchoolWeek + 20][term - 1];
      if (openingWeek >= termStart) continue;
    }
    later.push(chapter);
  }
  const pool = later.length ? later : open;
  if (!pool.length || roll("visit") >= (later.length ? 0.65 : 0.2)) return null;
  const scene = pool[Math.floor(roll("chapter") * pool.length)];
  if (!scene) return null;
  const event = makeEvent(scene);
  event.trigger = { ...event.trigger, earliestWeek: week, latestWeek: week };
  return event;
}

export function schoolSerialEpilogue(tags: readonly string[]): string[] {
  let latest = -1;
  let echo = "";
  for (const chapter of chapters) {
    for (const [key, , , , line] of chapter.choices) {
      if (!line) continue;
      const index = tags.lastIndexOf(serialTag(key));
      if (index > latest) {
        latest = index;
        echo = line;
      }
    }
  }
  return echo ? [echo] : [];
}
