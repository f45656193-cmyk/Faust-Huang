import type { GameEffect, GameEvent } from "./game-data";

type Personality = "reserved" | "warm" | "competitive" | "playful" | "curious";
type Person = { id: string; name: string; personalityKey: Personality };
type Scene = {
  title: string;
  body: string[];
  choices: [id: string, title: string, result: string, effects: GameEffect, echo: string][];
};
type Story = { label: string; start: Scene; replies: Record<string, Scene> };

const stories: Record<Personality, Story> = {
  reserved: {
    label: "内敛 · 老楼梯",
    start: {
      title: "借我一个中午",
      body: [
        "旧楼三层往上是堵死的，楼梯还剩半截。你跟{NPC}有时候来这儿坐一坐，楼下找人的一抬头看不见脚，就掉头走了。",
        "今天你才爬到拐角，头顶落下一小团用过的纸。{NPC}伸手来捡，眼睛红得吓人。",
        "「这地方能借我一个中午吗？」",
      ],
      choices: [
        ["lend", "「那明天还我。」", "你下了半层，把书包带上的铁环捏在手心里，免得走一步响一下。有人在楼下问你看没看见{NPC}。你摇摇头。那人走了，你也只能跟着走，想了好久刚才那句话听着像不像在催债。", { peerFavor: 0.7, san: -0.4 }, "偶尔路过一段空楼梯，你还会放轻脚步。那天{NPC}没说为什么哭，你也一直没问。"],
        ["stay", "「我坐下头行吗？」", "上头没应声。你把书包往台阶上一垫，坐到预备铃响。{NPC}下来的时候贴着另一边的扶手，经过你才说：「我憋了一个中午，眼睛还是肿的吧？」你没敢仔细看。", { peerFavor: -0.6, san: -0.3 }, "你一直没弄清那天{NPC}究竟想不想让你留下。你记得最清楚的，是坐得太久，屁股底下硌出一排书包拉链的齿。"],
      ],
    },
    replies: {
      lend: {
        title: "一张逾期的借条",
        body: [
          "自从{NPC}跟你借了一个中午的清静，你就没再去过旧楼东头那半截楼梯。进出旧楼都走西头，远了两扇门。今天{NPC}在西头堵着你，往你手心里塞了张图书馆的催还单。",
          "书名那格涂白了，写着「半截楼梯」。借阅人是{NPC}，还书日期写着好些天前的一个星期二。",
          "「我去还过好几次。你都不在。」",
        ],
        choices: [
          ["fine", "「逾期得罚。」", "你掰着手指算，算出一根烤肠。{NPC}把你的手指一根根按回去：「加起来够两根了。」午饭后你们拎着两根烤肠坐回老地方。楼下有人喊这层怎么这么香，谁也没敢再动嘴。", { peerFavor: 1, san: 0.6 }, "你有张催还单一直没扔。{NPC}在罚款那栏画了两根烤肠，旁边还有你补的两道辣酱。"],
          ["renew", "「你再借段时间吧。」", "你在续借栏签了字。西边的窗台宽，晒得着太阳，这阵子你已经坐惯了。{NPC}低头把单子折回去，问你西头有没有地方坐两个人。你说得把花盆挪开。花盆一直也没挪。", { peerFavor: -0.7, san: 0.6 }, "说起那栋老楼，你想的是西窗下满手的太阳。{NPC}记得的大概是另一头，那里整天也照不进光。"],
        ],
      },
      stay: {
        title: "不出声的人也算",
        body: [
          "「上次我说借我一个中午，是想请你走。」",
          "{NPC}把这句话说得又轻又快。你们正并排往楼上走，走到那一级，当时书包上的铆钉刮出来的一道白印还在。",
          "「我知道你没出声。可我老看见你的影子，一会儿往左，一会儿往右。」",
        ],
        choices: [
          ["sorry", "「那天我该走的。」", "你顺手扶了一下栏杆，准备下楼。衣角让人勾住了。「今天又没请你走。」你往上挪了一级。两个人的影子一齐落到对面墙上。{NPC}伸手比了只嘴特别长的鸭子。", { peerFavor: 1.2, san: -0.2 }, "你至今只会一种手影。那只鸭子的嘴要张得很大，跟{NPC}那天比的一样。"],
          ["hurt", "「我在底下也不好受。」", "「嗯。」你等着下半句。{NPC}盯着地上那道白印，用鞋底蹭了很久。楼下有人上来，你们给人让开路，分到两边。等人过去，谁也没往中间靠。", { peerFavor: -0.8, mindset: 0.4 }, "后来碰见有人说两个人待着也能算独处，你会想起{NPC}。你们为这件事，各自委屈了好一阵。"],
        ],
      },
    },
  },
  warm: {
    label: "温和 · 一人一份",
    start: {
      title: "你不吃了吗",
      body: [
        "星期四食堂有锅贴。你排了两回队才买到两份。约好一起吃的{NPC}一路小跑过来，身后跟着个饿得脸发白的同学。",
        "「我那份给这位了，行吧？」没等你答话，{NPC}已经把盘子推了过去，挨着你坐下，很熟练地掰开一双筷子。你忽然有点烦。上个星期也是这么分的。",
      ],
      choices: [
        ["split", "把盘子往中间挪", "六个锅贴，一人三个。{NPC}把焦脆的底揭下来都搁你这边，自己去打了两碗免费汤。你喝完还是饿。出门的时候又让人拉住，说今天多亏有你。你咧了咧嘴，没笑出来。", { peerFavor: 0.4, san: -0.7 }, "你和{NPC}一起吃过多少顿饭都记不清了。偏记得那个星期四，三只锅贴，六块脆底。"],
        ["own", "「这份我得自己吃。」", "{NPC}的筷子停了一下，笑着说差点忘了你还在长个儿。等你吃完，那双筷子已经让指甲刮出了毛边。下午有人来问你俩是不是吵架了。你说没啊，今天锅贴挺好的。", { peerFavor: -0.5, san: 0.5 }, "后来你才知道，{NPC}小时候吃饭慢，挨饿也能捧着一双筷子等人。那天你吃得很快。"],
      ],
    },
    replies: {
      split: {
        title: "两只盘子扣得严严实实",
        body: [
          "这回轮到{NPC}先到。桌上两只盘子都拿空盘盖着，正好有人端着碗过来问吃什么，{NPC}很快地说卖完了。",
          "等人走远了，盘子才揭开。锅贴让热气焐得软塌塌的。「上回咱俩分一份锅贴，你没吃饱，怎么不跟我说？下午你问了三个人有没有面包。」",
        ],
        choices: [
          ["angry", "「我那天有点生你的气。」", "「怪不得。平常都先问我的。」{NPC}从书包里掏出一袋面包，压得跟书一样薄。你问每天都带？「就星期四。」你掰了一块，往里头夹了一只锅贴。", { peerFavor: 1, san: 0.3 }, "有阵子你一到星期四就想吃面包夹锅贴。别人听了直皱眉，只有{NPC}会问你，面包还要不要压薄。"],
          ["pass", "低头把那份吃完", "你怕一开口连上上回的账也翻出来。{NPC}给你倒了醋，试探着聊了一会儿下午的课。饭吃完了，醋也没动。你把碟子端去倒掉，才听见背后很轻的一声叹气。", { peerFavor: -0.5, san: 0.3 }, "锅贴泡了醋容易软。这件小事，{NPC}从前总记得替你留神。"],
        ],
      },
      own: {
        title: "食堂的回形栏杆",
        body: [
          "上回{NPC}把锅贴让给了别人，等着分你的，你没答应。打那以后，你们有好几个星期四没在一块儿吃饭了。今天食堂只有一个窗口开着，队伍拐了个弯，你们隔着栏杆碰了面。",
          "「那天我说你还在长个儿，他们学了半个月。」{NPC}小声说，「其实我后来买了碗面。你要不要去看看？拐角那家，有凳子。」",
        ],
        choices: [
          ["noodles", "从栏杆底下钻过去", "你钻到一半，书包卡住，{NPC}赶紧帮你往外拽。到了面摊你才明白为什么特意提凳子。店里统共一条长板凳，坐下的时候，两头得约好了同时往下坐。", { peerFavor: 1, social: 0.3 }, "那家面摊上，你跟{NPC}练出一个毛病。临起身，总先问身旁的人一声，我站了啊？"],
          ["queue", "「我快排到了。」", "「行，那我也再排会儿。」栏杆把你们越带越远。你端着饭出来，经过拐角那家面摊，见{NPC}已经坐在那儿，旁边空了半条板凳。你把餐盘端得稳稳的，从另一头绕了过去。", { peerFavor: -1, san: 0.4 }, "高中那几年你常去食堂，拐角那家的面却一直没吃过。{NPC}说有凳子，你记得。"],
        ],
      },
    },
  },
  competitive: {
    label: "好胜 · 十比十",
    start: {
      title: "最后两个球",
      body: [
        "放学后的水泥球台，十比十。你们约好连发两球再换人，谁先领先两分谁赢。旁边等着上场的催个不停，轮到你发球，两个都下了网。你拎起书包就走。",
        "{NPC}追到楼梯口，拿拍子挡在你面前：「第二个，你故意的吧？」",
        "第一个真是手滑。第二个你瞄准了网带中间起毛的地方。",
      ],
      choices: [
        ["yes", "「对，赶着回去写作业。」", "「你可以直接走啊。」{NPC}把球拍往胳肢窝里一夹，腾手去拉书包拉链。拉了三次都没拉上。你伸手帮忙，挨了一拍子，不重，拍子边沿在手背上印了一道红。", { peerFavor: -0.7, academics: 0.3 }, "有回你从楼上看人打球，想起{NPC}问的那句，第二个是不是故意的。换你在场边，你也看得出来。"],
        ["no", "「你有本事自己发一个试试。」", "{NPC}当真回去了。你站在楼上看，一连七八个球，落在起毛的那块网带上，蹦起来，往回滚。到第九个，你猜会过网。过了。你隔着半个操场叫了一声好。", { peerFavor: 0.3, san: -0.4 }, "隔着半个操场喊的那声好，{NPC}到底听到没有，你一直不知道。"],
      ],
    },
    replies: {
      yes: {
        title: "借条上的一局球",
        body: [
          "体育器材室的登记簿摊开着。{NPC}借了两块拍子，在归还时间那一栏写了句「等某人写完作业」。老师气得把本子扔出来叫重填。",
          "「今天有空了吗？」{NPC}把两块拍子翻过来，胶皮朝上，让你挑。你认得上回打到你手的那块，边上缺了个角。",
        ],
        choices: [
          ["play", "「手还疼呢。」", "{NPC}脸都变了。你摊开手，指指空着的掌心：「得拿块拍子才好。」拍子塞了过来，连带一声迟了好久的对不起。这回你们打到天黑，谁发球谁先喊一声，省得对面找不着。", { peerFavor: 1.2, san: 0.4 }, "天快黑的时候看不清白球，却很容易认出{NPC}。发球前有个小动作，拍子总先往裤腿上蹭两下。"],
          ["pass", "「你找别人吧。」", "你还是不太喜欢有人拿球拍拦路。{NPC}把缺角的那块递给旁边一个等了半天的同学。那天你写完作业下来，两个人还在打。围观的换了好几拨，倒没一个催的。", { peerFavor: -1, academics: 0.3 }, "偶尔你也纳闷，那天要是把第二个球发过网，你跟{NPC}是不是就能多打上几年。"],
        ],
      },
      no: {
        title: "打铁也得有个章程",
        body: [
          "旧网换成了铁板，球落上去，整个操场都听得见。{NPC}在铁板正中画了个白点，说今天改规矩，谁能打中这个点谁赢。",
          "白点大小刚好一枚硬币。你问画在这儿有什么讲究，{NPC}说：「这不就是你上回瞄了半天的地方？」",
        ],
        choices: [
          ["confess", "「让你看出来了。」", "「废话。平常你发球都不看台子。」{NPC}抬手一个空挥，学你当时急着走，左脚已经跨出去半步。你们轮流试，没一个打中的。收摊的时候你把球拍一搁，球滚过去，叮。", { peerFavor: 0.9, mindset: 0.2 }, "你跟{NPC}有过一场争议很大的胜负。落在球台上自己滚过去的球，到底算不算一分？"],
          ["aim", "退到白线后发球", "球正中白点，响得干脆。你想让{NPC}也试试，球拍却已经收起来了。「还真能想打哪儿就打哪儿啊。」你这才听出那句话里的火气，想再发一回，又怕自己还打得中。", { peerFavor: -0.7, mindset: 0.4 }, "你记得自己最准的那个发球。也记得{NPC}把球拍收回包里，连拍套都没顾上装。"],
        ],
      },
    },
  },
  playful: {
    label: "爱开玩笑 · 配音",
    start: {
      title: "谁动了我的虾",
      body: [
        "上礼拜在图书馆打盹，你突然坐起来，问了句「谁动了我的虾」。醒来对面只有{NPC}一个，头埋在两条胳膊里，笑得桌子都在颤。你说不许往外讲，桌子又颤了两下，才听见一声好。",
        "今天午饭，有人拿筷子往你盘子边一指，捏着嗓子说了那句话。一桌子人都看向{NPC}，等着听原版。",
      ],
      choices: [
        ["act", "抢在前面学一遍", "「你们学得不像，我当时都快哭了。」你两只手往桌上一撑，猛地坐直。对面几个人笑趴下了。{NPC}把盘子里的虾夹给你，你盯着虾须，越想越不是滋味。", { social: 0.6, peerFavor: -0.3, san: -0.4 }, "谁动了你的虾？你跟{NPC}都没想起来问过，那个梦最初讲了件什么事。"],
        ["quiet", "「你答应我不讲的。」", "一桌子筷子都缩了回去。{NPC}赔着笑说只跟一个人讲过。旁边那位立刻说我也只跟一个人讲过。再往下一位仔细想了想，举起两根指头。", { peerFavor: -0.8, mindset: 0.4 }, "你和{NPC}的秘密，最多的时候坐满了一整张饭桌。"],
      ],
    },
    replies: {
      act: {
        title: "有偿收购梦话",
        body: [
          "自从你在饭桌上学了一回自己的梦话，走到哪儿都有人问「谁动了我的虾」。今天有人来打听续集，{NPC}从口袋里掏出一张小纸条，说从现在起一句五块，本人亲笔签名另算。",
          "人都走了，{NPC}还笑着。你把那张纸翻过来，背面练了七八个跟你一模一样的签名。",
        ],
        choices: [
          ["stop", "「我其实挺烦的。」", "笑容还挂在那张脸上，半天才落下去。「那天你学得那么起劲，我还以为……」纸条在你面前撕成了碎片。{NPC}收拾得很慢，最后一点纸屑粘在校裤上，你帮着拍了两下。", { peerFavor: 0.8, san: -0.2 }, "后来别人拿你开玩笑，{NPC}总先看你一眼。你们碰上目光，有时笑，有时一块儿翻白眼。"],
          ["tear", "把签名那一半撕下来", "你把几个签名折好塞回兜里。「这个我真不喜欢。」{NPC}哦了一声，把剩下那半张也收了。下午有人问你俩又有什么新段子，{NPC}说散伙了，各干各的。", { peerFavor: -0.6, mindset: 0.4 }, "有阵子你特意换了个签名。换完又觉得白费工夫，能学得那么像的只有{NPC}。"],
        ],
      },
      quiet: {
        title: "最后一只虾",
        body: [
          "午饭又吃虾。有人捏着嗓子学你在图书馆说的那句梦话，刚喊了声「谁动了我的」，{NPC}往嘴里塞了两只，含含糊糊地说：「我动的，还有谁要问？」",
          "出食堂时你听见一声很响的咳嗽。{NPC}蹲在台阶边，手里攥着两张纸，抬眼看你。「太丢人了，能不能替我挡一下？」",
        ],
        choices: [
          ["stand", "站过去", "你把外套下摆往旁边扯了扯。身后那位终于把嘴里的虾壳吐干净了。过一会儿，背后响起一声很小的「对不起」。你问是不是把油蹭我身上了。{NPC}说两件事都对不起。", { peerFavor: 1.1, san: 0.3 }, "你们后来算过，那两只虾，加上{NPC}赔你洗衣服用的半块肥皂，是那顿午饭里最贵的菜。"],
          ["tissue", "把纸巾放到旁边", "「我在这儿也丢人。」你放下纸巾，跟着人流下了台阶。走了几步，听见有人问{NPC}怎么了。这回传过来的是一声很清楚的，别问了。", { peerFavor: -0.8, san: 0.3 }, "那天台阶上还有不少空地方。你从{NPC}身边走开的时候，特意绕了个弯。"],
        ],
      },
    },
  },
  curious: {
    label: "好奇 · 校猫户口",
    start: {
      title: "它到底叫什么",
      body: [
        "车棚那只黄猫有十几个名字，叫哪个都来。{NPC}连着几天放学跟在它后头，今天有了新发现：这猫走到南墙根底下，有人从墙洞里伸出一把小梳子给它梳背。",
        "「手指头上有个创可贴，上面画着颗草莓。」{NPC}说，「我在学校里见过。你陪我去等一回，行吗？」",
      ],
      choices: [
        ["watch", "「墙里还是墙外？」", "你俩一人一边，你蹲在墙外。猫来了，梳子也来了。你从花坛后面站起来，正撞见一个扎红领巾的小孩。小孩吓得拔腿就跑。墙那头{NPC}还在问，看清草莓没？", { peerFavor: 0.5, san: -0.5 }, "你和{NPC}给那只黄猫查过户口，查到一颗草莓，线索就断了。"],
        ["leave", "「你别吓着人家。」", "「那你猜小梳子哪儿来的？」你说两元店里有的是。{NPC}半信半疑，出校门一路问过去，问到第三家，总算找到一模一样的。你都快走到路口了，还能听见背后喊，明明三块！", { peerFavor: -0.3, san: 0.4 }, "你路过两元店，看见那种小梳子，总会想起{NPC}隔着整条街喊的价钱。"],
      ],
    },
    replies: {
      watch: {
        title: "墙洞里的通缉令",
        body: [
          "南墙洞里塞着一张儿童画。一个穿校服的人从花坛里冒出头来，额头上三个大字，偷猫贼。下面一排歪歪扭扭的问号。",
          "{NPC}拿着画端详你半天：「画得还挺像。要不咱们给人家回个信？」",
        ],
        choices: [
          ["draw", "「你也得画进去。」", "两个人，一堵墙，中间一只猫。你给{NPC}添了副望远镜。隔天洞口塞回来一张新的，红领巾那头也有一架望远镜。画上你和那孩子各占一头，隔着一丛花，谁也看不见谁。", { peerFavor: 0.9, san: 0.5 }, "那张画最后归了{NPC}。你们拿它当过好几回地图，谁也没弄明白那天小孩到底躲在哪儿。"],
          ["stop", "「别拿我的脸逗了。」", "{NPC}把画翻扣过来，说了声好。你俩站到黄猫从墙洞里钻出来。它贴着你的裤脚来回蹭了两趟。往常{NPC}早该蹲下来看它了，今天只问你走不走。", { peerFavor: -0.7, mindset: 0.3 }, "后来再想起那张画，你倒有点好奇，{NPC}到底从哪儿看出来画的是你。"],
        ],
      },
      leave: {
        title: "一把用不上的小梳子",
        body: [
          "「我知道为什么咱们叫它什么它都答应了。」{NPC}带你去看车棚门口新贴的寻猫启事。照片上的黄猫缺了一截尾巴，名字叫师傅。你低头看看脚边那只，尾巴长得足够绕你脚踝一圈。",
          "「两只。咱俩以前见的就有两只。」{NPC}往兜里一摸，真掏出一把三块钱的小梳子。",
        ],
        choices: [
          ["find", "「师傅，出来！」", "你冲南墙叫了两声，传达室里探出三个脑袋。{NPC}一路笑一路跑，跑到墙洞边，忽然招手叫你过去。洞里露出半截短尾巴，一下一下，扫着梳子齿。", { peerFavor: 0.9, social: 0.3 }, "有段时间你和{NPC}都很怕坐出租车。刚喊一声师傅，旁边那个人就开始笑。"],
          ["stay", "「那这只叫什么？」", "「回来再研究。」{NPC}把书包塞给你去找短尾巴。你一手一个书包，在车棚等到值班大爷来催。远远地看见{NPC}抱着猫，跟失主有说有笑地从另一头走了。", { peerFavor: -0.9, san: -0.4 }, "你记得{NPC}那只书包有多沉。至于长尾巴那只猫，你后来索性就叫它长尾巴。"],
        ],
      },
    },
  },
};

type SceneInfo = { personality: Personality; part: string; scene: Scene };
const catalog = (Object.keys(stories) as Personality[]).flatMap(personality => {
  const story = stories[personality];
  return [
    { personality, part: "start", scene: story.start },
    ...Object.entries(story.replies).map(([part, scene]) => ({ personality, part, scene })),
  ];
});

function entry({ personality, part, scene }: SceneInfo, week?: number, person?: Person, after?: string): GameEvent {
  const alias = `confidant-${personality}-${part}`;
  const story = stories[personality];
  const first = part === "start";
  const suffix = person ? "-" + person.id : "";
  return {
    id: alias + suffix, textAlias: alias, ...(person ? { textVariables: { NPC: person.name } } : {}),
    phase: "weekly", label: "两个人的事", title: scene.title, body: scene.body,
    lowSanOptional: true, concealConsequences: true, inspiration: "原创",
    archive: {
      category: "人物关系", group: story.label, order: first ? 1 : 2,
      clusterKey: "confidant-" + personality + (first ? "-start" : "-reply"),
      ...(!first ? { variantKey: part, variantLabel: story.start.choices.find(([id]) => id === part)?.[1] } : {}),
      timingNote: first ? "同校同届挚友或恋人，在校上课周" : "四周后，仍与同一人亲近且在校上课",
    },
    trigger: {
      earliestWeek: week ?? 1, latestWeek: week ?? 160,
      ...(after ? { requiredTags: [after], minimumWeeksAfterTags: { [after]: 4 } } : {}),
    },
    choices: scene.choices.map(([key, title, result, effects]) => ({
      id: alias + "-" + key + suffix, textAlias: key, title, result, preview: "",
      effects: person ? {
        ...effects,
        tags: [`confidant:${personality}:${part}:${key}:${encodeURIComponent(person.id)}:${encodeURIComponent(person.name)}`],
      } : effects,
    })),
  };
}

export function confidantSerialCatalog(): GameEvent[] {
  return catalog.map(scene => entry(scene));
}

// Save the actor and the name as it was when this scene was played. The ending may
// run long after a breakup, when that person is no longer in the active roster.
function memory(tag: string) {
  const parts = tag.split(":");
  if (parts.length !== 6 || parts[0] !== "confidant") return;
  const [, personality, part, key, actor, name] = parts;
  const scene = catalog.find(s => s.personality === personality && s.part === part);
  const choice = scene?.scene.choices.find(([id]) => id === key);
  if (!scene || !choice || !actor || !name) return;
  try {
    return { tag, personality: scene.personality, part, key, actor: decodeURIComponent(actor),
      name: decodeURIComponent(name), echo: choice[4] };
  } catch {
    return;
  }
}

export function confidantSerialForWeek(input: {
  week: number; inClass: boolean; tags: readonly string[]; resolved: readonly string[];
  roll: (key: string) => number; candidates: Person[];
}): GameEvent | null {
  const { week, inClass, candidates, tags, resolved, roll } = input;
  if (!inClass || !candidates.length || !Number.isSafeInteger(week) || week < 1) return null;
  const opened = tags.find(tag => tag.startsWith("confidant:"));
  if (!opened) {
    if (resolved.some(id => id.startsWith("confidant-")) || roll("confidant-start") >= 0.2) return null;
    const person = candidates[Math.floor(roll("confidant-actor") * candidates.length)];
    const scene = person && catalog.find(s => s.personality === person.personalityKey && s.part === "start");
    return scene ? entry(scene, week, person) : null;
  }
  const start = memory(opened);
  if (!start || start.part !== "start" || tags.some(t => t !== opened && t.startsWith("confidant:"))) return null;
  const prefix = "tag-week:" + opened + ":";
  const when = Number(tags.find(t => t.startsWith(prefix))?.slice(prefix.length));
  if (!Number.isSafeInteger(when) || when < 1 || week - when < 4) return null;
  const person = candidates.find(p => p.id === start.actor && p.personalityKey === start.personality);
  const scene = catalog.find(s => s.personality === start.personality && s.part === start.key);
  if (!person || !scene) return null;
  const event = entry(scene, week, person, opened);
  if (resolved.includes(event.id) || roll("confidant-reply") >= 0.45) return null;
  return event;
}

export function confidantEpilogue(tags: readonly string[] = []): string[] {
  const entries = tags.filter(t => t.startsWith("confidant:")).map(memory);
  const start = entries.find(m => m?.part === "start");
  if (!start) return [];
  const latest = entries.find(m => m?.actor === start.actor && m?.personality === start.personality &&
    m?.part === start.key) ?? start;
  return [latest.echo.replaceAll("{NPC}", () => latest.name)];
}
