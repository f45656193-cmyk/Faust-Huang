import type { GameChoice, GameEvent } from "./game-data.ts";
import { basics, curios, type Find } from "./treasure-stories.ts";
import { readingShelf } from "./treasure-books.ts";

type PassedBook = "dictionary" | "faust";
export type LeavingNote = { gift: string; words: string; book?: PassedBook | null };
export type Hunt = { arrival: string; searched: number[]; legacy?: LeavingNote; contents?: string[] };
type Desk = { status: "covered" | "taken" | "searched" | "reserved"; hint: string; item?: string };
export const supplies: Record<string, Find> = { ...basics, ...curios, ...readingShelf };
export const treasureTag = "treasure:found:";
export const treasureAchievements = [
  { item: "faust", title: "世象俄顷", description: "我们永远向上、向上" },
  { item: "dream", title: "千红一哭", description: "身后有余忘缩手，眼前无路想回头" },
  { item: "chang", title: "第一炉香", description: "在那个飘着庙会火烟的晚上，在车里，她笑了" },
].map(book => ({
  ...book, id: "desk-book-" + book.item, category: "校园",
  unlockMethod: "高一或高二去高三楼寻宝，捡到" + supplies[book.item].name.replace(/^厚本/, "") + "。",
}));
export const giftKey = "sjrs-classroom-gift-v1";
// Original saves only recorded the displayed title. New ones survive edited choice text.
function passedBook(note?: LeavingNote): PassedBook | undefined {
  if (!note || note.book === null) return;
  if (note.book === "dictionary" || note.book === "faust") return note.book;
  if (note.gift === supplies.dictionary.name) return "dictionary";
  if (note.gift === supplies.faust.name) return "faust";
}

const inscription = (item: string) => "treasure:inscription:" + item + ":";
function bookWithNote(item: string, words: string) {
  return supplies[item].text + (words ? "\n\n上一届夹在书里的纸条：「" + words + "」" : "");
}

export function drawerText(item: string, tags: readonly string[]) {
  const prefix = inscription(item);
  return bookWithNote(item, tags.find(t => t.startsWith(prefix))?.slice(prefix.length) ?? "");
}

export function readGift(raw: string | null): LeavingNote | undefined {
  if (!raw) return;
  try {
    const value = JSON.parse(raw);
    if (typeof value?.gift === "string" && typeof value.words === "string") {
      const note: LeavingNote = { gift: value.gift.slice(0, 30), words: value.words.slice(0, 80) };
      if (value.book === "dictionary" || value.book === "faust" || value.book === null) note.book = value.book;
      return note;
    }
  } catch { /* The previous class did not leave a readable note. */ }
}

const arrivals = {
  early: ["趁主任还在楼下，先上去", "抢在通知前", 4],
  bell: ["等广播一响就冲", "广播刚响", 3],
  late: ["明天再慢慢逛", "隔天午后", 2],
  skip: ["留在自己班里", "", 0],
} as const;
export function treasureEvent(year: 1 | 2): GameEvent {
  const id = "treasure-room-" + year;
  return {
    id, phase: "weekly", label: "高考后的教学楼", title: year === 1 ? "高三楼开了" : "这回知道走哪边了",
    body: year === 1 ? [
      "高考考完，原来不准上去的那层楼，今天连楼梯口的红绳都撤了。有人从楼上下来，两只胳膊抱着一摞五三，校服兜里还插了把三角尺。",
      "年级主任正在楼底下找话筒。他说，等高三的同学收拾完，剩下愿意留给大家的东西都可以拿。你同桌轻轻撞了你一下。「等他说完，还有你的份？」",
    ] : [
      "后楼梯上全是高一的，前楼梯上已经有人往下搬纸箱了。高三楼的走廊上，一张张撕了一半的姓名贴还粘在墙上。明年，你们班也要搬来。",
      "楼下广播试了两声。身边有人把空书包往胸前一背，拉链拉到底。你看了看那排窗子，靠操场的那头好像还没什么人。",
    ],
    lowSanOptional: true, concealConsequences: true,
    archive: { category: "常规校园", group: "高三楼寻宝", order: year, timingNote: "高" + (year === 1 ? "一" : "二") + " · 高考刚结束且本人在校" },
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: Object.entries(arrivals).map(([key, [title]]) => ({
      id: id + "-" + key, title, preview: "", effects: {},
      result: key === "skip" ? "你给楼上搬东西的人扶了一会儿门。快上课时，有人折回来，往你桌上放了一只长尾夹。你正好拿它夹住被风吹得直响的窗帘。" : "下楼时，你还听见有人在问，哪班还有东西？",
    })),
  };
}

// The opening is tied to the school week containing the first day after the exams.
// There is no debt to collect if the player was away from campus.
export function treasureWeek(date: Date, firstYear: number, onCampus: boolean, resolved: readonly string[]) {
  if (!onCampus) return null;
  const year = date.getFullYear();
  if (year !== firstYear && year !== firstYear + 1) return null;
  if (date.getMonth() !== 5 || date.getDate() < 5 || date.getDate() > 11) return null;
  const e = treasureEvent(year === firstYear ? 1 : 2);
  return resolved.includes(e.id) ? null : e;
}

function rand(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
}

// Freeze the inventory on entry. Partially searched v1 rooms have no contents and replay their original layout.
export function enterRoom(seed: string, arrival: string, tags: readonly string[], legacy?: LeavingNote): Hunt {
  const pick = rand(seed + ":cupboard");
  const owned = (item: string) => tags.includes(treasureTag + item);
  const book = passedBook(legacy);
  const gift = owned("legacy") || (book && owned(book)) ? undefined : legacy;
  const rare = ["dictionary", "faust"].filter(item => !owned(item));
  const choose = (pool: string[], count: number) => {
    const left = pool.filter(key => !tags.includes(treasureTag + key));
    const bag = left.length >= count ? left : [...pool];
    return Array.from({ length: count }, () => bag.splice(Math.floor(pick() * bag.length), 1)[0]);
  };
  const contents = [
    ...choose(Object.keys(basics).filter(k => k !== "dictionary"), 2),
    ...choose(Object.keys(curios).filter(k => k !== "faust"), 3),
    ...choose(Object.keys(readingShelf), 1),
    ...(rare.length ? choose(rare, 1) : ["empty"]),
    "empty", "reserved",
  ];
  // The inherited copy replaces, rather than supplements, a matching random draw.
  if (gift && book && contents.includes(book)) contents[contents.indexOf(book)] = "empty";
  return { arrival, contents, searched: [], legacy: gift };
}

// Replay the short move log from the seed. A refresh cannot reshuffle the desks or duplicate a prize.
export function treasureBoard(seed: string, hunt: Hunt) {
  const pick = rand(seed + ":desks");
  const shuffle = <T>(values: T[]) => {
    for (let i = values.length - 1; i > 0; --i) {
      const other = Math.floor(pick() * (i + 1));
      [values[i], values[other]] = [values[other], values[i]];
    }
    return values;
  };
  const timingKey = hunt.arrival.endsWith("-early") ? "early" : hunt.arrival.endsWith("-late") ? "late" : "bell";
  const [, timing, turns] = arrivals[timingKey];
  const boxes = shuffle(hunt.contents ? [...hunt.contents] : ["pen", "ruler", "map", "ticket", "paper", "empty", "reserved",
    pick() < .45 ? "dictionary" : "empty", pick() < .5 ? "calculator" : "notes"]);
  const book = passedBook(hunt.legacy);
  const legacyItem = hunt.legacy && (book ?? "legacy");
  if (legacyItem && boxes.includes("empty")) boxes[boxes.indexOf("empty")] = "legacy";
  const desks = boxes.map<Desk>(item => item === "reserved" ? { status: "reserved", hint: "本人回来取" } :
    { status: "covered", hint: item === "legacy" ? "写着你的班" : supplies[item]?.hint ?? "鼓鼓囊囊" });
  const order = shuffle(desks.map((_, index) => index).filter(i => boxes[i] !== "reserved"));
  const take = () => {
    const i = order.find(i => desks[i].status === "covered");
    if (i !== undefined) desks[i] = { status: "taken", hint: "同学拿走" };
  };
  const caught = timingKey === "early" && pick() < .43;
  let remaining: number = caught ? 2 : turns;
  let note = caught ? "刚摸到门边就被主任拦了回来。等你再上去，前排已经被人翻遍了。" :
    timingKey === "late" ? "讲台上有一只孤零零的粉笔盒。班里的桌子快空了。" : "挑一张桌子。楼道里跑步声越来越近。";
  const missing = caught ? 5 : timingKey === "early" ? 0 : timingKey === "bell" ? 2 : 6;
  for (let i = 0; i < missing; i++) take();
  const found: string[] = [];
  let lastItem: string | undefined;
  const legacyText = book && hunt.legacy ? bookWithNote(book, hunt.legacy.words)
    : hunt.legacy ? "上一届留给你的" + hunt.legacy.gift + "。" +
    (hunt.legacy.words ? "纸上写着：「" + hunt.legacy.words + "」" : "") : undefined;
  for (const index of hunt.searched) {
    if (!remaining || !Number.isInteger(index) || desks[index]?.status !== "covered") continue;
    const key = boxes[index] === "legacy" && book ? book : boxes[index];
    // A mid-hunt v1 save can have two dictionaries. Keep the first desk searched
    // and re-use its book instead of granting a second copy from the other desk.
    if (book && key === book) {
      const other = boxes.indexOf(boxes[index] === "legacy" ? book : "legacy");
      if (other !== -1 && desks[other].status === "covered") {
        boxes[other] = "empty";
        desks[other].hint = "鼓鼓囊囊";
      }
    }
    lastItem = key;
    desks[index] = { status: "searched", hint: "找过了", item: key };
    if (key !== "empty") found.push(key);
    note = key === legacyItem && legacyText
      ? legacyText
      : supplies[key]?.text ?? "塑料袋里又套了七个塑料袋。你全拆了，真就只有塑料袋。";
    // The late arrival starts with exactly two desks still available.
    remaining--;
    if (remaining > 0 && desks.filter(d => d.status === "covered").length > remaining) take();
    if (!desks.some(d => d.status === "covered")) remaining = 0;
  }
  return { desks, remaining, note, timing, found, lastItem, legacyText, legacyItem,
    finds: found.map(id => supplies[id]?.name ?? hunt.legacy!.gift) };
}

export function carryHome(choice: GameChoice, seed: string, hunt: Hunt): GameChoice {
  const { found, finds, legacyItem } = treasureBoard(seed, hunt);
  const effects: GameChoice["effects"] = { tags: found.map(item => treasureTag + item) };
  for (const key of found) {
    const stat = key === legacyItem ? "mindset" : basics[key]?.effect;
    if (!stat) continue;
    effects[stat] = (effects[stat] ?? 0) + (stat === "reasoning" ? .3 : 1);
  }
  if (legacyItem && legacyItem !== "legacy" && found.includes(legacyItem)) {
    effects.tags!.push(treasureTag + "legacy");
    if (hunt.legacy?.words) effects.tags!.push(inscription(legacyItem) + hunt.legacy.words);
  }
  const what = finds.length ? "你带走了" + finds.join("、") + "。" : hunt.searched.length
    ? "两手空空。到楼梯口你才想起来，连那几个塑料袋都能装书。" : "你给后面涌进来的人让了条道。";
  return { ...choice, result: what + choice.result, effects };
}
