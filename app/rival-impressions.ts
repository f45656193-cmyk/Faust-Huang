import type { NarrativeMemory } from "./narrative-causality";
import type { RelationshipCandidate } from "./relationship-content";

const firstEncounters = new Map([
  ["blackout", "晚自习停电，TA拧亮了值日柜里的手电，先照了照代谢图上没写完的地方。"],
  ["last-supper", "食堂只剩一份夜宵，TA端着盘子先问你要不要分。"],
  ["lab-rain", "下雷雨时，TA会数闪电和雷声隔了多久，说每回都忍不住。"],
  ["wrong-song", "广播放旧歌，TA还能想起家附近常放那首歌的小店。"],
  ["paper-argument", "讲义和论文对不上时，TA会拿着原文当面问教练。"],
  ["vending-machine", "体育课跑完还喘着气，TA在贩卖机前翻出来的却是上午那道题。"],
  ["moth", "蛾子飞到投影幕上，TA先去找了个纸杯。"],
  ["wrong-jacket", "换回拿错的校服时，TA先把口袋里那张折了几道的纸收好。"],
  ["ranking-board", "小测不顺的那天，TA把卷子夹起来，想去操场走走。"],
  ["first-bus", "清晨在公交上碰见，TA挪开书包让你坐，又递来一边耳机。"],
]);

const eventNotes = new Map([
  ["daily-saved-seat", "那次你快迟到了，靠窗的座上压着一张写有你名字的草稿纸。"],
  ["daily-borrowed-pen", "答题卡第一题就碰上笔没墨，TA把顺手的那支借给你，自己换了备用笔。"],
  ["daily-cold-medicine", "见你在同一页来回读，TA拿空杯去续了热水，回来问你要不要歇会儿。"],
  ["daily-lost-keychain", "钥匙还在，只少了个掉色的挂件，TA还是想把走廊再找一遍。"],
  ["daily-study-boundary", "TA问怎么现在见面连第一句都只剩问进度。你翻了下聊天记录，还真有那么几段。"],
  ["personality-reserved-quiet-umbrella", "雨下到台阶上积了水，TA把伞朝你这边移了半步，先问顺不顺路。"],
  ["personality-warm-extra-lunch", "带了两份午饭那天，TA拆开筷子，还没递盒子就先问你忌不忌口。"],
  ["personality-competitive-challenge", "拿来两份一样的练习，TA计时器都找好了，手还停着，等你说要不要一起做。"],
  ["personality-playful-prank-note", "拿你的笔记开玩笑时，TA在封面盖了个歪章，内页一笔都没动。"],
  ["personality-curious-observe-habit", "你卡在一个步骤上没动，TA连你把笔掉了两次都注意到了。"],
]);

const nightNotes: Record<RelationshipCandidate["personalityKey"], [string, string]> = {
  reserved: ["白天没听懂的内容", "楼梯口坐了好一会儿，TA才说起白天没听懂的地方，还有自己不大愿意提的动摇。"],
  warm: ["一直压着的烦", "替别人收完材料那晚，TA讲了几句自己的烦心事，中间还停下来问你赶不赶时间。"],
  competitive: ["怕不做得更多", "那张复习表划了又改。聊下去才听见，TA怕少做一组就会一直停在原地。"],
  playful: ["讲到半路TA还想添个笑话", "草稿纸上还画着小人。TA讲到一半想插句笑话，停了停，又把原来的话接了下去。"],
  curious: ["连自己还想不想继续都说不准", "楼梯口那张纸写了很多问题。TA最拿不准的一个，是自己还想不想继续。"],
};

const campusNotes: Record<RelationshipCandidate["personalityKey"], string> = {
  reserved: "车快来时，TA还想着那座桥底下是不是真能看见鱼。",
  warm: "带来一袋自己烤的饼干。完整的每块都包好，碎的藏在底下。",
  competitive: "输掉跳棋之后，TA没急着重来，先问你是从哪一步改了路线。",
  playful: "快照机开始倒数，TA才顾得上说两个人坐的椅子有点歪。",
  curious: "旧唱片里夹了张纸，TA跟你在摊子前辨了半天那个手写歌名。",
};

export function revealedRivalImpressions(
  rivalId: string,
  personality: RelationshipCandidate["personalityKey"],
  memories: readonly NarrativeMemory[],
): string[] {
  const eventPrefix = `bondstory-${rivalId}-`;
  const contactPrefix = `关系:${rivalId}:初动:`;
  const seen = new Set<string>();
  const notes: string[] = [];
  for (const memory of memories) {
    let note: string | undefined;
    if (memory.eventId.startsWith(eventPrefix)) {
      // Look up the entire suffix, so a longer NPC id cannot match this one's events.
      const chapter = memory.eventId.slice(eventPrefix.length);
      if (chapter === "desk") {
        const contact = memory.tags?.find((tag) => tag.startsWith(contactPrefix));
        if (contact) note = firstEncounters.get(contact.slice(contactPrefix.length));
      } else if (chapter === "night" && memory.choiceId === `rel-listen-${rivalId}`) {
        const [detail, copy] = nightNotes[personality];
        if (memory.result?.includes(detail)) note = copy;
      } else if (chapter === "external-meet" && memory.tags?.includes(`外校联系:${rivalId}`)) {
        if (rivalId === "rival-he") note = "旧书摊要收了，TA还拿着夹在书里的公交票，想去找游记里写过的那家店。";
        if (rivalId === "rival-gu") note = "第一次是从照片聊起来的。TA还专门问能不能保存没裁过的原图。";
      } else if (chapter === "external-talk" && memory.choiceId === `relationship-crush-${rivalId}`) {
        if (rivalId === "rival-he") note = "你说下次只约两个人。TA先确认了一遍，后来报了两个都空的下午。";
        if (rivalId === "rival-gu") note = "说好下周再通话时，TA怕记错，在挂断前又问了一遍是不是九点。";
      } else if (chapter === "external-visit" && memory.choiceId === `rel-honest-external-visit-meet-${rivalId}`) {
        note = "第一次见面时，TA在车站举了举手，等你走到跟前反而忘了要说什么。";
      } else if (chapter === "campus-day") {
        note = campusNotes[personality];
      } else {
        note = eventNotes.get(chapter);
      }
    } else if (memory.choiceId === `external-wish-${rivalId}` &&
      memory.eventId.startsWith(`external-departure-${rivalId}-`) &&
      /-\d+$/.test(memory.eventId)) {
      note = "在榜上找不到TA之后，你托共同朋友递了句祝福，几天后收到了回话。";
    }
    if (note && !seen.has(note)) {
      seen.add(note);
      notes.push(note);
    }
  }
  return notes;
}
