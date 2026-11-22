import fs from "node:fs";
import { loadGameEngine } from "../tests/load-game-engine.mjs";
import { defaultSupplementaryBookStudy } from "../app/supplementary-books.ts";

const baseline = loadGameEngine(true);
const current = loadGameEngine();
const world = { teamPlaces: 17, provinceParticipants: 1300, firstPrizeEnd: 130, secondPrizeEnd: 390, thirdPrizeEnd: 650, competitionStrength: 1 };
const profiles = [
  { id: "balanced", modules: [72, 70, 74, 73], reasoning: 58, speed: 61, san: 62, mindset: 64, experiment: 70 },
  { id: "elite", modules: [79, 78, 80, 79], reasoning: 70, speed: 78, san: 72, mindset: 75, experiment: 81 },
  { id: "national-team", modules: [82, 81, 82, 82], reasoning: 85, speed: 90, san: 80, mindset: 85, experiment: 82 },
];
const count = 120;
const results = [];
for (const profile of profiles) {
  const stats = {
    ...Object.fromEntries(profile.modules.map((value, index) => [`module${index + 1}`, value])),
    reasoning: profile.reasoning, problemSpeed: profile.speed, san: profile.san, mindset: profile.mindset,
    experiment: profile.experiment,
    experimentModules: Object.fromEntries([1, 2, 3, 4].map((index) => [`module${index}`, profile.experiment])),
    competitionNeglectWeeks: 0, supplementaryBookStudy: defaultSupplementaryBookStudy(),
  };
  const row = { profile: profile.id, samples: count };
  for (const [version, engine] of [["baseline", baseline], ["current", current]]) {
    let team = 0;
    let total = 0;
    let nationalTotal = 0;
    let training = 0;
    const medals = { 金牌: 0, 银牌: 0, 铜牌: 0 };
    for (let index = 0; index < count; index++) {
      const seed = `LIVE-BAL-${profile.id}-${index}`;
      const province = engine.simulateProvincialExam(stats, seed, 44, 1, world);
      const national = engine.simulateNationalExam(stats, seed, 57, 1);
      total += province.rawScore;
      team += Number(province.draftRank <= world.teamPlaces);
      nationalTotal += national.theoryRaw;
      training += Number(national.finalRank <= 50);
      medals[national.medal]++;
    }
    row[version] = { leagueMean: +(total / count).toFixed(1), defaultTeamRate: +(team / count * 100).toFixed(1), nationalTheoryMean: +(nationalTotal / count).toFixed(1), trainingRate: +(training / count * 100).toFixed(1), medals };
  }
  row.teamDeltaPercentagePoints = +(row.current.defaultTeamRate - row.baseline.defaultTeamRate).toFixed(1);
  results.push(row);
}
const report = { world, results, scope: "同种子实际联赛和国赛函数；固定属性，不含全年成长、随机事件和具名NPC；省队按不申诉评议分统计，国赛单独按已参赛档案统计" };
fs.writeFileSync("work/live-exam-balance.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
