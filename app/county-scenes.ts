import type { GameChoice, GameEffect, GameEvent, WeeklyAction } from "./game-data";

type Method = "compare" | "redo" | "keep";
type RecordOfWeek = {
  week: number;
  moments?: readonly { kind: string; assessmentType?: string; title: string }[];
};
type CountyWeek = {
  origin: string; week: number; secondSchoolWeek: number;
  inClass: boolean; offCampus: boolean; leave: boolean; returned: boolean;
  tags: readonly string[]; resolved: readonly string[];
  roll: (key: string) => number;
};
type Evidence = {
  records: readonly RecordOfWeek[];
  studyWeeks: number;
  schedule: readonly Pick<WeeklyAction, "bookEffect">[];
  blocked: boolean;
  // The planner checks live contact, permission to message, and retirement.
  classmate?: { name: string; school: string };
};

const group = "县中 · 西滩的鸟";
const methods = { compare: "交换卷子", redo: "重做旧题", keep: "接着记笔记" };

function option(id: string, title: string, result: string, effects: GameEffect): GameChoice {
  return { id, title, preview: "", result, effects };
}

function scene(key: "return" | Method | "reply", title: string, timingNote: string,
  body: string[], choices: GameChoice[]): GameEvent {
  const order = key === "return" ? 1 : key === "reply" ? 3 : 2;
  return {
    id: "county-method-" + key, phase: "weekly", label: group, title, body,
    choices, lowSanOptional: true, concealConsequences: true, visualNovel: true,
    trigger: { earliestWeek: 1, latestWeek: 105 },
    archive: {
      category: "开局与路线", group, order, timingNote,
      ...(key === "return" || key === "reply" ? {} :
        { clusterKey: "county-method-trial", variantKey: key, variantLabel: methods[key] }),
    },
  };
}

const back = scene("return", "这题我对了呀", "高一有过自主学习，参加过机构模考，回校上课后",
  [
    "教练借你外培的卷子，想挑几道题给队里做。你跟到办公室去，专挑打了钩的指。指到那道数鸟的，教练说，你先给我讲讲。",
    "东滩四十，西滩六十。你说不能据此断定西滩的鸟多。教练问，为什么？",
    "你翻开笔记。整整两页，表格拿尺子打的，连老师画在滩头上的两只鸟你都画了。末尾一行红笔，跟你刚才说的一字不差。",
    "教练等了一会儿，从桌子底下勾出一把矮椅子。你坐下，两只膝盖顶到了胸口。",
  ], [
    option("county-compare", "「别的学校怎么讲的？」",
      "教练给市里带队的老师打了个电话。那边也有个学生卡在这题上，俩老师一合计，叫你们各写一份解答，遮住名字换着看。你本来只想借份现成的。办公室都快锁门了，你才憋出一句「两边去的次数可能不同」。",
      { tags: ["county:try:compare"] }),
    option("county-redo", "「您等会儿，我重新做一遍。」",
      "你折起卷子右边的选项，拿手盖住自己打的钩。教练去隔壁班看晚读，回来时你已经翻到背面，正对着表下那行小字数日期。西滩去了三天，东滩只去了两天。你把接下来几道也折了起来。",
      { tags: ["county:try:redo"] }),
    option("county-keep", "把原先的笔记摊开，逐行对",
      "少抄了一行。表底下注着两边各去了几天，你当时嫌那一行挤，打算画完鸟再往边上补。教练说，要不以后直接印一份？你摇头。那两只鸟是整个晚上你画得最快活的几分钟。你在它俩脚底下添上了日期。",
      { tags: ["county:try:keep"] }),
  ]);

const trials = {
  compare: scene("compare", "红笔是我借的", "选了交换卷子，回校后又刷过题",
    [
      "你做完题去交本子，教练从打印机上揭下一张纸。市里那位同学把东滩的四十除以二，西滩的六十除以三，得出两边每天都记到二十只。下面另有一行：「所以一样多。」",
      "你拿红笔给这句打了个叉。翻到背面，人家也给你打了个叉：「哪儿用得着猜？题里写了去了几次。」",
      "教练问，要把你批的发过去吗？",
    ], [
      option("county-write-back", "在叉旁边补两句",
        "你认了自己漏看日期，又问：「要是西滩每天只看一小时，东滩从早看到晚呢？」过了两天，教练把一张截屏给你看。那人问的是：「我那张上边怎么还有老师批的啊？」你叫教练回一句，红笔是我借的。",
        { tags: ["county:used:compare"] }),
      option("county-erase", "「等我想好了再发吧。」",
        "你又读了一遍「所以一样多」，觉得哪儿别扭，一时却举不出反例来。教练抽出张白纸，盖着那个叉复印了一份。人家收到的是你写在背面的那行字：「日期找着了，谢谢啊。」",
        { tags: ["county:set-aside"] }),
    ]),
  redo: scene("redo", "折痕", "选了重做旧题，回校后又刷过题",
    [
      "又做到数鸟这页，你拿手盖住右边那一列，刚读了半行就笑了。上回折卷子折得太用力，那个红钩从背面都看得一清二楚。",
      "同桌把卷子抽走了。「行，我念给你听。东边两天四十只，西边三天六十只。两边的鸟一样多。对不对？」",
      "你刚想说这题我做过，同桌已经笑了。「最后一句是我编的。」",
    ], [
      option("county-change", "「那我也改一句，你来判。」",
        "「改成两边平均每天记到的一样多。」同桌扳了两下指头，说这句对。你们把「记到的」圈了出来。下晚自习了，后面还有四道没动，你把四个题号写在手背上，洗脸时忘了，毛巾角上蹭了个蓝色的七。",
        { tags: ["county:used:redo"] }),
      option("county-next", "「到这儿吧，我后面还空了一页。」",
        "同桌把纸还了你，夹带一句「出题还蛮好玩的」。你埋头把后面一页填完，抬眼发现桌角多了半张作文纸。全是同桌新编的判断题，第一道：「本班数学老师上次说再讲两分钟，确实只讲了两分钟。」",
        { tags: ["county:set-aside"] }),
    ]),
  keep: scene("keep", "借我画一下那只鸟", "继续整理笔记，又做过或看过教材笔记",
    [
      "同桌看你翻笔记，指着西滩那只鸟说，借我画一下。你把本子转过去，才看见自己补的那行日期，已经被铅笔蹭得只剩几个灰印。",
      "「它这脚底下写的什么？」",
      "你记得西边去了三天，东边去了两天。至于为什么特意记在这儿，同桌问的时候，你也愣了一下。",
    ], [
      option("county-caption", "让同桌留点位置，给鸟配句话",
        "同桌一口气临了三只，正好一天一只。你替第三只写了句「又是我」。同桌说，那不就把一只鸟算了三遍？你俩凑过去看原题，表头果然印着「只次」。你给东边那只也添了个框，留着下次再填。",
        { tags: ["county:used:keep"] }),
      option("county-lend", "连本子一起借出去",
        "同桌隔天才还，里头夹了张自己画的连环画。头一天鸟站在滩上，第二天站在石头上，第三天戴副眼镜在讲台上点名。底下十八只鸟，全拿翅膀挡着脸。你一眼就认出了最后一排那个自己。",
        { tags: ["county:set-aside"] }),
    ]),
};

const reply = scene("reply", "明天轮到我讲题", "高二仍在队，试过自己的学法，还能联系上高一认识的外校同届",
  [
    "一上线，{学校}的{NPC}就给你发了张照片。草稿纸上画了一群鸟，大小跟蝌蚪差不多。你还在放大看，第二条消息来了。",
    "「救命，明天轮到我讲题。去年湖边记录到一百只次，今年两百只次。两年都去了十趟，每趟两小时。答案说不能断定鸟变多了。那还要我怎么样啊？」",
    "你想起教练办公室那把矮椅子。去年你坐在上头，也想问这么一句。",
  ], [
    option("county-explain", "「你让一只鸟来回飞两趟。」",
      "你画了条线，让那只鸟飞出纸外，再拐回来。「你看，算几只次？」那头安静了半天，回给你一张明天要用的幻灯片。同一只歪嘴的鸟，左边一只，右边两只。最底下还有一行小字：「本鸟由外校特邀嘉宾提供。」",
      { tags: ["county:guest"] }),
    option("county-stuck", "「我也卡过。把整道题发来看看？」",
      "你们从题干里找了好半天，连照片四个角都放大看过了。最后{NPC}说：「明天我就讲到这儿，问他们谁会。」又发来一张改好的讲稿。你俩刚才想过又推翻的三种说法，一人一种半，端端正正地抄在上面。",
      { tags: ["county:still-thinking"] }),
  ]);

export function countySceneCatalog() {
  return [back, ...Object.values(trials), reply];
}

function choseBefore(w: CountyWeek, tag: string, weeksAgo: number) {
  const prefix = "tag-week:" + tag + ":";
  return w.tags.includes(tag) && w.tags.some(mark => mark.startsWith(prefix) &&
    Number(mark.slice(prefix.length)) <= w.week - weeksAgo);
}

export function countySceneForWeek(w: CountyWeek, evidence: Evidence): GameEvent | null {
  if (w.origin !== "county-school" || !w.inClass || w.offCampus || w.leave || w.returned ||
      w.tags.includes("已退赛") || evidence.blocked || w.resolved.includes(reply.id)) return null;

  if (!w.resolved.includes(back.id)) {
    // Booking a trip only sets a tag. Require a completed mock, never an absence.
    if (w.week >= w.secondSchoolWeek || evidence.studyWeeks < 2 ||
        !evidence.records.some(record => record.week < w.week && w.week - record.week <= 8 &&
          record.moments?.some(m => m.kind === "assessment" && m.assessmentType === "competition" &&
            /^(南辰学社|圆阶生科)(国庆模考|寒假第[一二]次模考)$/.test(m.title)))) return null;
    return w.roll(back.id) < .55 ? back : null;
  }

  const method = (Object.keys(trials) as Method[]).find(key => w.tags.includes("county:try:" + key));
  if (!method) return null;
  const trial = trials[method];
  if (!w.resolved.includes(trial.id)) {
    // The action just settled took place in w.week - 1. It must postdate the choice.
    if (!choseBefore(w, "county:try:" + method, 2) || !evidence.schedule.some(({ bookEffect }) =>
      method === "keep" ? bookEffect?.mode === "notes" || bookEffect?.mode === "review-notes"
        : bookEffect?.mode === "practice")) return null;
    return w.roll(trial.id) < .65 ? trial : null;
  }

  if (w.week < w.secondSchoolWeek || !evidence.classmate ||
      !choseBefore(w, "county:used:" + method, 3) || w.roll(reply.id) >= .6) return null;
  return { ...reply, textVariables: { NPC: evidence.classmate.name, 学校: evidence.classmate.school } };
}
