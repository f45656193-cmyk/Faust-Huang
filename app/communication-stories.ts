import type { GameEvent } from "./game-data.ts";

type Topic = "confiscated" | "returned" | "queue" | "library" | "account";

const group = "在学校，怎么联系";

export const communicationStories: Record<Topic, GameEvent> = {
  confiscated: {
    id: "comm-confiscated", phase: "weekly", label: group, title: "九分钟后再响",
    archive: { category: "常规校园", group, order: 1, timingNote: "班主任查到私带的手机" },
    trigger: { earliestWeek: 1, latestWeek: 120 },
    lowSanOptional: true, concealConsequences: true,
    body: [
      "你把手机调成了静音，忘了关午睡的闹钟。",
      "第一遍响的时候，班主任在讲台上趴着。你隔着书包一通乱按，总算按停了。九分钟以后，手机又响了。这回班主任已经站在了你旁边。",
      "办公室里，老师撕了张便签，叫你写上姓名和班级，贴在手机背面。「得家长本人来领。你跟家里说，还是我说？」",
    ],
    choices: [
      { id: "comm-confiscated-call", title: "「我自己说。」", preview: "",
        result: "你借了老师的电话。家里一听说请家长，连问了好几遍你打了谁。等你把闹钟的事交代完，那边说，吓死我了。你刚松了口气，听见电话那头喊人过来接。「你再说一遍，怎么带进去的？」",
        effects: { san: -1, tags: ["comm:confiscated", "comm:confiscated:call"] } },
      { id: "comm-confiscated-teacher", title: "把号码写给老师", preview: "",
        result: "你听见老师说，没在上课的时候玩，压在书包最底下，我看着掏出来的。后面几句你都没听清。回班坐下没多久，前桌回过头来问，刚才那首歌叫什么？我现在满脑子都是。",
        effects: { mindset: -0.8, tags: ["comm:confiscated", "comm:confiscated:teacher"] } },
    ],
  },
  returned: {
    id: "comm-returned", phase: "weekly", label: group, title: "便签撕了一半",
    archive: { category: "常规校园", group, order: 2, timingNote: "老师收了手机，家长到校签字领回" },
    trigger: { earliestWeek: 1, latestWeek: 120, requiredTags: ["comm:confiscated"] },
    lowSanOptional: true, concealConsequences: true,
    body: [
      "课间你跑下楼，在传达室门口赶上了刚签完字的家里人。手机背面那张便签撕到一半，只剩下了班级和一个姓。",
      "「老师说好几天没电了。下次放假回家，要给你充上吗？」",
      "路上你还在打腹稿，怎么把带手机的事解释清楚。结果家里人只问了这么一句。",
    ],
    choices: [
      { id: "comm-returned-weekend", title: "「周末回家给我用吧。」", preview: "",
        result: "你俩在传达室门口讨价还价。从吃完晚饭用到睡觉，谈到最后，得先洗完碗，九点半交。上课铃响了，你跑出十来步，又回头喊，锅可不归我洗啊！",
        effects: { san: 0.6, tags: ["comm:weekend"] } },
      { id: "comm-returned-parents", title: "「先收着吧。」", preview: "",
        result: "手机装回了包里。临走你又叫住家里人。「要是有同学打家里电话问起我，麻烦替我说一声，别等我上线了。」门卫借了支笔出去。家里人在那半张便签上添了一行小字，「记得替孩子回电话」。",
        effects: { familyBond: 0.8, tags: ["comm:parents"] } },
    ],
  },
  queue: {
    id: "comm-queue", phase: "weekly", label: group, title: "蜡烛先别点",
    archive: { category: "常规校园", group, order: 3, timingNote: "寄宿期间，晚自习后" },
    trigger: { earliestWeek: 1, latestWeek: 120 },
    lowSanOptional: true, concealConsequences: true,
    body: [
      "今天家里有人过生日，约好了等你下晚自习打电话回去，一起吹蜡烛。",
      "宿舍楼下两部公用电话坏了一部。你从楼梯拐角排到一楼，头发湿着下楼的那几个人，头发都干了。你好不容易拨通家里的电话，听筒里先是一阵椅子腿刮地的响动。",
      "「来了来了！把电视关了。你唱第一句，开着免提呢。」",
      "排在你身后的同学就靠在电话机旁边。",
    ],
    choices: [
      { id: "comm-queue-sing", title: "闭着眼睛唱", preview: "",
        result: "第一句起高了。第三句你已经唱不上去，身后忽然多出好几个嗓子，有一个唱的还是英文。家里人忙着问你这边一共几个人，说下回来看你，得另买个蛋糕。你回过头，挨个数给家里听。",
        effects: { peerFavor: 0.7, san: 0.6, tags: ["comm:queue:sing"] } },
      { id: "comm-queue-listen", title: "「你们唱，我听着。」", preview: "",
        result: "一唱起来就知道今天谁去了你家。拖得最长的那个，以前每次过年都给你塞两份压岁钱。等他们唱完，你贴着话筒吹了一口气。那头有人说，哎，最边上这根还真灭了。",
        effects: { familyBond: 1, tags: ["comm:queue:listen"] } },
      { id: "comm-queue-short", title: "「快许愿，我后面还有人。」", preview: "",
        result: "那边七嘴八舌地催着许愿。嘈杂里你听见一句「给孩子留块有桃子的」。你说不用了，我回去都该放坏了。挂了电话，后面那位说，你就不能让人家把愿许完吗，我又没催你。",
        effects: { san: -0.4, mindset: 0.6, tags: ["comm:queue:short"] } },
    ],
  },
  library: {
    id: "comm-library", phase: "weekly", label: group, title: "这也能批？",
    archive: { category: "常规校园", group, order: 4, timingNote: "在校停课备赛，经教练同意使用平板查资料" },
    trigger: { earliestWeek: 1, latestWeek: 120 },
    lowSanOptional: true, concealConsequences: true,
    body: [
      "讲义上两张染色照片复印出来一片黑，教练解了自己平板的锁，叫你上网找找原图，用完送回办公室。",
      "原班的同学来竞赛教室给你送卷子。你刚用两根指头把图拉大，门口就有人说，「早知道我也来学生竞，停了课还能玩平板。」",
      "送卷子的那个没笑。班里要做手抄报，上周递了两回申请，想借个平板查资料。两回都让班主任给退回来了。",
    ],
    choices: [
      { id: "comm-library-show", title: "把讲义和原图并排给他们看", preview: "",
        result: "门口那位指着一条细线说是血管，你说那是切片皱了。几个人把照片放大到能数出一个个色块，还是谁也不服谁。教练过来催了。你们把平板往前一递，异口同声地问，「您看这是什么？」",
        effects: { reasoning: 0.4, tags: ["comm:library:show"] } },
      { id: "comm-library-ask", title: "「你们还差什么资料？我去问问。」", preview: "",
        result: "教练不肯把平板借出这间屋子，倒是答应让人来查。下午班里来了两个人，蹲在你桌边找了半节课的垃圾分类图标。你只好趴在窗台上，写完了他们捎来的那张卷子。",
        effects: { peerFavor: 1, san: -0.4, tags: ["comm:library:ask"] } },
    ],
  },
  account: {
    id: "comm-account", phase: "weekly", label: group, title: "你忘了退",
    archive: { category: "常规校园", group, order: 5, timingNote: "周末放学，借同学的手机登 QQ" },
    trigger: { earliestWeek: 1, latestWeek: 120 },
    lowSanOptional: true, concealConsequences: true,
    body: [
      "周末在车站碰见初中同学，聊起那张全年级就你俩闭了眼的毕业照。你借了人家的手机上 QQ，在收藏里翻着翻着，倒找出当年自己写的一篇东西。车进站了，你把手机往回一递，挤上去占了个靠窗的座。",
      "发车还得等一会儿。有人敲玻璃，你推开车窗。",
      "「你忘了退。你刚翻出来那篇《我班十宗罪》，是不是你写的？我看到第六条了，能看完吗？」",
      "第七条，写的就是眼前这位。",
    ],
    choices: [
      { id: "comm-account-read", title: "「看完不许生气。」", preview: "",
        result: "「此人每逢下雨就来蹭伞，天晴从来不跟我一起走。」你自己都快忘了还计较过这个。同学按了退出，把手机塞回口袋，问你明天出不出来吃碗面。你说看天气吧。",
        effects: { social: 0.7, tags: ["comm:account:read"] } },
      { id: "comm-account-out", title: "赶紧退出账号", preview: "",
        result: "你伸手接过手机，点了退出，赶紧还给人家。车开出去好远，你还在想第七条当时写得有多难听。后来有人把毕业照发到了群里。点开大图，果然都闭着眼。往下还有一张。那天下雨，你俩挤在一把伞下，肩膀各湿了一边。",
        effects: { san: -0.4, tags: ["comm:account:out"] } },
    ],
  },
};
