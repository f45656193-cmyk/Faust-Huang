/** A single blueprint per sitting. No player skill, choice or candidate id enters these draws. */
type Draw = (label: string) => number;
export type ExamPaper = {
  style: "survey" | "papers" | "genetics" | "field" | "rare" | "rush";
  focus: number;
  counts: number[];
  reading: number;
  load: number;
  note: string;
};

const topics = [
  ["前面连着几道细胞题，翻过一页，又是那张膜蛋白的图。", "图例挤在页脚，两个处理组只差一个小写字母。"],
  ["整页都是动植物的局部图。翻到背面，才找到那几根引线的编号。", "答到后半本，前面那幅植物切片图又用上了。"],
  ["有一组题跟着一群鸟过了好几个冬天。最后一问又要往回找头一年的数。", "一张种群调查表横过来印，考场里陆续有人把卷子转了个方向。"],
  ["遗传题占了好几页，草稿纸上，祖孙三代挤在一块儿。", "有道题把家系图印在左页，条件翻过去才给全。"],
];

export function drawPaper(draw: Draw, national = false): ExamPaper {
  const style = (["survey", "papers", "genetics", "field", "rare", "rush"] as const)[Math.floor(draw("style") * 6)];
  const focus = style === "genetics" ? 3 : style === "field" ? 1 : Math.floor(draw("focus") * 4);
  const base = draw("length");
  const length = style === "survey" ? base * 0.4 : style === "papers" || style === "rush" ? 0.63 + base * 0.37 : base;
  const reading = national ? 90 : 22 + Math.floor(length * 7);
  const load = national ? 88 + Math.floor(length * 29) : 43 + length * 14;
  const size = national ? 100 : 80;
  const counts = Array(4).fill(0) as number[];
  counts[focus] = Math.round(size * (style === "survey" ? 0.31 : 0.33 + draw("concentration") * 0.085));
  const others = [1, 2, 3].map(i => (focus + i) % 4);
  const weights = others.map(i => 0.8 + draw("share-" + i) * 0.4);
  let remaining = size - counts[focus];
  others.forEach((i, j) => {
    counts[i] = Math.round(remaining * weights[j] / weights.slice(j).reduce((a, b) => a + b));
    remaining -= counts[i];
  });
  const note = style === "rare" ? "有几道题眼熟。出了考场，有人追着问那几道到底在哪本书上。"
    : style === "rush" ? "还剩十五分钟。监考老师把这几个字写上黑板，底下响起一阵翻页声。"
    : style === "papers" ? "那篇论文横跨了两页，折起一个角才看得见上一页的图注。"
    : style === "genetics" ? topics[3][Number(length >= 0.5)]
    : style === "field" ? topics[1][Number(length >= 0.5)]
    : style === "survey" ? "翻了几页，草稿纸还空着。每道题都只问一两行，问的东西隔得老远。"
    : topics[focus][Number(length >= 0.5)];
  return { style, focus, counts, reading, load, note };
}

// Time is measured as a share of one sitting. Skimming saves time on a first
// pass, but the reader must first notice which answers deserve another look.
export function readingPass(paper: ExamPaper, speed: number, habits: number) {
  const load = paper.load > 80 ? (paper.load - 88) / 28 : (paper.load - 43) / 14;
  const density = load + (paper.style === "genetics" ? 0.26 : paper.style === "papers" ? 0.12 : 0);
  const pace = speed + (habits - 0.5) * 9;
  const spare = Math.max(0, (pace - 38 - 18 * density) / 135);
  const checked = 1 - Math.exp(-spare * 6);
  const slips = (0.52 + habits * 1.76) * (1 + density * 0.36);
  const missed = slips * (1 - checked * (0.85 - 0.36 * habits));
  const review = checked * (0.46 + density * 0.56);
  return { pace, spare, checked, missed, review };
}

export function readingStyle(paper: ExamPaper, speed: number, reasoning: number, habits: number) {
  const pass = readingPass(paper, speed, habits);
  const analysis = paper.style === "papers" ? (reasoning - 66) * 0.095 : 0;
  const calculation = paper.style === "genetics" ? Math.tanh((pass.pace + reasoning * 0.35 - 88) / 21) * 1.55 : 0;
  // Centre at the typical trained reader; both novice and veteran sit this paper.
  return pass.review - pass.missed + 0.5 + analysis + calculation;
}

export function extraReading(paper: ExamPaper, bonus: number) {
  return bonus * (paper.style === "rare" ? 2.6 : 0.85);
}

export function paperOrder(paper: ExamPaper, draw: Draw) {
  const order = paper.counts.flatMap((count, i) => Array<number>(count).fill(i));
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(draw("order-" + i) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function topicFit(paper: ExamPaper, strengths: readonly number[]) {
  const mean = strengths.reduce((s, n) => s + n, 0) / 4;
  return strengths.reduce((s, n, i) => s + (n - mean) * paper.counts[i], 0)
    / paper.counts.reduce((a, b) => a + b);
}
