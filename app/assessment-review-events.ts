import type { GameEvent } from "./game-data";

type ExamType = "school" | "competition";

export function reviewStressChance(mindset: number) {
  if (mindset < 35) return 0.30;
  if (mindset < 50) return 0.15;
  return 0;
}

export function shouldTriggerReviewStress(choice: string, mindset: number, roll: number) {
  return choice === "review" && roll < reviewStressChance(mindset);
}

export const reviewStressEventPrefix = "assessment-review-stress-";

export function afterAssessmentReview<T>(
  type: ExamType, assessmentId: string, week: number, choice: string, mindset: number, roll: number,
  followUp: GameEvent | null, deferred: T | null,
) {
  const stress = shouldTriggerReviewStress(choice, mindset, roll);
  return {
    event: stress ? reviewStressEvent(type, assessmentId, week) : followUp,
    queued: stress ? followUp : null,
    nextAssessment: !stress && !followUp ? deferred : null,
  };
}

export function reviewStressEvent(exam: ExamType, assessmentId: string, week: number): GameEvent {
  const school = exam === "school";
  return {
    id: `${reviewStressEventPrefix}${assessmentId}`,
    textAlias: `${reviewStressEventPrefix}${exam}`,
    phase: "exam",
    label: "考试复盘",
    title: school ? "合上错题本，你又把卷子抽了出来" : "收起答案之前，你又翻回了那道题",
    body: school ? [
      "最后一处订正已经写完。你把几张卷子夹好，过了几分钟，又抽出刚收进去的那一张。明明看的是同一道题，眼睛却总跑到右上角的分数。从前排传来拖椅子的声音，值日生已经扫到了你这列。你替他把椅子稍微往里抬，手还压着页角。",
    ] : [
      "旁边的人已经把答案关了。你还在反复想最后改掉的那个判断，也拿不准考试时涂的到底是哪一格。旁边一本参考书翻在相关章节，读到第三遍，字从眼前过了，刚才想核对什么却得回想一下。手机屏幕暗下去，你又按亮它。",
    ],
    trigger: { earliestWeek: week, latestWeek: week },
    archive: {
      category: "赛事与考试", group: "考后复盘", clusterKey: "review-stress",
      variantKey: exam, variantLabel: school ? "常规考试" : "竞赛考试",
      timingNote: "选择完整复盘后，心态偏低时可能触发",
    },
    concealConsequences: true,
    choices: school ? [
      { id: "review-stress-stop", title: "折起这一角，晚些再翻", preview: "",
        result: "你把卷角折出一道印，告诉自己晚些要翻也从这里开始。值日生拿着扫帚等你挪开，你干脆把书包背起来，跟着他去倒了趟垃圾。回教室时分数还记得很清楚，但不用再把卷子从头找一遍。走之前，你在折起的那一角写了明天要问的那个步骤。",
        effects: { san: -0.5, mindset: 0.5 } },
      { id: "review-stress-check", title: "只把刚才有疑问的那一步核完", preview: "",
        result: "你让出桌边，照着讲义把那一步又演算一遍。错处不大，是抄到第二行时漏了条件。你总算能指给自己看是哪一笔，准备翻过去，却又看见下面另一处扣分。值日生问能不能把灯关了，你说再等一会儿，最后还是拿着没合上的本子走出教室。",
        effects: { san: -2, academics: 0.8, mindset: -0.4 } },
    ] : [
      { id: "review-stress-stop", title: "留个题号，把群消息先关了", preview: "",
        result: "你把题号写在手边的便签上，关掉群提醒。手机刚放下时还想摸回来，怕有谁发了更像正确答案的解释。旁边有人问去不去接水，你拿上杯子跟过去。队排得有点长，回来还能想起那道题，但手里已经有了下一件要做的事。",
        effects: { san: -0.5, mindset: 0.5 } },
      { id: "review-stress-check", title: "去找出处，把条件对一遍", preview: "",
        result: "你顺着记得的关键词在书里找了一圈，终于翻到那条结论。它后面还跟着一个适用范围，小字紧贴在图注底下。你把那句话抄下来，也还是想不准自己涂的是哪格。消息里有人问还醒着吗，你下意识看了一眼钟，这才想起原先说好几点收工。",
        effects: { san: -2, reasoning: 0.35, mindset: -0.4 } },
    ],
  };
}

export const reviewStressDeveloperEvents = (["school", "competition"] as const).map(
  (exam) => reviewStressEvent(exam, exam, 1),
);
