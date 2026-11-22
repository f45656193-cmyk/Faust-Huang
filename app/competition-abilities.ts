type CompetitionStats = {
  module1: number;
  module2: number;
  module3: number;
  module4: number;
  problemSpeed: number;
  experiment: number;
  experimentUnlocked: boolean;
  reasoning: number;
};

export type CompetitionAbility = { label: string; value: number | null };

export function competitionAbilities(stats: CompetitionStats): CompetitionAbility[] {
  return [
    { label: "模块一", value: stats.module1 },
    { label: "模块二", value: stats.module2 },
    { label: "模块三", value: stats.module3 },
    { label: "模块四", value: stats.module4 },
    { label: "做题速率", value: stats.problemSpeed },
    { label: "实验", value: stats.experimentUnlocked ? stats.experiment : null },
    { label: "思辨", value: stats.reasoning },
  ];
}
