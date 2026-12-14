import type { GameEffect, GameEvent } from "./game-data";
import type { KeepsakeFamilyKey } from "./causal-life-events";

const lines = {
  anxious: {
    accepted: ["电话里传来一小段音乐，妈妈说钱转过去了。你才说了声谢谢，她就问你昨晚几点睡的。「你别敷衍我啊。你每回没睡好，说话就这个声儿。」", "说说最晚的那一夜", "你老实报了个点。那头静了一阵，问天天都这样吗？你说就那天，漏了两页题，补完又想把衣服洗了。她听见有人在你身后催，赶着问完最后一句，还有没有干净衣服换？你赶着答，有。", "先去吃饭", "你说打饭的队伍已经排到外头了。她一听，连声说快去，别又只剩点菜汤。你挂了电话跑过去，窗口的大叔一勺扣下来，问你今天怎么这么晚。你低头一看，土豆里还有两块肉。"],
    denied: ["你把想买的东西写在一张小票背面，刚念到第二行，家里就说这次先不加了。你拿指甲来回刮小票上的折痕，听见那头又问，你不会连吃饭的钱也没留吧？", "把最急的那笔说清楚", "你把小票调了个头，从最后一行开始念。这笔明天就得交。家里跟你算了一遍，剩下的还够买几顿饭，算完谁也没说话。片刻后那边说，那别的缓缓，早饭你别省。", "说手上的够用，挂了电话", "你说够，够我用到下回了。柜台上已经摆好了你要的两样东西，你站着又看了一遍价签，把其中一样推了回去。老板问要不要替你留着。你说不用，过了明天大概就用不上了。"],
  },
  results: {
    accepted: ["钱转好了。爸爸在电话里问，这一笔能用到哪天？你报了个日子，他重复了一遍，把最后那个数字拖得很长。你赶紧在心里又算一遍。", "给个自己有把握的日期", "你把日期往前挪了几天，说周末还有趟车要坐。他问车费算了没有，你把来回都报了。他那头传来撕挂历的声音。你也找了张纸，写下刚才说的日子，折好塞进钱包。", "说用完再一起算", "你说没算准，月底把账给他看吧。他问你平常买东西留不留小票。你说留着。挂完电话翻了半天，倒是找齐了，只是跟着校服洗过一遍，摊开来白得能当草稿纸。"],
    denied: ["「你说这笔是哪天花的？」爸爸把你刚报的开销从头念了一遍。你从书包里摸出记账的本子，前后差了三天。爸爸说这次先不转。电话没挂，他在等你翻到那一页。", "跟他对一遍日期", "爸爸报一笔，你画一个勾。对到最后，你发现有两笔钱数一模一样，自己看串了行。他说难怪。我还以为你这礼拜天天请人吃饭呢。你用笔在那两行中间画了条横线，重新算起今晚能花多少。", "晚点再算吧", "你说今天没空把账一笔一笔翻出来。他问这周过得去吗？你说应该能。挂了电话，你先把两项能延的支出划掉。原来留给周末的那笔已经挪出去一半了。"],
  },
  longterm: {
    accepted: ["钱转过来了，家里提醒你，这次多给的不用从下个月扣。听筒那头有纸翻过去的声音。「这次是临时要用，还是以后每个月都得多留这么一笔？」", "说说哪笔会一直有", "你把每周常走的车程讲了一遍，原先有两次有人顺路带，近来得自己买票。家里问换乘那趟还收不收钱。你仔细想了想，前两回刚好赶上免费换乘，第三回等久了，还真让你多刷了一次。", "这回先按临时的来", "你说再过一个礼拜看看吧。那头说行，还照原来的日子给。挂了电话，你从本子最后一页往前记账，今天开头。翻过一页，看见两个月前的自己也这么打算过。"],
    denied: ["家里说今天先不额外给钱，问你记不记得下回发零花钱的日子。你看了一眼手表。你掰着指头算了算，手里这点还得撑一阵。", "把不能推迟的那笔拎出来", "你在电话里报了三样。家里每听完一样就问一句，最晚哪天要？还真有两样能等。剩下那笔你们约好明天再想办法。挂了电话，你在手背上写下交钱的日期，绕开了关节上那块快掉的痂。", "自己调一下这周的安排", "你说手上还有一点，自己排排看。挂了电话，你把这周要去的地方重新排过，原先想顺路买的东西得往后推。多出来那一趟没了，晚上也不用赶着经过店门口，下回想买得专门走一趟。"],
  },
  open: {
    accepted: ["「转过去啦。还有事吗？」你原想道个谢就挂，听见那头有人在收碗，叮叮当当，一时没开口。他们也没催。", "随口讲讲今天怎么过的", "你说今天赶车跑掉了一只鞋。那边碗也不收了，忙问鞋呢？你说有人帮你捡起来，跟在后面跑了一站。你们笑了半天，挂断前你才想起钱的事，补了一句谢谢。那边问，捡鞋那个人谢过没有？", "道声谢，先去办眼前的事", "你说谢谢，得走了。家里说好，碗筷声还没停。走到楼下你想起来，今天赶车跑掉了一只鞋，这事原本还想讲给家里听。你从书包里掏出笔，往手背上写了个「鞋」字。"],
    denied: ["家里听你讲完，说这次先不转。你正想解释为什么偏要今天买，那头先问了一句：「晚几天的话，你会错过什么呀？」", "讲清楚等几天会少什么", "你说主要是想和同学一起去。晚几天能买到同样的东西，人却不一定还齐。家里说这回还是得按原来的数过，下次能不能提早说？你答应下来。门外那几个还在等你，你问只逛不买行不行。有人说，那可好，正缺一个拎包的。", "说自己再看看，不继续谈钱", "你说还没到非付不可的地步，再看看吧。挂了电话，你在门口站了一会儿，照旧跟大伙儿出去了。回来路上经过那家店，正赶上收摊，卷帘门落到一半，你弯着腰，朝里头又看了一眼。"],
  },
} satisfies Record<KeepsakeFamilyKey, Record<"accepted" | "denied", [string, string, string, string, string]>>;

export function allowanceReplyEvent(
  family: KeepsakeFamilyKey, received: boolean, amount: number,
  request: number, week: number, effects: GameEffect,
): GameEvent {
  const outcome = received ? "accepted" : "denied";
  const [body, talk, talkResult, leave, leaveResult] = lines[family][outcome];
  const alias = `allowance-reply-${family}-${outcome}`;
  return {
    id: `${alias}-${request}`,
    textAlias: alias,
    title: received ? "家里把钱转过来了" : "家里这次没有加零花钱",
    label: "家庭 · 零花钱",
    body: [body],
    phase: "weekly",
    archive: {
      category: "家庭与教练", group: "向家里要零花钱", clusterKey: "allowance-reply",
      variantKey: `${family}-${outcome}`,
      variantLabel: `${{ anxious: "焦虑波动型", results: "结果导向型", longterm: "长期规划型", open: "包容沟通型" }[family]} · ${received ? "同意" : "拒绝"}`,
      timingNote: "玩家选好金额并提出请求后",
    },
    trigger: { earliestWeek: week, latestWeek: week },
    concealConsequences: true,
    choices: [
      { id: `${alias}-talk`, title: talk, preview: "", result: talkResult,
        effects: { ...effects, pocketMoney: received ? amount : 0, familySupport: (effects.familySupport ?? 0) + 0.5, san: (effects.san ?? 0) - 0.5 } },
      { id: `${alias}-leave`, title: leave, preview: "", result: leaveResult,
        effects: { ...effects, pocketMoney: received ? amount : 0 } },
    ],
  };
}

export const allowanceReplyDeveloperEvents = (Object.keys(lines) as KeepsakeFamilyKey[]).flatMap(
  (family) => [true, false].map((received) => {
    const event = allowanceReplyEvent(family, received, 0, 0, 1, {});
    return { ...event, id: event.textAlias! };
  }),
);
