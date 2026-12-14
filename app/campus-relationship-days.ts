import type { GameEvent } from "./game-data";
import type { DeepRelationship, RelationshipCandidate } from "./relationship-content";

type Personality = RelationshipCandidate["personalityKey"];
const days: Record<Personality, { title: string; body: string; choices: [string, string][] }> = {
  reserved: {
    title: "同一段路，{NPC}问能不能再陪走一遍",
    body: "放学后你们明明都走到了站牌，{NPC}看看还没来的车，又指了指刚才经过的小桥。上回有人说下面晚上能看见鱼，TA一直想去看，自己从没绕过去。车到还有十分钟，站牌上还有一趟绕远路的车。",
    choices: [
      ["到桥中间看一眼，慢一点也没关系", "你们沿着护栏找了半天，只看见水面上一圈挨着一圈的光。{NPC}说大概是雨点，你伸手试了一下，手背干着。后来真有东西从桥那头翻了一下，两个人一起凑近，谁也没看清。回到站牌时那辆车已经过去，你们找了个避风的地方，照着刚才说的慢线往回查。"],
      ["先上车，留着天还亮的时候再来", "你说现在去恐怕也看不真切，先留个位置，下回天亮一点再绕。{NPC}没催，临上车倒先记下了桥边的路牌。车一路开得不快，每次停站都能看见一小截水。对方指着水里晃动的灯影，问你认不认识这是哪儿，你说等走回去那天再认。"],
    ],
  },
  warm: {
    title: "{NPC}拿着一袋做散了的饼干等你",
    body: "你在校门口等到人时，{NPC}递来一袋形状不一的饼干，说在家试了个做法，拿起来就掉碎渣。原本不想带的，可里面有几块不太甜。你拆开袋子才发现，碎得最厉害的全垫在袋底，每块完整的都还分开包着。",
    choices: [
      ["挑一块已经裂的，一人一半", "你顺着断口把饼干掰开，一半递回去。{NPC}本来在等你说好不好吃，自己咬一口先说怎么还有一点咸。你们从上面挑了块没裂的再尝，味道还真不一样。下次用什么配方没说定，快到车站时TA从口袋里翻出手写的配方，才发现配方背面还写着一句「少烤三分钟」。"],
      ["把袋口扎好，留到明天课间再吃", "你说这会儿手不干净，先把它们带回去。{NPC}拿走袋子，重新把袋口拧紧，又提醒你回去别压在水壶下面。第二天课间，你们在楼梯窗边拆开，还是又碎了几块。你摊开纸巾把碎渣倒出来，对方看了会儿，从最碎的里面挑走了一块。"],
    ],
  },
  competitive: {
    title: "{NPC}输了一盘棋，棋子却没有拨回去",
    body: "路边店里有副掉漆的跳棋，你们占了靠门角的桌。最后一颗棋子过去，{NPC}盯着空出来的格子看了一会儿，没像平常那样先说再来。店员问靠里面还有没有人，你往旁边让出过道，对方把那颗棋拎起来，问你哪一步开始改了路线。",
    choices: [
      ["把中间那一步摆回去，一起看看", "你按记得的走法把几颗棋放回去。{NPC}刚准备照原来的跳，看到堵在前面的蓝棋，手又缩了回来。两个人在那一小块地方各试了几趟，最后发现里面有一颗早就摆错。你正要去拿，对方先笑出声，说那就都别还原了，换个从没摆过的开头。"],
      ["说改天再比，今天先出来透口气", "你把最后那颗收回盒里，说坐久了有点想出去。{NPC}看了眼剩下的棋，拢起来全倒进袋子，没追着问你是不是不敢再赢一回。出了门两个人先在车流边站了一会儿，后来越走越慢。经过一个摆在地上的大棋盘，对方看了一眼，伸手把你往过道里拉开。"],
    ],
  },
  playful: {
    title: "拍快照倒数到二，{NPC}才发现椅子歪了",
    body: "商场里有台自助快照机，帘子一拉，里面听不清外面的音乐。你们挤进同一把长椅，机器开始倒数，{NPC}这才发现自己坐得比屏幕里的边线还歪。计数已经走到二，背景还停在刚才随手点的那片亮蓝色。",
    choices: [
      ["照现在这样拍，出门再看有多歪", "你们一起抬头时已经晚了，屏幕上先定住一只还没摆下去的手。{NPC}看了一眼就笑，说原来歪的是自己那边，白把椅子推了半天。快照吐出来以后对方要拿第一张，你问剩的给谁，TA说给你，让你记得等上面的脸干透再往口袋里塞。"],
      ["把椅子拖回来，等下一次倒计时", "你们撑着椅子往中间挪，一不留神把帘子也掀出来一条缝。{NPC}把那一角按好，终于赶上屏幕重新亮起。这回照片很齐，打印出来你却只看刚才头发被椅背蹭起来那一点。下楼时对方走在前面，回头问那张齐的到底要不要拿去当书签。"],
    ],
  },
  curious: {
    title: "{NPC}在旧唱片封套里摸到一张手写曲目",
    body: "唱片摊老板让你们随便翻，说左边那排是今天才搬过来的。{NPC}抽出一张看不清歌名的旧唱片，封套里夹着一张手写曲目，第三首下面画了两道线。两个人辨了半天字，一个说写的是雨，另一个看着总像雪。",
    choices: [
      ["问能不能放第三首，听听画线的这一段", "老板找了半天才把唱针擦干净，头几秒全是细小的响动。{NPC}本来还在问那几个字，等声音出来便把纸搁回台面，没有接着猜。听过半首，你想起小时候在哪个店里也听过这段，名字还是答不上。离开前对方问你要不要拍那张纸，你拍完才发现旁边还有个歪到几乎认不出的日期。"],
      ["把封套放回去，到旁边闻闻烘面包", "你闻见隔壁刚出炉的面包味，问要不要先去看看。{NPC}把纸折回原样，走出摊位时还念了两种可能的歌名，后来队排起来，好奇的对象也换成橱窗里那个特别扁的面包。你们没买大袋，各挑了一小块。吃着走过那摊，对方没再回头翻，倒问你刚才喜欢哪一口。"],
    ],
  },
};

function campusDay(candidate: RelationshipCandidate, week: number): GameEvent {
  const { rival, personalityKey } = candidate;
  const day = days[personalityKey];
  const fill = (line: string) => line.replaceAll("{NPC}", rival.name);
  return {
    id: `bondstory-${rival.id}-campus-day`,
    phase: "weekly", label: "恋爱日常 · 放学以后",
    title: fill(day.title), body: [fill(day.body)],
    archive: { category: "人物关系", group: "同校恋爱日常", clusterKey: "campus-day",
      variantKey: personalityKey, variantLabel: { reserved: "内敛型", warm: "温和型", competitive: "好胜型", playful: "爱开玩笑", curious: "好奇型" }[personalityKey] },
    trigger: { earliestWeek: week, latestWeek: week }, concealConsequences: true,
    choices: day.choices.map(([title, result], index) => ({
      id: `rel-daily-${index === 0 ? "light" : "practical"}-${personalityKey}-campus-${rival.id}`,
      title, result: fill(result), preview: "",
      effects: { san: index === 0 ? 1.1 : 0.8, peerFavor: index === 0 ? 0.5 : 0.3,
        tags: [`关系日常:发生周:${week}`] },
    })),
  };
}

export function nextCampusRelationshipDay(week: number, candidates: RelationshipCandidate[],
  relationships: Record<string, DeepRelationship>, resolved: string[], roll: (id: string) => number,
) {
  const candidate = candidates.find(({ rival }) => {
    const relation = relationships[rival.id];
    return rival.scope === "school-peer" && relation?.route === "dating" && !relation.secretContact && !relation.friendshipBoundary &&
      relation.meaningfulInteractions >= 6 && week - relation.lastMeaningfulWeek <= 4 &&
      !resolved.includes(`bondstory-${rival.id}-campus-day`) && roll(rival.id) < 0.31;
  });
  return candidate ? campusDay(candidate, week) : null;
}

export function campusRelationshipDeveloperEvents(candidates: RelationshipCandidate[]) {
  return candidates.filter(({ rival }) => rival.scope === "school-peer").map((candidate) => campusDay(candidate, 1));
}
