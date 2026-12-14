import type { GameEffect, GameEvent } from "./game-data";

type Serial = "dinner" | "fourth" | "model";
const titles: Record<Serial, string> = {
  dinner: "请勿奔跑", fourth: "本楼没有四层", model: "范文",
};

type Chapter = {
  serial: Serial;
  key: string;
  title: string;
  body: string[];
  choices: { key: string; title: string; result: string; effects: GameEffect; echo: string }[];
} & (
  | { part: 1 }
  | { part: 2 | 3; after: string; variant: string; wait: number }
);

const chapters: Chapter[] = [
  {
    serial: "dinner", key: "slope", part: 1, title: "食堂门口那段下坡",
    body: [
      "下课铃一响，数学老师说再占两分钟。你站起来，露出胳膊上的红袖章，他准你先走。后面有人很响地咽了一口口水。",
      "今天轮你在食堂门口抓跑步的。头一批人跑得太快，等你把喇叭拧开，连背影都没了。过了好一会儿，坡顶上跑下来一个你叫得出名字的。就是刚才咽口水的那个男生。",
      "「停！几班的？」值周老师在你背后问。",
    ],
    choices: [
      {
        key: "ink", title: "低头登记",
        result: "你俩在同一张表的两头签了名，扣的是自己班的分。他走出去没多远，回头冲你喊了声叛徒。放学前班主任点名批评了两个人。一个没给班集体争光，一个连自己班的人都管不住。你听到第二个，反倒有点想笑。",
        effects: { san: -1.5, mindset: 0.3 },
        echo: "再听见有人喊叛徒，是一群小孩在玩捉迷藏。你站在路边，竟还想替当年那个戴红袖章的自己分辩一句，老师就在我背后啊。",
      },
      {
        key: "tell", title: "「他刚下课。」",
        result: "「我问他几班的。」你报了班号，跟着又供出了数学老师。值周老师拿笔在手里转了两圈，叫他去吃饭，叫你留一留。他要你从头说一遍，几点打的铃，你几点到的岗，平常拖不拖。",
        effects: { social: 1.2, san: -1 },
        echo: "聊起高中的数学老师，别人记得他板书漂亮，字能写得跟尺子量过一样齐。轮到你，脱口而出的是「再占两分钟」。桌上好几个人异口同声地替他接了一句，「只讲完这一问。」",
      },
      {
        key: "walk", title: "「下坡，没刹住。」",
        result: "那男生很配合地往前又冲了两步，伸手抱住一棵香樟。老师气笑了，罚你们两个在树底下站到收岗。等站得能闻见泔水桶里的酸味了，他才把脸从树上揭下来，问你还吃不吃，书包里有一包方便面，没调料。",
        effects: { san: -2, social: 1.5, mindset: 0.7 },
        echo: "很久以后你路过学校，隔着铁栏杆，看见那棵香樟长粗了许多。你估摸了一下，当年那个男生现在再冲下坡来，两只手未必能在树后头碰得上。",
      },
    ],
  },
  {
    serial: "dinner", key: "ink", part: 2, after: "slope-ink", variant: "登记了同班同学", wait: 3,
    title: "「叛徒，等我一下。」",
    body: [
      "上回你值周，在食堂门口逮着同班男生跑下坡，记了他的名字。从那天起，他就管你叫叛徒，旁人也跟着叫。今天下课你已经走到了楼梯拐角，听见这一声，居然很顺口地答了句「快点」。有两个高年级的回头看你。",
      "他把一张折得跟校园卡一样大的纸摊在你手心里。值周安排表，午休查寝那一栏，他拿红笔圈了个「两人」。查寝的要赶在大家回宿舍前到岗，食堂让他们凭表先打饭。",
      "「去不去吃小炒？」你抹平最上头那道折痕，露出日期。是昨天的。",
    ],
    choices: [
      {
        key: "line", title: "「别这么叫我。」",
        result: "他说玩笑也开不起。你说是。两人隔着一级楼梯站了一会儿，楼上的人嫌堵，都从中间挤过去。下到一楼，他像平常一样喊了声「哎」。你没回头。他这才规规矩矩地叫了你的全名。「你说，昨天的表，阿姨看得出来吗？」",
        effects: { mindset: 1.2, social: -0.4 },
        echo: "好久以后，群里有人找当年值周的那个同学，发了个「叛徒在吗」，没几秒又撤了回去。你还在想要不要答应，那人已经重新发了一遍。这回，叫的是你的全名。",
      },
      {
        key: "eat", title: "「你去前面试。」",
        result: "他把拇指摁在日期上，阿姨隔着玻璃指了指，叫他挪开。「怎么，昨天的午饭今天才来吃？」后头一排人都笑了。他红着脸要往回走，阿姨又喊住他，「卡倒是刷了再走啊。」你俩赶紧一人掏出一张校园卡。那顿小炒吃得真慢，走廊里人都走光了，盘底还剩好几粒花生。",
        effects: { san: 1.8, social: 0.8 },
        echo: "后来去哪里排队，你都忍不住先看一眼队尾。排过最长的一回，足足两个钟头。可你记得最清楚的，还是那顿迟了一天的午饭。从下课铃响到刷完校园卡，手表上的分针才走了三小格。",
      },
    ],
  },
  {
    serial: "dinner", key: "bell", part: 2, after: "slope-tell", variant: "说了拖堂的事", wait: 3,
    title: "还剩半道题",
    body: [
      "上回值周老师问起来，你照实说了数学课常拖堂的事。打那以后，数学老师一听见铃就放下粉笔。有一回停在「所以」上，第二天又从「所以」讲起。大家起初拍手叫好，后来发现差的那几分钟全从自习里扣。",
      "这天他夹着书走到门口，回身问了你一句，「今天这个速度怎么样，赶得上吃饭吗？」",
      "身后那声收书包的拉链响到一半，停了。",
    ],
    choices: [
      {
        key: "no", title: "「还差点。」",
        result: "有个人笑出了声。老师说那你们把钟拨快五分钟好了。午休前班长真搬了凳子去拨，英语老师进门看了看表，以为自己迟到了，急得把听力放了两遍开头。下午那只钟就给人摘走了。",
        effects: { mindset: 0.8, social: 1.4, academics: -0.6 },
        echo: "你在别处上课，遇到一个总爱把表拨快的人。你跟他讲那只快了五分钟的挂钟，讲到一半笑得说不下去。他听完也笑了，问你们学校没电铃吗。是啊，明明有电铃。",
      },
      {
        key: "stay", title: "「老师，这步没听懂。」",
        result: "拉链哗的一声拉到底。全班都走了。他把书摊在窗台上，画到第三遍才看出来，你前面那条辅助线就连错了点。去食堂的路上他也走得很快，走到下坡那儿，两个人各自把步子收住了。",
        effects: { academics: 1.5, san: -1 },
        echo: "有阵子你常常梦见那位数学老师。梦里你们谁也不讲题，两个人走在食堂门前，菜快卖完了，脚底下是个很长的下坡，越着急越走得慢。",
      },
    ],
  },
  {
    serial: "dinner", key: "tree", part: 2, after: "slope-walk", variant: "在树下陪站", wait: 4,
    title: "香樟树下的生意",
    body: [
      "一到饭点，树底下就站着个背书包卖面包的。你认出了那天抱树的男生。他妈在面包房上班，卖不完的员工便宜买走。他吃了一整个暑假的肉松卷。",
      "「你摸，还是软的。」他说。你捏了捏，又问赚多少。他数了数包里鼓出来的几个角，「今天能少吃四个。」",
    ],
    choices: [
      {
        key: "taste", title: "尝尝碎的那个",
        result: "肉松全粘在塑料袋上，你把袋子翻过来舔，正好碰到从食堂吃完饭回来的同学。「看吧，」他拍了拍你的背，「好吃到这个地步。」又卖出去两个。你问剩下的呢，他撕开一个，坐到花坛边上吃起来。",
        effects: { san: 1, social: 0.6 },
        echo: "后来有家面包店开张，试吃盘里码着一排肉松卷。你拣了块最小的，在舌头上抿了一会儿。差了点什么。走出去半条街才想起来，高一那次，吃到嘴里还有股塑料袋味。",
      },
      {
        key: "meal", title: "「你就不想吃顿饭吗？」",
        result: "「我想吃鱼。」这句话他答得很快。你给他看了会儿包，顺便替他推销，生意不好。回来时他端着一碗鱼，拎一袋饭，两手都空不出来。你问他怎么还给你带了，他把碗往远处一让，「都是我的。」",
        effects: { san: -1.3, social: 1.6 },
        echo: "有人问你高中食堂哪道菜好吃。你说鱼。说完才想起自己没买过那碗鱼，倒是坐在树底下看一个人吃过。他先把大刺全拣出来，饭往汤里一扣，连碗边也刮干净了。",
      },
    ],
  },
  {
    serial: "dinner", key: "queue", part: 3, after: "ink-eat", variant: "拿昨天的值周安排表去打饭", wait: 8,
    title: "「今天的，真的。」",
    body: [
      "高二换了吃饭的时间。你跟高一叫你叛徒的那位在小炒窗口各排了一队，约好谁先到谁打两份。队尾两个高一的举着张值周安排表，挨个儿问，中午要查寝，能不能让他们先打。",
      "「哪天的？」他隔着两队人问。举表的那个赶紧把手指头挪开。「今天的，真的。」",
      "他踮起脚来找你，冲你挤了挤眼。师傅正拿铲子把锅底的肉往一块儿赶。",
    ],
    choices: [
      {
        key: "space", title: "给他们让个空",
        result: "两个新生分了最后那一点肉。你去另一队找人，他已经替你点好了，两大碗甜粥。你问他为什么不买饭，他把粥推过来，叫你自己捞。沉在碗底的，居然各有一个肉包。",
        effects: { san: 0.8, social: 1 },
        echo: "你把肉包掰碎泡在粥里，招来一桌人的嫌弃。你也嫌弃。同样的吃法，高二在食堂里吃得满头是汗，怎么今天就这么难吃。",
      },
      {
        key: "two", title: "「师傅，两份。」",
        result: "「就剩一份了。下一个！」你和他各夹一筷子，轮到最后一片，他拿筷子从中间割了半天，才发现是块姜。隔壁窗口前，那张值周安排表还在人头顶上晃。",
        effects: { san: 1.3, mindset: -0.6 },
        echo: "有一年你跟老同学吵起来，争的是高中食堂的小炒到底放不放姜。你说放，他说不放。过了半夜，他在群里回了个「放」，补了一句，「好大一块。」",
      },
    ],
  },
  {
    serial: "fourth", key: "noon", part: 1, title: "本楼没有四层",
    body: [
      "「我妈来开家长会，走到四楼，就再也没有下来。」",
      "午睡时，前排从胳膊底下递过来一本英语听写本。翻开头一页是这行字。这栋楼一共三层，再往上只有一间小水房。",
      "后面换了好几种笔迹。有人写他妈去水房打水了，有人不答应，拿红笔批了句「打你个头，水房早锁了」。写到一半就断了，下面留了大半张空纸。窗帘拉着，从缝里漏进来一线光，正照着你表上的分针。离起床还有十二分钟。",
    ],
    choices: [
      {
        key: "write", title: "替他往下写",
        result: "「后来我的小孩也读这所学校。我去开家长会，走到四楼，碰见我妈。她扯住我耳朵，问我怎么考这么点。」你想了半天，给这个倒霉的成年人又添了两字，秃顶。下午第一节听写，你写完日期，趴下去就睡着了。",
        effects: { san: -1, mindset: 1.5, academics: -0.6 },
        echo: "吃饭的时候，隔壁桌一个秃顶的男人接了个电话，老老实实地叫了声妈。你把饭咽下去，差点把高一午休时编的那段故事也讲了出来。",
      },
      {
        key: "lock", title: "去看一眼水房",
        result: "楼梯间的声控灯白天不亮。你走到最上头，门上挂着把锈锁，门缝底下往外淌水。你把鞋横在那股水前头，等它漫过来。值班老师从底下探出头，「上面那个，水关了没？」你吓得一脚踩进水里。",
        effects: { san: -1.5, reasoning: 0.5 },
        echo: "偶尔梦到水房。水从那扇上了锁的门底下淌出来，顺着楼梯一级一级往下落。你站在最上面，鞋袜都湿透了，底下的人翻个身，还在睡午觉。",
      },
      {
        key: "sleep", title: "还给前排，睡觉",
        result: "你翻了个面，左脸换右脸。梦里有人推开班门来认领自己的小孩，一排排往下数。数到你这儿，前排把你摇醒了。一条胳膊麻得厉害，你想把手抬到桌上来，手背啪的一下打了自己的嘴。",
        effects: { san: 2, mindset: -0.4 },
        echo: "你有过一阵午睡的习惯，总把左手枕在耳朵底下。醒来先不敢动，等麻劲过去，再慢慢地收回来。有一次睡糊涂了，竟伸手往前摸了摸，想问问那本小说传到哪儿了。",
      },
    ],
  },
  {
    serial: "fourth", key: "author", part: 2, after: "noon-write", variant: "写了秃顶那一段", wait: 3,
    title: "作者有话要说",
    body: [
      "午睡铃后，有人蹲在你的桌子底下。",
      "「你能不能把我写年轻一点？」",
      "你低头一看，是在听写本上写下「我妈来开家长会，走到四楼，就再也没有下来」的男生。他指指你续写的那段，又给你看了看自己的发际线。你忙说秃顶可以删。他摇头，「我妈要是看见我这么大了，她就知道自己在楼上待了好多年。」",
    ],
    choices: [
      {
        key: "young", title: "「那就跟现在一样大。」",
        result: "你们把后半段改成他替爸爸去给自己开家长会。一个妈，一个儿子，各自抱着条从隔壁搬来的小板凳，在教室门前遇上了。写到这儿他说可以了，把「秃顶」两字圈起来，拉根线，一直拉到班主任头上。",
        effects: { social: 1.5, san: -0.6 },
        echo: "有年碰到一位老同学，你问他，那本小说后来写到哪儿了？他说水房后面还藏着一截楼梯。你问通到几层，他说不知道，那一段是他刚编的。",
      },
      {
        key: "wait", title: "「她知道了会怎么说？」",
        result: "他就靠着你那一摞书坐到地上，想了足有半个午休。你困得快睡过去，听见底下的人说，「她大概会问，衣服收了没有。」他把这几个字挤在你那段话的最后，翻到封面，给本子起了个书名。",
        effects: { san: 0.6, social: 1 },
        echo: "起风了，阳台上的衣架叮叮当当撞在一起。你忙着把衣服往屋里收，冷不丁想起高一那个男生。费了半个午休，他才替在四楼失踪了许多年的妈妈，想起这一件要紧事。",
      },
    ],
  },
  {
    serial: "fourth", key: "water", part: 2, after: "noon-lock", variant: "去过水房", wait: 3,
    title: "有人把你写了进去",
    body: [
      "上回你去看传说中的四楼水房，门缝底下淌出来的水打湿了鞋。最近班上却在传，四楼有个趁人睡午觉出来洗鞋的鬼。鬼只有一只脚，拿鞋堵着门，水再大一点，就把它冲下来了。",
      "你很想认识一下这位作家。正巧听写本又传到手里，这回最后一页附了张征集启事，重金征求另一只脚的下落。重金的金字旁边，粘了枚五角钱的硬币。",
    ],
    choices: [
      {
        key: "claim", title: "「另一只在我这儿。」",
        result: "你把左鞋脱下来，摆上窗台，撕走了硬币。前排笑得整张桌子都在摇。午睡检查员在后窗站了半天，没看清谁在笑，倒是看清了鞋里的姓名贴。下午的通报里，全校就你一个「晾晒不当」。",
        effects: { social: 1.8, san: -1.1, pocketMoney: 0.5 },
        echo: "后来有回大家轮流讲自己受过什么处分，你说晾晒不当。人家问晾了什么，你答，鬼的另一只脚。闹了半宿，谁都不信这四个字真上过学校的通报。",
      },
      {
        key: "hide", title: "把硬币拓在纸上",
        result: "铅笔横过来擦了几下，纸上现出一朵荷花。你沿着那个圆圈画了只井盖，从孔里伸出五个脚趾头。过了两排，有人把五角钱递过来，说画画那个得奖了。",
        effects: { pocketMoney: 0.5, mindset: 1 },
        echo: "有个孩子请你替他画一朵荷花，你问有没有硬币。花纹拓出来，他问为什么底下还长着脚趾。你把铅笔停在纸上。画得太顺手，自己都没察觉。",
      },
    ],
  },
  {
    serial: "fourth", key: "sleep", part: 2, after: "noon-sleep", variant: "把本子传了下去", wait: 4,
    title: "你睡着的时候",
    body: [
      "英语听写本传完一本，又传完一本。前排说要给《本楼没有四层》画插图，问能不能画你。你说画吧。她叫你把头往下埋，别动，让她仔细看看你耳朵后面。",
      "「我演谁？」",
      "「上次你把本子传回来的时候，正好留了大半页。我就写有个同学一直睡，外面过了二十年，学校都拆了，挖掘机绕着那张课桌挖。」",
    ],
    choices: [
      {
        key: "pose", title: "趴好，给她画",
        result: "她画到你头发的时候，你真睡了。等醒过来，隔壁班已经有人在看那张画。废墟里一张课桌，一台挖掘机。开挖掘机的戴着耳罩，司机旁边立了个小牌子，请勿喧哗。",
        effects: { san: 2, social: 0.7 },
        echo: "你见过一张旧校舍拆迁的照片。瓦砾堆在一起，挖掘机停在画面右边。拇指和食指往两边一分，你把照片放大，在废墟里找起自己的课桌来。",
      },
      {
        key: "see", title: "「我要看前两本。」",
        result: "前一本借到了，后一本扣在老师那儿。你趴在胳膊里读到起床，四楼已经开了家银行，专门把睡着的时间借给晚上不够睡的人。你往后翻了一页，想看看利息怎么算。那页有人罚抄了五十遍 Wednesday。",
        effects: { mindset: 1.6, san: -1 },
        echo: "睡不着的夜里，你还会算那家银行的利息。高中每天欠的那一个钟头，连本带利，够不够趴在一张不太宽的课桌上，一觉睡过一个冬天？",
      },
    ],
  },
  {
    serial: "fourth", key: "stairs", part: 3, after: "author-young", variant: "改写成替爸爸开家长会", wait: 8,
    title: "又要开家长会了",
    body: [
      "高一时跟你合写过小说的男生在楼道拐角摆了两条矮凳，自己坐着一条。你看着眼熟，把书包搁到空着的那一条上。",
      "「坐啊。我妈说她今天请到假了。」",
      "楼下有人问路，有人喊孩子的小名。他坐了半天，忽然扭过头来，「你写我秃了头还得挨她骂那一段，我念给我妈听了。还在合影上指给她看过你。她说今天要见见你。」",
    ],
    choices: [
      {
        key: "sit", title: "坐到她来",
        result: "来的是个剪短发的女人，夹着头盔，坐下才把袖套脱了。她一眼就把你认出来，问你，「那时候他在你们班，是不是真掉头发掉得很厉害？」他抢过头盔戴在了自己头上。",
        effects: { social: 1.7, san: 0.6 },
        echo: "后来你倒记不清那两个人长什么样了。只记得他妈妈挨着他坐在楼梯下，翘起脚尖，两双一模一样的白球鞋，后跟都踩瘪了。",
      },
      {
        key: "go", title: "「别说是我写的。」",
        result: "「那你快走！」你闪到楼梯背面，他站起来喊妈。就隔着半截楼梯，你听见一个女人问，「写我那个同学呢？」他说今天没来。女人笑得直咳嗽，「又骗人。人家书包上贴着名呢。」",
        effects: { san: 1.1, mindset: -0.4 },
        echo: "有时写完东西不肯署名，你会想起楼梯背后没藏好的书包。小说里那个女人有了声音，笑起来还咳嗽。至于她到底长什么样，你没来得及看。",
      },
    ],
  },
  {
    serial: "model", key: "recite", part: 1, title: "请大家听听这一段",
    body: [
      "语文老师在讲台上念范文。写一个在医院洗床单的女人，夜里回家，孩子已经睡了。她把手搁在孩子的枕头旁边，等着手焐热。孩子醒了，闻见消毒水味，把她的手推下去了。",
      "「你看，写到这儿，既没写母爱，也没写后悔。」老师把眼镜摘下来，叫大家鼓掌。",
      "坐你旁边的女生一直在用黑笔涂校服拉链头。你把手拍了两下，听见她说，「我编的。」",
    ],
    choices: [
      {
        key: "which", title: "「哪一句？」",
        result: "「你管我哪一句。」她把拉链拉到下巴。老师还在念第二遍，这回念一句停一停，底下的人照着抄。她等笔尖的沙沙声响起来，凑到你耳边很快地说，「我们家晚上是我妈先睡。」",
        effects: { social: 0.8, mindset: -0.5 },
        echo: "有人在饭桌上问起小时候谁给谁讲睡前故事。你想起高中时一个同学，别人讲完了，她大概还会等到满桌子碗筷响起来，再凑到你耳朵边说一遍，「我们家晚上是我妈先睡。」",
      },
      {
        key: "copy", title: "把那一段也抄下来",
        result: "你的笔没水了，她把手上那支扔过来。抄到推下去的地方，你记不清是「推」还是「拨」，空了一个字。下课把笔还她，她低头看见那个空，拿笔尖往里一戳，「推。拨就没意思了。」",
        effects: { academics: 1, san: -0.6 },
        echo: "你读书偶尔有个毛病。读到哪一句特别好，就挑一个字出来，换个差不多的放进去试试。试过几回，你总觉得坐在旁边的那位小作者要伸过手来，拿笔尖把错字戳破了。",
      },
    ],
  },
  {
    serial: "model", key: "wash", part: 2, after: "recite-which", variant: "问过哪一句是编的", wait: 4,
    title: "洗衣房在几楼",
    body: [
      "校刊的同学来找你邻座的女生。上次语文课，老师念了她那篇写妈妈在医院洗床单的作文。她悄悄告诉你，那段是编的。采访提纲印得很漂亮，头一行问她母亲在哪家医院工作，第二行写，拟拍摄母女二人在洗衣房劳动的场景。",
      "她把纸从中间撕开，两半叠好，再撕。你说不去就算了。她说，「可是他们说录用了有稿费。」",
      "她把那几片纸推给你，「你冒充一下他们，照着问我一遍。」",
    ],
    choices: [
      {
        key: "ask", title: "「阿姨在哪家医院工作？」",
        result: "「我妈在鞋城二楼卖凉鞋。」她答。你翻了翻纸，「冬天也卖吗？」她笑了一声，「冬天卖棉拖鞋。请这位记者提点有水平的问题。」你们把那几片纸拼回去，背面列了满满一页，开头是一个人一天能试坏几双鞋。",
        effects: { social: 1.4, reasoning: 0.5 },
        echo: "跟朋友逛鞋店，你忽然有点想笑。那年你们俩挤在一张桌上，替一位卖鞋的母亲拟了十几个问题，连她每天第一个客人穿多大码都想问，谁也没想到问她，阿姨，你自己穿多大码？",
      },
      {
        key: "pay", title: "「请问你打算怎么花稿费？」",
        result: "「配副眼镜。以后看不清黑板，就不用老抄你的了。」她把一片纸举到眼前，慢慢伸直胳膊，直到看不清上面那几个字。下课她去找了语文老师。回来的时候她把纸片倒进垃圾桶，说谈妥了，只登作文，钱照给，照片拿她的一寸照顶。",
        effects: { social: 0.7, mindset: 1.1 },
        echo: "你记得校刊上那张一寸照，眼睛眯着，脸上憋着笑。很久以后，在群里看见她新换的头像，镜片反着光，倒是能看清她身后那一排楼，靠左边有人家在晒被子。",
      },
    ],
  },
  {
    serial: "model", key: "push", part: 2, after: "recite-copy", variant: "抄下了那一段", wait: 5,
    title: "她推了，我也推了",
    body: [
      "这次的作文题叫《那一次，我懂得了》。你写得很快。读到结尾，才发现自己把邻座女生那篇范文搬了过来。妈妈半夜回家，伸手去摸孩子的枕头，孩子嫌她手上有味儿。你只把洗床单改成了洗碗。",
      "她来收本子，一眼就瞧见了最后一行。「这回用的哪个字？推，还是拨？」她笑着问，手还摊在你眼前。",
    ],
    choices: [
      {
        key: "turn", title: "合上本子交给她",
        result: "「推。」她从鼻子里哼了一声。讲评课上老师说，全班有八个人把妈妈的手推开了。大家笑得直拍桌子。你跟着笑了几声，见她没笑，又闭了嘴。剩下那半节课，她在本子上一笔一画地把老师的红圈涂黑。",
        effects: { academics: 0.7, social: -0.8, mindset: -0.7 },
        echo: "你忘了《那一次，我懂得了》最后是怎么收尾的。倒是那八个推开妈妈的孩子，年纪越大，你越想替他们问一句，八个人里，有没有哪一个写的是真的。",
      },
      {
        key: "start", title: "「让我重写一篇。」",
        result: "她留下等你，催了三次。你写刚才的事，写到有人伸手收作文，掌心粘了点蓝墨水，就再也写不下去了。「你懂得什么了？」你说还没。她拿过去在题目后头添了个问号，替你交了。",
        effects: { san: -1.5, reasoning: 0.8, social: 0.5 },
        echo: "后来有人读你写的东西，指出题目后面不用标点。你把那个问号删掉，隔了一会儿，又添了回去。",
      },
    ],
  },
  {
    serial: "model", key: "shoes", part: 3, after: "wash-ask", variant: "一起拟了鞋城的采访提纲", wait: 8,
    title: "二楼往里走",
    body: [
      "高二开学以后，鞋城的广告印到了练习本的背面。你把本子夹在胳膊底下，在车棚遇到写过范文的女生，她指着背面一个小得看不清的铺号，说她妈就在那里，马上要搬了。",
      "「还记不记得咱们写的那些问题？」她把车从两辆车中间抽出来，「有一个，我真去问过。」",
    ],
    choices: [
      {
        key: "pair", title: "「一天能试坏几双？」",
        result: "「我妈说鞋试不坏，人能。」她跨上车，补了句，「她那边不许坐。」车棚顶积了雨水，风一吹，水全落在后座上。她拿手抹了两把，叫你让一让，她妈今天下班早，正在校门口等着坐她的后座。",
        effects: { social: 0.8, mindset: -0.5 },
        echo: "后来你去买鞋，店员蹲在地上，替你把两只鞋里的纸团掏出来。你试了左脚就知道不合适。店长正站在门口往这边看，你把右脚也伸了过去，又请她拿张凳子来坐。",
      },
      {
        key: "read", title: "「那篇稿子登了吗？」",
        result: "「换了一篇。我妈看完说，写医院干什么，你来站一天柜台试试。」她从书包里翻出那期校刊给你看。目录上登着她的名字，你翻过去，第一行写，早上九点，二楼的女人们蹲下去，给一条街的假脚穿鞋。",
        effects: { mindset: 1, social: 0.6 },
        echo: "有一次在外地，你赶上商场开门。卷帘门往上抬，最先露出来一排穿皮鞋的塑料脚。你想把见到的情形写给一个人，想了很久，记不起她的名字，倒还背得出她登在校刊上的头一句。",
      },
    ],
  },
];

const tagFor = (key: string) => `campus-story:${key}`;

function storyEntry(chapter: Chapter): GameEvent {
  const id = `campus-story-${chapter.key}`;
  const group = titles[chapter.serial];
  const timing = chapter.part === 1 ? "高一常规在校周" :
    `${chapter.part === 3 ? "高二" : "高一"}常规在校周，${chapter.variant}至少 ${chapter.wait} 周后`;
  return {
    id, phase: "weekly", label: `校园 · ${group}`, title: chapter.title, body: chapter.body,
    lowSanOptional: true, concealConsequences: true, inspiration: "原创",
    archive: {
      category: "常规校园", group, order: chapter.part, timingNote: timing,
      clusterKey: `campus-story-${chapter.serial}-${chapter.part}`,
      ...(chapter.part === 1 ? {} : { variantKey: chapter.key, variantLabel: chapter.variant }),
    },
    trigger: {
      earliestWeek: 1, latestWeek: 120,
      ...(chapter.part === 1 ? {} : {
        requiredTags: [tagFor(chapter.after)], minimumWeeksAfterTags: { [tagFor(chapter.after)]: chapter.wait },
      }),
    },
    choices: chapter.choices.map(({ key, title, result, effects }) => ({
      id: `${id}-${key}`, title, result, preview: "", effects: { ...effects, tags: [tagFor(`${chapter.key}-${key}`)] },
    })),
  };
}

export function campusStoryDeveloperCatalog(): GameEvent[] {
  return chapters.map(storyEntry);
}

export function campusStoryForWeek(input: {
  week: number; inClass: boolean; term?: number; resolved: readonly string[]; tags: readonly string[];
  roll: (key: string) => number;
}): GameEvent | null {
  const { week, inClass, term, resolved, tags, roll } = input;
  if (!inClass || !term || ![1, 2, 3, 4].includes(term)) return null;

  // Only a settled choice gets a date. An event queued behind an exam may never have opened.
  const elapsed = new Map<string, number>();
  for (const tag of tags) {
    const match = /^tag-week:campus-story:([a-z-]+):(\d+)$/.exec(tag);
    if (!match) continue;
    const when = Number(match[2]);
    if (!Number.isSafeInteger(when) || when < 1 || when > week) continue;
    if (week - when < 3) return null;
    elapsed.set(match[1], week - when);
  }

  const openings: Chapter[] = [];
  const sequels: Chapter[] = [];
  for (const scene of chapters) {
    if (resolved.includes(`campus-story-${scene.key}`)) continue;
    if (scene.part === 1) {
      if (term <= 2) openings.push(scene);
      continue;
    }
    if (scene.part === 3 ? term < 3 : term > 2) continue;
    if (tags.includes(tagFor(scene.after)) && (elapsed.get(scene.after) ?? -1) >= scene.wait) sequels.push(scene);
  }
  // One draw for all three serials. Adding branches must not crowd out unrelated weekly stories.
  const options = sequels.length ? sequels : openings;
  if (!options.length || roll("visit") >= (sequels.length ? 0.4 : 0.18)) return null;
  const scene = options[Math.floor(roll("serial") * options.length)];
  if (!scene) return null;
  const event = storyEntry(scene);
  event.trigger = { ...event.trigger, earliestWeek: week, latestWeek: week };
  return event;
}

export function campusStoryEpilogue(tags: readonly string[] = []): string[] {
  // Keep a completed arc over a newer opening; among equal stages use the latest choice.
  let best: { part: number; order: number; line: string } | undefined;
  for (const scene of chapters) {
    for (const choice of scene.choices) {
      const order = tags.lastIndexOf(tagFor(`${scene.key}-${choice.key}`));
      if (order >= 0 && (!best || scene.part > best.part || (scene.part === best.part && order > best.order))) {
        best = { part: scene.part, order, line: choice.echo };
      }
    }
  }
  return best ? [best.line] : [];
}
