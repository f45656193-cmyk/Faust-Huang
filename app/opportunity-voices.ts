import type { GameChoice, GameEffect, GameEvent } from "./game-data";

const group = "跨校讲题 · 同行";

function option(id: string, title: string, result: string, route: "paired" | "solo", effects: GameEffect): GameChoice {
  return { id: "access-peer-" + id, title, preview: "", result, effects: { ...effects, tags: ["access:" + route] } };
}

function scene(key: string, variantLabel: string, title: string, body: string[], choices: GameChoice[]): GameEvent {
  return {
    id: "access-peer-" + key, phase: "weekly", label: group, title, body, choices,
    lowSanOptional: true, concealConsequences: true, visualNovel: true,
    trigger: { earliestWeek: 1, latestWeek: 105 },
    archive: {
      category: "开局与路线", group, order: 2, clusterKey: "access-peer", variantKey: key, variantLabel,
      timingNote: "在学校打听过跨校讲题的事，准备把没做完的题带去问。",
    },
  };
}

const alone = scene("alone", "独自准备", "问题见背面",
  [
    "听说要把自己想问的写下来，你特意绕到生物组门口，想看别人怎么写。",
    "橱窗里还贴着上回两所学校一起讲过的卷子。那个人字好小，写到纸边上连个问号都没留。你踮起脚，读到最末一行。",
    "「问题见背面。」",
    "两扇玻璃门中间挂了把小锁。你在门口站到感应灯灭了，办公室里也没回来一个人。",
  ], [
    option("rehearse", "回教室，自己给自己讲讲",
      "你拿书挡着嘴，一直讲到「所以」。所以什么呢？你又从头讲了一遍，到了这里，嘴里冒出一个「反正」。你在卷子上把这两行圈了起来，写道，前一句我懂，可是后一句是怎么来的？",
      "solo", { reasoning: 0.3, san: -0.5 }),
    option("margin", "就在卷子上画个箭头",
      "你把卷子铺在窗台上，箭头从题干一直指到自己写的半句答案，旁边挤了几个字，「我能这么想吗？」收卷子的时候，风把纸掀了个面。你想了想，又在这一面大书四个字，「问题在前」。",
      "solo", { san: 0.6 }),
  ]);

const sample = scene("known-sample", "刚认识 · 有旧稿", "借我看一眼",
  [
    "你在楼梯上叫住了{NPC}。才互相问过一回名字，第二回见面就要借东西，你在后头跟了两层楼才好意思开口。",
    "「听说你有以前送去讲的那些卷子？」",
    "「我姐留下来的。她们那届人手一本，前面还有个目录。你想看哪道？」",
    "你连人家讲过什么都不知道，只好随手一指。{NPC}照页码翻开，左右两页居然是同一道题。左边那份退回来改过，右边那份拿去讲了。",
    "「我得去吃饭了。你边走边看？」",
  ], [
    option("compare", "「哪儿改了？你指给我看。」",
      "下到一楼你才看明白。左边密密麻麻全是参考答案，右边多了两行铅笔字，是这人怎么把题做错的。{NPC}在食堂门口等你把那两行看完。你也想起了自己最早的写法，饭都没顾上买，先找了张桌子补上。",
      "paired", { reasoning: 0.2, social: 0.3, san: -0.4 }),
    option("original", "「算了，楼梯上我不敢。」",
      "你俩一道去吃了饭。出食堂，{NPC}说，「其实一开始你叫我，我压根没想起来你是谁。」这下扯平了，你也是问了别人才敢叫的名字。本子没看成，回去你把卷子上那个大问号涂成个黑疙瘩，挨着写了两行自己的猜法。",
      "solo", { san: 0.5, peerFavor: 0.2 }),
  ]);

const letter = scene("known-letter", "刚认识 · 头一回", "此致，敬礼",
  [
    "午休，走廊上两个人趴着补作业。走近了你才发现，其中一个是{NPC}，写的东西跟你的一样，都是预备给外校讲题的人看的。",
    "「你开头怎么写的？」{NPC}问。",
    "你给看了一眼。你写的是「尊敬的各位老师」，{NPC}写的是「亲爱的学长学姐」。",
    "你俩对着看了半天。旁边那位补作业的抬起头来，「你们是不是还得写个此致敬礼？」",
  ], [
    option("read", "「你当一回学长学姐，帮我看看？」",
      "读到第三个「这里」，{NPC}问，这三个地方各指哪儿？你只好拿笔挨个儿标。改完轮到你读，头一句就没忍住，「亲爱的……」走廊那头有人回了一声「哎」。剩下半个午休，你们换到楼梯拐角去改了。",
      "paired", { peerFavor: 0.5, reasoning: 0.1 }),
    option("direct", "把称呼折到纸背后去",
      "纸头一折，露出第一句，「我有个地方不明白。」你往下读了一遍，挺好。回教室撕掉折起来的那一截，刚写好的问题往卷子里一夹，你就趴在桌上睡了。醒来手臂上粘了张纸条，揭下来一看，「尊敬的各位老师」。",
      "solo", { san: 0.8 }),
  ]);

const screen = scene("friend-screen", "好友 · 见过讲题", "右下角那只",
  [
    "「右下角的王八得擦掉。」",
    "「陆龟。」",
    "「行，陆龟。你忍心让它上那么大的屏幕吗？」",
    "你跟{NPC}说想把这张卷子拿去问，{NPC}就开始替你挑毛病。上回去听别校讲题，据说老师把一张原卷拍了照，往幕布上一投，连作者用橡皮蹭破的洞都看得清清楚楚。",
    "这只龟陪你熬了好几节自习。最要命的是，壳上还有你给{NPC}起的外号。",
  ], [
    option("copy", "「你帮我念，我再抄一份。」",
      "你一口气抄了半页，抄到断掉的地方，{NPC}照着念，「我就算想到明年也想不出……」你赶紧叫停，换了句客气话，把问题写完。原稿被{NPC}要去了，说等你过生日，放大印在蛋糕上。",
      "paired", { peerFavor: 0.6, san: -0.3 }),
    option("shell", "给龟壳添几道花纹",
      "你把外号描成了六边形。{NPC}把卷子举到日光灯底下，左右端详一阵，准了。等人走了，你在龟嘴边上画了个气泡，把自己想问的话写了进去。你倒有点盼着人家挑中这张了。",
      "solo", { mindset: 0.6 }),
  ]);

const draft = scene("friend-draft", "好友 · 头一回", "到这儿还一样",
  [
    "说好各挑一道没做完的题，放学在教室后门碰头。{NPC}来了，拿卷子往你手里一塞。两张纸叠在一起，红笔画的圈就差了半个指头。",
    "「完了。你也指着我给你讲啊？」",
    "你俩挨着坐下来对。头两行一模一样，第三行往后，照你的写法，{NPC}漏看了一个条件。照{NPC}的写法，你凭空添了一个。",
    "谁也没去过这种讲题会。两个人问一样的题，人家会挑哪张？",
  ], [
    option("both", "「两种都写上，行吗？」",
      "「行。可别写我漏看了，万一是你多看了呢。」你把两种写法并排抄在自己的卷子上，问那句有争议的话到底算不算条件。{NPC}拿过去照着抄了一份。两个人磨蹭到值日生来赶人，出门还在争第三行。",
      "paired", { reasoning: 0.3, peerFavor: 0.4, san: -0.5 }),
    option("own", "「各写各的，谁听到了回来讲。」",
      "你俩分头写。临走{NPC}跟你打赌，谁看错了谁请吃烤肠。你把题干重新读了两遍，越读越觉得这根烤肠怕是得你来请。你把那句话单独抄在卷子底下，问，题目要是少了这句，我的答案还算数吗？",
      "solo", { reasoning: 0.2, mindset: 0.2 }),
  ]);

export function peerOpportunityCatalog(): GameEvent[] {
  return [alone, sample, letter, screen, draft];
}

export function peerOpportunity(person?: { name: string; close: boolean; informed: boolean }): GameEvent {
  if (!person?.name.trim()) return alone;
  const event = person.close ? (person.informed ? screen : draft) : (person.informed ? sample : letter);
  return { ...event, textVariables: { NPC: person.name } };
}
