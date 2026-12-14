import type { KeepsakeContext, KeepsakeDefinition } from "./keepsakes";

// A queued chapter isn't a memory yet. Only settled choices have these tags.
function chose(tags: readonly string[], ...choices: string[]) {
  return choices.some(choice => tags.includes("campus-story:" + choice));
}

type CampusItem = Omit<KeepsakeDefinition, "unlock" | "category" | "variant"> & {
  later?: (tags: readonly string[]) => string | undefined;
};
function souvenir(choices: string[], { later, ...item }: CampusItem): KeepsakeDefinition {
  return {
    ...item, category: "campus",
    unlock: ({ storyTags }) => chose(storyTags, ...choices),
    variant: later && (({ storyTags }) => ({
      name: item.name, rarity: item.rarity, description: later(storyTags) ?? item.description,
    })),
    acquiredWeek: ({ storyTags, week }: KeepsakeContext) => {
      for (const choice of choices) {
        if (!chose(storyTags, choice)) continue;
        const prefix = "tag-week:campus-story:" + choice + ":";
        const date = Number(storyTags.find(tag => tag.startsWith(prefix))?.slice(prefix.length));
        if (Number.isSafeInteger(date) && date > 0 && date <= week) return date;
      }
      return week;
    },
  };
}

const ticket = "昨天的值周安排表";
const coin = "悬赏金 · 五角";
const novel = "《本楼没有四层》";
const outline = "拼起来的采访提纲";

export const campusKeepsakes = [
  souvenir(["ink-eat"], {
    id: "campus-ticket", name: ticket, rarity: "white", atlasIndex: 64,
    description: "那顿小炒吃到一半，他把表推给你。「归你了。明天你去试。」你照原样叠好，塞进校园卡套。隔着磨花的塑料，刚好看得清日期。",
    later: storyTags => chose(storyTags, "queue-space")
        ? "背面记着一行菜谱，字是他写的。「肉包一个，甜粥一碗。趁没人看见，按到底。」"
        : chose(storyTags, "queue-two")
          ? "背面有半片姜的轮廓。你画了一半，他说哪有这么小，把剩下那条线一直拉出了纸边，画在了你手上。"
          : undefined,
  }),
  souvenir(["water-claim", "water-hide"], {
    id: "campus-coin", name: coin, rarity: "green", atlasIndex: 65,
    description: "拿它刮了半天，才把左鞋里那张写着大名的贴纸刮干净。硬币倒过来，花瓣上还粘着你姓里的一小撇。",
    later: storyTags => chose(storyTags, "water-hide")
        ? "铅笔灰填进了荷花的几道细缝。你试着把它往画上摁，转了好几圈，才把花瓣跟井盖底下的脚趾头对上。"
        : undefined,
  }),
  souvenir(["sleep-pose"], {
    id: "campus-dozer", name: "插图《请勿喧哗》", rarity: "blue", atlasIndex: 66,
    description: "那张画传了一圈，又从后门回到你桌上。右下角多了一行很小的铅笔字：「这个耳朵不像。本人耳垂上有颗痣。」",
  }),
  souvenir(["push-start"], {
    id: "campus-question", name: "《那一次，我懂得了？》", rarity: "green", atlasIndex: 67,
    description: "作文本发回来了。老师在题目旁边写了个「去掉」，一根红线斜斜地伸下来，恰好把那个问号钓了起来。",
  }),
  souvenir(["author-young", "author-wait"], {
    id: "campus-novel", name: novel, rarity: "blue", atlasIndex: 68,
    description: "有人想把「秃顶」擦掉，擦穿了纸。那两个字的去向倒还清楚，一根歪歪扭扭的线，牵到班主任头上。",
    later: storyTags => chose(storyTags, "stairs-sit")
        ? "扉页上多了一行很端正的字：「头发随我，放心。」底下是他妈妈的签名。"
        : chose(storyTags, "stairs-go")
          ? "他从家长会回来，在作者一栏你的名字旁边加了个括号，里面写着「今天没来，书包来了」。"
          : chose(storyTags, "author-wait")
            ? "末页的「衣服收了没有」挤成了一团。你想替他誊到下一页，翻过去才发现，背面就是封底了。"
            : undefined,
  }),
  souvenir(["wash-ask"], {
    id: "campus-outline", name: outline, rarity: "green", atlasIndex: 69,
    description: "你俩拿透明胶把纸片粘好。正面「拟拍摄」三个字缺了个「拍」，翻过来，背面倒有满满一页要问的话。",
    later: storyTags => chose(storyTags, "shoes-pair")
        ? "第一问后头终于有了答话。隔了一年，蓝墨水早洇开了。你另找了支黑笔，写上「鞋试不坏，人能」。"
        : chose(storyTags, "shoes-read")
          ? "纸缝里夹着从练习本背面剪下来的鞋城广告。铺号太小，她用指甲在那儿掐了个月牙。"
          : undefined,
  }),
];

export const campusAchievementDefinitions = [
  {
    id: "campus-five-minutes", title: "快了五分钟",
    description: "下午，墙上只剩一个比四周白得多的圆。",
    unlockMethod: "值周时说出拖堂的事。数学老师来问吃饭赶不赶得上时，告诉他还差点。",
  },
  {
    id: "campus-two-plates", title: "老样子，来两份",
    description: "高一他喊你叛徒，高二他站隔壁那队，踮着脚找你。",
    unlockMethod: "跟被你登记过的同学拿昨天的值周安排表去打小炒。高二再一起排队，碰上要赶去查寝的新生，决定让不让他们先打。",
  },
  {
    id: "campus-parent-meeting", title: "原型来访",
    description: "你们花了一整个午休，也没猜着她见了作者会问什么。",
    unlockMethod: "把小说改成替爸爸开家长会。到了高二，在楼梯口听见那位妈妈说话。",
  },
  {
    id: "campus-interview", title: "一年后，收到回信",
    description: "高一写在纸背上的问题，有一个真的问到了鞋城二楼。",
    unlockMethod: "和写范文的同学另拟一份采访提纲，第二年在车棚听她说起这件事。",
  },
  {
    id: "campus-eight-hands", title: "八双手",
    description: "讲台上，老师念到第八个「推」字。你忽然知道旁边的人为什么没笑了。",
    unlockMethod: "抄下范文里那一段，写《那一次，我懂得了》时保留了同一个字。",
  },
];

export function campusAchievementConditions(tags: readonly string[]) {
  const did = (...choices: string[]) => chose(tags, ...choices);
  return {
    "campus-five-minutes": did("slope-tell") && did("bell-no"),
    "campus-two-plates": did("slope-ink") && did("ink-eat") && did("queue-space", "queue-two"),
    "campus-parent-meeting": did("noon-write") && did("author-young") && did("stairs-sit", "stairs-go"),
    "campus-interview": did("recite-which") && did("wash-ask") && did("shoes-pair", "shoes-read"),
    "campus-eight-hands": did("recite-copy") && did("push-turn"),
  };
}
