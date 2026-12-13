import { loadGameEngine } from "../tests/load-game-engine.mjs";
import { NATIONAL_EXPERIMENT_CUTOFF, NATIONAL_TRAINING_TEAM_CUTOFF } from "../app/national-rules.ts";

const engine = loadGameEngine();
const count = Number(process.argv[2] ?? 240);
const prefix = process.argv[3] || "FINAL-PAIR";
const average = values => values.reduce((a, b) => a + b, 0) / values.length;
const rounded = n => Math.round(n * 10) / 10;
const fields = {};
const profiles = [
  ["balanced", 72, 58, 61, 62, 64, 70],
  ["elite", 79, 70, 78, 72, 75, 81],
  ["upper", 80, 78, 84, 72, 75, 81],
  ["top", 82, 85, 90, 80, 85, 82],
  ["top-lab55", 82, 85, 90, 80, 85, 55],
  ["top-lab70", 82, 85, 90, 80, 85, 70],
];
for (const [label, study, reasoning, problemSpeed, san, mindset, experiment] of profiles) {
  const stats = {
    module1: study, module2: study - 1, module3: Math.min(82, study + 1), module4: study,
    reasoning, problemSpeed, san, mindset, experiment, competitionNeglectWeeks: 0,
    experimentModules: { module1: experiment, module2: experiment, module3: experiment, module4: experiment },
  };
  const rows = [];
  for (let i = 0; i < count; i++) {
    const second = i % 2 === 1;
    const paper = engine.simulateNationalExam(stats, prefix + "-" + i, second ? 109 : 57, second ? 2 : 1);
    const ranked = [...paper.competitorField].sort((a, b) => b.theoryRaw - a.theoryRaw || a.index - b.index);
    const finalists = ranked.slice(0, NATIONAL_EXPERIMENT_CUTOFF - Number(paper.qualifiedForExperiment));
    const camp = finalists.map((student, index) => ({ theory: student.theoryRaw, total: paper.competitorFinal[index] }))
      .sort((a, b) => b.total - a.total)
      .slice(0, NATIONAL_TRAINING_TEAM_CUTOFF - Number(paper.finalRank <= NATIONAL_TRAINING_TEAM_CUTOFF));
    if (paper.finalRank <= NATIONAL_TRAINING_TEAM_CUTOFF) camp.push({ theory: paper.theoryRaw });
    rows.push({ theory: paper.theoryRaw, lab: average(paper.experimentScores.map(s => s.score)),
      campTheory: average(camp.map(s => s.theory)),
      cut: ranked[NATIONAL_EXPERIMENT_CUTOFF - 1].theoryRaw, labField: average(finalists.map(s => s.experimentRaw)),
      entered: paper.qualifiedForExperiment, gold: paper.medal === "金牌",
      camp: paper.finalRank <= NATIONAL_TRAINING_TEAM_CUTOFF });
  }
  const avg = key => rounded(average(rows.map(row => row[key])));
  const hit = key => rows.filter(row => row[key]).length;
  fields[label] = { theory: avg("theory"), theoryCut: avg("cut"), lab: avg("lab"), peerLab: avg("labField"),
    entered: hit("entered"), gold: hit("gold"), camp: hit("camp"), campTheory: avg("campTheory") };
}
console.log(JSON.stringify({ count, fields }));
