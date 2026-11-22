import type { GameEvent, Rival } from "./game-data.ts";

export function eventChoicesForDisplay(event: GameEvent) {
  if (event.choicePresentation !== "triple-confirmation" || event.choices.length !== 1) return event.choices;
  const choice = event.choices[0];
  return ["a", "b", "c"].map((slot) => ({ ...choice, id: `${choice.id}-${slot}` }));
}

export const dropoutReceiptEvent: GameEvent = {
  id: "post-career-dropout-receipt",
  phase: "ending",
  label: "学籍室",
  title: "回执递到你手边",
  body: ["章已经盖好了。老师翻过回执，指给你看签收的位置，又把自己的笔让出来。你把名字写完，抬手才发现那一栏比平常签到的窄，最后一个字有一笔伸到了外面。老师把正联收回抽屉，剩下这张推给你。"],
  choicePresentation: "triple-confirmation",
  concealConsequences: true,
  trigger: { earliestWeek: 1, latestWeek: 120 },
  archive: { category: "高考与后续人生", group: "休学与退学", order: 3, timingNote: "玩家已经选择退学后，只签收回执" },
  choices: [{
    id: "dropout-receipt", title: "收下", preview: "", result: "你把回执夹进文件袋，纸角没塞进去。走出门前，你低头把那一角按了按。", effects: {},
  }],
};

export type FarewellVariant = "meeting" | "exposed";
export const forcedBreakupFarewellPrefix = "forced-breakup-farewell-";

export function forcedBreakupFarewellVariant(eventId: string, choiceId: string, rivalId: string): FarewellVariant | null {
  if (choiceId !== `rel-forced-breakup-${rivalId}`) return null;
  if (eventId === `bondstory-${rivalId}-interference`) return "meeting";
  if (eventId === `bondstory-${rivalId}-secret-discovered`) return "exposed";
  return null;
}

export function makeForcedBreakupFarewell(rival: Pick<Rival, "id" | "name">, variant: FarewellVariant, week: number): GameEvent {
  const exposed = variant === "exposed";
  return {
    id: `${forcedBreakupFarewellPrefix}${rival.id}-${variant}`,
    phase: "weekly",
    label: "恋爱线 · 告别",
    title: exposed ? "门口有人扶着门，等你们过去" : "楼梯口只剩下你们",
    body: [exposed
      ? `你把手机摁灭，从老师身边走开。门口的人扶了一会儿门，问你们还走不走。${rival.name}应了一声，脚却没往前挪。你们过去常在这儿等对方把书包拉好，再一起下楼。今天两个人的包都已经背好了。`
      : `下课铃响了有一阵，楼梯上已经没人往下走。${rival.name}站在拐角，见你过来，往墙边让了一步。平时你们也在这个地方等过对方，谁的鞋带散了就停一会儿。你低头看了一眼，两个人的鞋带都系着。`],
    trigger: { earliestWeek: week, latestWeek: week },
    choicePresentation: "triple-confirmation",
    concealConsequences: true,
    visualNovel: true,
    archive: { category: "人物关系", group: "强制分手后的告别", clusterKey: "forced-breakup-farewell",
      variantKey: variant, variantLabel: exposed ? "秘密联系曝光后" : "谈话结束后",
      timingNote: "选择彻底断开后，接在原结果之后" },
    choices: [{
      id: `farewell-leave-${rival.id}`, title: "离开", preview: "", effects: {},
      result: exposed ? "你先走出去。门在背后合上时，你听见了一声很轻的「谢谢」，是对扶门的人说的。"
        : "你从另一侧下楼。到下一层时，上面的脚步声才响起来，你没有回头。",
    }],
  };
}
