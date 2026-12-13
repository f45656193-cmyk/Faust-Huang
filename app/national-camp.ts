// The same player may qualify twice. Older saves already record the week
// alongside most decisions, but the bare tags are shared across both years.
const directions = ["实验强化", "理论强化", "均衡路线"] as const;

export function nationalCampWeek(tags: string[], attempt: 1 | 2, leagueWeek: number, week: number) {
  const choiceWeek = leagueWeek + 5;
  const index = week - choiceWeek;
  const dated = directions.find(d => tags.includes(`tag-week:国赛集训-${d}:${choiceWeek}`));
  const singleSeason = attempt === 1 || !tags.includes("第1次省赛-进入省队");
  const legacy = singleSeason && !tags.some(t => t.startsWith("tag-week:国赛集训-"))
    ? directions.find(d => tags.includes(`国赛集训-${d}`)) : undefined;
  const direction = index < 0 ? "均衡路线" : dated ?? legacy ?? "均衡路线";
  // The introductory week precedes the choice. Each subsequent four-week
  // block keeps at least one full paper and one practical mock.
  const lab = index < 0 || (direction === "实验强化" ? index % 4 !== 2
    : direction === "理论强化" ? index % 4 === 1 : index % 2 === 0);
  return { lab, extra: direction !== "均衡路线", index: index + 1 };
}
