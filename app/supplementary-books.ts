export type SupplementaryModule = "module1" | "module2" | "module3" | "module4";

export type SupplementaryBook = {
  id: keyof typeof supplementaryFinds;
  title: string;
  module: SupplementaryModule;
  description: string;
  examWeight: number;
  experimentModule?: SupplementaryModule;
  experimentWeight?: number;
};

export type SupplementaryBookState = {
  unlocked: boolean;
  mastery: number;
  retention: number;
  lastStudiedWeek: number;
};

export const supplementaryFinds = {
  "gene-xii": {
    body: "图书馆给新到的书贴条码。你帮忙从书车上往下搬，抱到这一本，旁边的人指着书脊问：「十二？那前十一册放哪儿了？」你俩蹲下来，挨个看了一遍下层的书名。管理员探过头来：「第十二版。你们到底借不借？」",
    take: "你把借书卡递过去。回去的路上，同伴一会儿换一只手替你托着书底。「幸亏没找着前十一册。」",
    leave: "你让管理员先上架，自己在借书卡套里塞了张写着索书号的便签。走出图书馆，旁边那位还在笑你俩刚才居然真去找了。",
  },
  entomology: {
    body: "一只小虫落在窗边，翅膀合起来，像一小截枯叶。你说是蛾子，同桌说是蝴蝶。争了半天，他从讲台底下翻出一本《昆虫学》。「来，这么厚，总能查着吧。」等翻到两边都服气的那张图，窗台上只剩下一点灰。",
    take: "你抱着书去问老师能不能借。老师说行，正要在登记本上写名字，又问你俩到底看没看清它的触角。你们对看一眼，谁也没吭声。",
    leave: "你在窗台边摆了把尺子，同桌说你干吗呢。你说下回再来，至少先搞清楚有多长。他把书塞回讲台底下，书脊朝外，好找。",
  },
  "comparative-anatomy": {
    body: "隔壁班来借粉笔，顺手把一本书还错了地方。你追出去，抱着《脊索动物比较解剖学》问了三间教室，才找到借出这本书的老师。她接过来一看：「你怎么把手夹在书里？」你才发现，一路上你都舍不得合上那页鲸的骨骼图。",
    take: "老师把还书的日期划掉，另起一行，写上你的名字。你抱着书走了半层楼，又折回去，替隔壁班把那盒粉笔捎上。",
    leave: "你把书还给老师，借张纸把图的大致轮廓描了下来。等你带着粉笔回去，隔壁班的课代表已经另借了一盒，站在过道上满世界找你。",
  },
  "invertebrate-zoology": {
    body: "你在楼梯口的旧书架上看到一张纸条：「有人知道书里夹的这个叫什么吗？」底下压着本《无脊椎动物学》。一只很小的、扁扁的螺壳躺在封面的凹痕里。纸条背面已经有人回了四个字：问生竞的。",
    take: "你在下面续了一行：「生竞的把书借回去查查。」螺壳太薄，你没敢再往书里夹，找了个空橡皮盒把它扣在原处。",
    leave: "你把螺壳画在纸条背面，连同书名一起抄了一份。下楼的时候你听到身后有人念：「问生竞的。」你赶快多下了两级台阶。",
  },
  "animal-ecology": {
    body: "窗外两只麻雀为了小半根油条打得不可开交。坐在前排的人看了一阵，从抽屉里摸出一本《动物生态学原理》递给你。「你看这章，说吃东西也得算划不划算。你说它俩打这么久，亏不亏？」",
    take: "你跟他借了这本书。刚翻到他用铅笔打钩的那一段，他敲了敲玻璃，让你看第三只麻雀叼着油条飞走了。",
    leave: "「油条都凉了。」你把书还他。他拿笔在那一页写下日期和「油条」两个字，说下次上课犯困，翻到这里肯定还记得。",
  },
  "biological-evolution": {
    body: "家里翻出一摞亲戚送来的旧书。你正蹲着把练习册和课外书分开，底下滑出本《生物进化》。书上有人在「适者生存」旁边批了一句：「家里有我，蟑螂怎么还没灭绝？」隔了半页，另一种笔迹回他：「每回跑的都是你。」",
    take: "你笑出声，把书搁到了自己那一摞。翻到扉页才看清，回话的人和提问的人同名同姓，两个日期差了整整一年。",
    leave: "你抄下这两行给家里人看。大家争了好一会儿那到底是谁的字，旁边的书早就理完了，这一本还在桌上挨个传。",
  },
} satisfies Record<string, { body: string; take: string; leave: string }>;

export const supplementaryBooks: SupplementaryBook[] = [
  { id: "gene-xii", title: "《基因 XII》", module: "module1", description: "从基因结构、表达与调控继续向大学教材深处推进。", examWeight: 0.055 },
  { id: "entomology", title: "《昆虫学》", module: "module2", description: "补足昆虫分类、形态、生理与实验观察的专门知识。", examWeight: 0.05, experimentModule: "module2", experimentWeight: 0.045 },
  { id: "comparative-anatomy", title: "《脊索动物比较解剖学》", module: "module2", description: "用比较视角理解脊索动物各器官系统的结构与演化。", examWeight: 0.05 },
  { id: "invertebrate-zoology", title: "《无脊椎动物学》", module: "module2", description: "深入主要无脊椎动物门类的形态、分类与生活史。", examWeight: 0.05 },
  { id: "animal-ecology", title: "《动物生态学原理》", module: "module3", description: "把动物行为、种群、群落与环境适应连接起来。", examWeight: 0.055 },
  { id: "biological-evolution", title: "《生物进化》", module: "module4", description: "在遗传学基础上深入选择、漂变、物种形成与宏演化。", examWeight: 0.055 },
];

export function defaultSupplementaryBookStudy(): Record<string, SupplementaryBookState> {
  return Object.fromEntries(supplementaryBooks.map((book) => [book.id, {
    unlocked: false,
    mastery: 0,
    retention: 100,
    lastStudiedWeek: 0,
  }]));
}

export function effectiveSupplementaryMastery(state?: SupplementaryBookState) {
  if (!state?.unlocked) return 0;
  const mastery = Math.max(0, Math.min(100, state.mastery));
  const retention = Math.max(0, Math.min(100, state.retention));
  return Math.round(mastery * retention) / 100;
}

export function supplementaryExamBonus(
  states: Record<string, SupplementaryBookState> | undefined,
  module: SupplementaryModule,
) {
  return supplementaryBooks
    .filter((book) => book.module === module)
    .reduce((sum, book) => sum + effectiveSupplementaryMastery(states?.[book.id]) * book.examWeight, 0);
}

export function supplementaryExperimentBonus(
  states: Record<string, SupplementaryBookState> | undefined,
  module: SupplementaryModule,
) {
  return supplementaryBooks
    .filter((book) => book.experimentModule === module)
    .reduce((sum, book) => sum + effectiveSupplementaryMastery(states?.[book.id]) * (book.experimentWeight ?? 0), 0);
}
