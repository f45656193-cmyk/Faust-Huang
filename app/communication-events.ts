import type { GameEffect, GameEvent } from "./game-data.ts";
import type { RelationshipCandidate, DeepRelationship } from "./relationship-content.ts";
import type { ContactWindow, phoneProfile } from "./communication.ts";
import { communicationStories as incidents } from "./communication-stories.ts";
import { canTalk } from "./partner-life.ts";

type Week = { week: number; tags: readonly string[]; resolved: readonly string[]; roll: (key: string) => number };
type Profile = ReturnType<typeof phoneProfile>;
type Reply = [string, string, string, GameEffect];
function scene(key: string, title: string, body: string[], choices: Reply[], timingNote: string): GameEvent {
  const id = "comm-" + key;
  const group = "在学校，怎么联系";
  return {
    id, title, body, phase: "weekly", label: group, lowSanOptional: true, concealConsequences: true,
    archive: { category: "常规校园", group, timingNote, order: 1 },
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: choices.map(([answer, title, result, effects]) => ({
      id: id + "-" + answer, title, result, effects, preview: "",
    })),
  };
}

const bring = scene("alarm", "最后一个起床的", [
  "午休起来，教室里一个人都没了。你在胳膊上睡出一条拉链印，隔壁班跑操的队伍已经打窗前经过第二遍。",
  "同桌说叫了你三次，你每次都答应得挺好。晚上临睡前，你把那只旧闹钟拧了一圈，拧过了头，小小一截发条掉在手心里。",
], [
  ["take", "明天把手机藏书包里，定个闹钟", "你挑了首开头特别轻的歌，试了两遍。第二天中午，书包就垫在你胳膊底下。第一声鼓点还没响完，你已经睁开了眼。", { tags: ["comm:carry"] }],
  ["desk", "跟同桌说，下回直接抽走我的椅子", "同桌没抽椅子。第二天你睡到一半，脸底下的垫板缓缓往外滑。你伸手去抢，摸着了半块还温着的红薯。「拿着，快点儿吃，咱俩今天值日。」", { peerFavor: 1 }],
], "正常上课 · 自己有手机");

const classroom = scene("desk", "就看一眼比分", [
  "下午的课间，原班的同学一下课就往操场跑，隔着玻璃，你看见班主任跑在队伍最前面。",
  "今天班赛踢半决赛，你们几个停课的连操场都没去成。两节自习中间，有人捎口信来，说最后一分钟判了个点球，没说哪边的。手机就在书包最底下。",
], [
  ["watch", "偷偷点开班群的回放", "你们班进的。视频是站在球门后面拍的，一群人往镜头前扑，最后只剩半边天。你把那一小段倒回去看了好几遍。再抬头，黑板上那道例题已经擦得只剩一个括号了。", { san: 2, tags: ["comm:replay"] }],
  ["wait", "等送作业的人来", "等到晚饭还没人来。你在食堂门口拦住守门员，问他比分。他把餐盘往旁边人手上一放，给你从头演了一遍，差点把一盆绿萝扑下来。", { peerFavor: .8 }],
], "学校管得松 · 竞赛停课期间");

const taken = scene("coach", "他早就看见了", [
  "教练朝你伸出手。「上回那个点球，我站在你后头看了三遍。第四遍你还在看，我就先走了。」",
  "他把你的手机关机，贴了张写着班级姓名的便签，拨了家里的号码。电话通了，他说想请家长来一趟，又伸手拉了把椅子让你坐。椅子上搁着他自己的平板。屏幕还亮着，是你那天没看着的那道例题。",
], [
  ["stay", "坐下等他打完", "「成绩？我没说孩子成绩的事。」教练来回解释了两遍，干脆把听筒递给你。家里问，不是说查资料能用电子设备吗？你看着膝盖上那块平板，忽然不知道从哪儿解释起。", { coachFavor: -1, tags: ["comm:confiscated"] }],
  ["ask", "「那题您能再跟我讲讲吗？」", "教练指了指门口。你以为他叫你出去，走到门边才听他说，把门关上，走廊太吵。你俩在平板上写到电量只剩一格。临走你试着问了句，手机呢？他说照旧，叫家长来拿。", { reasoning: .3, san: -1, tags: ["comm:confiscated"] }],
], "看过回放 · 教练严管");

const overlooked = scene("nod", "他问是谁罚的", [
  "课间教练把你叫去。你捏着口袋里的手机，手心全是汗。他问那天的点球是谁罚的。他站在门外看了半天，镜头晃得实在太厉害。",
], [
  ["name", "把人名报给他", "他说这孩子初中也跟他学过一阵子。那时候还不到窗台高，晚上等家长来接，总拿拖把杆够门框。你想了一会儿，才把那人跟班里一米八几的中锋对上。", { coachFavor: .6 }],
  ["show", "把回放停在罚球那一刻", "这回看清了。教练用两根指头放大画面，指了指球网后头举着两只书包挥的那个人，问，咱们组那天请病假的，是不是这位？", { san: .6 }],
], "看过回放 · 教练没追究");

export function communicationScene(profile: Profile, access: ContactWindow, w: Week & { inClass: boolean }) {
  if (!access.campus || access.camp) return null;
  const fresh = (story: GameEvent) => !w.resolved.includes(story.id);
  const chance = (key: string, n: number) => w.roll("comm-" + key) < n;
  const age = (key: string) => w.week - Number(w.tags.find(t => t.startsWith("tag-week:comm:" + key + ":"))?.split(":").at(-1));
  if (access.collected && fresh(incidents.returned) && age("confiscated") >= 1) return incidents.returned;
  if (access.canSneak && age("replay") >= 1 && age("replay") <= 4 && access.study &&
      fresh(taken) && fresh(overlooked)) return profile.coachStrict ? taken : overlooked;
  if (access.canSneak && w.inClass && age("carry") >= 1 && age("carry") <= 6 && fresh(incidents.confiscated) &&
      chance("alarm", profile.school === "strict" ? .72 : profile.school === "standard" ? .36 : .1))
    return incidents.confiscated;
  if (access.study && profile.school === "loose" && access.canSneak && fresh(classroom) && chance("game", .34)) return classroom;
  if (access.device && fresh(incidents.library) && chance("pad", .32)) return incidents.library;
  if (w.inClass && access.canSneak && fresh(bring) && chance("nap", .055)) return bring;
  if (w.inClass && profile.boarding && fresh(incidents.queue) && chance("phone", .085)) return incidents.queue;
  if (w.inClass && access.weekend && !access.collected && fresh(incidents.account) &&
      chance("qq", profile.own ? .018 : .07)) return incidents.account;
  return null;
}

const missed = scene("missed", "星期三，22:17", [
  "车开出两站，QQ 还在一条条往外吐消息。你划过一串班群通知，看见了{NPC}的头像。",
  "星期三，22:17。\n「我今天有件特别高兴的事想告诉你。」",
  "星期四，12:36。\n「算了，等你回来再说吧。」",
  "你把屏幕往上推了推。下面空着。",
], [
  ["close", "「现在能讲吗？」", "电话一接通，对面就笑了。「我在广播站试音过了！你听。」接下来是整整一分半钟的失物招领。校服两件，水壶一个，一串钥匙。你听得太认真，车过了站。", { san: 1 }],
  ["reply", "录一段报站声发过去", "对面回了条语音，「下面插播一条寻人启事」。接着是你的姓名、身高，还有刚才那一站的站名。「怎么样？够不够格进学校广播站？」你说够。那头笑了。「巧了，今天试音的老师也是这么说的。」", { mindset: 1 }],
  ["later", "「等我到家。」", "到家你先打了电话。那头已经在返校的路上了。过了一阵，一张照片传过来，是学校广播站的录取名单。你的那句「我就知道」在发送框里躺了很久，最后还是发了。", { san: .3 }],
], "外校恋人 · 错过消息后，周末回家");

function inbox(id: string, name: string): GameEvent {
  const alias = "couple-inbox";
  const story = alias + "-" + id;
  return {
    ...missed, id: story, textAlias: alias, textVariables: { NPC: name }, visualNovel: true,
    archive: { ...missed.archive, category: "人物关系", group: "错开的周末" },
    body: missed.body.map(line => line.replaceAll("{NPC}", name)),
    choices: missed.choices.map(c => {
      const ending = c.id.slice(missed.id.length);
      return { ...c, id: story + ending, textAlias: alias + ending };
    }),
  };
}

export function messageAfterBreak(w: Week, access: ContactWindow, { rival }: RelationshipCandidate, r: DeepRelationship) {
  if (!canTalk(r) || !access.campus || !access.weekend || access.channel(rival) !== "online" ||
      !r.missedWindows || r.missedWindows.last !== w.week || r.missedWindows.since !== r.lastInteractionWeek ||
      w.resolved.includes("couple-inbox-" + rival.id)) return null;
  return inbox(rival.id, rival.name);
}

export function communicationCatalog() {
  return [bring, ...Object.values(incidents), classroom, taken, overlooked, inbox("example", "{NPC}")];
}
