import type { GameEvent } from "./game-data.ts";

const hidden = (
  id: string,
  title: string,
  result: string,
  effects: GameEvent["choices"][number]["effects"],
) => ({ id, title, preview: "", result, effects });

export const causalLifeEvents: GameEvent[] = [
  {
    id: "keepsake-camera-first-roll",
    phase: "weekly",
    label: "道具支线 · 第一卷胶片",
    title: "最后一道题讲完，教室窗台上还晒着太阳。",
    body: ["有人往书包里塞讲义，把你带来的胶片相机碰到了桌边。同桌接住它，翻过来看了看剩余张数，问要不要拍张合影。大家刚才还在催着下课，这会儿又开始搬椅子，把没吃完的面包藏到身后。经过门口的老师停下来等你们商量，手里还端着没洗的茶杯。相机只有二十七张底片，你用拇指拨了一下过片轮。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 胶片相机", clusterKey: "keepsake-camera-first-roll", order: 1, timingNote: "购买一次性胶片相机后，普通训练周触发" },
    causality: { chainId: "keepsake-camera", step: 1 },
    trigger: { earliestWeek: 8, latestWeek: 72, requiredTags: ["shop:instant-camera"], probability: 0.62 },
    choices: [
      hidden("camera-join", "请路过的老师帮忙，自己也站进去", "老师把茶杯放在窗台，举起相机问快门在哪。你刚站进去，就有人嫌前排挡住了自己；大家挪来挪去，老师终于按下去时，最边上的同学还在低头收面包袋。拍完谁也看不见效果，只能围着相机猜。你们约好冲洗后一起看，搬回椅子时还在互相埋怨谁刚才挤了谁。", { peerFavor: 2, san: 2, tags: ["camera:first:joined"] }),
      hidden("camera-take", "站到门口，替他们按下快门", "你从取景框里看了两遍，提醒边上的人往里挪，再让后排站高一点。快门声比想象中小，大家却同时松了口气，有人伸手想看照片，才记起来这是胶片。你把相机装回盒子，同桌说下一张换自己拍。你应了一声，先把刚才挪到门口的椅子送了回去。", { social: 1, san: 1, tags: ["camera:first:outside"] }),
      hidden("camera-save", "先收好相机，等想拍的时候再用", "你说还没想好拍什么，同桌便把相机递回来，提醒你收牢，别再滚到地上。刚才搬开的椅子又放回去，有人赶着回家，边收卷子边继续问最后那题。你把相机和说明书装好，确认过片轮没有被误拨。下楼时天还亮着，你在门口等了同伴一会儿，才一起往校门走。", { mindset: 1, tags: ["camera:first:saved"] }),
    ],
  },
  {
    id: "keepsake-camera-developed-joined",
    phase: "weekly",
    label: "道具支线 · 冲洗出来的人",
    title: "相纸从袋口滑出来，你先认出了自己闭着的眼睛。",
    body: ["冲洗店把照片和底片装在两个纸袋里，老板叮嘱你别拿反。教室那张合影有点歪，桌边留了半个没来得及收走的面包袋；你当时以为自己笑得很好，拍出来却闭着一只眼。旁边几个人倒很精神，甚至有人对着镜头比了个你没看见的手势。你拿出手机，想拍下来发给大家，又把相纸摆正了一次。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 胶片相机", clusterKey: "keepsake-camera-developed", variantKey: "joined", variantLabel: "进入合影", order: 2 },
    causality: { chainId: "keepsake-camera", step: 2, requiresEvents: ["keepsake-camera-first-roll"], minimumWeeksAfterEvents: { "keepsake-camera-first-roll": 5 }, maximumWeeksAfterEvents: { "keepsake-camera-first-roll": 24 }, closesChain: true },
    trigger: { earliestWeek: 16, latestWeek: 100, requiredTags: ["camera:first:joined"], probability: 0.75 },
    choices: [
      hidden("camera-developed-share", "拍下照片，发给那天在场的人", "你把还没裁边的照片发出去，很快有人回了一排笑脸，说自己当时明明睁着眼。要原图的消息陆续冒出来，还有人问能不能单独洗一张，有人只盯着桌上的面包。你原本打算顺便问一道题，聊到后来把题忘了，倒是重新听了一遍那天谁催着收书包的争论。", { social: 2, peerFavor: 2, san: 2, tags: ["memory:team-photo-shared"] }),
      hidden("camera-developed-keep", "把照片夹到自己的笔记本里", "你挑了笔记本后面不常翻的一页，试了两次，才把相纸夹得不露边角。眼睛闭得实在不好看，你用手指挡住自己那半张脸，又觉得旁边几个人笑得更好笑了。手机已经打开聊天框，你想了想，退出去继续写题。翻页时相纸从后面滑出一点，你把它重新推了进去。", { san: 3, mindset: 2, tags: ["memory:team-photo-private"] }),
    ],
  },
  {
    id: "keepsake-camera-developed-outside",
    phase: "weekly",
    label: "道具支线 · 镜头外的人",
    title: "大家在照片里找自己，有人问了一句，你呢？",
    body: ["照片放在桌上，几个人凑过来挑自己拍得好看的部分。有人说怎么少了一个，数到第二遍才想起按快门的是你。那天随口提过的换人再拍，后来一直没有办成。你记得取景时最边上的人站不进去，自己还退到了门口；现在照片里连你的影子也没有。同桌把相纸转向你，问要不要找个时间再拍一张。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 胶片相机", clusterKey: "keepsake-camera-developed", variantKey: "outside", variantLabel: "留在镜头外", order: 2 },
    causality: { chainId: "keepsake-camera", step: 2, requiresEvents: ["keepsake-camera-first-roll"], minimumWeeksAfterEvents: { "keepsake-camera-first-roll": 5 }, maximumWeeksAfterEvents: { "keepsake-camera-first-roll": 24 }, closesChain: true },
    trigger: { earliestWeek: 16, latestWeek: 100, requiredTags: ["camera:first:outside"], probability: 0.75 },
    choices: [
      hidden("camera-outside-ask", "找个空当补拍，这次请别人按快门", "你说这次也想站进去，桌边的人便开始翻课表，找能凑齐的一次课间。补拍时有人提醒你别又退到镜头后面，你把手机交给路过的老师，自己站到同桌旁边。老师催大家快些，后排笑着挤成一团。拍完你先放大看了一遍，确认没漏掉谁，才把原图发进群里。", { social: 3, peerFavor: 1, mindset: 2, tags: ["memory:asked-to-be-seen"] }),
      hidden("camera-outside-accept", "先不补拍，在照片背面写上名字", "你在相纸背面写下拍摄日期，轮到拍摄者那一栏，笔尖停了一下，还是填了自己的名字。同桌把照片拿去多看了一眼，说那天你站得好远。你指给对方看画面边缘的半扇门，讲当时怎么也避不开它。照片传回来时，你把背面吹干，和底片一起放进纸袋。", { san: 2, mindset: 3, tags: ["memory:camera-role-accepted"] }),
    ],
  },
  {
    id: "keepsake-letter-first",
    phase: "weekly",
    label: "道具支线 · 没有收件人的信",
    title: "你从讲义下面抽出那叠信纸，第一张还是空的。",
    body: ["晚自习剩下最后一会儿，今天要交的作业已经收走，书包里那叠信纸终于不用再垫着卷子。你写了一个称呼，觉得别扭，划掉以后又换了一个。家里的几次谈话只说了一半，给未来的自己写信又显得有点郑重。走廊有人叫同伴一起下楼，你把笔停在纸上，准备至少决定今晚要把这一张留给谁。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 信纸", clusterKey: "keepsake-letter-first", order: 1 },
    causality: { chainId: "keepsake-letter", step: 1 },
    trigger: { earliestWeek: 12, latestWeek: 64, requiredTags: ["shop:letter-set"], probability: 0.58 },
    choices: [
      hidden("letter-future", "写给第二次联赛结束后的自己", "你把最近学到的章节写在前面，写到担心的事时，字迹开始挤在行间。有几句念出来太夸张，你划掉重写，末尾留了一件具体的事，考完去那家一直路过的小店，好好吃顿饭。写完抬头，教室里已经走得差不多了。你在信封背面写下第二次联赛后的日期，把封口压在书下。", { mindset: 2, san: -1, tags: ["letter:future-self"] }),
      hidden("letter-family", "把没能向父母说完的话写下来", "写到家里问过的几个问题，你才发现自己每次都在同一个地方停住。你把当时没说出口的解释补上，也记下哪些事其实想请他们帮忙。改了几遍，纸上仍有一句读着刺耳，你暂时没有删。把信折起来时，手机亮了一下，是家里问你几点回来。你先回了时间，把信留在书包内层。", { familySupport: 0.5, san: -2, tags: ["letter:family"] }),
      hidden("letter-blank", "只写日期，今晚先不往下写", "你在右上角写好日期，把刚起的称呼涂掉，底下再没接一句。旁边同学探头问在写什么，你把纸翻过去，说还没写好。对方催你收书包，你便把笔盖扣上，和大家一起离开教室。回到住处再拿出来时，那点没写完的着急已经过去，你把纸折好，留在原来的信封里。", { san: 2, tags: ["letter:blank"] }),
    ],
  },
  {
    id: "keepsake-letter-open-future",
    phase: "weekly",
    label: "道具支线 · 到期开封",
    title: "第二次联赛的名单已经确认，你找出了那封约好此时拆开的信。",
    body: ["信封背面写着开封的时间，封口压在讲义下面，胶水已经有些发黄。你沿边拆开，先看见自己列下的学习进度，旁边还有几行当时最担心的事。再往下，是一句差点忘记的约定，考完要去那家总从门口经过的小店坐下来吃顿饭。你翻了一下背面，那里还空着，足够写下考试之后实际发生的事。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 信纸", clusterKey: "keepsake-letter-open", variantKey: "future", variantLabel: "写给未来的自己", order: 2 },
    causality: { chainId: "keepsake-letter", step: 2, requiresEvents: ["keepsake-letter-first"], minimumWeeksAfterEvents: { "keepsake-letter-first": 10 }, closesChain: true },
    trigger: { earliestWeek: 48, latestWeek: 120, requiredTags: ["letter:future-self", "第2次省赛-最终名单确认"], probability: 0.85 },
    choices: [
      hidden("letter-future-do", "去信里写的那家小店吃顿饭", "你选了不用赶回去的一顿饭，进店后才发现，菜单和当时从门口看见的已经不太一样。点完菜，你把手机倒扣着放在桌边，吃到一半才想起以前总担心这里太贵、坐下来太耽误时间。老板过来问要不要添一点汤。你点头，把还没吃完的饭往自己面前拉近了些。", { san: 5, mindset: 3, tags: ["memory:kept-promise-to-self"] }),
      hidden("letter-future-reply", "在原信背面写下后来发生的事", "你照着信里的几项担心往下回，写实际发生了什么，也写当时完全没想到的麻烦。落笔前觉得有很多话，写到末尾却只剩一句，让那时的自己记得多睡一会儿。原信上的删改还在，你把新写的日期放到旁边，等墨干透才折起来。两面都写过的信纸厚了一点，塞回信封时卡住了边角。", { reasoning: 0.5, mindset: 4, san: 1, tags: ["memory:answered-past-self"] }),
    ],
  },
  {
    id: "keepsake-letter-open-family",
    phase: "weekly",
    label: "道具支线 · 把信放到餐桌上",
    title: "家里收拾桌面时碰到了信封，问你这张纸还要不要留。",
    body: ["你把摊在餐桌上的讲义收回书包，家里在底下发现了信封，没有拆，只递过来问是不是你的。封面上的日期已经过去一阵了，纸角还留着来回装进书包的折痕。你说写过一点东西，对方问写给谁，问完又低头收拾桌上的杯子。信里确实有几段是想给他们看的，只是一直被你留在自己手里，还没决定今晚要不要递过去。"],
    concealConsequences: true,
    archive: { category: "家庭与教练", group: "道具支线 · 信纸", clusterKey: "keepsake-letter-open", variantKey: "family", variantLabel: "写给父母", order: 2 },
    causality: { chainId: "keepsake-letter", step: 2, requiresEvents: ["keepsake-letter-first"], minimumWeeksAfterEvents: { "keepsake-letter-first": 6 }, maximumWeeksAfterEvents: { "keepsake-letter-first": 40 }, closesChain: true },
    trigger: { earliestWeek: 24, latestWeek: 100, requiredTags: ["letter:family"], probability: 0.72 },
    choices: [
      hidden("letter-family-give", "说是写给他们的，把信递过去", "家里擦干手才拆信，读到你写的某个小细节时笑了一下，又在后面几行停了很久。对方说自己不太记得那次谈话，你便从头讲，讲到后来连当时坐在哪儿都重新争了一遍。信传回你手里时已经折得不齐了，对方问能不能再留着看一会儿。你答应下来，起身给自己倒了杯水。", { familySupport: 3, social: 2, san: -2, tags: ["memory:family-letter-delivered"] }),
      hidden("letter-family-keep", "说想再留一阵，把信拿回自己房间", "家里把信交回来，提醒你别和废讲义混在一起，便继续收拾桌面。你回房后拆开看了一遍，有一句原本以为非说不可的话，现在念出来竟有些别扭。你没有急着重写，把信单独放进抽屉，再出去帮忙拿碗。对方问起学校的午饭，你顺着说了几句，纸上的那件事今晚先没有提。", { mindset: 3, san: 2, tags: ["memory:family-letter-kept"] }),
    ],
  },
  {
    id: "keepsake-labels-field-note",
    phase: "weekly",
    label: "道具支线 · 标签上的地点",
    title: "实验室清理抽屉时，你发现了一个标签洇开的标本盒。",
    body: ["盒子里是一只已经干燥的昆虫，下面的纸条洇成一团，只能认出校园里的一处地名。老师把它放到待整理的桌上，让你别混进明天要用的教学标本。你刚买的防水标签就在笔袋里，能把还认得出的字重新抄一份，可采集时间和采集人都缺着。窗外正好能看见纸条上写的那个角落，桌上还有一堆没整理完的盒子。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 标本标签", clusterKey: "keepsake-labels-field-note", order: 1 },
    causality: { chainId: "keepsake-labels", step: 1 },
    trigger: { earliestWeek: 14, latestWeek: 78, requiresLab: true, requiredTags: ["shop:specimen-labels"], probability: 0.55 },
    choices: [
      hidden("labels-reconstruct", "留下原标签，再去纸条上的地点看看", "你在新标签上注明旧字迹受损，把能认出的地点照抄下来，其他栏先空着。到校园角落找了一圈，只拍到几只外形相近的昆虫，不能确认是不是同一种。回去时别人已经收好最后几个盒子，你还得把自己的照片和观察日期整理完。那张新标签最后留了不少空格，背面倒写得很满。", { module2: 0.8, reasoning: 0.8, san: -1, tags: ["labels:reconstructed"] }),
      hidden("labels-discard", "拍下现状，交给老师另行处理", "你把盒子和残破标签一起拍清楚，告诉老师目前只能认出地点，暂时排除不了混装。老师收进待处理箱，让你继续分拣有完整记录的那一叠。后面的工作快了不少，你还在几张完整标签上发现了重复编号。收工前你看了一眼箱子，把刚才的照片单独建了个相册，没有删。", { reasoning: 1, mindset: 1, tags: ["labels:discarded"] }),
    ],
  },
  {
    id: "keepsake-labels-return",
    phase: "weekly",
    label: "道具支线 · 记录回到抽屉",
    title: "一位毕业的队员回校取材料，认出了你整理过的标本盒。",
    body: ["对方记得那次采集，说起当天下过雨，地点也和你新写的记录差了一小段。你把后来观察到的昆虫照片翻出来，对方看了很久，又说可能把两次活动记混了。当年的本子暂时找不到，眼前能用的只有这些口述和你的补查记录。对方伸手拿起盒子，认出边角的胶带，说想带回去和家里的旧照片对一对。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 标本标签", clusterKey: "keepsake-labels-return", order: 2 },
    causality: { chainId: "keepsake-labels", step: 2, requiresEvents: ["keepsake-labels-field-note"], minimumWeeksAfterEvents: { "keepsake-labels-field-note": 4 }, maximumWeeksAfterEvents: { "keepsake-labels-field-note": 26 }, closesChain: true },
    trigger: { earliestWeek: 22, latestWeek: 100, requiredTags: ["labels:reconstructed"], probability: 0.7 },
    choices: [
      hidden("labels-return-layer", "把口述另作附页，和现有记录一起留存", "你拿张纸请对方把还记得的经过写下来，自己在旁边补上谈话日期。对方写到一半停住，说这个季节可能不对，你便把存疑的地方圈出来，没往原标签上挤。老师经过时看了看，提醒你把两份材料订牢。临走前，对方用手机拍走了这一页，说回家再找找那本旧记录。", { reasoning: 1.2, module2: 0.8, coachFavor: 0.5, tags: ["memory:layered-evidence"] }),
      hidden("labels-return-owner", "留下扫描件，把盒子和记录交给对方", "你先和老师说明情况，获准后拍下盒子、旧标签和自己的补查记录，把电子文件传过去，才把原件装到一起。对方说本来只想回来取几张讲义，没想到还找到这个，蹲在桌边挑了一个不容易压坏的纸盒。你帮忙封好边角，提醒还有几处内容没确认。对方临走前留了联系方式，你把它记在那份扫描件旁边。", { social: 1.5, san: 1, tags: ["memory:sample-returned"] }),
    ],
  },
  {
    id: "keepsake-bus-last-run",
    phase: "weekly",
    label: "道具支线 · 末班车",
    title: "你走到站台，常坐的那班车刚从路口转过去。",
    body: ["站牌上写着下一班还要等四十分钟，已经是今晚最后一趟。旧卡套里夹着的小纸条还是改班次前抄的，难怪你算错了时间。沿有路灯的大路步行回住处大约半小时，站台旁的小店也还开着。你靠着广告牌翻手机，看见一个很久没说话的同学，以前你们总在这站一起等车，最近连对方的头像都换得不认识了。"],
    concealConsequences: true,
    archive: { category: "日常生活", group: "道具支线 · 公交卡套", clusterKey: "keepsake-bus-last-run", order: 1 },
    causality: { chainId: "keepsake-bus", step: 1 },
    trigger: { earliestWeek: 10, latestWeek: 80, requiredTags: ["shop:old-bus-card"], probability: 0.56 },
    choices: [
      hidden("bus-wait", "留在站台等车，问问那位同学近况", "你发消息问对方还坐不坐这路车，等了好一会儿才收到回复，说早就换到另一站去了。聊起最近的课，几个熟悉的老师名字又冒出来，对方还问你有没有把旧卡套换掉。末班车到站时，你正低头拍那张抄错班次的小纸条，听见司机催促才上车，坐下后把没发完的话接着发了出去。", { social: 2, san: 1, tags: ["bus:reconnected"] }),
      hidden("bus-walk", "沿亮着路灯的大路走回去", "你看了一遍步行路线，给住处发消息说会晚一点到，便收起手机往大路走。刚开始还走得很急，过两个路口以后，肩上的书包没那么勒了。沿街的店正收摊，你停下来买了点吃的，边走边吃，到门口时刚好吃完。看一眼时间，距离末班车到站还有几分钟。你把包放下，先去洗了手。", { san: 3, mindset: 2, tags: ["bus:walked-alone"] }),
    ],
  },
  {
    id: "keepsake-bus-route-return",
    phase: "weekly",
    label: "道具支线 · 旧路线",
    title: "线路调整的通知贴出来，你们约在旧站牌碰面。",
    body: ["上次等车时发出的消息后来又断断续续聊了几回。听说这站要取消，对方提议放学后过来看看。你先到，才发现候车棚背面的广告已经换了；对方赶来时在说最近的课表，里面几个老师和同学的名字你都没听过。旧路线还可以走，只是以后公交不会再停。你们在路边站了一会儿，谁也没先定接下来往哪边去。"],
    concealConsequences: true,
    archive: { category: "人物关系", group: "道具支线 · 公交卡套", clusterKey: "keepsake-bus-route-return", order: 2 },
    causality: { chainId: "keepsake-bus", step: 2, requiresEvents: ["keepsake-bus-last-run"], minimumWeeksAfterEvents: { "keepsake-bus-last-run": 6 }, maximumWeeksAfterEvents: { "keepsake-bus-last-run": 30 }, closesChain: true },
    trigger: { earliestWeek: 24, latestWeek: 104, requiredTags: ["bus:reconnected"], probability: 0.72 },
    choices: [
      hidden("bus-return-memory", "沿原路线走一段，聊聊以前的事", "你指着以前躲雨的店门，对方却记得大家当时是在隔壁，被你说得也拿不准了。你们翻出手机里的旧照片核对，顺便争论谁最常让大家等车。走到原先下车的路口，对方要往另一边回去。你们停下来把最后那件事讲完，各自拍了一张站点通知，才挥手分开。", { san: 3, social: 2, tags: ["memory:route-farewell"] }),
      hidden("bus-return-present", "请对方带路，去现在常去的小店", "对方带你穿过一条你没走过的小巷，店里的人已经认识这位熟客，开口就问还是不是老样子。你照着菜单另点了一份，听对方解释最近为什么常来这里。中间有几次你接不上新同学的话题，只好直接问名字和来由。东西端上来以后，话也慢慢接顺了，你把店名存进手机，吃完才一起离开。", { social: 3, peerFavor: 1.5, mindset: 2, tags: ["memory:relationship-renewed"] }),
    ],
  },
];

export type KeepsakeFamilyKey = "anxious" | "results" | "longterm" | "open";

type FamilyLetterText = { label: string; title: string; body: string; choices: [string, string][] };

const familyLetterTexts: Record<KeepsakeFamilyKey, FamilyLetterText> = {
  "anxious": {
    "label": "焦虑波动型家长",
    "title": "家里问起你最近为什么不爱说话，你摸到了书包里的旧信。",
    "body": "吃饭时，家里又问你最近是不是出了什么事。你说没有，对面停了一会儿，接着猜是课听不懂，还是和同学闹了不愉快。你越解释，对方问得越细，饭菜已经有些凉了。准备收碗时，你在书包里摸到那封没寄出的信，里面正好写过自己为什么有时不想接话。家里的人还坐在桌边，等你把刚才的话说完。",
    "choices": [
      [
        "把信递过去，请他们先看完",
        "对方读到一半就抬头问，这句话是不是在说自己。你把手按在纸边，请他们先往下看，自己也忍着没插话。读完以后，家里仍然追问你到底有没有受委屈，你只好把信里写的几件事重新讲了一遍。碗筷到这时才收走，对方临出门前又回来问，明晚能不能少问一点，先让你把饭吃完。"
      ],
      [
        "说今晚想歇会儿，信先不拿出来",
        "你把书包拉好，说今天只想先洗澡休息，具体的事以后再聊。对方跟到房门口还想问，你补了一句，明天有需要会叫他们，这才把门合上。旧信摊在桌上，你逐行看了一遍，把两处过急的语气圈出来，暂时没有改。外面响起收拾碗筷的声音，你把纸折回去，准备先把书包整理好。"
      ]
    ]
  },
  "results": {
    "label": "结果导向型家长",
    "title": "家里把近期的学习安排放在桌上，你想起了那封没交出去的信。",
    "body": "桌上摆着接下来几项学习开支，家里让你坐下，想听听哪些需要继续留着。你刚说起最近的状态，对方就问这会不会影响下一次考试，又拿笔在表格旁边记了一行。书包里那封旧信写得更散，有你为什么愿意学，也有几次不想再谈排名的晚上。对方把笔放下，等你说自己的打算，你把手伸进了书包内层。",
    "choices": [
      [
        "把信和这份安排放在一起，请他们看看",
        "对方读信的速度很慢，遇到讲学习的地方会停下来问，遇到你写委屈的几行却没说话。你讲到后来有些累，便指着纸上的一句，让他们不要再拿别人的投入来算你应该考多少。对方沉默了一会儿，把表格转回来问哪些开支真用得上。这次你能把理由说完整，旧信也留在了桌面上。"
      ],
      [
        "先把眼前的安排谈完，旧信仍自己留着",
        "你照着表格逐项说明哪些还要用，哪些可以暂时省下，家里也逐项记了下来。谈完你回到房间，把旧信重新读了一遍，几处想向他们解释的话仍然没有用上。纸上写的全是那时着急说出口的事，眼下读着已经没那么急。你把信夹在私人笔记里，另拿一张纸记下刚谈好的安排。"
      ]
    ]
  },
  "longterm": {
    "label": "长期规划型家长",
    "title": "聊下一阶段的安排时，家里问你，有没有一直没来得及说的话。",
    "body": "家里把下一阶段的日历摊开，先问学校有什么安排，又问你想给自己留多少休息时间。你说到一半换了个话题，对方没有追着问，只把那一格空着。那封旧信还在书包里，写过你对以后几条路的猜测，也写过不喜欢什么都被提前排好的感觉。家里把日历往旁边挪了挪，留出桌面，等你决定要不要接着谈。",
    "choices": [
      [
        "拿出原信，谈谈当时没说完的事",
        "对方看完以后先问，信里的哪些打算现在还作数。你挑着解释，讲到不愿被提前排好的那一段，还是起了争执。家里认为留后路总归有用，你则觉得连休息都列在纸上会更累。说到最后，对方把日历收起，问这一阵最想先保留哪件事。你说了一件，剩下的暂时没有再往下排。"
      ],
      [
        "只谈现在的安排，把旧信收起来",
        "你说眼下先把学校已经确定的事记好，其余等知道得更多再谈。家里问了几个时间，便合上日历，没有催你继续。回房后你拿出旧信，看见自己当时把几条路线写得很满，旁边还画了许多箭头。你在空白处记下现在能确认的一件事，把信重新放好，今晚不准备再画新的箭头。"
      ]
    ]
  },
  "open": {
    "label": "包容沟通型家长",
    "title": "家里收拾桌面时碰到了信封，问你这张纸还要不要留。",
    "body": "你把摊在餐桌上的讲义收回书包，家里在底下发现了信封，没有拆，只递过来问是不是你的。封面上的日期已经过去一阵了，纸角还留着来回装进书包的折痕。你说写过一点东西，对方问写给谁，问完又低头收拾桌上的杯子。信里确实有几段是想给他们看的，只是一直被你留在自己手里，还没决定今晚要不要递过去。",
    "choices": [
      [
        "说是写给他们的，把信递过去",
        "家里擦干手才拆信，读到你写的某个小细节时笑了一下，又在后面几行停了很久。对方说自己不太记得那次谈话，你便从头讲，讲到后来连当时坐在哪儿都重新争了一遍。信传回你手里时已经折得不齐了，对方问能不能再留着看一会儿。你答应下来，起身给自己倒了杯水。"
      ],
      [
        "说想再留一阵，把信拿回自己房间",
        "家里把信交回来，提醒你别和废讲义混在一起，便继续收拾桌面。你回房后拆开看了一遍，有一句原本以为非说不可的话，现在念出来竟有些别扭。你没有急着重写，把信单独放进抽屉，再出去帮忙拿碗。对方问起学校的午饭，你顺着说了几句，纸上的那件事今晚先没有提。"
      ]
    ]
  }
};

/** 同一封信的四种家庭现场，共用存档ID，不共用对白或结果段落。 */
export function personalizeCausalLifeEvent(event: GameEvent, familyKey: KeepsakeFamilyKey): GameEvent {
  if (event.id !== "keepsake-letter-open-family") return event;
  const text = familyLetterTexts[familyKey];
  return {
    ...event, title: text.title, body: [text.body],
    archive: { ...event.archive, variantKey: `family-${familyKey}`, variantLabel: text.label },
    choices: event.choices.map((choice, index) => ({ ...choice, title: text.choices[index][0], result: text.choices[index][1] })),
  };
}

/** 提前退赛者仍在约定日期之后拆信，但不能声称参加了第二次联赛。 */
export function futureLetterForCareer(attended: boolean): GameEvent {
  const event = causalLifeEvents.find((item) => item.id === "keepsake-letter-open-future")!;
  return attended ? { ...event, archive: { ...event.archive, variantKey: "future-career", variantLabel: "参加第二次联赛后，高三补拆" } } : {
    ...event,
    title: "信封上约定的日子已经过去，你在整理书桌时把它翻了出来。",
    body: ["你没有再参加第二次联赛。回班以后，书架上的竞赛讲义搬到了下面，那封约好考后拆的信也跟着压在底下。高三期中将近，你清理桌面才重新摸到它。信里列着当时的学习进度，还有几件担心过的事；末尾那句考完去小店吃饭的约定也在。你把纸铺开，和眼前正在订正的常规卷子放在一起。"],
    archive: { ...event.archive, variantKey: "future-returned", variantLabel: "提前回班，未再参赛" },
  };
}

export const causalLifeDeveloperCatalog = causalLifeEvents.flatMap((event) =>
  event.id === "keepsake-letter-open-family"
    ? (Object.keys(familyLetterTexts) as KeepsakeFamilyKey[]).map((key) => personalizeCausalLifeEvent(event, key))
    : [event],
);
