import type { GameEffect, GameEvent } from "./game-data";

type Scene = {
  key: string;
  group: string;
  title: string;
  body: string[];
  choices: [key: string, title: string, result: string, effects: GameEffect, echo: string][];
} & (
  | { action: "regular-walk-together" | "regular-office-hour" | "holiday" }
  | { after: string; variant: string }
);

const scenes: Scene[] = [
  {
    key: "walk", group: "回班后 · 放学路上", action: "regular-walk-together", title: "他换了只脚系鞋带",
    body: [
      "上周和你一起走回家的男生，今天又在校门口等你。才过了两个路口，他蹲下去系了三回鞋带。第三回你跟着蹲下去，看他把打好的死结往开了抠。",
      "「想慢点走，你跟我说一声就行啊。」你说。",
      "他索性坐到马路牙子上。「我妈在看连续剧。我一回去她就把电视关了，搬张凳子坐我旁边，看我写到睡觉。」",
    ],
    choices: [
      ["lap", "「那去看会儿下棋？」",
        "修车铺门口围了半圈人。你俩踮着脚，看见一只手伸进人堆，小指缺了一节，无名指上套着个金戒指。那只手挪了个炮，两边都骂起来。等看清了，那人压根没在下棋。你们笑了一路，到路口，他看看表，说这集差不多演完了。",
        { social: 1, san: 0.4 }, "那阵子看人下象棋，你最留心的倒是旁边观战的几只手。哪一只伸出去挪个子，放学路上就又有了一场热闹。"],
      ["leave", "「我今天想早点回去。」",
        "他说好，你往前走了几步，背后又有人叫你。「别跟班里人说啊。他们上回学我妈打电话，学了一个礼拜。」你隔着车流点头，也不知道他看清没有。到家才想起，那条路到下个红绿灯才分岔，你俩刚才就分开了。",
        { san: 0.8 }, "有回翻到班级合照，你指着一个男生，想告诉旁人他当年为什么走路特别慢。话到嘴边，想起答应过人家，又咽了回去。"],
    ],
  },
  {
    key: "chess", group: "回班后 · 放学路上", after: "walk-lap", variant: "去过修车铺", title: "红方少了一个炮",
    body: [
      "修车铺把摊子搬走了。放学时，和你看过棋的男生从兜里摸出个红炮，说昨天从卷帘门底下捡的，问你认不认识铺子里的人。",
      "铺子里的人你不认识，倒还记得那个挤进来替人挪棋子的旁观者。正说着，校门口来接人的家长里，有人举起右手跟保安打招呼。金戒指，小指头缺一节。你俩隔着栏杆看了半天。",
    ],
    choices: [
      ["call", "喊一声「师傅」",
        "那人过来接了炮，说车铺搬去了菜场后头，他明天顺路送去。「你们也找我修过车？」你说看您下过棋。他把炮往手心里一扣，往旁边看了看。「看错了吧，我从来不下棋。」旁边那位已经蹲到花坛后面笑去了。",
        { social: 0.8, san: 0.7 }, "后来你们偶尔碰头，一句「我从来不下棋」就能叫两个人把喝到嘴里的水都喷出来。旁人再追问，讲一遍又没那么好笑了。"],
      ["wait", "先问问保安",
        "保安说那是来接孙子的，修车师傅他倒有电话。听筒里一阵打气的响声，接着有人喊，炮齐了，昨天拿个气门嘴顶上了，那个送你们吧。你们蹲在门房外头玩猜左右手。你连输五把，才发觉那男生两只手心都蹭了一圈红。",
        { san: 1.1 }, "你早忘了下象棋时炮该怎么走，倒还记得把那颗红炮往掌心里一按，能给自己盖个印，字是反的。"],
    ],
  },
  {
    key: "call", group: "回班后 · 放学路上", after: "walk-leave", variant: "路口分开", title: "漏了一句",
    body: [
      "课间，有人捏着嗓子学家长打电话。「老师啊，我们家这个，我一看电视就不写作业，得关了电视坐旁边盯着……」几个男生笑得拍桌子。坐在当中的男生，上回为了晚点回家，一路上系了三次鞋带。",
      "他也在笑。上课铃响了，别人回了座位，他才走过来问你，「我妈看电视那事，你跟谁说了？」",
    ],
    choices: [
      ["reply", "「我答应你了啊。」",
        "「你什么时候答应的？」你说过马路那会儿，自己点了头。他想了半天，说那会儿有辆公交车开过去，等车开走你人都没了。老师叫你俩坐下。他往后排走，还扭过来无声地冲你点了好几下头。",
        { social: 0.7, san: -0.3 }, "马路上隔着车跟人道别，你现在会把手举过头顶挥两下。光点头不保险，有一回你点了，对面的人一直没看见。"],
      ["ask", "「刚才怎么不问他们？」",
        "他低头抠着你桌角翘起来的木皮。「我一说不好笑，他们就更来劲了。」你有点生气，问我就不怕我来劲？他把那块木皮按了回去。下课后他又过来了一趟，这回先说了声对不起。",
        { mindset: 0.6, san: -0.5 }, "你还记得那个来道歉的男生。第二次走到你桌前，他两手插在裤兜里，大概也觉得那块木皮经不起再抠了。"],
    ],
  },
  {
    key: "office", group: "回班后 · 办公室门口", action: "regular-office-hour", title: "从第一行起",
    body: [
      "「上周你去办公室问题，老师有没有问你，前面都懂吧？」同桌从早读起就摊着同一页练习册。你说记不清了，怎么了？",
      "她把书推过来。例题旁边铅笔打了个括号，从第一行一直括到最后一行。「我要是说前面也不懂，他又要问我上课在干什么了。」",
    ],
    choices: [
      ["door", "「走，我陪你去。」",
        "走到办公室门口她把书往你手里一放，转身就要跑。偏巧老师端着饭盒出来，问你俩有事吗。她说，老师我问个题，您能不能别问我哪儿不懂。老师看了眼那个大括号，叫你们去食堂占个位，等他打完饭就来。",
        { social: 1, san: -0.4 }, "后来再看见一道题旁边从头括到尾的大括号，你就想起那句「您能不能别问我哪儿不懂」。当年你在办公室门外憋笑，憋得两腮发酸。"],
      ["desk", "「我先给你讲讲试试。」",
        "你给她补上书里省去的两步，讲到第三步，自己也停了。她探过头，等你在纸上演算了一大圈，问，咱俩现在是不是又算回去了？你把那一行和开头的式子对了对。还真是。她擦掉大括号的上半截，给你俩各削了一支铅笔。",
        { reasoning: 0.3, san: -0.3 }, "那年同桌嫌你讲题绕得太远，倒没嫌你讲错。她说起那天来，最得意的是自己明明听不懂，居然比你早一步发现你也不会。"],
    ],
  },
  {
    key: "tray", group: "回班后 · 办公室门口", after: "office-door", variant: "陪同桌找老师", title: "四人桌",
    body: [
      "上次陪同桌去问老师一道题，一直问到食堂里。等他讲完，收餐盘的阿姨连旁边的椅子都翻上了桌。这回你端着饭，正看见那姑娘把书包从空椅子上挪开，招呼那位老师过来。",
      "你朝她使眼色。她从口袋里掏出一小张纸，反过来给你看。就一道，真的。",
    ],
    choices: [
      ["join", "把饭往里挪挪",
        "你低头扒饭，竖着耳朵等她开口。老师说完周末怎么给家里的狗洗澡，又说狗把浴巾叼去了哪儿。等他说到楼下那家干洗店，她憋不住了，把纸推过去。「老师，您吃快点行吗？我们中午还想睡一会儿。」",
        { san: 0.7, social: 0.5 }, "讲起那位老师，你们谁也没想起他讲得最好的是哪一章。倒是他家的狗叫什么，隔了那么多年，同桌跟你报了同一个名字。"],
      ["eat", "「我今天想吃顿热的。」",
        "她朝窗口一指，你端着碗走了。等你喝完汤回来，她把纸塞给你，说刚才老师讲得太快，麻烦你看看能不能认出这行字。你俩头碰头研究了一会儿，从饭粒底下刮出个小小的平方。",
        { san: 1, reasoning: 0.1 }, "从练习册里抠出一粒干透的饭，你先看看底下有没有字。同桌当年就险些给一道题抠掉个平方。"],
    ],
  },
  {
    key: "loop", group: "回班后 · 办公室门口", after: "office-desk", variant: "两个人一起算", title: "请绕行",
    body: [
      "上回跟你算了半天例题的同桌来还橡皮，捎来一张画得挺像样的地图。你认出上头的小卖部和厕所，沿着红线从教室后门走，绕过大半个操场，终点在教室前门。",
      "「这就是你上回给我讲的那道例题。」她把地图塞给你。纸背密密麻麻写了两种解法，开头都跟你的一样。",
    ],
    choices: [
      ["read", "找找自己拐错了哪一步",
        "同桌把手指按在第二行，叫你往下看。你俩上回往下抄的时候，把分母看成分子，正好又约回去了。你拿红笔在地图上画了个禁止左转的牌子。她说不对，那条路本来就过不去，学校上周才装的栏杆。",
        { reasoning: 0.4 }, "有好一阵子，你做题做到分式就想起同桌画的地图。那个该拐弯的路口，你给它立了块禁止左转的牌。"],
      ["draw", "给她添一条近路",
        "你用尺把教室前后门一连，直穿课桌，在中间画了个趴着睡觉的小人。同桌给小人添了一副耳塞，又把地图对折，塞进你竖在桌沿的书里。午休铃打了，她把手臂往头底下一垫，真就照着那个姿势睡了。",
        { san: 0.9, social: 0.4 }, "你还留着一张学校的平面图。学校几次扩建，图上唯一找得到的路，只剩从教室前门穿课桌到后门的那一条。"],
    ],
  },
  {
    key: "sheet", group: "回班后 · 假期", action: "holiday", title: "把表格往右拉",
    body: [
      "快到十二点，班长还在群里催着填假期去向表。你找到自己的名字，填好，在屏幕上往左一划，划过了头。",
      "离最后一栏很远的地方，有人把格子涂成蓝色，一格一格搭出一栋教学楼。你看着三楼的灯一间间亮起来。一个绿色的小框移了过来，在你旁边的空格里打了行字。",
      "「咱班窗户到底有几扇？」",
    ],
    choices: [
      ["paint", "「你画窗户，我来种树。」",
        "你把最底下一排涂成草地，种了棵树，越长越高，差点把三楼挡严实了。绿框问你，能不能往左挪两个格子。你问为什么。「我坐那儿。下午晒，拉帘子他们又嫌黑。」你把树挪了过去。",
        { social: 0.9, san: -0.3 }, "后来学校还真在楼前种了几棵树。你看同学发来的照片，总觉得靠右那一棵，还得往左挪两格。"],
      ["dark", "「放假了，把灯关了吧。」",
        "绿色的小框不动了。你以为自己多嘴，正打算退出去，三楼最东头的一扇窗户黑了。接着是第二扇，第三扇。你替那人关了一楼的灯。临退出前，门房那一小格又亮了起来。「这个得留着，叔叔还没放假。」",
        { san: 1.2 }, "好多年后，你路过一所放了假的学校，教学楼黑着。你下意识地找了找，果然，门房里还有一盏灯。"],
    ],
  },
];

const tagFor = (key: string) => `classmate:${key}`;
const eventId = (key: string) => `classmate-${key}`;
const spacing = 3;

function entry(scene: Scene): GameEvent {
  const id = eventId(scene.key);
  const after = "after" in scene ? tagFor(scene.after) : undefined;
  const timingNote = "after" in scene ? `回班上课，${scene.variant}至少 ${spacing} 周后`
    : scene.action === "holiday" ? "入学后离队，寒暑假可遇到"
    : scene.action === "regular-walk-together" ? "回班上课，上周和同学一起走回去" : "回班上课，上周去办公室问两道题";
  return {
    id, phase: "weekly", title: scene.title, label: scene.group, body: [...scene.body],
    inspiration: "原创", lowSanOptional: true, concealConsequences: true,
    archive: {
      category: "常规校园", group: scene.group, order: after ? 2 : 1, timingNote,
      ...("after" in scene ? {
        clusterKey: `${eventId(scene.after.split("-")[0])}-next`, variantKey: scene.key, variantLabel: scene.variant,
      } : { clusterKey: id }),
    },
    trigger: {
      earliestWeek: 1, latestWeek: 120,
      ...(after ? { requiredTags: [after], minimumWeeksAfterTags: { [after]: spacing } } : {}),
    },
    choices: scene.choices.map(([key, title, result, effects]) => ({
      id: `${id}-${key}`, title, result, preview: "", effects: { ...effects, tags: [tagFor(`${scene.key}-${key}`)] },
    })),
  };
}

export function classmateStoryCatalog(): GameEvent[] {
  return scenes.map(entry);
}

export function classmateStoryForWeek(input: {
  week: number; returningSince?: number; firstSchoolWeek?: number; secondSchoolWeek: number; inClass: boolean; term?: number;
  tags: readonly string[]; resolved: readonly string[]; actions: readonly string[]; roll: (key: string) => number;
}): GameEvent | null {
  const { week, returningSince, firstSchoolWeek, secondSchoolWeek, inClass, term, tags, resolved, actions, roll } = input;
  if (returningSince === undefined || returningSince < 1 || week < returningSince + 2 || week >= secondSchoolWeek + 52) return null;
  const enrolled = firstSchoolWeek !== undefined ? week >= firstSchoolWeek : week >= secondSchoolWeek || resolved.includes("school-life-return-desk");
  if (inClass ? !term || ![1, 2, 3, 4].includes(term) : term !== undefined || !enrolled) return null;

  const elapsed = new Map<string, number>();
  for (const tag of tags) {
    const match = /^tag-week:classmate:([a-z-]+):([1-9]\d*)$/.exec(tag);
    if (!match) continue;
    const when = Number(match[2]);
    if (when < returningSince || when > week) continue;
    if (week - when < spacing) return null;
    elapsed.set(match[1], week - when);
  }
  const openings: Scene[] = [];
  const sequels: Scene[] = [];
  for (const scene of scenes) {
    if (resolved.includes(eventId(scene.key))) continue;
    if ("action" in scene) {
      if (scene.action === "holiday" ? !inClass : inClass && actions.includes(scene.action)) openings.push(scene);
    } else if (inClass && tags.includes(tagFor(scene.after)) && (elapsed.get(scene.after) ?? Infinity) <= 10) {
      sequels.push(scene);
    }
  }

  const options = sequels.length ? sequels : openings;
  const chance = sequels.length ? 0.52 : inClass ? 0.22 : 0.16;
  if (!options.length || roll("visit") >= chance) return null;
  const scene = options[Math.floor(roll("story") * options.length)];
  if (!scene) return null;
  const event = entry(scene);
  event.trigger = { ...event.trigger, earliestWeek: week, latestWeek: week };
  return event;
}

export function classmateStoryEpilogue(tags: readonly string[]): string[] {
  let best: { complete: boolean; index: number; echo: string } | undefined;
  for (const scene of scenes) {
    const complete = "after" in scene || scene.action === "holiday";
    for (const [key, , , , echo] of scene.choices) {
      const index = tags.lastIndexOf(tagFor(`${scene.key}-${key}`));
      if (index >= 0 && (!best || (complete && !best.complete) || (complete === best.complete && index > best.index))) {
        best = { complete, index, echo };
      }
    }
  }
  return best ? [best.echo] : [];
}
