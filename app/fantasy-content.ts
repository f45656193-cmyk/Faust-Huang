import type { GameEvent } from "./game-data.ts";

export type FantasyStoryContext = {
  week: number;
  seed: string;
  social: number;
  peerFavor: number;
  san: number;
  slackActions: number;
  slackedThisWeek: boolean;
  slackDependence: number;
  resolvedEvents: string[];
  storyTags: string[];
  activeTeamSize: number;
  inTraining?: boolean;
  recentMock?: boolean;
  weeksToProvincial?: number;
  provincialResultWeek?: number;
  nationalTheoryWeek?: number;
};

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

type Chapter = {
  key: string;
  title: string;
  body: string[];
  choices: GameEvent["choices"];
  minWeek?: number;
};

const choice = (
  id: string,
  title: string,
  result: string,
  effects: GameEvent["choices"][number]["effects"],
) => ({ id, title, preview: "", result, effects });

const chapters: Chapter[] = [
  {
    key: "first-question",
    title: "图发全了，横轴还是看不清",
    body: [
      "晚上有人贴了张论文图，问后半段曲线为什么会往下掉。前面几个人答得很快，一个说是时间，一个说是浓度，结果谁也看不清横轴。你放大原图，发现最左边有一列数据被截图时的手指盖住了。消息栏还亮着，发图的人问，有没有人愿意跟他从头对一遍。",
    ],
    choices: [
      choice("fantasy-answer", "把自己的读法发出来", "你把看图的顺序写了三行，发出去才发现第二行里那个「所以」太快了。一个退役群友引用那一行，问两组是不是在同一天取样。你重新翻图注，没找到，便回了句「这里我没法确定」。后来有人把讨论整理成一张长图，那句也原样截在里面。", { reasoning: 0.6, san: -0.5, social: 0.4, tags: ["幻想乡:第一次回答"] }),
      choice("fantasy-ask", "先问横轴写的是什么", "你发了句「横轴是天数吗」。传图的人回得比先前都快，说等一下，图截歪了。他把整页拍下来，这才看到上下两幅图的单位不同。刚才已经发过结论的人删掉消息，另发来一张用手写板描的图，特地把你问的单位写得比线还粗。", { reasoning: 0.4, mindset: 0.4, tags: ["幻想乡:认真提问"] }),
      choice("fantasy-watch", "收藏，等有空再看", "你点了收藏，把这事留到第二天坐车时再看。再点进去时，有个人连着发了七张重画的图，第七张终于把漏掉的图例补全。你差点在下车时把手机摔到台阶上。到教室才用便签抄了图例，最下面那句仍没弄明白，就先留着。", { reasoning: 0.25, san: 0.3, tags: ["幻想乡:潜水者"] }),
    ],
  },
  {
    key: "legendary-notes",
    title: "群文件里来了个真的不改了第三版",
    body: [
      "一位早已退役的群友上传了自己的细胞生物学讲义。文件名是「真的不改了_3」，最先下载的人马上指出第十七页的两根箭头画反了。整理者回说别急，让他找一下当年的纸稿。等了半天，他只找出一张有老师红笔的照片，底下露出半道没写完的题。",
    ],
    choices: [
      choice("fantasy-notes-read", "拿手边的教材对一章", "你把学到的一章单独摘出来，书压在键盘前面对着翻。好几处写法和教材不一样，有一处得接着追到讲义最后的参考书目。翻到老师打圈的那张图，你才看出自己把同一个箭头读反了两次。讲义先没打印，弄清的那一页倒是贴到了桌前。", { reasoning: 0.5, san: -0.5, tags: ["achievement:legendary-notes"] }),
      choice("fantasy-notes-thank", "问问那张纸稿，也道个谢", "你认出纸稿下面是道自己做过的题，问能不能看看全图，也给整理讲义的人说了声谢谢。他把纸翻过来，背面竟还有半道题，两个答案都涂得只剩选项字母。「那会儿赶着交，写错过好几次。」他又翻出几处改动，让你下次看到有人用旧版时提醒一下。", { social: 0.7, san: 0.5, tags: ["achievement:legendary-notes", "幻想乡:尊重整理者"] }),
      choice("fantasy-notes-hoard", "收进资料夹，今天不读", "下载提示响了两遍，你才发现网页存了一份、群文件又存了一份。你把两份合起来，留了一个能搜到的名字。屏幕上还开着明天要交的作业，你插好充电线，把资料夹挪到窗口最下面。第十七页到底改没改，等用到那章再说。", { san: 0.6, tags: ["achievement:legendary-notes", "幻想乡:收藏即学习"] }),
    ],
  },
  {
    key: "retired-veteran",
    title: "群名片少了一串字",
    body: [
      "一个常在群里答题的人把名片换回了本来的昵称。有人问怎么没了年级，他隔了挺久才回，说这次没进队，周一以后要回原来的班了。他说他们班换过一轮座位，自己还不知道去哪儿坐。打完这句，他又问群文件能不能按上传的人搜，旧电脑里有几份找不到了。",
    ],
    choices: [
      choice("fantasy-veteran-reply", "帮他找文件，说有空再来", "你按旧名片搜出去年秋天那份图谱，把链接贴过去。他说还有一份红色封面的，只记得文件名里有个错别字。你们找了两轮，管理员从下载目录里给翻到了。消息快沉下去时，你补了一句「以后有空也来聊天」。他回了张原来在群里常用的猫图。", { social: 0.6, mindset: 0.7, san: 0.5, tags: ["幻想乡:给退役者留灯"] }),
      choice("fantasy-veteran-private", "私下问他回班的事", "你发私信问他要不要先找个同学打听座位。消息留在未读里，一直没回。快洗漱时他发来了两张照片，一张是晚饭拌面，一张是刚拿到的座位表。他说坐以前同桌后头，坏处是这人借笔从来不还。你问那份拌面的浇头叫什么，他反问你们食堂到底卖什么。", { peerFavor: 0.8, san: -0.3, mindset: 0.5, tags: ["幻想乡:赛后仍是朋友"] }),
      choice("fantasy-veteran-read", "先不追问，把消息存下来", "你点了收藏，关掉正在打的输入框。隔几天搜旧文件时，你先翻到了这段聊天，原来他后来在同一个晚上自己找齐了资料，还回来给别人补了个链接。你把链接也一起存了，给它改了个普通的名字，下回从资料夹里找会省不少事。", { mindset: 0.6, tags: ["幻想乡:记住退役者"] }),
    ],
  },
  {
    key: "bad-question",
    title: "答案多给了一行题干",
    body: [
      "群里传来一道机构卷的截图。有人把第三个判断项圈出来，问它给的那个条件在哪里。几个人对过不同版本，发现只有最后一页的解析提了这回事。有个群友已经给机构留言了，等客服回话的工夫，仍忍不住把那一句截图发了一遍又一遍。",
    ],
    choices: [
      choice("fantasy-bad-rewrite", "补上那一行，发一版新题", "你把条件抄到题干里，发现这样一来第二个判断项也得改，就重写了两项请群友试做。有人做出来，顺手说新的第二项还是有歧义。你才写了回话，母亲在外面敲门问打算几点睡。两个版本都存下了，那个判断项明天再改。", { reasoning: 0.7, san: -0.6, tags: ["achievement:paper-survival"] }),
      choice("fantasy-bad-rant", "吐槽两句，先关群聊", "你把答案那一行截下来，旁边添字问能不能把后半张卷也提前发一下。群里有人回了张作业来不及写的表情。你笑了一下，把提醒关了去洗脸。洗完差点又点开看机构回了什么，倒是先收到同桌问明天带不带伞的消息。", { san: 0.8, mindset: -0.2, tags: ["achievement:paper-survival"] }),
      choice("fantasy-bad-source", "找原文看看有没有这个条件", "你把图注上能辨出的一串英文抄下来，顺着一篇综述找回了原图。解析里补的条件在实验方法的最后一行，题干截掉了。你把页码发到群里，楼上一直在找老师旧讲义的那个人先安静了会儿，随后把这页一并补进了给机构的留言。", { reasoning: 0.9, san: -1, tags: ["achievement:paper-survival", "幻想乡:追到原文"] }),
    ],
  },
  {
    key: "mock-night",
    title: "有人贴了一张涂掉名字的答题卡",
    body: [
      "这几天群里不同学校都在做模考。有个平时爱说笑的人贴了自己的答题卡，上面姓名涂黑了，一排改过的答案却看得很清楚。有人问分数，他没接话，倒是私下问你，填到最后一页的时候还有没有时间回来看。",
    ],
    choices: [
      choice("fantasy-mock-company", "私聊，说说你交卷时的情况", "你告诉他自己也有一排想改，交上去之前一个都没动。他打来语音，声音被楼道里的脚步盖住了一半。说着说着，他问你那天中午吃饱没有，说自己考到最后听见的是肚子叫。你们又聊了几分钟，约好明早各挑一道想讲的题，先不发整张卷。", { san: -0.7, mindset: 0.6, social: 0.5, tags: ["幻想乡:模考陪伴"] }),
      choice("fantasy-mock-review", "约几个群友只对错因", "你们各找了一题，把姓名和分数裁掉再发。卷子都不一样，却有三个人圈的是同一种长图题，读到第二幅就忘了第一幅在问什么。你把其中一题的答题顺序重写在便签上，准备下次计时试试。发完图片你才看见，群友也在那两幅图之间画了条线。", { reasoning: 0.5, problemSpeed: 0.35, san: -0.5, tags: ["幻想乡:共同复盘"] }),
      choice("fantasy-mock-offline", "说明早再聊，关掉提醒", "你回了句「明早跟你说」，把题纸压在书包底下。手机充电线伸不到床沿，你干脆把它插到书桌那头。临睡前你还在想有一道到底改没改。第二天翻开自己的答题卡，那一格下面原来有道没擦干净的线，你拍下来发给了他。", { san: 1.5, mindset: 0.3, tags: ["幻想乡:知道下线"] }),
    ],
  },
  {
    key: "restaurant",
    title: "外培下课，有几个群友约了饭",
    body: [
      "外培下课，有几个在附近上课的群友说要一起吃饭。进门时认错了两次人，还是桌上一包写着「优质蛋白」的零食把大家认齐了。老板提着茶壶过来问够不够坐，顺手把一碗没人敢先动筷子的菜推到了你面前。",
    ],
    choices: [
      choice("fantasy-restaurant-try", "遵循好奇心，尝一口再说", "你先确认食材来源和过敏风险，才在一圈期待的目光里尝下很小一口。味道其实并不危险，真正危险的是众人试图用动物学术语描述口感的过程：有人画系统树，有人争论同源与类似，最后连老板都忍不住加入。你们笑得太响，邻桌端着碗默默换到了更远的位置。", { san: 2, pocketMoney: -18, social: 0.5, tags: ["achievement:members-only"] }),
      choice("fantasy-restaurant-photo", "负责拍照和记录，不碰神秘食材", "你谢绝试吃，转而替每一道菜拍照，顺手记下谁在入口前豪言壮语、谁在三秒后疯狂找水。等众人开始争论那究竟算哪一类组织时，只有你还记得完整的上菜顺序。照片后来成了群里经久不衰的表情包，也让所有当事人在你举起手机时立刻学会谨慎发言。", { san: 1.5, social: 0.7, tags: ["achievement:members-only"] }),
      choice("fantasy-restaurant-normal", "坚持点一碗正常的面", "面对桌上越来越难辨认的菜，你坚持向老板要了一碗配料清楚的普通面。众人先笑你错过传奇体验，十分钟后却一个接一个把筷子伸向你的碗，试图用一片青菜挽救味觉。你没有赢得冒险家的称号，却吃完了一顿安稳的晚饭，也给这场逐渐失控的聚餐留下可靠的补给点。", { san: 1, mindset: 0.3, pocketMoney: -12, tags: ["achievement:members-only"] }),
    ],
  },
  {
    key: "resource-ethics",
    title: "一份内部资料被转进群里",
    body: [
      "新文件刚传上来，群友已经在问能不能转给同学。你翻过封面，在每页最下面看到「仅限课程学员」。上传的人说自己是从另一个群拿的，只认得转发者的头像。管理员把消息撤下来，问有没有人知道页脚那个名字该怎么联系。",
    ],
    choices: [
      choice("fantasy-resource-delete", "把能找到的作者联系方式交给管理", "你从讲座通知上找到了整理者的邮箱，单独发给管理员。对方第二天回信，说课件就不用转了，倒有一份公开讲座可以贴。他还发来一张替换图，特意让大家留意右下角的版本日期。先前传文件的人这次转了公开页面，顺手说了声抱歉。", { social: 0.6, mindset: 0.5, tags: ["幻想乡:尊重资源边界"] }),
      choice("fantasy-resource-notes", "给问资料的人找公开来源", "你顺着参考书目找到了公开的章节，把能直接打开的那几页贴出来。有人点进去发现还要选一次章节，索性发来了操作截图。后来他问第二张图怎么读，你从书页里找到对应的文字，只把自己能确认的两句话写给他。", { reasoning: 0.35, tags: ["幻想乡:只传理解"] }),
      choice("fantasy-resource-silent", "先不跟帖", "你关掉没发出去的一句，回头去看自己的下载文件夹。里面也有几份只剩下「新」和「更新」两个字的讲义。你按能查到的出处重命名，没查到的另放一处。回到群里，原来的帖子只剩一条说明，下面已经聊起了别的题。", { mindset: 0.25, tags: ["幻想乡:资源反思"] }),
    ],
  },
  {
    key: "province-eve",
    title: "联赛前几天，群里在对清单",
    body: [
      "有人在群里拍了张装进袋子的准考证，管理员赶紧喊他把照片撤回来。重拍时照片上只剩一支笔、两块橡皮和一张纸写的考点名字。底下有人在查公交，有人说自己翻同一页半天了，刚才才发现书拿反了。你也还没关掉群聊。",
    ],
    choices: [
      choice("fantasy-eve-check", "对一遍要带的东西", "你照群里写的几样东西收拾书包，发现证件袋放在外套最里面，差点又找人帮忙翻。有人说自己有两个考点名字看起来一样，你提醒他再比一次校区。你把书包拎到门边，鞋旁正好还有地方。群里后面有人问押题，你没有再打开。", { san: 1.2, mindset: 0.5, tags: ["幻想乡:赛前互助"] }),
      choice("fantasy-eve-joke", "给书拿反的人发张图", "你画了个反着看的代谢图，末尾箭头写「请把书转回来」。对方回了张封面，说自己刚才拿的还是本地理。群里有个人真的把手机倒过来看，这才发现你故意漏写了个酶的名字。他在下面跟了三条勘误，第三条是「本图仅供关灯前使用」。", { san: 1.5, social: 0.3, tags: ["幻想乡:赛前烂梗"] }),
      choice("fantasy-eve-confess", "说你也有点怕", "那句话发出去之后，你大概等了半分钟才看到有人回。他说怕把考点搞混，刚刚特意给出租车师傅打了电话。另一个人问大家订了几个闹钟，你把自己的三个照实报了。群里数了一圈，有人只设了一个，因为他妈五点半就会来开门。", { san: 1, mindset: 0.8, tags: ["幻想乡:共同害怕"] }),
    ],
  },
  {
    key: "result-night",
    title: "名单确认后，群里开了两个话题",
    body: [
      "这次联赛的省队名单确认了。群里开了两个话题，一个贴喜报，一个留给问成绩核对的人。有人发了一张已经订好的车票，紧跟在后面的是另一个赛区的群友，说他那边没找到成绩复核的说明。你自己的页面开在另一个窗口，还停在刚才刷出来的位置。",
    ],
    choices: [
      choice("fantasy-result-stay", "发声恭喜，再去看看旧群友", "你祝那位已经买票的人路上顺利，又切回一位失利群友的私聊。他前两天还说考完想把桌子收出来，今天真发来一张乱七八糟的桌面，问你那本旧书还用不用。聊到快睡才把地址发过去。书未必马上寄，不过他说明天会去找个纸箱。", { social: 0.7, mindset: 0.8, san: -0.4, tags: ["幻想乡:出分夜留守"] }),
      choice("fantasy-result-boundary", "先把自己的成绩告诉家里", "你关掉消息提醒，把自己的页面转给家里。家里人戴上眼镜，把那一行看了好一会儿，问饭还吃不吃。你说吃，记起来晚饭前只动过一口水。回来再看手机时，十几条未读里有一条是同桌问你明天还走不走原来的路。", { san: 1.2, mindset: 0.4, tags: ["幻想乡:先照顾自己"] }),
      choice("fantasy-result-record", "帮忙找各赛区的复核通知", "你把已经找到的几份通知分开贴，标题先写地区，再写各自的截止日期。刚才来问的人把当地通知的原图补上，说是老师私发给他们的，你请他先把带名字的地方盖掉。等这几条置顶以后，你把没人确认过的转发链接从列表里撤了下来。", { reasoning: 0.25, social: 0.8, san: -0.8, tags: ["幻想乡:出分夜整理"] }),
    ],
  },
  {
    key: "world-visit",
    title: "从国赛回来，群里还在找那包饼干",
    body: [
      "国赛回来没几天，有人发来散场时拍的照片。群里都在问桌上那包压碎的饼干在哪里买的，发图的人半天才想起来包装上根本没写店名。有几个住得近的群友提议这个周末再碰个面，地点就在大家回去时路过的车站旁边。",
    ],
    choices: [
      choice("fantasy-world-knock", "带一袋家附近卖的点心过去", "你问清了几个人会来，买了一袋刚够分的点心。等你走到车站边上，有个人站在门口喊你的群名，喊错了最后一个字。有人尝了一块，说和照片上那种完全不一样，又回手拿了第二块。袋底碎掉的几块，被最后到的人拎着去赶车了。", { san: 2, social: 1, pocketMoney: -15, tags: ["achievement:world-visit"] }),
      choice("fantasy-world-lobby", "找张桌，把位置发到群里", "人来得早晚不一，你在站外找了张空桌，把对面店招的照片发到群里。有人认出了那家店，说上次来时在这儿丢过一把伞。老板听了还真从柜台底下拿出来一把，大家轮流辨认，研究了一阵才发现她说的那把根本不是蓝色的。", { san: 1.5, social: 1.2, tags: ["achievement:world-visit"] }),
      choice("fantasy-world-quiet", "约两个熟人绕车站走走", "你只给两个常聊天的人发了消息，出门前把回程车次记在手背上。你们沿站外绕了一圈，说起竞赛散场后各自把队服丢到哪里洗。一个人走得比你想象中慢，因为鞋后跟早就磨破了。到路口你们停下来等他，把下一趟车的时间往后挪了一班。", { san: 1.5, peerFavor: 0.8, tags: ["achievement:world-visit"] }),
    ],
  },
  {
    key: "retirement-return",
    title: "有人问退赛了要不要把群也退掉",
    body: [
      "晚饭后，一位常给新人发资料的群友说自己退赛了。别人开始打字的时候，又来了一条引用旧消息的提问，问第三章用哪个版本。他没回那道题，只问群主，退赛了要不要把群也退掉。刚才引用他的人这才看见前面那句话，撤掉了提问。",
    ],
    choices: [
      choice("fantasy-after-help", "说有空来，答题不用轮班", "你说别急着退，问第三章的人又不是非得现在有答案。群主顺手帮那条旧消息加了出处，以后照着目录就能找。过了一阵，他又回来回过一道题，只写两行，写完就问有没有人想收一台坏了电池的计算器，说那东西搁抽屉太占地方。", { mindset: 0.8, social: 0.5, tags: ["幻想乡:给退役者选择权"] }),
      choice("fantasy-after-life", "问他最近还有没有在拍照", "他翻相册找了半天，发来一张雨后车窗的照片。有人想拿去做头像，问左边蓝色那块能不能裁掉，他回说可以，那只是自己的校服袖子。你本来跟着看图，没想到大家聊到哪趟公交适合坐最后一排。那天晚上又有人坐上了同一班车。", { san: 1.3, mindset: 0.7, tags: ["幻想乡:身份之外"] }),
      choice("fantasy-after-break", "说想退就先退，别约哪天回来", "你私下说也可以先走，什么时候想说话再发条消息。他先问自己传的文件会不会一起没了，管理员替他确认清楚。等头像真从列表消失以后，你回了条私信问，下次路过他常去的书店需不需要帮他带东西。他说暂时不用，那家店周一不开。", { san: 1.2, mindset: 0.7, tags: ["幻想乡:允许暂时告别"] }),
    ],
    minWeek: 50,
  },
  {
    key: "archive",
    title: "群文件里出现了一份《给下一届》",
    body: [
      "文档没有署名。不同人补上书目、训练安排、退赛提醒、情绪危机求助方式，也有人专门写了一段：不要把任何经验当成唯一正确的道路。",
      "你读见很多熟悉的句子，像看见无数人在同一条河边留下的路标。",
    ],
    choices: [
      choice("fantasy-archive-write", "写一件当时让你走过弯路的事", "你找出几页记着练习时间的纸，想起有阵子一做题就用同一份卷，以为速度真快了不少。你把当时怎么记、到换卷以后才在哪里卡住写下来，又在下面补了卷子的年份。后来有人在批注里问那张纸能不能看，你发现背面还记着两天忘带餐卡。", { mindset: 1, social: 0.5, tags: ["幻想乡:留下路标"] }),
      choice("fantasy-archive-proof", "查查文档里的旧链接", "几个链接点开只剩首页，你按文档里留的标题往下找，又请当地群友看了一眼。原先放在一起的两份通知管的是不同届，你便各留一行，补上年份和出处。有人回来核对，在旁边画了个对勾。你改完保存，才发现文档里同时还开着三个人的光标。", { reasoning: 0.35, social: 0.4, tags: ["幻想乡:维护档案"] }),
      choice("fantasy-archive-read", "从头读完，不添加任何东西", "你从第一页读到最后一条求助信息，没有急着补充自己的经历。不同人的路线互相矛盾，却都保留着各自成立的条件；几段失败记录尤其让你停了很久。你给最后一页留了书签，编辑框始终没点开。有人在群里问起其中一条旧消息，你把页码发过去。", { mindset: 0.6, san: 0.5, tags: ["幻想乡:读完来路"] }),
    ],
    minWeek: 56,
  },
  {
    key: "watch-party",
    title: "群里一起看那年国际赛的录像",
    body: [
      "群友从旧帖里翻出一段国际赛颁奖录像，约好今晚从头一起看。视频没字幕，有人开了语音帮忙认队服，也有人是来找以前带过自己的学长。进度条拖过一半，你看到录视频的人换了三次位置，还是没能避开前面举得很高的那面旗。",
    ],
    choices: [
      choice("fantasy-watch-together", "和大家一起看到片尾", "你跟到最后一段，台上的人排完队才发现漏拍了一张，又被叫回来站好。群里有人终于认出了自己的学长，说他平时戴的就是录像里那块表。视频结束后，几个人还留在语音里对名字。你去洗了个杯子回来，有人正把刚才记错的年份改掉。", { san: 1.4, mindset: 1, tags: ["幻想乡:看完世界赛"] }),
      choice("fantasy-watch-younger", "回答群里那个新生的问题", "新生问屏幕上的几个人是不是早就同校了。你把省里的选拔和之后的名单分开说，又把自己没弄准的部分请老群友补上。他问完才说，自己明天要去听校内第一节课，还不知道教室在哪儿。群里有人建议先去公告栏看看，他赶紧把这句话存了下来。", { social: 0.7, mindset: 0.8, tags: ["幻想乡:给后来者真话"] }),
      choice("fantasy-watch-memory", "翻翻自己刚进群时的聊天记录", "你往前翻了几屏，从近期话题跳到入群那天。欢迎消息中间夹着一张已经加载不出的图，下面有人说原图太大，下次记得压一压。你忘了当时要问什么，只记得看了很久才睡。语音里开始商量下回看哪一段，你把手机接上电，接着往下划。", { san: 1, mindset: 1.2, tags: ["幻想乡:回望第一条消息"] }),
    ],
    minWeek: 70,
  },
];

function invitationEvent(week: number, returning = false): GameEvent {
  if (returning) return {
    id: "fantasy-return-invite",
    phase: "weekly",
    label: "摸鱼偶遇 · 再次出现的链接",
    title: "群链接换了，截图还是那一张",
    body: [
      "你划到一条新视频，封面还是上次那张聊天截图，连「线粒体」打错的那个字都没改。发布者在评论里发了新的群链接。下面有个名字你记得，那人上次还在要全套讲义，这回问的是县城冬天有没有地方能看鸟。你停在评论区看了两遍。",
    ],
    concealConsequences: true,
    visualNovel: true,
    archive: { order: 1, timingNote: "曾暂缓或划过邀请；第 14 周起，再次摸鱼时才可能遇到" },
    trigger: { earliestWeek: week, latestWeek: week },
    choices: [
      choice("fantasy-return-anonymous", "换个昵称进群", "入群页面让你填一句备注。你想了想，只写了「刷到视频来的」。审核通过的时候，群里正在认一只阳台上的鸟，你跟着找了几张图，发现把窗框当尾巴的人还不止你一个。等管理员贴上群规，你才把消息设为免打扰。", { social: 0.5, mindset: 0.4, tags: ["幻想乡:加入", "幻想乡:二次邀请加入"] }),
      choice("fantasy-return-known", "用原来的昵称，不报学校", "群里有人认出你是评论区问过叶片失水的那个。他把你原来的问题翻出来，还问学校名字。你说学校就先不讲了，顺手拍了那本书有折痕的一页。隔了一会儿，对方发回同一张照片，在被你折起来的半行字下面画了条线。", { social: 0.8, san: 0.3, tags: ["幻想乡:加入", "幻想乡:二次邀请加入"] }),
      choice("fantasy-return-close", "这回也不进，把入口关掉", "你把链接关了，又回去看了看发布者的头像，确认自己并没有关注过。视频划过去后，下一条在教人修漏气的自行车胎。你把进度拖回去，想看看他刚才用哪个东西把外胎撬起来。群名没有再出现在这一晚的推荐里。", { san: 1, mindset: 0.6, tags: ["幻想乡:明确拒绝"] }),
    ],
  };
  return {
    id: "fantasy-join",
    phase: "weekly",
    label: "摸鱼偶遇 · 屏幕另一边的幻想乡",
    title: "下一条视频是生竞群的聊天截图",
    body: [
      "截图里第一条还在争线粒体，往下三行就变成了学校窗口的鸡腿到底算不算一个。有人在评论里问群名，发布者回了「生竞幻想乡」，顺手把群链接顶到最上面。你把视频进度拖回去，想看看那道题有没有贴全。没有，只截到一半。",
    ],
    concealConsequences: true,
    visualNovel: true,
    archive: { order: 0, timingNote: "第 7 周起，实际摸鱼时才可能遇到" },
    trigger: { earliestWeek: week, latestWeek: week },
    choices: [
      choice("fantasy-join-now", "换个不带学校信息的昵称加入", "你换掉原来后面跟着校名的昵称，递了入群申请。刚进去，聊天已经聊到食堂打饭要不要自带勺。等有人转回题目，你问了视频里少掉的后半张图。发图的人没问你哪儿的，只回了一句「压缩了，点原图」。", { social: 0.6, san: 0.5, tags: ["幻想乡:加入", "幻想乡:谨慎公开身份"] }),
      choice("fantasy-join-real", "用常用昵称加入，先不说学校", "一个眼熟的头像说在别的评论区见过你，问你是不是那位承包了整楼勘误的人。你说认错了，不过那一楼有两道题你也对过。有人发来一长串欢迎的图，你刚打出第二句话，第一句已经被刷到上一屏，只好回去找引用按钮。", { social: 1, san: -0.5, tags: ["幻想乡:加入", "幻想乡:有限公开身份"] }),
      choice("fantasy-later", "存下截图，今天先不进", "你截了评论区，手机问要不要连下面的评论一起存。你把框拉到链接那一行就松手了。过一会儿你又进相册确认了一眼，能看清群名，不过看不出题目的图例。下次想找的话，至少还有几个字能搜。", { san: 0.8, mindset: 0.3, tags: ["幻想乡:暂缓加入"] }),
      choice("fantasy-swipe", "直接划走", "下一条是有人教怎样把校服袖口的油洗掉。你听了开头就切到消息页，给家里回了句晚饭别等。等再打开视频，刚才的截图已经找不到了；你连群名有几个字都没数，只记得评论里争的是鸡腿。", { san: 1, tags: ["幻想乡:划走链接"] }),
    ],
  };
}

export function nextFantasyStoryEvent(ctx: FantasyStoryContext): GameEvent | null {
  const joined = ctx.storyTags.includes("幻想乡:加入");
  if (!joined) {
    const deferred =
      ctx.storyTags.includes("幻想乡:暂缓加入") ||
      ctx.storyTags.includes("幻想乡:划走链接");
    if (deferred) {
      if (
        ctx.week < 14 ||
        !ctx.slackedThisWeek ||
        ctx.slackActions < 3 ||
        ctx.resolvedEvents.includes("fantasy-return-invite") ||
        ctx.storyTags.includes("幻想乡:明确拒绝") ||
        hashSeed(`${ctx.seed}-${ctx.week}-fantasy-return`) % 100 >= 72
      )
        return null;
      return invitationEvent(ctx.week, true);
    }
    if (
      ctx.week < 7 ||
      !ctx.slackedThisWeek ||
      ctx.slackActions < 1 ||
      ctx.resolvedEvents.includes("fantasy-join") ||
      hashSeed(`${ctx.seed}-${ctx.week}-${ctx.slackActions}-fantasy-discovery`) % 100 >=
        Math.min(86, 42 + ctx.slackDependence * 3 + ctx.slackActions * 4)
    )
      return null;
    return invitationEvent(ctx.week);
  }

  const eligible = chapters.filter((chapter) => {
    if (ctx.resolvedEvents.includes(`fantasy-${chapter.key}`)) return false;
    if ((chapter.minWeek ?? 0) > ctx.week) return false;
    if (chapter.key === "result-night") return ctx.provincialResultWeek !== undefined &&
      ctx.week - ctx.provincialResultWeek >= 0 && ctx.week - ctx.provincialResultWeek <= 2;
    if (!ctx.slackedThisWeek) return false;
    if (chapter.key === "restaurant") return ctx.inTraining === true;
    if (chapter.key === "mock-night") return ctx.recentMock === true;
    if (chapter.key === "province-eve") return ctx.weeksToProvincial === 0 || ctx.weeksToProvincial === 1;
    if (chapter.key === "world-visit") return ctx.nationalTheoryWeek !== undefined &&
      ctx.week - ctx.nationalTheoryWeek >= 2 && ctx.week - ctx.nationalTheoryWeek <= 3;
    return true;
  });
  const chapter = eligible.find(({ key }) => ["province-eve", "result-night", "world-visit"].includes(key)) ?? eligible[0];
  return chapter ? chapterEvent(chapter, ctx.week) : null;
}

function chapterEvent(chapter: Chapter, week: number): GameEvent {
  const timingNote = ({
    "mock-night": "入群后；刚参加过竞赛模考，且实际摸鱼",
    restaurant: "入群后；正在外培，且实际摸鱼",
    "province-eve": "入群后；当周或下一周有正式联赛，且实际摸鱼",
    "result-night": "入群后；实际确认正式联赛名单，两周内可遇到",
    "world-visit": "入群后；实际参加过近期国赛，且有摸鱼安排",
  } as Record<string, string>)[chapter.key] ??
    `入群后${chapter.minWeek ? `，第 ${chapter.minWeek} 周起` : ""}，有摸鱼安排时可遇到`;
  return {
    id: `fantasy-${chapter.key}`,
    phase: "weekly",
    label: "生竞幻想乡 · 群像支线",
    title: chapter.title,
    body: chapter.body,
    concealConsequences: true,
    visualNovel: true,
    archive: { order: chapters.indexOf(chapter) + 2, timingNote },
    trigger: { earliestWeek: week, latestWeek: week },
    choices: chapter.choices,
  };
}

export function fantasyStoryDeveloperCatalog(): GameEvent[] {
  return [invitationEvent(7), invitationEvent(14, true), ...chapters.map((chapter) => chapterEvent(chapter, chapter.minWeek ?? 7))];
}
