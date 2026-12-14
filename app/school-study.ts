import type { WeeklyAction } from "./game-data.ts";

export const schoolSubjects = ["语文", "数学", "英语", "物理", "化学", "生物"] as const;
const sessions = ["重写一段作文", "限时做小题", "听写一段录音", "重画受力图", "整理推断题", "对照课本改答题用语"];
export const subjectActions: WeeklyAction[] = schoolSubjects.map((subject, i) => ({
  id: "regular-focus-" + i, category: "regular", title: subject + " · " + sessions[i],
  description: "", cost: 1, effects: { academics: 3.6, san: -1 },
}));

// Coverage represents the syllabus reached. Practice represents the ability to
// retrieve it under time pressure; the two can move independently.
export type SchoolStudy = { foundation: number; practice: number[] };
export function progressSchoolStudy(prior: SchoolStudy | undefined, foundation: number, actions: readonly string[],
  efficiency: number, inClass: boolean, onLeave: boolean): SchoolStudy {
  const count = (id: string) => actions.filter(value => value === id).length;
  const broad = Math.sqrt(count("regular-study")) * 0.072 + Math.sqrt(count("regular-office-hour")) * 0.035;
  return {
    foundation: prior?.foundation ?? foundation,
    practice: schoolSubjects.map((_, index) => {
      const previous = prior?.practice[index] ?? 0;
      const specific = Math.sqrt(count("regular-focus-" + index)) * 0.51;
      const retained = previous * (onLeave ? 0.80 : inClass ? 0.90 : 0.87);
      const work = (specific + broad + (inClass ? 0.012 : 0)) * Math.max(0, efficiency);
      return retained + (1 - retained) * (1 - Math.exp(-work));
    }),
  };
}

// One intake per school and world seed. The protagonist occupies one seat.
// Strength is the centre of the incoming class, not the player's percentile.
export const schoolProfiles = [
  { name: "栖川实验中学", size: 920, strength: .714, spread: .425, advanced: .065, teaching: .235 },
  { name: "临江第一中学", size: 1010, strength: .673, spread: .46, advanced: .041, teaching: .21 },
  { name: "青岚高级中学", size: 840, strength: .62, spread: .50, advanced: .027, teaching: .175 },
  { name: "望岳外国语学校", size: 735, strength: .65, spread: .465, advanced: .036, teaching: .19 },
  { name: "云泽县中学", size: 975, strength: .567, spread: .29, advanced: .002, teaching: .113 },
  { name: "明理书院", size: 695, strength: .665, spread: .45, advanced: .046, teaching: .185 },
];

export type SchoolCohort = {
  key: number; participants: number; strength: number;
  spread: number; advanced: number; teaching: number;
};

// Independent streams keep the same classmates even if an exam is missed.
function stream(key: number) {
  let state = key;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let z = Math.imul(state ^ (state >>> 15), state | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

export function schoolCohort(index: number, seed: number): SchoolCohort {
  const school = schoolProfiles[index];
  const key = (seed ^ Math.imul(0x9e3779b1, index + 1)) >>> 0;
  const intake = stream(key);
  // Separate intake from teaching. A good teacher can stay even in a year
  // when few strong pupils stay local. Neither variable assigns admissions.
  const context = stream(key ^ 0xc173ff07);
  const local = school === schoolProfiles[4];
  const retention = local ? context() ** 3 : 0;
  const staff = local ? (context() + context() - 1) * .048 : 0;
  return {
    key, participants: school.size + Math.round((intake() + intake() - 1) * 75),
    strength: school.strength + (intake() - .5) * .026 + (local ? (retention - .25) * .056 : 0),
    spread: school.spread + retention * .16,
    advanced: school.advanced * (.74 + .52 * intake()) + .024 * retention ** 2,
    teaching: school.teaching + staff + retention * .052,
  };
}

const curve = (odds: number) => 1 / (1 + Math.exp(-odds));

export function schoolRank(score: number, others: readonly number[]) {
  return 1 + others.reduce((ahead, total) => ahead + Number(total > score), 0);
}

type SchoolPaper = { maxScore: number; difficulty: number };

function sitSchoolPaper(cohort: SchoolCohort, week: number, paperKey: number, paper: SchoolPaper[]) {
  const centre = Math.log(cohort.strength / (1 - cohort.strength));
  const term = Math.max(0, (week - 10) / 120);
  const scores: number[] = [];
  for (let seat = 1; seat < cohort.participants; seat++) {
    const student = cohort.key ^ Math.imul(seat, 0x85ebca6b);
    const life = stream(student);
    const today = stream(student ^ paperKey);
    const aptitude = (life() + life() + life() + life() - 2) * Math.sqrt(3);
    const advanced = life() < cohort.advanced;
    const entry = centre + (advanced ? .92 + aptitude * .21 : aptitude * cohort.spread);
    // Some catch up late, some lose their footing. A turn takes several weeks.
    const pace = cohort.teaching + (life() + life() - 1) * .62;
    const turningWeek = 16 + life() * 98;
    const turn = (life() + life() - 1) * .76 * curve((week - turningWeek) / 5);
    const nerves = .12 + life() * .22;
    const form = (today() + today() - 1) * nerves - (today() < .035 ? .38 : 0);
    const readiness = entry + pace * term + turn + form;
    let total = 0;
    for (const subject of paper) {
      const lean = (life() - .5) * .86;
      const progress = (life() - .5) * .62 * term;
      const slip = (today() + today() - 1) * .46;
      total += Math.round(subject.maxScore * curve(readiness + subject.difficulty + lean + progress + slip));
    }
    scores.push(total);
  }
  return scores;
}

type ExamInput = {
  assessment: { id: string; title: string; subjects: readonly string[] };
  study?: SchoolStudy; coverage: number; san: number; composure: number; biology: number;
  draw: (key: string) => number;
  week?: number;
} & ({ cohort: SchoolCohort } | { participants: number; schoolStrength: number });

export function schoolExam(input: ExamInput) {
  const { assessment, study, coverage, san, composure, biology, draw } = input;
  const exam = (key: string) => draw(assessment.id + ":" + key) - 0.5;
  // Rank within the cohort: a forgiving paper also lifts everyone else's marks.
  const ease = (exam("scope") + exam("difficulty")) * 0.62 +
    (assessment.title.includes("月考") ? 0.045 : assessment.title.includes("期末") ? -0.08 : 0);
  const day = (exam("sleep") + exam("form")) * 0.19;
  const condition = 0.065 * Math.tanh((san - 65) / 24) - Math.max(0, 52 - san) * 0.014 + composure * 0.058;
  const week = input.week ?? 1;
  const foundation = study?.foundation ?? 75;
  // Entrance preparation transfers best to the early syllabus. Later, actual
  // practice and keeping up with the class matter more than the initial lead.
  const headStart = Math.max(0, foundation - 82) * .023 * Math.exp(-week / 56);
  const background = (foundation - 75) * .010 + headStart + (draw("foundation") - 0.5) * 0.29;
  const papers: SchoolPaper[] = [];
  const subjects = assessment.subjects.map(name => {
    const i = schoolSubjects.findIndex(subject => subject === name);
    const maxScore = i >= 0 && i < 3 ? 150 : 100;
    const paper = ease + exam(name + ":paper") * 0.46;
    const lean = (draw("lean:" + name) - 0.5) * 0.66;
    const practice = study?.practice[i] ?? 0;
    const transfer = name === "生物" ? 0.56 * (1 - Math.exp(-biology / 48)) : 0;
    const form = (exam(name + ":focus") + exam(name + ":slip")) * (san < 45 ? 0.72 : 0.46);
    const odds = -1.60 + coverage * 2.80 + 0.68 * practice + lean + transfer +
      background + paper + condition + day + form;
    const rate = curve(odds);
    const score = Math.round(maxScore * rate);
    papers.push({ maxScore, difficulty: paper });
    const note = rate >= 0.86 ? "本阶段掌握扎实" : rate >= 0.72 ? "基本跟上当前教学"
      : rate >= 0.58 ? "存在连续知识缺口" : "本阶段内容明显脱节";
    return { name, score, maxScore, note };
  });
  const totalScore = subjects.reduce((sum, s) => sum + s.score, 0);
  const cohort = "cohort" in input ? input.cohort : {
    ...schoolCohort(2, Math.floor(draw("intake") * 4294967296)),
    participants: input.participants, strength: input.schoolStrength,
  };
  const paperKey = (draw(assessment.id + ":sitting") * 4294967296) ^ Math.imul(week, 0x27d4eb2d);
  const peerScores = sitSchoolPaper(cohort, week, paperKey, papers);
  return { subjects, totalScore, rank: schoolRank(totalScore, peerScores), participants: peerScores.length + 1, peerScores };
}

