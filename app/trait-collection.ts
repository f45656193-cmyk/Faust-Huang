import type { KeepsakeDefinition } from "./keepsakes";

const choiceTag = (id: string) => "challenge-choice:" + id;

function souvenir(choice: string, item: Omit<KeepsakeDefinition, "category" | "unlock" | "acquiredWeek">): KeepsakeDefinition {
  const tag = choiceTag(choice);
  const prefix = "tag-week:" + tag + ":";
  return {
    ...item, category: "trait",
    unlock: ({ storyTags }) => storyTags.includes(tag),
    acquiredWeek: ({ storyTags, week }) => {
      let first = week;
      for (const entry of storyTags) {
        if (!entry.startsWith(prefix)) continue;
        const date = Number(entry.slice(prefix.length));
        if (Number.isSafeInteger(date) && date > 0 && date < first) first = date;
      }
      return first;
    },
  };
}

const bookmarkText = "「因为看不懂」写得很小。「你倒是讲啊」几个字，一直写到纸边上，啊字扭了个头，横躺在底下。";

export const traitKeepsakes: KeepsakeDefinition[] = [
  souvenir("bus-ticket", {
    id: "trait-bus-ticket", name: "儿童票", atlasIndex: 70, rarity: "blue",
    description: "票对折了两次。你拆开来，一块钱滚到了脚边。那人把车钱还你了，票上却用铅笔写着「下回该你跑」。",
    reward: { pocketMoney: 1 }, effectText: "零花钱 +1",
  }),
  souvenir("real-half-credit", {
    id: "trait-pact-goose", name: "分到半只雁", atlasIndex: 71, rarity: "green",
    description: "译文夹在词典里，露出一截翅膀。家里人每次查字都捏着它往外抽一抽，怕合上书又夹着它。",
    reward: { mindset: 0.3 }, effectText: "心态 +0.3",
  }),
  souvenir("duty-hungry", {
    id: "trait-duty-bun", name: "卷子里的馒头", atlasIndex: 72, rarity: "green",
    description: "趁热掰开，半个三角形跟着馒头皮揭了下来。你把那一口留到最后，等同桌抄完图。",
    reward: { san: 0.4 }, effectText: "SAN +0.4",
  }),
  souvenir("real-slow-answer", {
    id: "trait-borrow-bookmark", name: "校训书签", atlasIndex: 73, rarity: "green",
    description: bookmarkText,
    reward: { mindset: 0.3 }, effectText: "心态 +0.3",
    variant: ({ storyTags }) => ({
      name: "校训书签", rarity: "green",
      description: storyTags.includes(choiceTag("real-reply-card"))
        ? "背面挤满了。你翻过来看了看，校训八个大字，字跟字之间倒还容得下两声谢谢。"
        : storyTags.includes(choiceTag("real-reply-soup"))
          ? "一滴面汤落在「倒过来看」的倒字上。举到灯下，隔着那一小块透亮的纸，正好看得见改过的箭头。"
          : bookmarkText,
    }),
  }),
  souvenir("focus-draw", {
    id: "trait-focus-moth", name: "纸背的蛾子", atlasIndex: 74, rarity: "blue",
    description: "昨晚削了铅笔，顺手把画歪的触角擦掉了。早读翻到这一页，两只蛾子合起来只剩两根触角。你赶紧给补上。",
    reward: { mindset: 0.3 }, effectText: "心态 +0.3",
  }),
  souvenir("tide-shoes", {
    id: "trait-tide-fish", name: "瓶盖里的鱼", atlasIndex: 75, rarity: "purple",
    description: "鱼游了一圈又一圈。你拿笔在瓶盖上划了条起跑线，过了一会儿，见它从线底下钻过去，往反方向游了。",
    reward: { san: 0.3 }, effectText: "SAN +0.3",
  }),
  souvenir("rush-word", {
    id: "trait-rush-word", name: "拼起来的单词", atlasIndex: 76, rarity: "green",
    description: "老师在两种笔迹中间画了道弧线，批了句「连起来写」。发本子的人站在过道上，拿不准该往哪张桌上放。",
    reward: { san: 0.3 }, effectText: "SAN +0.3",
  }),
];

export const traitAchievementDefinitions = [
  { id: "trait-two-lessons", title: "那两节课呢？",
    description: "末班车开过一站又一站。她把锅巴袋子撑开，等你接着讲。",
    unlockMethod: "在末班车上问起空座，后来告诉靠窗的女生，今天就想转学。" },
  { id: "trait-reading", title: "罚你把它读完",
    description: "隔壁班的课代表来交作业，看你坐在转椅上挨罚，悄悄问你犯了什么事。他也想犯一回。",
    unlockMethod: "把小说按科目记进复印账，语文老师问起后文时，承认还没读到。" },
  { id: "trait-airtime", title: "广播站没坏",
    description: "十几秒钟里，全校的人一起等一只篮球落地。",
    unlockMethod: "录下楼梯口的下课铃，播出时在铃声和拍球声之间留一段空白。" },
  { id: "trait-upside-down", title: "再版，仍有误",
    description: "旧书印反了一次，你又亲手印反了一次。",
    unlockMethod: "在校训书签背面回话。收到答复后，蒙住箭头自己重画一遍。" },
  { id: "trait-repaid", title: "欠找两刻钟",
    description: "老蒋从账本上划掉一节自习。你袖口里还扑得出面粉。",
    unlockMethod: "在传达室领回包饺子的周日，等到后来课表上真的少了一格。" },
  { id: "trait-half-word", title: "一人半行",
    description: "两个人都没背全的单词，这次听写得了一个整勾。",
    unlockMethod: "在楼梯口找另半个单词，试试排在后面那人递来的半截。" },
  { id: "trait-saturday", title: "这周六有空吗",
    description: "听力录音放了两遍。这回轮到你们给星期六另写个答案。",
    unlockMethod: "同时选择潮汐和孤注一掷。翻开英语书，漂到同桌身边，后来答复听力课上的邀约。" },
  { id: "trait-witnesses", title: "全校作证",
    description: "归还地点：广播站。经手人和失主签了同一个名字。",
    unlockMethod: "同时选择时不我待、众目睽睽和有借有还。念失物招领时，宣布失主已经找到了。" },
];

export function traitAchievementConditions(storyTags: readonly string[]) {
  const did = (choice: string) => storyTags.includes(choiceTag(choice));
  return {
    "trait-two-lessons": did("seat") && did("admit"),
    "trait-reading": did("detail") && did("unread"),
    "trait-airtime": did("real-bell-record") && did("real-tape-wait"),
    "trait-upside-down": did("real-slow-answer") && did("real-reply-card"),
    "trait-repaid": did("owed-sunday") && storyTags.includes("challenge-paid:sunday"),
    "trait-half-word": did("rush-word"),
    "trait-saturday": did("real-drift-cross") && (did("real-drift-film") || did("real-drift-home")),
    "trait-witnesses": did("real-lost-owner"),
  };
}
