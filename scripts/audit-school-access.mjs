// node scripts/audit-school-access.mjs
// Compare simulated eligibility, not realised admissions. Seat 0 (the player)
// is excluded; everyone else sits a neutral paper in the last school term.
import { schoolCohort, schoolExam, schoolProfiles, schoolSubjects } from "../app/school-study.ts";
import { provincePaper } from "../app/post-career.ts";

const years = 500;
const papers = Array.from({ length: years }, (_, i) => provincePaper("graduation-" + i));
const first = papers.map(paper => {
  let score = 750;
  while (score > 0 && paper.rank(score - 1) === 1) score--;
  return score;
});
const median = values => {
  const sorted = [...values].sort((a, b) => a - b);
  return (sorted[years / 2 - 1] + sorted[years / 2]) / 2;
};
console.log("排到第一所需最低分（模拟值）", { median: median(first), atLeast725: first.filter(n => n >= 725).length, years });
console.table([4, 2, 0].map(profile => {
  const classes = papers.map((paper, i) => {
    const cohort = schoolCohort(profile, Math.imul(i + 14857, 0x11d174b1));
    const { peerScores } = schoolExam({
      assessment: { id: "paper", title: "", subjects: schoolSubjects },
      week: 152, cohort, coverage: 1, san: 65, biology: 0, composure: 0, draw: () => .5,
    });
    return ["upper-985", "other-c9", "qingbei"].map(tier => {
      const line = paper.line(tier);
      return peerScores.filter(score => Math.round(paper.toRaw(score)) >= line).length;
    });
  });
  const result = { school: schoolProfiles[profile].name };
  ["985", "C9", "清北"].forEach((tier, i) => {
    const counts = classes.map(c => c[i]);
    result[tier + "人数中位数"] = median(counts);
    result[tier + "无人达线届数"] = counts.filter(n => !n).length;
  });
  return result;
}));
