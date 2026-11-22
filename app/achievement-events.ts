import type { GameEvent } from "./game-data.ts";

export type AchievementEventContext = {
  week: number;
  seed: string;
  san: number;
  mindset: number;
  experiment: number;
  modules: [number, number, number, number];
  resolvedEvents: string[];
  storyTags: string[];
  inventory: Record<string, number>;
  actionCounts: Record<string, number>;
  weeksToProvincial?: number;
};

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

const hidden = (
  id: string,
  title: string,
  result: string,
  effects: GameEvent["choices"][number]["effects"],
) => ({ id, title, preview: "", result, effects });

const achievementTiming: Record<string, string> = {
  "achievement-king-of-kings": "正式联赛当周或前一周，教材学习次数很少",
  "achievement-first-rain": "第 12 周起，持有混合花种",
  "achievement-biohazard": "第 28 周起，持有混合花种且有一定实验积累",
  "achievement-zero-plus-five": "第 32 周起，有一定实验积累",
  "achievement-pokemon": "动物方向的理论与实验都积累到一定程度",
  "achievement-inception": "第 45 周起，有一定实验积累",
  "achievement-metamorphosis": "实验积累较深，且当周状态偏低",
  "achievement-divine-move": "第 50 周起，实验积累较深",
  "achievement-old-artist": "曾多次与对手一起练习，且有实验积累",
  "achievement-re-zero": "第 36 周起，状态偏低；有更紧急的事时让位",
};

function event(
  ctx: AchievementEventContext,
  id: string,
  label: string,
  title: string,
  body: string[],
  choices: GameEvent["choices"],
): GameEvent {
  return {
    id,
    phase: "weekly",
    label,
    title,
    body,
    choices,
    concealConsequences: true,
    visualNovel: true,
    archive: { order: Object.keys(achievementTiming).indexOf(id), timingNote: achievementTiming[id] },
    trigger: { earliestWeek: ctx.week, latestWeek: ctx.week },
  };
}

export function nextAchievementStoryEvent(
  ctx: AchievementEventContext,
): GameEvent | null {
  return achievementStoryEvent(ctx, false);
}

function achievementStoryEvent(ctx: AchievementEventContext, forEditor: boolean): GameEvent | null {
  const seen = (id: string) => ctx.resolvedEvents.includes(id);
  const roll = (key: string) => hashSeed(`${ctx.seed}-${ctx.week}-${key}`) % 100;

  if (
    ctx.weeksToProvincial !== undefined &&
    ctx.weeksToProvincial >= 0 &&
    ctx.weeksToProvincial <= 1 &&
    (ctx.actionCounts["book-study"] ?? 0) <= 2 &&
    !seen("achievement-king-of-kings")
  ) {
    return event(
      ctx,
      "achievement-king-of-kings",
      "极限路线 · 联赛之前",
      "临考前才拿到第一份整卷练习",
      [
        "队友把多印的一套卷给你，拿笔在封面上写了考试用时。你翻到最后一页，第一次把八十道题到底有多厚看清楚。教练在收名单，经过你桌边时提醒了一句，答题卡记得从第一格开始。你把卷子放进书包，里面还有一张明天要交的作业单。",
      ],
      [
        hidden("king-sprint", "计时做一套，挑几道重做", "第一次响铃的时候，你还在第六页。你对完答案才发现，后面两题其实比前面那道更短，原先为了写它已经坐过太久。你拿空答题卡另走了一次填涂的顺序，到睡觉时脑子里还在数格子。早上收卷子，看见最后两页仍没写满，便把那几页折了起来。", { problemSpeed: 2.2, reasoning: 0.8, san: -7, mindset: -1, tags: ["王中王冲刺"] }),
        hidden("king-sleep", "对好考点，早点关灯", "你只翻了做题说明，照着通知查公交。地图上有两个名字接近的校区，你把对的那个截下来发给家里。桌上的试卷开着第一页，睡前你拿尺子把卷角压住了。半夜醒过一次，手往床边摸了半天才想起来，手机留在书桌充电。", { san: 3, mindset: 0.8, tags: ["省赛前选择保状态"] }),
        hidden("king-give-up", "先把明天的常规作业交上", "你把模考卷挪到抽屉里，翻出两道欠着没交的数学题。向同桌问进度时，他先以为你在问联赛，过了一会儿才发来全班的作业照片。你补完能补的，给那道没做出的画个圈。准考证还在书包夹层，要不要整套做一遍，今晚没有再提。", { academics: 5, san: 1, mindset: 0.5, tags: ["省赛前放弃奇迹"] }),
      ],
    );
  }

  if (
    ctx.inventory["plant-seeds"] > 0 &&
    ctx.week >= 12 &&
    !seen("achievement-first-rain")
  ) {
    return event(
      ctx,
      "achievement-first-rain",
      "特殊道具事件 · 第一场雨",
      "窗台的旧花盆里顶出几片绿叶",
      [
        "窗没关严，连着两天往教室角落飘雨。你去擦窗台才看见，那包混合花种已经冒出好几株，最边上有一株被玻璃压歪了。队友隔着桌子认了半天叶子，有个平时没怎么说过话的人举手，说宿舍窗边正好有只空纸杯。",
      ],
      [
        hidden("seed-observe", "在旧本子上记几天", "你在旧草稿本背面画叶子，怕认错就在盆沿记了个位置。隔两天回来，下面多了别人的字，说最初那两片叶的边缘本来没缺口。你们没有找到虫，只把疑问留在那页。后来第三片叶展开时，正赶上教室换座，你下课先绕过去看了一眼。", { mindset: 1.5, san: 2, module2: 0.3, tags: ["achievement:first-rain"] }),
        hidden("seed-share", "分几株给想养的人", "你收了三只用过的纸杯，把长得挤的几株分给同学。有个杯子一路漏土，拿它的人索性把校服兜在下面。几天后群里比了一次照片，最晚带走的一株反而长得最高。养它的人说自己根本没找到窗台，只把杯子挪去跟室友的吊兰待在一起。", { peerFavor: 2, san: 1.5, tags: ["achievement:first-rain"] }),
        hidden("seed-ignore", "留在窗台，想起来就看看", "你把花盆从窗缝边挪开，下面垫了张不用的纸。星期一回来，那张纸已经被水浸出一圈褶皱。班里有人问花盆归谁管，你说先别收走，还有两株活着。那以后轮到你擦黑板，总会顺便过去摸一下盆沿，手上偶尔能蹭下一点干土。", { san: 1, mindset: 0.5, tags: ["achievement:first-rain"] }),
      ],
    );
  }

  if (
    ctx.inventory["plant-seeds"] > 0 &&
    ctx.experiment >= 15 &&
    ctx.week >= 28 &&
    !seen("achievement-biohazard") &&
    (forEditor || roll("biohazard") < 60)
  ) {
    return event(
      ctx,
      "achievement-biohazard",
      "植物实验支线 · 生化危机",
      "培养皿上的标签洇开了",
      [
        "教练来查萌发记录，发现靠墙那只皿的标签已经洇成一团。隔着盖子能看见几块之前没记过的颜色，同桌翻出搬盘那天的记录，旁边有人已经给这只皿起好了外号。",
      ],
      [
        hidden("biohazard-seal", "把记录交给教练", "你把记了时间的那页交给教练，说这只皿挪过，原来的标签认不出来。他接手处理，让你们核对其他编号。读到靠墙这一格时，同桌停了一下，你把刚猜出来的号码划掉，补了句「原编号不能确认」。", { experiment: 1, mindset: 0.5, coachFavor: 0.5, tags: ["achievement:biohazard"] }),
        hidden("biohazard-observe", "先找旧照片比对", "你去翻那天拍的几张图，等拿着手机回来，教练已经收走了培养皿。他说异常应当先讲，照片之后再找。你把能确定的挪动时间补上，标签最右边的字放大以后仍看不清。", { experiment: 0.8, san: 1, coachFavor: -1, tags: ["achievement:biohazard"] }),
        hidden("biohazard-name", "用那个外号指给教练看", "你叫了声同桌起的外号，教练一听就知道是哪一只。等他处理完，有人拿空白便签做了张片名，没敢贴在柜子上，贴到了自己笔盒里。第二天借笔，你揭开盖子又看见了那张纸。", { san: 1.5, social: 0.5, tags: ["achievement:biohazard"] }),
      ],
    );
  }

  if (
    ctx.experiment >= 18 &&
    ctx.week >= 32 &&
    !seen("achievement-zero-plus-five")
  ) {
    return event(
      ctx,
      "achievement-zero-plus-five",
      "实验课风味 · 0+5",
      "零食袋落到了实验台上",
      [
        "隔壁组的人拎着零食回来，顺手放在实验材料旁边。有人往台上一指，问了一句「哪个能吃」。他自己先笑出声，手上那袋倒还没拆。组长拿着记录板回头找笔，正等你们把台面腾出来。",
      ],
      [
        hidden("zero-stop", "叫拿来的人把袋子送出去", "袋子原样提到门外，你帮着把台面理干净。老师回来时，组长发现自己的蓝笔也跟着零食一起到了外面。他站在门里喊别动那袋吃的，几个人这才问那袋里到底哪包是他买的。", { experiment: 0.8, mindset: 0.4, tags: ["achievement:zero-plus-five"] }),
        hidden("zero-label", "收走零食，顺手核对标签", "袋子送出去以后，你发现两只盒子的便签也快掉了。你拿记录板对编号，组长来写，你按住总翘起的那一角。他把一个数字写歪，大家争它像哪个字母，剩下几个倒都对上了。", { experiment: 1, social: 0.4, tags: ["achievement:zero-plus-five"] }),
        hidden("zero-photo", "拍张照片，再把台面腾开", "你拍了张台面上的照片，叫同学把袋子带出去。后来老师借这照片讲怎么摆台，顺手把标签上的姓裁掉了。投影一亮，原先拎袋子的人还是认出了自己的袖口，扭头问你那天怎么没把他手也裁了。", { san: 1, experiment: 0.5, tags: ["achievement:zero-plus-five"] }),
      ],
    );
  }

  if (
    ctx.experiment >= 24 &&
    ctx.modules[1] >= 42 &&
    !seen("achievement-pokemon")
  ) {
    return event(
      ctx,
      "achievement-pokemon",
      "动物实验支线 · 宝可梦大师",
      "你一过去，记录表上就多一笔",
      [
        "行为观察换人以后，前后反应差得太多。组员说你一站过去就不同，顺口给这套动作起了个技能名。教练问你们有没有注意自己的影子，负责记表的人只好放下笔，从你们刚才站的位置再看一遍。",
      ],
      [
        hidden("pokemon-control", "先对过每个人的站位", "你们换位置又看了两轮，原来你站的地方离灯远，俯身时影子落不到台面上。组员翻了前一页，把没记站位的几组另列出来。那个拿笔画位置的人把每个人的鞋都画了出来，只有自己的画成了拖鞋。", { experiment: 1.5, reasoning: 0.4, tags: ["achievement:pokemon-master"] }),
        hidden("pokemon-command", "拿技能名当统一口令", "这回你喊完那句怪话，全组一起看表，负责记时的人终于不用猜谁已经动了。交记录时同学问要不要把口令写上，你说只记从哪一刻开始。门外等着借东西的低年级听见了，推门问你们现在是在上什么课。", { experiment: 1.2, san: 1, tags: ["achievement:pokemon-master"] }),
        hidden("pokemon-retire", "不录第二遍，请老师先来看", "同学举起手机，你看见动物已经一再避开原来的位置，就请他先别拍。教练过来看了几眼，把额外那轮划掉，叫你们补记最后一次观察。前面的片段还在，同学最后只发了两行数据，连那个起好的技能名也没用上。", { experiment: 1, mindset: 0.6, coachFavor: 0.5, tags: ["achievement:pokemon-master"] }),
      ],
    );
  }

  if (
    ctx.experiment >= 30 &&
    ctx.week >= 45 &&
    !seen("achievement-inception")
  ) {
    return event(
      ctx,
      "achievement-inception",
      "实验模考支线 · 盗梦空间",
      "同一支移液枪，三次称出三个数",
      [
        "你抄读数时漏写一位，倒回去对，发现换算没有错。隔壁组已经开始下一步。教练说这一轮当计时练习，有什么异常要记下来，别等收表才补。这支枪换了两个人，意见还没统一。",
      ],
      [
        hidden("inception-calibrate", "立即用标准液复核并更换枪头", "你暂停后续步骤，用标准液重新检查量程，并逐一更换可能漏气的枪头。问题最终落在一个不起眼的密封圈上，发现时计时器已经损失不少时间。你不得不压缩后面的观察，却阻止所有样本沿着同一错误继续处理。那次停顿看似拖慢流程，实际把整组数据从相互矛盾的世界线拉回了同一现实。", { experiment: 1.6, problemSpeed: 0.2, san: -1, tags: ["achievement:inception"] }),
        hidden("inception-parallel", "保留两套假设，平行推进关键步骤", "你没有立即判定仪器或手感谁错，而是给两套读数分别编号，只推进各自最关键且可比较的步骤，同时完整记录假设。时间因此更加紧张，操作也承担更高风险；但当仪器误差最终被确认时，其中一组结果仍能通过对照解释。交表前你把两套编号和用的仪器重新核对一遍，在有误差的那列旁标上了原因。", { experiment: 1.4, reasoning: 0.5, san: -1.5, tags: ["achievement:inception"] }),
        hidden("inception-hand", "相信长期形成的手感，先完成流程", "你选择相信长期训练形成的阻力与刻度感，没有中断流程，只在记录旁标出疑点。最终结果的误差仍落在可接受范围，说明这一次判断碰巧站在正确一侧。喜悦过后，你却把异常枪头单独封存，并在复盘第一行写下：手感可以提示故障，却不能成为下次跳过校准的理由；一次侥幸更不该被改写成可靠方法。", { experiment: 1, mindset: 0.4, tags: ["achievement:inception"] }),
      ],
    );
  }

  if (
    ctx.experiment >= 36 &&
    ctx.san <= 48 &&
    !seen("achievement-metamorphosis")
  ) {
    return event(
      ctx,
      "achievement-metamorphosis",
      "低SAN实验事件 · 变形记",
      "镜下那道边找不到了",
      [
        "计时训练做了一轮又一轮。你直起腰，发现隔壁组已经在清台。再低头时，那道原本认得的边找不到了，你的手还停在上一个动作的位置。队友问要不要他来记数，你才听清他说的是哪一轮。",
      ],
      [
        hidden("meta-stop", "把器材放下，和教练说一声", "你把凳子往后挪一点，说这一次实在看不准。教练让计时的人停表，到门外替你接了杯水。再进来时那轮已经换人收尾。你在表上填了半行发生过的事，剩下的留给接手记数的人。", { san: 2.5, experiment: 0.6, mindset: 0.8, tags: ["achievement:metamorphosis"] }),
        hidden("meta-ground", "停一下，拿记录重新对步骤", "你把手从器材上拿开，沿记录读了一遍。教练站在旁边看，等你开口才重新计时。交表时你们多写了一笔暂停的时间。那道边后来认出来了，有人用铅笔把它画在纸上，旁边还留着上一笔擦过的印子。", { experiment: 1.2, san: -0.8, tags: ["achievement:metamorphosis", "achievement:enlightenment"] }),
        hidden("meta-tell", "请队友接手，自己核对记录", "你把看不准的地方指给队友。他换到镜前，报一个数便等你写完再报下一个。收工时，两人在门口把这件事跟教练说了一遍。你翻出先前的纸给他看，才发现叫停以前，自己已经漏记过一次。", { experiment: 0.8, peerFavor: 1.5, san: 1, tags: ["achievement:metamorphosis", "achievement:enlightenment"] }),
      ],
    );
  }

  if (
    ctx.experiment >= 42 &&
    ctx.week >= 50 &&
    !seen("achievement-divine-move")
  ) {
    return event(
      ctx,
      "achievement-divine-move",
      "实验考场支线 · 神之一手",
      "时间只够补一组数据",
      [
        "一个对照异常，一支试剂将尽，计时器已经进入最后几分钟。标准流程无法完整重来，你只能依据现有证据选择最值得保存的环节。",
        "这不是赌运气。真正困难的是在压力下承认哪些信息可靠、哪些已经无法挽回。",
      ],
      [
        hidden("divine-control", "优先重做关键对照", "你判断失效的对照会让所有样本都失去解释基础，于是果断放弃一部分来不及处理的材料，把最后试剂用于重建关键基线。新的对照出现后，原本混乱的数据终于显出一致趋势。样本数量少了，表格也不再漂亮，但你保住了结论能够成立的前提；最后七码没有创造奇迹，只完成了最必要的取舍。", { experiment: 1.8, reasoning: 0.5, san: -1.2, tags: ["achievement:divine-move"] }),
        hidden("divine-sample", "保住稀缺样本，用现有对照校正", "你确认稀缺样本无法重新取得，便保留现有材料，依据尚可用的对照进行校正，并把每一步假设写在答题纸边缘。你没有把修正值伪装成原始观察，也明确说明结论在哪些条件下可能失效。这个方案并不完美，却让阅卷者看见完整的判断链：你知道自己牺牲了什么，也知道最终答案不能声称什么。", { experiment: 1.6, reasoning: 0.7, san: -1.5, tags: ["achievement:divine-move"] }),
        hidden("divine-stop", "停止追加操作，整理最可信的已有结果", "计时器还剩一点，你却没有把最后试剂押在一次未经验证的追加操作上，而是停止实验，按可信程度整理已有结果，标出异常值和未完成步骤。克制看上去不如翻盘壮烈，却避免把最后一份清楚记录也搅乱。最终，不完整的数据仍因边界明确而获得分数；你在最后一栏写了「未完成」，把记录交了上去。", { experiment: 1.4, mindset: 0.6, tags: ["achievement:divine-move"] }),
      ],
    );
  }

  if (
    ctx.experiment >= 26 &&
    ctx.actionCounts["rival-study"] >= 4 &&
    !seen("achievement-old-artist")
  ) {
    return event(
      ctx,
      "achievement-old-artist",
      "队友实验支线 · 老艺术家",
      "六管颜色，最深的却在中间",
      [
        "显色做完，大家把六管顺着编号排开。第二管浅，第三管最深，后面有一管跟清水一样。等着借器材的人凑来看了一眼，问是不是你们故意排成这样的。组长拿着记录单从最后一页往前翻，没人填哪一管先开始混匀。",
      ],
      [
        hidden("artist-present", "带照片去复盘", "照片一投上去，就有人问编号是不是贴反了。几个人照记录对了一遍，发现颜色最浅的那管另用了一只计时器。组长把这条记下来，留着另一种可能。下次轮到你上手，旁边的人先问你用的是哪只表。", { experiment: 1.2, social: 0.8, san: 1, tags: ["achievement:old-artist"] }),
        hidden("artist-gallery", "给它起个名字，再重做", "那排颜色拍进手机看着更怪，有人在群里给它起名叫「中间下雨」。大家按新顺序重做了一轮。隔天仍有一管对不上，不过这次写清了谁什么时候做的。你把两张表并排交给老师，群里那张照片还挂着原来的名字。", { experiment: 1, san: 1.5, tags: ["achievement:old-artist"] }),
        hidden("artist-own", "说出你记不准的那一步", "你说自己可能提前停了，记不清是哪一管。队友翻出计时页，原先只抄了结束的钟点。重来时他守着表，每喊一次你便打个勾。等换到他操作，你也替他报时，这次谁都没问那管奇怪的颜色是谁造成的。", { experiment: 1.3, peerFavor: 1, tags: ["achievement:old-artist"] }),
      ],
    );
  }

  if (
    ctx.san <= 24 &&
    ctx.week >= 36 &&
    !seen("achievement-re-zero")
  ) {
    return event(
      ctx,
      "achievement-re-zero",
      "低SAN梦境 · 从零开始的生竞生活",
      "梦里那张榜单总折在同一个角",
      [
        "梦里的竞赛教室还贴着第一次报名的通知，窗边的书一页都没翻过。走廊又有人喊来看榜，你伸手碰了碰海报，纸角有道刚按出来的皱痕。等再从教室出来，看榜的人换了一批，那道褶子还在。",
      ],
      [
        hidden("rezero-wake", "不追榜单了，睁开眼", "你把走廊尽头那个喊你的人留在原地，回头找窗户。才碰到窗框，听见了家里厨房那只钟。屋里还黑，枕边落着一支昨晚没收好的笔。你没坐起来，只把笔推远点，免得翻身时再压到。", { san: 2.5, mindset: 1.2, tags: ["achievement:re-zero-bio"] }),
        hidden("rezero-rest", "坐到走廊长椅上", "广播又在催人进场，你在长椅上往旁边让了个位置。几双鞋从面前过去，后来听不清是谁在跑。醒来后你把闹钟向后调了一次。再起来时家里留的饭还盖着，你掀开盖子，先把窗户开了一条缝。", { san: 3.5, mindset: 0.8, tags: ["achievement:re-zero-bio"] }),
        hidden("rezero-note", "给刚报名的自己留句话", "报名表背面有张印反的格子。你写下教室门锁不好使，进去要往里推。本来想加一句，叫名字的声音已经从门后来了。醒来以后，纸条后半句已经记不得，倒是记得那扇门前几天换了锁。", { san: 2, mindset: 1.5, tags: ["achievement:re-zero-bio"] }),
      ],
    );
  }

  return null;
}

export function achievementStoryDeveloperCatalog(seed = "developer-achievement"): GameEvent[] {
  const ctx: AchievementEventContext = { week: 60, seed, san: 18, mindset: 20, experiment: 80, modules: [80, 80, 80, 80],
    resolvedEvents: [], storyTags: [], inventory: { "plant-seeds": 1 }, actionCounts: { "book-study": 0, "rival-study": 4 }, weeksToProvincial: 1 };
  const catalog: GameEvent[] = [];
  for (let index = 0; index < Object.keys(achievementTiming).length; index += 1) {
    const event = achievementStoryEvent(ctx, true);
    if (!event) break;
    catalog.push(event);
    ctx.resolvedEvents.push(event.id);
  }
  return catalog;
}
