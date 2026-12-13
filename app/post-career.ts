import { buildFutureEpilogue, type FutureRelationship } from "./future-epilogues.ts";
import { futureLetterForCareer } from "./causal-life-events.ts";
import { academicStoryEvent } from "./post-academic-text.ts";
import { examStoryCatalog, examStoryEvent } from "./post-exam-text.ts";
import { endingStoryCatalog, endingStoryEvent } from "./post-ending-text.ts";
import { selectionStoryCatalog, selectionStoryEvent } from "./post-selection-text.ts";
import { eventStoryMotion, postStoryMotion, type StoryMotion } from "./story-motion.ts";
import { dropoutReceiptEvent, eventChoicesForDisplay } from "./held-choice-events.ts";
import { advanceLowSanAftercare, healthExamAttendance, type LowSanHistory } from "./low-san.ts";
import { healthExamAbsenceEvent, lowSanAftercareCount, lowSanAftercareEvent, lowSanEpilogueEvents, lowSanExitEvent, postHealthPauseEvent } from "./low-san-text.ts";
import type { GameEvent } from "./game-data.ts";
import { regularReturnWeek } from "./regular-school.ts";

export type PostSubject =
  | "语文"
  | "数学"
  | "英语"
  | "物理"
  | "化学"
  | "生物";

export type AdmissionTarget =
  | "qingbei"
  | "east-c9"
  | "other-c9"
  | "upper-985"
  | "regular";

export type ApplicationRoute =
  | "recommendation"
  | "exceptional"
  | "ordinary-strong"
  | "regular";

export type MedalTier =
  | "training-team"
  | "gold"
  | "true-silver"
  | "silver"
  | "bronze"
  | "provincial"
  | "none";

export type PostCareerInput = {
  seed: string;
  name: string;
  originId: string;
  originAcademic: number;
  retiredWeek: number;
  retired: boolean;
  /** Earlier grades were already played on the normal school calendar. */
  regularSchoolCompleted?: boolean;
  retirementLabel?: string;
  academics: number;
  reasoning: number;
  biologyMastery: number;
  experiment: number;
  san: number;
  mindset: number;
  social: number;
  familySupport: number;
  familyProfileKey?: "anxious" | "results" | "longterm" | "open";
  coachFavor: number;
  peerFavor: number;
  nationalRank: number | null;
  nationalMedal?: string;
  lifeMemories?: Array<{ eventId: string; week: number; choiceId: string; tags: string[] }>;
  lifeTags?: string[];
  lowSanHistory?: LowSanHistory;
  playerGender?: "male" | "female";
  modules?: [number, number, number, number];
  fantasyJoined?: boolean;
  fantasyChats?: number;
  relationships?: Array<{
    name: string;
    route: "dating" | "friend" | "broken-up" | "strained" | "crush";
    bond: number;
    trust: number;
    conflict: number;
    reunionUsed?: boolean;
    forcedBreakup?: boolean;
    secretContact?: boolean;
    familiarity?: number;
    security?: number;
    estrangement?: number;
    personalityKey?: "reserved" | "warm" | "competitive" | "playful" | "curious";
    friendshipBoundary?: FutureRelationship["friendshipBoundary"];
    reunionScene?: FutureRelationship["reunionScene"];
    innerConflictKey?: "abandonment" | "burden" | "achievement" | "distance" | "caretaking" | "family";
  }>;
};

export type PostChoice = {
  id: string;
  title: string;
  hint: string;
};

export type GaokaoResult = {
  subjects: Record<PostSubject, number>;
  total: number;
  provinceRank: number;
  participants: number;
};

export type StrongResult = {
  written?: number;
  writtenCutoff?: number;
  writtenRank?: number;
  writtenParticipants?: number;
  enteredInterview?: boolean;
  interview?: number;
  composite?: number;
};

export type AdmissionResult = {
  admitted: boolean;
  school: string;
  major: string;
  routeLabel: string;
  ordinaryLine: number;
  title: string;
  letter: string;
};

export type NationalSelection = {
  eligible: boolean;
  theoryScore?: number;
  theoryRank?: number;
  experimentScore?: number;
  finalRank?: number;
  selected?: boolean;
  internationalRank?: number;
  internationalMedal?: "金牌" | "银牌" | "铜牌" | "优胜奖";
};

export type PostCareerState = {
  version: 1;
  stage: string;
  resumeStage?: string;
  /** The interrupted chapter, separate from that chapter's own next stage. */
  interventionResumeStage?: string;
  bridgeRemaining: number;
  semesterIndex: number;
  subjects: Record<PostSubject, number>;
  san: number;
  mindset: number;
  social: number;
  familySupport: number;
  reasoning: number;
  biologyMastery: number;
  experiment: number;
  medalTier: MedalTier;
  nationalRank: number | null;
  nationalSelection: NationalSelection;
  strongPrep: number;
  interviewPrep: number;
  applicationTarget?: AdmissionTarget;
  applicationRoute?: ApplicationRoute;
  gaokaoForExperience?: boolean;
  gaokao?: GaokaoResult;
  strongResult?: StrongResult;
  strongSetbackChoice?: string;
  admission?: AdmissionResult;
  collapseWarnings: number;
  lastResult?: string;
  lastResultMotion?: Exclude<StoryMotion, "none">;
  lowSanAftercare?: { step: number; history: LowSanHistory };
  history: string[];
  /** 周事件未拆的未来信，在高三期中前补交付；旧存档可缺省。 */
  futureLetterChoice?: string;
  ending?: {
    title: string;
    subtitle: string;
    body: string;
    closingScene?: string;
    epilogue: string;
    futureRouteId?: string;
    futureTitle?: string;
    epilogueParagraphs?: string[];
    abnormal?: boolean;
  };
};

export type PostScene = {
  illustration?: "gaokao-eve" | "gaokao-gate" | "gaokao-release";
  kicker: string;
  title: string;
  lead: string;
  detail: string;
  choices: PostChoice[];
};

const subjectMax: Record<PostSubject, number> = {
  语文: 150,
  数学: 150,
  英语: 150,
  物理: 100,
  化学: 100,
  生物: 100,
};

const subjectNames = Object.keys(subjectMax) as PostSubject[];

const schoolPools: Record<
  Exclude<AdmissionTarget, "regular">,
  Array<{ name: string; major: string }>
> = {
  qingbei: [
    { name: "北辰大学", major: "生物科学" },
    { name: "清岚大学", major: "生命科学" },
  ],
  "east-c9": [
    { name: "之江大学", major: "生物工程" },
    { name: "沪江大学", major: "生物科学" },
    { name: "海城交通大学", major: "生物医学科学" },
  ],
  "other-c9": [
    { name: "金陵大学", major: "生物科学" },
    { name: "长安理工大学", major: "生物技术" },
    { name: "瀚海科技大学", major: "生命科学" },
  ],
  "upper-985": [
    { name: "岭南大学", major: "生物科学" },
    { name: "华中生命科技大学", major: "生物工程" },
    { name: "西川大学", major: "生物科学" },
    { name: "齐鲁大学", major: "生物技术" },
  ],
};

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

function seededUnit(value: string) {
  return (hashSeed(value) % 10000) / 9999;
}

function medalTierFor(input: PostCareerInput): MedalTier {
  if (
    input.nationalRank !== null &&
    input.nationalRank <= NATIONAL_TRAINING_TEAM_CUTOFF
  )
    return "training-team";
  if (
    input.nationalRank !== null &&
    input.nationalRank <= NATIONAL_GOLD_CUTOFF
  )
    return "gold";
  if (
    input.nationalRank !== null &&
    input.nationalRank <= NATIONAL_TRUE_SILVER_END
  )
    return "true-silver";
  if (
    input.nationalRank !== null &&
    input.nationalRank <= NATIONAL_SILVER_CUTOFF
  )
    return "silver";
  if (input.nationalRank !== null) return "bronze";
  if (!input.retired && input.retiredWeek >= 40) return "provincial";
  return "none";
}

function distributeInitialScore(
  total: number,
  input: PostCareerInput,
): Record<PostSubject, number> {
  const biologyTransfer = clamp((input.biologyMastery - 55) * 0.22, 0, 10);
  const reasoningTransfer = clamp((input.reasoning - 45) * 0.08, 0, 5);
  const shares: Record<PostSubject, number> = {
    语文: 0.19,
    数学: 0.2,
    英语: 0.19,
    物理: 0.135,
    化学: 0.135,
    生物: 0.14,
  };
  const subjects = Object.fromEntries(
    subjectNames.map((subject) => [
      subject,
      round1(Math.min(subjectMax[subject] * 0.92, total * shares[subject])),
    ]),
  ) as Record<PostSubject, number>;
  subjects.生物 = round1(
    Math.min(subjectMax.生物 * 0.96, subjects.生物 + biologyTransfer),
  );
  subjects.化学 = round1(
    Math.min(subjectMax.化学 * 0.94, subjects.化学 + biologyTransfer * 0.35),
  );
  subjects.数学 = round1(
    Math.min(subjectMax.数学 * 0.94, subjects.数学 + reasoningTransfer),
  );
  subjects.物理 = round1(
    Math.min(subjectMax.物理 * 0.93, subjects.物理 + reasoningTransfer * 0.5),
  );
  return subjects;
}

export function createPostCareer(input: PostCareerInput): PostCareerState {
  const earlyRetirementBonus = input.retired && input.retiredWeek <= 32 ? 26 : 0;
  const competitionGap =
    !input.retired && input.retiredWeek >= 80
      ? 34
      : input.retiredWeek >= 60
        ? 30
        : input.retiredWeek >= 36
          ? 16
          : 0;
  const medalLearningTransfer =
    input.nationalRank !== null
      ? input.nationalRank <= NATIONAL_TRAINING_TEAM_CUTOFF
        ? 28
        : input.nationalRank <= NATIONAL_GOLD_CUTOFF
          ? 24
          : input.nationalRank <= NATIONAL_TRUE_SILVER_END
            ? 20
            : input.nationalRank <= NATIONAL_SILVER_CUTOFF
              ? 12
              : 8
      : 0;
  const currentCoverage = clamp(input.academics / 6.2, 0, 95);
  const startingTotal = clamp(
    330 +
      input.originAcademic * 2.05 +
      currentCoverage * 0.45 +
      earlyRetirementBonus -
      competitionGap +
      medalLearningTransfer,
    405,
    570,
  );
  const bridgeRemaining = reentryBridgeCount(input);
  const tier = medalTierFor(input);
  return {
    version: 1,
    stage: input.lowSanHistory?.exit ? "low-san-aftercare" : bridgeRemaining > 0 ? "bridge" : "return",
    ...(input.lowSanHistory?.exit ? { lowSanAftercare: { step: 0, history: input.lowSanHistory } } : {}),
    bridgeRemaining,
    semesterIndex: 5 - bridgeRemaining,
    subjects: distributeInitialScore(startingTotal, input),
    san: round1(input.san),
    mindset: round1(input.mindset),
    social: round1(input.social),
    familySupport: round1(input.familySupport),
    reasoning: round1(input.reasoning),
    biologyMastery: round1(input.biologyMastery),
    experiment: round1(input.experiment),
    medalTier: tier,
    nationalRank: input.nationalRank,
    nationalSelection: { eligible: tier === "training-team" },
    strongPrep: 0,
    interviewPrep: 0,
    collapseWarnings: 0,
    history: [
      input.lowSanHistory?.exit === "depleted" ? "竞赛安排结束，先暂停到校。" : input.regularSchoolCompleted
        ? "退赛后，你在原班读到了高三开学。"
        : input.retired
        ? `${input.retirementLabel ?? "退赛谈话"}结束后，你回到了常规课堂。`
        : `第二次全国决赛结束，你带着全国第${input.nationalRank ?? "—"}名回到班级。`,
    ],
  };
}

function applySubjectGains(
  subjects: Record<PostSubject, number>,
  gains: Partial<Record<PostSubject, number>>,
) {
  return Object.fromEntries(
    subjectNames.map((subject) => [
      subject,
      round1(
        clamp(
          subjects[subject] + (gains[subject] ?? 0) * 0.65,
          0,
          subjectMax[subject] * 0.97,
        ),
      ),
    ]),
  ) as Record<PostSubject, number>;
}

function allGain(amount: number): Partial<Record<PostSubject, number>> {
  return {
    语文: amount * 1.1,
    数学: amount * 1.15,
    英语: amount,
    物理: amount * 0.72,
    化学: amount * 0.72,
    生物: amount * 0.68,
  };
}

function totalKnowledge(state: PostCareerState) {
  return round1(
    subjectNames.reduce((total, subject) => total + state.subjects[subject], 0),
  );
}

function healthIntervention(
  state: PostCareerState,
  intendedStage: string,
): PostCareerState {
  if (
    !["crisis", "withdrawal", "ending"].includes(intendedStage) &&
    state.san <= 9 &&
    state.mindset <= 16
  ) {
    return {
      ...state,
      stage: state.collapseWarnings >= 1 ? "withdrawal" : "crisis",
      interventionResumeStage: intendedStage,
      collapseWarnings: state.collapseWarnings + 1,
    };
  }
  return { ...state, stage: intendedStage };
}

function update(
  state: PostCareerState,
  values: {
    stage: string;
    gains?: Partial<Record<PostSubject, number>>;
    san?: number;
    mindset?: number;
    social?: number;
    familySupport?: number;
    strongPrep?: number;
    interviewPrep?: number;
    result: string;
  },
) {
  const next: PostCareerState = {
    ...state,
    subjects: applySubjectGains(state.subjects, values.gains ?? {}),
    san: round1(clamp(state.san + (values.san ?? 0))),
    mindset: round1(clamp(state.mindset + (values.mindset ?? 0))),
    social: round1(clamp(state.social + (values.social ?? 0))),
    familySupport: round1(
      clamp(state.familySupport + (values.familySupport ?? 0)),
    ),
    strongPrep: round1(clamp(state.strongPrep + (values.strongPrep ?? 0))),
    interviewPrep: round1(
      clamp(state.interviewPrep + (values.interviewPrep ?? 0)),
    ),
    lastResult: values.result,
    history: [...state.history, values.result],
  };
  return healthIntervention(next, values.stage);
}

function simulateSelectionTheory(state: PostCareerState, seed: string) {
  const player =
    state.reasoning * 0.42 +
    state.biologyMastery * 0.38 +
    state.mindset * 0.08 +
    state.san * 0.04 +
    clamp((51 - (state.nationalRank ?? 50)) * 0.18, 0, 8) +
    (seededUnit(`${seed}-selection-theory-player`) - 0.5) * 18;
  const rivals = Array.from(
    { length: NATIONAL_TRAINING_TEAM_CUTOFF - 1 },
    (_, index) =>
      61 +
      seededUnit(`${seed}-selection-theory-${index}`) * 29 +
      (seededUnit(`${seed}-selection-theory-form-${index}`) - 0.5) * 12,
  );
  return {
    score: round1(clamp(player)),
    rank: 1 + rivals.filter((score) => score > player).length,
  };
}

function simulateSelectionExperiment(state: PostCareerState, seed: string) {
  const playerExperiment =
    state.experiment * 0.57 +
    state.biologyMastery * 0.2 +
    state.mindset * 0.08 +
    state.reasoning * 0.07 +
    clamp((51 - (state.nationalRank ?? 50)) * 0.12, 0, 6) +
    (seededUnit(`${seed}-selection-exp-player`) - 0.5) * 20;
  const playerComposite =
    (state.nationalSelection.theoryScore ?? 0) * 0.45 +
    playerExperiment * 0.55;
  const rivals = Array.from({ length: NATIONAL_TRAINING_TEAM_CUTOFF - 1 }, (_, index) => {
    const latent =
      65 +
      seededUnit(`${seed}-selection-latent-${index}`) * 27 +
      (index < 10 ? 4 : 0);
    const experiment =
      latent +
      (seededUnit(`${seed}-selection-exp-${index}`) - 0.5) * 18;
    const theory =
      latent +
      (seededUnit(`${seed}-selection-th-${index}`) - 0.5) * 15;
    return theory * 0.45 + experiment * 0.55;
  });
  const finalRank =
    1 + rivals.filter((score) => score > playerComposite).length;
  return {
    experimentScore: round1(clamp(playerExperiment)),
    finalRank,
    selected: finalRank <= NATIONAL_TEAM_SIZE,
  };
}

function simulateGaokao(state: PostCareerState, seed: string): GaokaoResult {
  const condition =
    clamp(0.91 + state.san * 0.0008 + state.mindset * 0.0007, 0.88, 1.04);
  const subjects = Object.fromEntries(
    subjectNames.map((subject, index) => {
      const max = subjectMax[subject];
      const volatility =
        subject === "语文" || subject === "英语" ? 12 : max === 150 ? 15 : 10;
      const noise =
        (seededUnit(`${seed}-gaokao-${subject}-${index}`) +
          seededUnit(`${seed}-gaokao-b-${subject}-${index}`) -
          1) *
        volatility;
      const cascade =
        state.mindset < 28 && seededUnit(`${seed}-gaokao-cascade-${subject}`) < 0.22
          ? -8
          : 0;
      return [
        subject,
        Math.round(clamp(state.subjects[subject] * condition + noise + cascade, 0, max)),
      ];
    }),
  ) as Record<PostSubject, number>;
  const total = subjectNames.reduce((sum, subject) => sum + subjects[subject], 0);
  const participants = 265000 + (hashSeed(`${seed}-gaokao-size`) % 260001);
  // 以公开的一分一段表为锚点，再按本种子的省份规模同比缩放。
  // 这样位次与分数保持单调，也不会出现普通志愿上985却排十万名之后。
  const rankAnchors: Array<[number, number]> = [
    [700, 0.00035], [690, 0.00176], [675, 0.00874], [660, 0.0241],
    [650, 0.03886], [640, 0.0578], [630, 0.082], [620, 0.1104],
    [610, 0.1439], [600, 0.1806], [590, 0.22], [580, 0.2616],
    [560, 0.3455], [540, 0.4307], [520, 0.5144], [500, 0.5954],
    [450, 0.765], [400, 0.875], [300, 0.98],
  ];
  const provinceDifficultyShift =
    (seededUnit(`${seed}-province-score-shift`) - 0.5) * 5;
  const comparableScore = total + provinceDifficultyShift;
  let percentile = rankAnchors[rankAnchors.length - 1][1];
  for (let index = 0; index < rankAnchors.length - 1; index += 1) {
    const [highScore, highPct] = rankAnchors[index];
    const [lowScore, lowPct] = rankAnchors[index + 1];
    if (comparableScore <= highScore && comparableScore >= lowScore) {
      const t = (highScore - comparableScore) / (highScore - lowScore);
      percentile = highPct + (lowPct - highPct) * t;
      break;
    }
    if (comparableScore > rankAnchors[0][0]) percentile = rankAnchors[0][1];
  }
  const provinceRank = Math.max(
    1,
    Math.round(
      participants *
        clamp(
          percentile +
            (seededUnit(`${seed}-gaokao-rank-noise`) - 0.5) * 0.002,
          0.0001,
          0.999,
        ),
    ),
  );
  return { subjects, total, provinceRank, participants };
}

function targetBaseline(target: AdmissionTarget, seed: string) {
  const base: Record<AdmissionTarget, number> = {
    qingbei: 688,
    "east-c9": 661,
    "other-c9": 646,
    "upper-985": 615,
    regular: 590,
  };
  return round1(
    base[target] + (seededUnit(`${seed}-line-${target}`) - 0.5) * 18,
  );
}

function simulateStrongWritten(state: PostCareerState, seed: string) {
  const math = state.gaokao?.subjects.数学 ?? state.subjects.数学;
  const chemistry = state.gaokao?.subjects.化学 ?? state.subjects.化学;
  const player =
    (math / 150) * 43 +
    (chemistry / 100) * 31 +
    state.reasoning * 0.1 +
    state.strongPrep * 0.18 +
    state.san * 0.03 +
    (seededUnit(`${seed}-strong-written-player`) - 0.5) * 16;
  const participants =
    220 + (hashSeed(`${seed}-strong-written-size`) % 241);
  const target = state.applicationTarget ?? "upper-985";
  const difficulty =
    target === "qingbei" ? 8 : target === "east-c9" ? 4 : target === "other-c9" ? 1 : -3;
  const rivalScores = Array.from(
    { length: participants - 1 },
    (_, index) =>
      46 +
      difficulty +
      seededUnit(`${seed}-strong-rival-${index}`) * 39 +
      (seededUnit(`${seed}-strong-rival-form-${index}`) - 0.5) * 14,
  );
  const written = round1(clamp(player));
  const rank = 1 + rivalScores.filter((score) => score > written).length;
  const slots =
    target === "qingbei"
      ? 14
      : target === "east-c9"
        ? 20
        : target === "other-c9"
          ? 24
          : 30;
  const interviewPlaces = slots * (target === "qingbei" ? 4 : 5);
  const sorted = [...rivalScores].sort((a, b) => b - a);
  const cutoff = round1(sorted[Math.min(sorted.length - 1, interviewPlaces - 1)]);
  return {
    written,
    writtenCutoff: cutoff,
    writtenRank: rank,
    writtenParticipants: participants,
    enteredInterview: rank <= interviewPlaces,
  };
}

function simulateStrongInterview(state: PostCareerState, seed: string) {
  const routeBoost =
    state.applicationRoute === "exceptional"
      ? state.medalTier === "gold"
        ? 13
        : state.medalTier === "true-silver"
          ? 9
          : state.medalTier === "silver"
            ? 4
            : 1
      : 0;
  const interview = round1(
    clamp(
      24 +
        state.reasoning * 0.24 +
        state.social * 0.14 +
        state.mindset * 0.12 +
        state.interviewPrep * 0.18 +
        routeBoost +
        (seededUnit(`${seed}-strong-interview`) - 0.5) * 18,
    ),
  );
  const highExam = state.gaokao?.total ?? totalKnowledge(state);
  const schoolScore =
    state.applicationRoute === "ordinary-strong"
      ? ((state.strongResult?.written ?? 0) * 2 + interview) / 3
      : interview;
  const composite = round1((highExam / 750) * 850 + schoolScore * 1.5);
  return { interview, composite };
}

function pickSchool(target: Exclude<AdmissionTarget, "regular">, seed: string) {
  const pool = schoolPools[target];
  return pool[hashSeed(`${seed}-school-${target}`) % pool.length];
}

function regularAdmission(
  state: PostCareerState,
  seed: string,
): AdmissionResult {
  const total = state.gaokao?.total ?? totalKnowledge(state);
  const rankFraction = state.gaokao
    ? state.gaokao.provinceRank / state.gaokao.participants
    : 1;
  const candidates =
    rankFraction <= 0.0025
      ? schoolPools.qingbei
      : rankFraction <= 0.025
        ? schoolPools["east-c9"]
        : rankFraction <= 0.055
          ? schoolPools["other-c9"]
          : rankFraction <= 0.12
            ? schoolPools["upper-985"]
            : [
                { name: "临江师范大学", major: "生物科学" },
                { name: "青岚理工大学", major: "生物工程" },
                { name: "云泽医科大学", major: "基础医学" },
              ];
  const school = candidates[hashSeed(`${seed}-regular-admission`) % candidates.length];
  const admitted985 = rankFraction <= 0.12;
  return {
    admitted: true,
    school: school.name,
    major: school.major,
    routeLabel: admitted985 ? "普通高考志愿" : "普通本科志愿",
    ordinaryLine: targetBaseline(admitted985 ? "upper-985" : "regular", seed),
    title: admitted985 ? "一张靠自己追回来的通知书" : "另一条可以继续生长的路",
    letter: `${school.name}决定录取你进入${school.major}专业。`,
  };
}

function resolveAdmission(
  state: PostCareerState,
  seed: string,
): AdmissionResult {
  if (
    state.applicationRoute === "recommendation" &&
    state.medalTier === "training-team"
  ) {
    const recommendationTarget =
      state.applicationTarget && state.applicationTarget !== "regular"
        ? state.applicationTarget
        : "east-c9";
    const school = pickSchool(recommendationTarget, seed);
    return {
      admitted: true,
      school: school.name,
      major: school.major,
      routeLabel: "国家集训队保送",
      ordinaryLine: targetBaseline(recommendationTarget, seed),
      title: "名单上最早确定的名字",
      letter: `${school.name}确认接收你进入${school.major}专业。录取不以高考成绩为条件。`,
    };
  }
  const target = state.applicationTarget;
  if (state.applicationRoute === "regular" || !target || target === "regular")
    return regularAdmission(state, seed);
  if (
    (state.applicationRoute === "ordinary-strong" ||
      (state.applicationRoute === "exceptional" && target === "qingbei")) &&
    !state.strongResult?.enteredInterview
  )
    return regularAdmission(state, `${seed}-strong-failed`);

  const total = state.gaokao?.total ?? totalKnowledge(state);
  const ordinaryLine = targetBaseline(target, seed);
  const route = state.applicationRoute;
  const medalBoost =
    route === "exceptional"
      ? state.medalTier === "gold"
        ? target === "qingbei"
          ? 15
          : 74
        : state.medalTier === "true-silver"
          ? target === "qingbei"
            ? 5
            : 65
          : state.medalTier === "silver"
            ? target === "upper-985"
              ? 25
              : target === "qingbei"
                ? 2
                : 48
            : target === "upper-985"
              ? 8
              : 0
      : 0;
  const writtenBoost =
    route === "ordinary-strong"
      ? clamp((state.strongResult?.written ?? 45) - 50, -8, 22) * 0.8
      : 0;
  const interviewBoost = clamp(
    (state.strongResult?.interview ?? 48) - 48,
    -10,
    22,
  );
  const targetRisk =
    target === "qingbei" ? 9 : target === "east-c9" ? 3 : target === "other-c9" ? 0 : -4;
  const annualDemand =
    (seededUnit(`${seed}-recruiting-demand-${target}`) - 0.5) * 18;
  const effective = total + medalBoost + writtenBoost + interviewBoost + annualDemand;
  const threshold =
    ordinaryLine -
    (route === "ordinary-strong"
      ? target === "east-c9"
        ? 21
        : target === "other-c9"
          ? 18
          : 13
      : target === "east-c9"
        ? 30
        : target === "other-c9"
          ? 27
          : 16) +
    targetRisk;
  const admitted = effective >= threshold;
  if (!admitted) return regularAdmission(state, `${seed}-fallback`);
  const school = pickSchool(target, seed);
  return {
    admitted: true,
    school: school.name,
    major: school.major,
    routeLabel:
      route === "exceptional" ? "竞赛破格强基" : "普通强基计划",
    ordinaryLine,
    title:
      route === "exceptional"
        ? "奖牌的另一种含义"
        : "笔试之后，门真的开了",
    letter: `${school.name}强基计划录取你进入${school.major}专业。`,
  };
}

function lowSanEpilogueTail(history: LowSanHistory | undefined, customizeEvent: (event: GameEvent) => GameEvent) {
  if (!history) return [];
  return lowSanEpilogueEvents(history).map((event) => {
    const edited = customizeEvent(event);
    return { title: edited.title, text: edited.body.join("\n\n").replaceAll("{亲近的人}", () => history.support?.name ?? "对方") };
  });
}

function endingFor(
  state: PostCareerState,
  admission: AdmissionResult,
  input: PostCareerInput,
  internationalClosing = "",
  customizeEvent: (event: GameEvent) => GameEvent = (event) => event,
) {
  const total = state.gaokao?.total;
  const international = state.nationalSelection.internationalMedal;
  const title =
    international === "金牌"
      ? "世界尽头仍有一道实验题"
      : state.applicationRoute === "recommendation"
        ? "名单上最早确定的名字"
        : admission.routeLabel === "竞赛破格强基"
          ? state.medalTier === "true-silver"
            ? "银牌的另一种含义"
            : "奖牌留在抽屉里"
          : admission.routeLabel === "普通强基计划"
            ? "笔试之后，门真的开了"
            : total && total >= 625
              ? "回到教室之后"
              : "两条路都走过";
  const future = buildFutureEpilogue({
    ...input,
    futureLetterChoice: state.futureLetterChoice,
    san: state.san,
    mindset: state.mindset,
    social: state.social,
    familySupport: state.familySupport,
    reasoning: state.reasoning,
    biologyMastery: state.biologyMastery,
    experiment: state.experiment,
    postHistory: state.history,
    strongSetbackChoice: state.strongSetbackChoice,
    school: admission.school,
    major: admission.major,
    routeLabel: admission.routeLabel,
    medalTier: state.medalTier,
    nationalRank: state.nationalRank,
    internationalMedal: international,
    nationalTeamSelected: state.nationalSelection.selected,
  });
  future.paragraphs.push(...lowSanEpilogueTail(input.lowSanHistory, customizeEvent).map(({ text }) => text));
  return {
    title,
    subtitle: `${admission.school} · ${admission.major}`,
    body: admission.letter,
    ...(internationalClosing ? { closingScene: internationalClosing } : {}),
    epilogue: future.paragraphs[0],
    futureRouteId: future.routeId,
    futureTitle: `${future.title} · ${future.subtitle}`,
    epilogueParagraphs: future.paragraphs,
  };
}

function abnormalEnding(
  input: PostCareerInput,
  state: PostCareerState,
  kind: "pause" | "withdrawal",
  base: { title: string; subtitle: string; body: string },
  customizeEvent: (event: GameEvent) => GameEvent = (event) => event,
) {
  const future = buildFutureEpilogue({
    ...input,
    futureLetterChoice: state.futureLetterChoice,
    san: state.san,
    mindset: state.mindset,
    social: state.social,
    familySupport: state.familySupport,
    reasoning: state.reasoning,
    biologyMastery: state.biologyMastery,
    experiment: state.experiment,
    postHistory: state.history,
    school: kind === "pause" ? "复学后的新起点" : "非传统教育路径",
    major: "仍在形成的人生方向",
    routeLabel: base.subtitle,
    medalTier: state.medalTier,
    nationalRank: state.nationalRank,
    abnormal: kind,
    afterGaokao: state.gaokao != null,
    nationalTeamSelected: state.nationalSelection.selected,
  });
  future.paragraphs.push(...lowSanEpilogueTail(input.lowSanHistory, customizeEvent).map(({ text }) => text));
  return {
    ...base,
    epilogue: future.paragraphs[0],
    futureRouteId: future.routeId,
    futureTitle: `${future.title} · ${future.subtitle}`,
    epilogueParagraphs: future.paragraphs,
    abnormal: true,
  };
}

export const INTERNATIONAL_PARTICIPANTS = 78;

function internationalResult(state: PostCareerState, seed: string) {
  const player =
    state.reasoning * 0.3 +
    state.biologyMastery * 0.26 +
    state.experiment * 0.34 +
    state.mindset * 0.06 +
    (seededUnit(`${seed}-international-player`) - 0.5) * 16;
  const rivals = Array.from(
    { length: INTERNATIONAL_PARTICIPANTS - 1 },
    (_, index) =>
      61 +
      seededUnit(`${seed}-international-${index}`) * 32 +
      (seededUnit(`${seed}-international-form-${index}`) - 0.5) * 13,
  );
  const rank = 1 + rivals.filter((score) => score > player).length;
  const medal =
    rank <= 8 ? "金牌" : rank <= 24 ? "银牌" : rank <= 48 ? "铜牌" : "优胜奖";
  return { rank, medal } as const;
}

function gaokaoEveContact(input: PostCareerInput) {
  return [...(input.relationships ?? [])]
    .filter((item) => ["dating", "friend", "crush"].includes(item.route))
    .sort((a, b) =>
      (b.bond + b.trust + (b.security ?? 0) - (b.estrangement ?? 0)) -
      (a.bond + a.trust + (a.security ?? 0) - (a.estrangement ?? 0)),
    )[0];
}

function usesInterviewOnly(state: PostCareerState) {
  return state.applicationRoute === "exceptional" && state.applicationTarget !== "qingbei";
}

function stageAfterGaokao(state: PostCareerState) {
  if (usesInterviewOnly(state)) return "strong-interview";
  if (state.applicationRoute === "ordinary-strong" || state.applicationRoute === "exceptional") return "strong-written";
  return "admission";
}

function stageAfterFamilyMidterm(state: PostCareerState) {
  return state.nationalSelection.eligible && state.nationalSelection.finalRank == null ? "selection-experiment" : "mock1";
}

function pendingFutureLetter(state: PostCareerState, input: PostCareerInput) {
  const tags = input.lifeTags ?? [];
  if (state.stage !== "midterm" || state.futureLetterChoice ||
      !tags.includes("letter:future-self") ||
      tags.some((tag) => ["memory:kept-promise-to-self", "memory:answered-past-self"].includes(tag)) ||
      input.lifeMemories?.some((memory) => memory.eventId === "keepsake-letter-open-future")) return null;
  return futureLetterForCareer(tags.includes("第2次省赛-最终名单确认"));
}

export function postCareerStoryMotion(state: PostCareerState, input: PostCareerInput): StoryMotion {
  if (state.stage === "low-san-aftercare") return "fade";
  const letter = pendingFutureLetter(state, input);
  return letter ? eventStoryMotion(letter.id) : postStoryMotion(state.stage);
}

function reentryBridgeCount(input: PostCareerInput) {
  if (!input.retired || input.regularSchoolCompleted) return 0;
  return input.retiredWeek <= 16 ? 4 : input.retiredWeek <= 40 ? 3 : input.retiredWeek <= 64 ? 2 : 1;
}

function needsAftercareIntake(input: PostCareerInput, step: number, history: LowSanHistory) {
  return history.diagnosisWeek === undefined || (step === 0 && regularReturnWeek(input.lifeTags ?? []) !== undefined);
}

function postReentryEvent(state: PostCareerState, input: PostCareerInput): GameEvent | undefined {
  if (state.stage !== "bridge" && state.stage !== "return") return undefined;
  const bridge = state.stage === "bridge";
  const completedBridgeStages = reentryBridgeCount(input) - state.bridgeRemaining;
  const variant = bridge
    ? completedBridgeStages <= 0 ? "first" : state.bridgeRemaining <= 1 ? "bridge-final" : completedBridgeStages === 1 ? "continuing" : "bridge-later"
    : input.retired ? "retired" : input.nationalRank != null ? "national" : "regular";
  const texts = {
    first: {
      label: "退赛后的第一个阶段", title: "隔了几周，班里换了一次座位",
      body: "你进门时习惯往旧座位走了两步，才发现桌斗里放着别人的书。学习委员把新课表递过来，又从作业堆里挑出最近要交的几份。墙上的值日表还没有你的名字，你把课表翻个面，先问今天放学前哪几件事非做不可。",
    },
    continuing: {
      label: "退赛后的后续学期", title: "发下来的讲义换了一本",
      body: "开学领书时，你已经知道哪一本要交给课代表，哪一本夹在讲义里不用订。上次那本还剩几处铅笔标的问号，眼下科目老师已经在发这学期的安排。课间有人把你上学期借过的资料拿来，问这次要不要一起去办公室找老师。",
    },
    "bridge-later": {
      label: "回班后的又一学期", title: "课代表少印了一份错题",
      body: "以前去办公室问旧题时，你总拿着自己的课表。这一回课代表要收大家的订正，让你帮忙分一摞纸。分到最后少了一份，有人伸手把自己的推给你，问下课能不能坐在一起看。你把课表压在笔记下边，先翻到了要订正的那一页。",
    },
    "bridge-final": {
      label: "高三前的最后一个阶段", title: "旧讲义还剩半抽屉",
      body: "换高三课表前，老师让大家腾空抽屉。你把这几个学期留下的试卷抱到窗台，有一摞只写了半面，另一摞还能认出老师改过的红字。有人问能不能拿去当草稿纸。你叫他等一下，先把几张以后可能还要用的从中间抽了出来。",
    },
    retired: {
      label: "退赛后进入高三", title: "老师把高三的安排贴到了门上",
      body: "门口围了几个人抄高三课表。你等人散开才走过去，发现以前留给机动的几个时段已经有了名字。班主任把一叠摸底卷放在窗边，说自己下午在办公室。你在新课表上先圈出那段时间，摸底卷一张张数过，再决定今天带几张回去。",
    },
    national: {
      label: "参加国赛后进入高三", title: "赛场的证件和高三的课表",
      body: "竞赛的证件还插在书包侧兜，高三的第一份讲义要从教室后面往前传。同桌问起考场，刚聊到中途歇了多久，上课铃就响了。老师翻到后面让大家订正上一页，你把那页翻出来，才发现有两处符号以前只在别人的草稿上见过。",
    },
    regular: {
      label: "竞赛阶段结束后进入高三", title: "黑板上的一栏新课表",
      body: "黑板右边画了个新表，班长一边抄一边问午休要不要加一场答疑。你翻开老师刚发的讲义，前两道读得下去，第三道有一整段找不到起点。下课时有人抱着卷子往办公室走，你替他扶了一下门，顺口问这周老师哪天还有空。",
    },
  };
  const { title, body, label: variantLabel } = texts[variant];
  const choices = variant === "first" ? [
    { id: "bridge-steady", title: "先跟住课堂，缺的章节慢慢补", result: "你照着黑板上的作业安排写完当天那份，又挑出一张缺课时发的练习。做到第三问找不到公式，你把页码抄在课表背面，第二天课间去问。前几次小测有进有退，周末没完成的两页也还夹在书里。到学期末，课代表收作业会直接喊你的名字，再不用问你手里有没有那份卷。" },
    { id: "bridge-catchup", title: "腾出放学后的时间集中追一轮", result: "你把没听过的章节排了个顺序，从放学后一点点往前补。周测里那些连题干都读不下去的题少了，有几次同桌还来问你解法。后来有人问这学期哪天最有意思，你只记得晚饭摊收得很早，总是赶到玻璃柜里只剩一排冷包子。那几张周测全都留在讲义夹里。" },
    { id: "bridge-life", title: "先和同学把班里的日子过顺", result: "你去问学习委员值日怎么轮，又跟着同桌去看了一场班赛。他们偶尔也提竞赛，聊几句就转去争下次球场怎么分队。你缺的作业仍在抽屉里，课代表第二次来催时，你跟他约了一个实际能交的日子。午饭回去看到自己那张椅子被同桌用水杯占着，你端着碗坐下了。" },
  ] : variant === "continuing" ? [
    { id: "bridge-steady", title: "跟着新课表走，每周补一个旧问题", result: "你去办公室问清上册哪几页以后还会用，用长尾夹把它们和新讲义夹在一起。周二先做新作业，周五再拆一个问号。多出来那一页有时做不完，你就把日期挪到下一周。期末收拾抽屉时，原来那张问号最多的纸已经磨起了毛边，你往上面补了两个出处。" },
    { id: "bridge-catchup", title: "这学期多留几个晚上补薄弱章节", result: "你和同学对了课表，各自挑几天去教室自习。头几周总想把上一学期落的题一气做完，回家时校门口卖夜宵的车已经推走了。后来你能独立写出以前借来抄的那几步，老师也愿意再发一页加练。你接过来算了算时间，今晚得让同学先回去。" },
    { id: "bridge-life", title: "把晚饭后的时间留给平常的班级生活", result: "你收起自习用的耳机，和同桌一起去帮忙搬班会的椅子。后来放学路上常有三四个人一起走，偶尔还在路边摊兑着买几份吃的。课业也跟着新课表往下走，只是原来漏学的那章还要另外补。等下回同桌去办公室，你从柜子里抽出那张旧卷，跟着走了一趟。" },
  ] : variant === "bridge-later" ? [
    { id: "bridge-steady", title: "先做共同的订正，再挑两题留着问", result: "你和同桌各抄了一半题干，把答案盖住，先各做一遍再合起来看。他有一道算得比你快，你帮他找出另一题漏掉的条件。后面还有几问，两个人都没空在午休做完，你抄下页码约好改天再说。收纸时课代表发现少印的那份其实压在讲义底下，你们都用不上了。" },
    { id: "bridge-catchup", title: "多找几份练习，趁这学期补上弱项", result: "你去办公室借了上次测验的备用卷，连着做了几晚，把总错的那一类圈起来。周测又碰见时，你还记得草稿上哪一行最容易漏。这几天午饭吃完也总想趴一会儿，同桌等了两次才和你对完共同那份订正。你把借来的卷子叠齐，还回课桌最上面。" },
    { id: "bridge-life", title: "留在教室陪同桌做完这一页", result: "你把自己的计划往后挪，等同桌吃完饭一起做缺的那一份。做到末尾你们已经在聊午饭摊怎么换了人，最后一问隔天才一起订正。你自己的额外练习只做了几道，空白仍在。后来有人说还要借那份纸，你不用去找课代表，转身就能从同桌那儿把它拿过来。" },
  ] : variant === "bridge-final" ? [
    { id: "bridge-steady", title: "留下还要用的章节，跟着新课表补", result: "你把能接到高三的几章放进新文件夹，封面写上老师能答疑的时间。旧卷上几个问题还没有答案，但都能找回原题，不用从头翻。临走前你拿了一叠已经做过的给同学当草稿纸，自己只带走薄薄一沓，第一张就是老师说下学期会先讲的那一章。" },
    { id: "bridge-catchup", title: "高三课表发下来前，先补一轮旧卷", result: "你把写到一半的旧卷带回家，集中补了几天。解得出来的章节装进一叠，剩下的交给老师帮你挑。开学摸底时，有两道题不用从头想，但回去路上你总打哈欠，差一点把车坐过站。到家先把还没做的那份放回柜子里的旧文件夹，留出书桌写新作业。" },
    { id: "bridge-life", title: "留几张旧卷，跟同学一起把教室收拾完", result: "你从旧卷里挑出还能用的几页，余下的装进同学找来的纸箱。几个人顺手把空出来的柜子擦了，擦到一半又去买了冰水。开学后还有旧题没补，老师发新卷时你认出一道，知道上次做到哪一步。下课你拿着它去找人问，门口已经有人替你留了地方。" },
  ] : variant === "national" ? [
    { id: "return-plan", title: "把几张空题带去办公室，问从哪补", result: "班主任把你圈的题看了一遍，挑出两道塞回你手里，说下一节课还会用它们。其余题先记在纸条上，等周测后再来。你照他说的把生题拆成几个步骤，午休也赶得上和同桌吃饭。临走时你把那张竞赛证件从书包侧兜取下来，终于有地方插新发的课表了。" },
    { id: "return-sprint", title: "借齐近期卷子，尽快追上班里的进度", result: "你请课代表把没收到的卷子都找了一份，晚上先从最近的一张做起。竞赛时留下的计时习惯帮你多翻过了几页，但前面跳过的公式下次还会遇到。做了几天，你在早读时拿错了讲义，摊开才看见全是前晚的订正。好在那道昨天没人讲清的题，你已经会从头写了。" },
    { id: "return-rest", title: "先按高三的作息上课，给晚上留点空", result: "你把赛前设的几排早闹钟删到只剩一只，晚上没再把讲义摊满桌。第一周漏了一次自选答疑，但早读时能记得昨天背到第几行。后来同桌还问起考场，你说那天坐久了腿酸，讲完让他给你看看刚才找不到的公式。他把自己的书翻过来，你把页角抄进本子。" },
  ] : variant === "regular" ? [
    { id: "return-plan", title: "去问班主任午休该先补哪几题", result: "你到办公室时，老师刚把高三的日程贴在文件柜上。他没让你把发下来的纸全做完，只把三张练习摊开，说这几个地方以后绕不过去。你回去照着改了自己的安排，周测还有题空着，至少知道该找谁问。第二次去办公室时，你带着自己算过的那一页。" },
    { id: "return-sprint", title: "这几晚先把积下的试卷做一轮", result: "你在班长那儿借到一叠旧卷，给每份写了当天的日期。最先补完的是手熟的题型，课上又遇到同类题时省下了不少时间。几个晚上过得太挤，连晾在阳台的校服都差点忘收。下一次答疑你没给自己加卷，直接带着两页还算不出数的草稿去排队。" },
    { id: "return-rest", title: "先把上课和吃饭的时间过稳", result: "午休答疑你先没报名，跟着同桌去吃饭，回来在桌上趴一会儿。少听了一种做法，周测的那一问果然还得空着。下午讲评时你用铅笔把老师写的第一行抄下来，后面几步也跟住了。下课铃响，你把那一问折起来，收书前又把今晚要做的另外两页拿掉了一页。" },
  ] : [
    { id: "return-plan", title: "拿着摸底卷去找班主任排个顺序", result: "你给班主任看自己列的清单，他拿笔点了两处，说这几题还要用，另外两套卷子先收着。你照他排的顺序补了几周，有一天才发现晚上还空着一段时间。也有一张卷错得多，隔天你拿回办公室，只问了卡住的第一步。桌角原先那叠纸少了一些，没做的还压在同一个夹子底下。" },
    { id: "return-sprint", title: "先集中把积下来的卷子做一轮", result: "你给积着的卷子分了几叠，做完一套就把题号从清单上划掉。头几天越做越快，周测也终于有几道题能一口气算到底。等翻到最薄的那一叠，你发现自己抄漏了同一个符号两回。你把闹钟调晚了些，第二天出门前又折回来拿忘在桌上的英语书。" },
    { id: "return-rest", title: "先把早餐和睡觉的时间找回来", result: "你把那叠摸底卷分开，每天只带回两页，先照着早读时间把闹钟调回去。头两天醒了仍想赖床，后来能赶上食堂还热着的粥。课上有一整段你听进去了，轮到独立做题，依然有两个地方没学过。你把题号写到书签上，打算明天午饭前去办公室问。" },
  ];
  return {
    id: `post-career-reentry-${variant}`, phase: "ending", label: "回班与高三",
    title, body: [body], concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 160 },
    archive: { category: "高考与后续人生", group: bridge ? "退赛后的回班过渡" : "进入高三", clusterKey: `post-career-${state.stage}`, variantKey: variant, variantLabel, order: bridge ? 1 : 2, timingNote: "由实际回班进度与参赛经历决定" },
    choices: choices.map((choice) => ({ ...choice, preview: "", effects: {} })),
  };
}

function postSceneFromEvent(event: GameEvent, defaultDetail = ""): PostScene {
  return {
    kicker: event.label, title: event.title,
    lead: event.body[0] ?? "", detail: event.body.slice(1).join("\n\n") || defaultDetail,
    choices: eventChoicesForDisplay(event).map((choice) => ({ id: choice.id, title: choice.title, hint: "" })),
  };
}

const postExamNames: Record<string, string> = { mock1: "高三一模", mock2: "最后一次模考", gaokao: "高考" };

function postHealthExam(state: PostCareerState) {
  const title = postExamNames[state.stage];
  return title ? { title, attendance: healthExamAttendance(state.san, state.mindset, { id: state.stage, title, type: "school" }) } : undefined;
}

function postHealthPaused(state: PostCareerState) {
  return state.san <= 0 && !["ending", "dropout-receipt", "low-san-aftercare"].includes(state.stage);
}

function liveAcademicEvent(state: PostCareerState, input: PostCareerInput, customizeEvent: (event: GameEvent) => GameEvent): GameEvent | undefined {
  const relation = state.stage === "gaokao-eve" ? gaokaoEveContact(input) : undefined;
  const variant = state.stage === "gaokao-eve"
    ? relation ? relation.personalityKey ?? "reserved" : "alone"
    : state.stage === "strong-setback" ? "written-failure"
      : state.stage === "second-review"
        ? usesInterviewOnly(state) ? "interview"
          : stageAfterGaokao(state) === "strong-written" ? "written" : "regular"
        : "default";
  const entry = academicStoryEvent(state.stage, input.familyProfileKey)
    ?? examStoryEvent(state.stage, variant)
    ?? endingStoryEvent(state.stage, state.gaokao != null)
    ?? selectionStoryEvent(state.stage, state.nationalSelection.selected === true)
    ?? (relation ? examStoryEvent("gaokao-eve", "reserved") : undefined);
  if (!entry) return undefined;
  const edited = customizeEvent(entry);
  const prefix = `${entry.id.slice("post-career-editor-".length)}-`;
  const resolveText = (text: string) => text
    .replaceAll("{高考总分}", state.gaokao?.total.toFixed(1) ?? "—")
    .replaceAll("{全省位次}", state.gaokao?.provinceRank.toString() ?? "—")
    .replaceAll("{笔试排名}", state.strongResult?.writtenRank?.toString() ?? "—")
    .replaceAll("{笔试人数}", state.strongResult?.writtenParticipants?.toString() ?? "—")
    .replaceAll("{主角}", () => input.name)
    .replaceAll("{关系对象}", () => relation?.name ?? "对方");
  return {
    ...edited,
    title: resolveText(edited.title),
    body: edited.body.map(resolveText),
    choices: edited.choices.map((choice) => ({
      ...choice,
      id: choice.id.slice(prefix.length),
      title: resolveText(choice.title),
      result: resolveText(choice.result),
    })),
  };
}

export function getPostScene(
  state: PostCareerState,
  input: PostCareerInput,
  customizeEvent: (event: GameEvent) => GameEvent = (event) => event,
): PostScene {
  if (postHealthPaused(state)) return postSceneFromEvent(customizeEvent(postHealthPauseEvent()));
  const healthExam = postHealthExam(state);
  if (healthExam?.attendance === "unable") {
    const copy = customizeEvent(healthExamAbsenceEvent({ type: "school", reason: "unable" }));
    return { ...postSceneFromEvent(copy), kicker: "缺考 · " + healthExam.title,
      detail: "本场不记分数和名次。", choices: [{ id: "health-post-absence", title: "确认缺考", hint: "" }] };
  }
  if (state.stage === "low-san-aftercare" && state.lowSanAftercare) {
    return postSceneFromEvent(customizeEvent(lowSanAftercareEvent(state.lowSanAftercare.step,
      needsAftercareIntake(input, state.lowSanAftercare.step, state.lowSanAftercare.history))));
  }
  if (state.stage === "dropout-receipt") return postSceneFromEvent(customizeEvent(dropoutReceiptEvent));
  const pendingLetter = pendingFutureLetter(state, input);
  const letter = pendingLetter ? customizeEvent(pendingLetter) : null;
  if (letter) return postSceneFromEvent(letter, "你把信铺在桌上，准备决定怎样答复当时的自己。");
  const reentry = postReentryEvent(state, input);
  if (reentry) return postSceneFromEvent(customizeEvent(reentry));
  const academic = liveAcademicEvent(state, input, customizeEvent);
  if (academic) {
    const scene = postSceneFromEvent(academic);
    if (state.stage === "gaokao-eve") {
      scene.kicker = "高考前夜";
      scene.illustration = "gaokao-eve";
    } else if (state.stage === "score-release") {
      scene.kicker = "高考查分";
      scene.illustration = "gaokao-release";
    }
    if (healthExam?.attendance === "optional") scene.choices.push({ id: "health-post-absence", title: "为本场请假", hint: "" });
    return scene;
  }
  const scenes: Record<string, PostScene> = {
    application: {
      kicker: "APRIL · APPLICATION",
      title: "报名表上只能留一所学校",
      lead:
        "打印出来的简章夹在一模答题卡下面，几所学校的校测日期都画了圈。班主任来收统计表，问你准备填哪一格。先前打的两个勾还留在纸上，你把报名页面打开，选择框里只能放一个校名。",
      detail:
        state.medalTier === "training-team"
          ? "你有保送资格，也可选竞赛破格或普通志愿。"
          : state.medalTier === "gold" || state.medalTier === "true-silver"
            ? "你的国赛奖牌可申请页面上列出的破格项目。"
            : "普通强基先考笔试；过线后才能参加面试。",
      choices: [],
    },
    gaokao: {
      illustration: "gaokao-gate",
      kicker: "高考当天",
      title: "走廊里有人在核对座位号",
      lead:
        "过安检的时候，前面那个考生把证件拿反了，监考老师把纸转过来，又指给他看教室在几楼。轮到你，那人已经走到楼梯口，回头看走廊上的考场号。你顺着墙边的箭头去找自己的教室，停下来把手里的证件换了一只手拿。",
      detail: "",
      choices: [
        {
          id: "gaokao-enter",
          title: "进入考场",
          hint: "",
        },
      ],
    },
    "strong-written": {
      kicker: "STRONG FOUNDATION · WRITTEN",
      title:
        state.applicationRoute === "exceptional"
          ? "破格校测当天，先去笔试考场"
          : "强基初试开考前",
      lead:
        "草稿纸发下来，监考老师提醒大家先写准考证号。对面的考生把两支笔都拿了出来，校门口领到的考场图还露出半角。你翻到第二页，一道题占了大半张纸；前面还有几问，扫一眼就能写下式子。",
      detail:
        "笔试过线才能面试；未过线仍可走普通志愿。",
      choices: [
        {
          id: "written-normal",
          title: "先答熟悉的题，留出检查时间",
          hint: "",
        },
        {
          id: "written-risk",
          title: "先给占整页的难题留一段时间",
          hint: "",
        },
      ],
    },
    "strong-interview": {
      kicker: "STRONG FOUNDATION · INTERVIEW",
      title: "面试桌上留了一张白纸",
      lead:
        usesInterviewOnly(state)
          ? "破格审核通过后，你跳过了笔试，今天直接来面试。老师翻过报名材料，停在一页训练记录上，问你能不能挑一件当时没做成的事讲讲。说完他把纸推过来，请你把记不清的地方画出来。"
          : "在笔试复试名单上找到准考证号之后，你记下了今天的楼层。面试老师等你坐稳，问在自己学过的东西里，有没有一个问题到现在还会想起。笔还摆在纸上，他说想写的话可以拿去。",
      detail: "",
      choices: [
        {
          id: "interview-honest",
          title: "选一个还没弄清的问题，讲自己怎么查的",
          hint: "",
        },
        {
          id: "interview-polished",
          title: "先写下几个要点，再按准备好的顺序说",
          hint: "",
        },
      ],
    },
    admission: {
      kicker: "JULY · ADMISSION",
      title: state.applicationRoute === "recommendation" ? "通知书寄出了吗" : "查询页面开放了",
      lead:
        state.applicationRoute === "recommendation"
          ? "老师把寄送页面转给你，让你把地址再核对一遍。学校早已确认接收，家里人直到今天还会问，什么时候能收到写着你名字的那封信。你把门牌那栏重新看了一眼，页面下方已经可以点开录取信息。"
          : "查询刚开放时，页面打不开，班群里已经有人贴出了截图。你把准考证号重新输过一遍，把光标移到按钮上。外面有人叫你吃饭，你回了一声等一下，手机上的圆圈转完了，页面这次没退回去。",
      detail: "",
      choices: [
        {
          id: "admission-open",
          title: "打开录取结果",
          hint: "",
        },
      ],
    },
    ending: {
      kicker: "THE END",
      title: state.ending?.title ?? "录取通知书",
      lead: state.ending?.body ?? "",
      detail: state.ending?.epilogue ?? "",
      choices: [],
    },
  };
  const scene = scenes[state.stage] ?? postSceneFromEvent(postReentryEvent({ ...state, stage: "return" }, input)!);
  if (healthExam?.attendance === "optional") scene.choices.push({ id: "health-post-absence", title: "为本场请假", hint: "" });
  if (state.stage !== "application") return scene;

  const choices: PostChoice[] = [];
  if (state.medalTier === "training-team") {
    choices.push({
      id: "apply-recommend-east",
      title: "接受华东C9层级高校保送",
      hint: "",
    });
    choices.push({
      id: "apply-recommend-qingbei",
      title: "接受清北层级高校保送",
      hint: "",
    });
  }
  if (["training-team", "gold"].includes(state.medalTier)) {
    choices.push({
      id: "apply-exception-qingbei",
      title: "用国奖破格申请清北层级强基",
      hint: "参加笔试和面试",
    });
  }
  if (["training-team", "gold", "true-silver"].includes(state.medalTier)) {
    choices.push({
      id: "apply-exception-east",
      title: "用国奖破格申请华东C9层级强基",
      hint: "破格审核通过后免笔试",
    });
    choices.push({
      id: "apply-exception-985",
      title: "用国奖申请一所中上游985",
      hint: "破格审核通过后免笔试",
    });
  }
  if (!["training-team", "gold", "true-silver"].includes(state.medalTier)) {
    choices.push({
      id: "apply-ordinary-east",
      title: "报名华东C9层级普通强基",
      hint: "",
    });
    choices.push({
      id: "apply-ordinary-other",
      title: "报名其他C9普通强基",
      hint: "",
    });
    choices.push({
      id: "apply-ordinary-985",
      title: "报名中上游985普通强基",
      hint: "",
    });
  }
  choices.push({
    id: "apply-regular",
    title: "不报强基，只走普通高考志愿",
    hint: "",
  });
  return { ...scene, choices };
}

export function advancePostCareer(
  state: PostCareerState,
  choiceId: string,
  input: PostCareerInput,
  customizeEvent?: (event: GameEvent) => GameEvent,
): PostCareerState {
  const next = advancePostCareerChoice(state, choiceId, input, customizeEvent);
  if (next === state) return state;
  const motion = next.lastResult ? postCareerStoryMotion(state, input) : "none";
  // A later choice can leave the previous text in place, but must not replay its motion.
  return motion !== "none" ? { ...next, lastResultMotion: motion }
    : next.lastResultMotion ? { ...next, lastResultMotion: undefined } : next;
}

function advancePostCareerChoice(
  state: PostCareerState,
  choiceId: string,
  input: PostCareerInput,
  customizeEvent: (event: GameEvent) => GameEvent = (event) => event,
): PostCareerState {
  if (postHealthPaused(state)) {
    const choice = customizeEvent(postHealthPauseEvent()).choices.find((item) => item.id === choiceId);
    if (!choice) return state;
    const body = choice.result;
    return { ...state, stage: "ending", lastResult: body, history: [...state.history, "暂停到校。"],
      ending: abnormalEnding(input, state, "pause", { title: "返校日期那一格暂时空着", subtitle: "休学结局 · 保留学籍", body }, customizeEvent) };
  }
  const healthExam = postHealthExam(state);
  if (healthExam && healthExam.attendance !== "attend" && choiceId === "health-post-absence") {
    const body = `${healthExam.title}登记为缺考，这场没有留下分数或名次。`;
    if (state.stage === "mock1" || state.stage === "mock2") return update(state, {
      stage: state.stage === "mock1" ? "application" : "gaokao-eve", result: body,
    });
    if (state.applicationRoute === "recommendation") return {
      ...state, stage: "admission", gaokaoForExperience: false, lastResult: body, history: [...state.history, body],
    };
    return { ...state, stage: "ending", lastResult: body, history: [...state.history, body],
      ending: abnormalEnding(input, state, "pause", { title: "没用上的准考证", subtitle: "缺席高考 · 暂停到校",
        body: "准考证还在文件袋里。后来老师来问要不要带走，家里先看了你一眼。你把它收回去，下一次打算怎么考，几个人都没有在那天说定。" }, customizeEvent) };
  }
  if (healthExam?.attendance === "unable") return state;
  if (state.stage === "low-san-aftercare" && state.lowSanAftercare) {
    const { step, history } = state.lowSanAftercare;
    const choice = customizeEvent(lowSanAftercareEvent(step, needsAftercareIntake(input, step, history))).choices.find((item) => item.id === choiceId);
    if (!choice || !history.exit) return state;
    const attended = choice.id === "visit";
    const health = advanceLowSanAftercare(history, attended, input.seed, step);
    const progress = health.aftercareProgress - history.aftercareProgress;
    const next = { ...state, lastResult: choice.result, history: [...state.history, choice.result],
      san: round1(clamp(state.san + 6 + progress * 3)), mindset: round1(clamp(state.mindset + 3 + progress * 3)),
      lowSanAftercare: { step: step + 1, history: health } };
    if (step + 1 < lowSanAftercareCount) return next;
    const pausedAfterReturning = history.exit === "depleted" && regularReturnWeek(input.lifeTags ?? []) !== undefined;
    const endingScene = customizeEvent(pausedAfterReturning ? postHealthPauseEvent() : lowSanExitEvent(history.exit, history.incidentKind));
    const future = lowSanEpilogueTail(health, customizeEvent);
    return { ...next, stage: "ending", ending: {
      title: endingScene.title, subtitle: pausedAfterReturning ? "暂停到校" : history.exit === "depleted" ? "暂停到校 · 离开竞赛组"
        : history.exit === "voluntary" ? "离开竞赛组 · 回到课堂" : "离队结局 · 回到课堂",
      body: endingScene.body.join("\n\n"), closingScene: choice.result, epilogue: future[0]?.text ?? "", futureTitle: future[0]?.title,
      epilogueParagraphs: future.map(({ text }) => text),
    } };
  }
  if (state.stage === "dropout-receipt") {
    const choice = eventChoicesForDisplay(customizeEvent(dropoutReceiptEvent)).find((item) => item.id === choiceId);
    if (!choice || !state.ending) return state;
    return { ...state, stage: "ending", lastResult: choice.result,
      ending: { ...state.ending, closingScene: choice.result } };
  }
  const pendingLetter = pendingFutureLetter(state, input);
  const letter = pendingLetter ? customizeEvent(pendingLetter) : null;
  if (letter) {
    const choice = letter.choices.find((item) => item.id === choiceId);
    if (!choice) return state;
    const effects = choice.effects;
    return update({
      ...state, futureLetterChoice: choiceId,
      reasoning: round1(clamp(state.reasoning + (effects.reasoning ?? 0))),
    }, {
      stage: state.stage, san: effects.san, mindset: effects.mindset, result: choice.result,
    });
  }
  // 信件回到原阶段后，重复点击/旧按钮不能当成期中考试的默认选择。
  if (choiceId.startsWith("letter-future-")) return state;
  const reentryEvent = postReentryEvent(state, input);
  const reentryChoice = reentryEvent && customizeEvent(reentryEvent).choices.find((item) => item.id === choiceId);
  if (reentryEvent && !reentryChoice) return state;
  const academic = liveAcademicEvent(state, input, customizeEvent);
  const academicChoice = academic?.choices.find((item) => item.id === choiceId);
  if (academic && !academicChoice) return state;
  const seed = input.seed;
  if (state.stage === "bridge" && reentryChoice) {
    const nextBridge = Math.max(0, state.bridgeRemaining - 1);
    const nextStage = nextBridge === 0 ? "return" : "bridge";
    const base = {
      ...state,
      bridgeRemaining: nextBridge,
      semesterIndex: state.semesterIndex + 1,
    };
    if (choiceId === "bridge-catchup")
      return update(base, {
        stage: nextStage,
        gains: allGain(3.3),
        san: -7,
        mindset: -1,
        result: reentryChoice.result,
      });
    if (choiceId === "bridge-life")
      return update(base, {
        stage: nextStage,
        gains: allGain(1.6),
        san: 7,
        mindset: 4,
        social: 4,
        result: reentryChoice.result,
      });
    return update(base, {
      stage: nextStage,
      gains: allGain(2.5),
      san: -2,
      mindset: 2,
      result: reentryChoice.result,
    });
  }
  if (state.stage === "return" && reentryChoice) {
    if (choiceId === "return-sprint")
      return update(state, {
        stage: "first-review",
        gains: allGain(3.8),
        san: -10,
        mindset: -2,
        result: reentryChoice.result,
      });
    if (choiceId === "return-rest")
      return update(state, {
        stage: "first-review",
        gains: allGain(1.4),
        san: 11,
        mindset: 5,
        result: reentryChoice.result,
      });
    return update(state, {
      stage: "first-review",
      gains: allGain(2.8),
      san: -3,
      mindset: 3,
      social: 2,
      result: reentryChoice.result,
    });
  }
  if (state.stage === "first-review" && academicChoice) {
    const nextStage = state.nationalSelection.eligible
      ? "selection-theory"
      : "midterm";
    if (choiceId === "review-science")
      return update(state, {
        stage: nextStage,
        gains: { 数学: 8, 物理: 6, 化学: 6, 生物: 3, 语文: 1, 英语: 1 },
        san: -7,
        strongPrep: 4,
        result: academicChoice.result,
      });
    if (choiceId === "review-language")
      return update(state, {
        stage: nextStage,
        gains: { 语文: 7, 英语: 7, 数学: 3, 物理: 2, 化学: 2, 生物: 2 },
        san: -4,
        mindset: 2,
        result: academicChoice.result,
      });
    return update(state, {
      stage: nextStage,
      gains: allGain(4.1),
      san: -5,
      mindset: 1,
      result: academicChoice.result,
    });
  }
  if (state.stage === "selection-theory" && academicChoice) {
    const focused = choiceId === "selection-theory-focus";
    const prepared = focused
      ? {
          ...state,
          reasoning: round1(clamp(state.reasoning + 3)),
          biologyMastery: round1(clamp(state.biologyMastery + 2)),
          san: round1(clamp(state.san - 10)),
          subjects: applySubjectGains(state.subjects, { 生物: 2, 化学: 1 }),
        }
      : {
          ...state,
          san: round1(clamp(state.san - 5)),
          subjects: applySubjectGains(state.subjects, allGain(1.6)),
        };
    const selection = simulateSelectionTheory(prepared, seed);
    return healthIntervention(
      {
        ...prepared,
        nationalSelection: {
          ...prepared.nationalSelection,
          theoryScore: selection.score,
          theoryRank: selection.rank,
        },
        lastResult: academicChoice.result,
        history: [
          ...prepared.history,
          `国家队理论选拔暂列第${selection.rank}/${NATIONAL_TRAINING_TEAM_CUTOFF}。`,
        ],
      },
      "midterm",
    );
  }
  if (state.stage === "midterm" && academicChoice) {
    const resumeStage = stageAfterFamilyMidterm(state);
    const withFamilyConversation = { ...state, resumeStage };
    if (choiceId === "midterm-pressure")
      return update(withFamilyConversation, {
        stage: "family-midterm",
        gains: allGain(4.8),
        san: -9,
        mindset: -4,
        result: academicChoice.result,
      });
    if (choiceId === "midterm-talk")
      return update(withFamilyConversation, {
        stage: "family-midterm",
        gains: allGain(3.2),
        san: -2,
        mindset: 3,
        social: 5,
        result: academicChoice.result,
      });
    return update(withFamilyConversation, {
      stage: "family-midterm",
      gains: allGain(4),
      san: -4,
      mindset: 2,
      result: academicChoice.result,
    });
  }
  if (state.stage === "family-midterm" && academicChoice) {
    const nextStage = state.resumeStage === "mock1" || state.resumeStage === "selection-experiment"
      ? state.resumeStage : stageAfterFamilyMidterm(state);
    const familyChoices: Record<string, Omit<Parameters<typeof update>[1], "result">> = {
      "family-anxious-calendar": {
        stage: nextStage,
        gains: allGain(1.5), familySupport: 3, san: -2, mindset: 1,
      },
      "family-anxious-boundary": {
        stage: nextStage,
        familySupport: -1, san: 4, mindset: 2,
      },
      "family-anxious-confess": {
        stage: nextStage,
        familySupport: 4, san: 2, mindset: -1,
      },
      "family-results-target": {
        stage: nextStage,
        gains: allGain(2.2), familySupport: 2, san: -3, mindset: 2,
      },
      "family-results-cost": {
        stage: nextStage,
        familySupport: 1, san: -1, mindset: 3,
      },
      "family-results-own": {
        stage: nextStage,
        gains: allGain(1.2), familySupport: -3, san: 2, mindset: 5,
      },
      "family-longterm-review": {
        stage: nextStage,
        gains: allGain(1.8), familySupport: 3, san: 2, mindset: 3,
      },
      "family-longterm-space": {
        stage: nextStage,
        gains: allGain(0.8), familySupport: 1, san: 6, social: 2, mindset: 2,
      },
      "family-longterm-ambition": {
        stage: nextStage,
        gains: allGain(2.7), familySupport: 1, san: -6, mindset: 4,
      },
      "family-open-ask": {
        stage: nextStage,
        gains: allGain(1.6), familySupport: 4, san: 1, mindset: 2,
      },
      "family-open-silence": {
        stage: nextStage,
        familySupport: 1, san: 5, social: 1,
      },
      "family-open-decision": {
        stage: nextStage,
        gains: allGain(2), familySupport: 2, san: -2, mindset: 5,
      },
    };
    return update({ ...state, resumeStage: undefined }, { ...familyChoices[choiceId], result: academicChoice.result });
  }
  if (state.stage === "selection-experiment" && academicChoice) {
    const focused = choiceId === "selection-exp-focus";
    const prepared = focused
      ? {
          ...state,
          experiment: round1(clamp(state.experiment + 5)),
          san: round1(clamp(state.san - 12)),
          subjects: applySubjectGains(state.subjects, { 生物: 2 }),
        }
      : {
          ...state,
          experiment: round1(clamp(state.experiment + 2)),
          san: round1(clamp(state.san - 6)),
          subjects: applySubjectGains(state.subjects, allGain(1.5)),
        };
    const result = simulateSelectionExperiment(prepared, seed);
    return healthIntervention(
      {
        ...prepared,
        nationalSelection: {
          ...prepared.nationalSelection,
          experimentScore: result.experimentScore,
          finalRank: result.finalRank,
          selected: result.selected,
        },
        lastResult: academicChoice.result,
        history: [
          ...prepared.history,
          result.selected
            ? `国家队选拔第${result.finalRank}/${NATIONAL_TRAINING_TEAM_CUTOFF}，入选最终${NATIONAL_TEAM_SIZE}人。`
            : `国家队选拔第${result.finalRank}/${NATIONAL_TRAINING_TEAM_CUTOFF}，未进入最终${NATIONAL_TEAM_SIZE}人。`,
        ],
      },
      "mock1",
    );
  }
  if (state.stage === "mock1" && academicChoice) {
    if (choiceId === "mock1-strong")
      return update(state, {
        stage: "application",
        gains: { 数学: 6, 化学: 5, 物理: 3, 生物: 2, 语文: 1, 英语: 1 },
        san: -8,
        strongPrep: 12,
        interviewPrep: 2,
        result: academicChoice.result,
      });
    if (choiceId === "mock1-recover")
      return update(state, {
        stage: "application",
        gains: allGain(2.4),
        san: 9,
        mindset: 5,
        result: academicChoice.result,
      });
    return update(state, {
      stage: "application",
      gains: allGain(4.2),
      san: -5,
      mindset: 2,
      result: academicChoice.result,
    });
  }
  if (state.stage === "application") {
    let applicationRoute: ApplicationRoute = "regular";
    let applicationTarget: AdmissionTarget = "regular";
    if (choiceId.startsWith("apply-recommend")) {
      applicationRoute = "recommendation";
      applicationTarget = choiceId.endsWith("qingbei") ? "qingbei" : "east-c9";
    } else if (choiceId.startsWith("apply-exception")) {
      applicationRoute = "exceptional";
      applicationTarget = choiceId.endsWith("qingbei")
        ? "qingbei"
        : choiceId.endsWith("east")
          ? "east-c9"
          : "upper-985";
    } else if (choiceId.startsWith("apply-ordinary")) {
      applicationRoute = "ordinary-strong";
      applicationTarget = choiceId.endsWith("east")
        ? "east-c9"
        : choiceId.endsWith("other")
          ? "other-c9"
          : "upper-985";
    }
    const targetName: Record<AdmissionTarget, string> = {
      qingbei: "清北层级高校",
      "east-c9": "华东C9层级高校",
      "other-c9": "其他C9高校",
      "upper-985": "中上游985高校",
      regular: "普通高考志愿",
    };
    return {
      ...state,
      applicationRoute,
      applicationTarget,
      stage:
        applicationRoute === "recommendation"
          ? "recommendation-choice"
          : "second-review",
      lastResult: `报名确认：${targetName[applicationTarget]} · ${
        applicationRoute === "recommendation"
          ? "保送接收"
          : applicationRoute === "exceptional"
            ? "竞赛破格强基"
            : applicationRoute === "ordinary-strong"
              ? "普通强基"
              : "普通志愿"
      }。选择已经锁定。`,
      history: [
        ...state.history,
        applicationRoute === "recommendation"
          ? `凭国家集训队资格选择由${targetName[applicationTarget]}保送接收。`
          : applicationRoute === "regular"
            ? "选择通过普通高考志愿申请高校。"
            : `强基报名选择了${targetName[applicationTarget]}。`,
      ],
    };
  }
  if (state.stage === "recommendation-choice" && academicChoice) {
    if (choiceId === "recommendation-experience-gaokao") {
      return {
        ...state,
        gaokaoForExperience: true,
        stage: "second-review",
        lastResult: academicChoice.result,
        history: [...state.history, "保送后自愿回班参加高考体验。"],
      };
    }
    return {
      ...state,
      gaokaoForExperience: false,
      stage: "admission",
      lastResult: academicChoice.result,
      history: [...state.history, "保送后不再参加高考。"],
    };
  }
  if (state.stage === "second-review" && academicChoice) {
    if (choiceId === "second-strong")
      return usesInterviewOnly(state)
        ? update(state, {
            stage: "mock2",
            gains: allGain(2.6),
            san: -6,
            interviewPrep: 14,
            result: academicChoice.result,
          })
        : update(state, {
            stage: "mock2",
            gains: { 数学: 7, 化学: 6, 物理: 2, 生物: 2, 语文: 0.5, 英语: 0.5 },
            san: -9,
            strongPrep: 18,
            interviewPrep: 3,
            result: academicChoice.result,
          });
    if (choiceId === "second-health")
      return update(state, {
        stage: "mock2",
        gains: allGain(2.8),
        san: 8,
        mindset: 6,
        result: academicChoice.result,
      });
    return update(state, {
      stage: "mock2",
      gains: allGain(4.7),
      san: -6,
      mindset: 2,
      result: academicChoice.result,
    });
  }
  if (state.stage === "mock2" && academicChoice) {
    if (choiceId === "mock2-last-sprint")
      return update(state, {
        stage: "gaokao-eve",
        gains: allGain(5.2),
        san: -13,
        mindset: -4,
        result: academicChoice.result,
      });
    if (choiceId === "mock2-accept")
      return update(state, {
        stage: "gaokao-eve",
        gains: allGain(2.6),
        san: 7,
        mindset: 8,
        result: academicChoice.result,
      });
    return update(state, {
      stage: "gaokao-eve",
      gains: allGain(4.1),
      san: -4,
      mindset: 4,
      result: academicChoice.result,
    });
  }
  if (state.stage === "gaokao-eve" && academicChoice) {
    const effects: Record<string, { san: number; mindset: number; social?: number }> = {
      "eve-alone-check": { san: 4, mindset: 4 },
      "eve-alone-letter": { san: 1, mindset: 6 },
      "eve-reserved-thanks": { san: 3, mindset: 4, social: 1 },
      "eve-reserved-call": { san: 1, mindset: 5, social: 2 },
      "eve-warm-receive": { san: 4, mindset: 4, social: 2 },
      "eve-warm-rest": { san: 5, mindset: 3 },
      "eve-competitive-pact": { san: 2, mindset: 6 },
      "eve-competitive-truth": { san: 1, mindset: 7, social: 1 },
      "eve-playful-meme": { san: 5, mindset: 4 },
      "eve-playful-dot": { san: 2, mindset: 6, social: 2 },
      "eve-curious-answer": { san: -1, mindset: 7, social: 2 },
      "eve-curious-pause": { san: 5, mindset: 5 },
    };
    return update(state, { stage: "gaokao", ...effects[choiceId], result: academicChoice.result });
  }
  if (state.stage === "gaokao") {
    const gaokao = simulateGaokao(state, seed);
    const nextStage = stageAfterGaokao(state);
    return {
      ...state,
      gaokao,
      stage: "score-release",
      resumeStage: nextStage,
      lastResult: `高考总分 ${gaokao.total.toFixed(1)} / 750，全省约第${gaokao.provinceRank}名。`,
      history: [
        ...state.history,
        `高考${gaokao.total.toFixed(1)}分，全省约第${gaokao.provinceRank}名。`,
      ],
    };
  }
  if (state.stage === "score-release" && academicChoice) {
    const scoreEffects: Record<string, { san: number; mindset: number; familySupport: number }> = {
      "score-anxious-check": { san: -1, mindset: 2, familySupport: 3 },
      "score-anxious-walk": { san: 5, mindset: 3, familySupport: -1 },
      "score-results-plan": { san: -2, mindset: 4, familySupport: 2 },
      "score-results-refuse": { san: 3, mindset: 5, familySupport: -2 },
      "score-longterm-plan": { san: 2, mindset: 4, familySupport: 3 },
      "score-longterm-feel": { san: 4, mindset: 5, familySupport: 2 },
      "score-open-together": { san: 1, mindset: 4, familySupport: 4 },
      "score-open-alone": { san: 5, mindset: 4, familySupport: 1 },
    };
    return update({ ...state, resumeStage: undefined }, { stage: state.resumeStage ?? stageAfterGaokao(state), ...scoreEffects[choiceId], result: academicChoice.result });
  }
  if (state.stage === "strong-written") {
    let writtenState = state;
    if (choiceId === "written-risk") {
      writtenState = {
        ...state,
        strongPrep: round1(clamp(state.strongPrep + 3)),
        san: round1(clamp(state.san - 3)),
      };
    }
    const result = simulateStrongWritten(writtenState, `${seed}-${choiceId}`);
    return {
      ...writtenState,
      strongResult: result,
      stage: result.enteredInterview ? "strong-interview" : "strong-setback",
      resumeStage: result.enteredInterview ? undefined : "admission",
      lastResult: result.enteredInterview
        ? `强基笔试 ${result.written.toFixed(1)}分，排名第${result.writtenRank}/${result.writtenParticipants}，越过约${result.writtenCutoff.toFixed(1)}分的复试线。`
        : `强基笔试 ${result.written.toFixed(1)}分，排名第${result.writtenRank}/${result.writtenParticipants}，未达到约${result.writtenCutoff.toFixed(1)}分的复试线。你不能参加面试。`,
      history: [
        ...writtenState.history,
        result.enteredInterview
          ? state.applicationRoute === "exceptional"
            ? "清北层级破格笔试入围面试。"
            : "普通强基笔试入围复试。"
          : state.applicationRoute === "exceptional"
            ? "清北层级破格申请止步笔试。"
            : "普通强基止步笔试。",
      ],
    };
  }
  if (state.stage === "strong-setback" && academicChoice) {
    const outcomes: Record<string, { san: number; mindset: number; social?: number }> = {
      "strong-setback-review": { san: -2, mindset: 4 },
      "strong-setback-peer": { san: 3, mindset: 3, social: 4 },
      "strong-setback-leave": { san: 5, mindset: 2 },
    };
    return update({ ...state, resumeStage: undefined, strongSetbackChoice: choiceId }, {
      stage: state.resumeStage ?? "admission", ...outcomes[choiceId], result: academicChoice.result,
    });
  }
  if (state.stage === "strong-interview") {
    const prepared =
      choiceId === "interview-polished"
        ? { ...state, interviewPrep: round1(clamp(state.interviewPrep + 8)) }
        : {
            ...state,
            reasoning: round1(clamp(state.reasoning + 1)),
            mindset: round1(clamp(state.mindset + 2)),
          };
    const result = simulateStrongInterview(prepared, `${seed}-${choiceId}`);
    return {
      ...prepared,
      strongResult: { ...prepared.strongResult, ...result },
      stage: "admission",
      lastResult: `面试评分 ${result.interview.toFixed(1)}，校测与高考折算后的综合成绩为 ${result.composite.toFixed(1)}。`,
      history: [...prepared.history, `完成强基面试，评分${result.interview.toFixed(1)}。`],
    };
  }
  if (state.stage === "admission") {
    const admission = resolveAdmission(state, seed);
    if (state.nationalSelection.selected) {
      return {
        ...state,
        admission,
        stage: "international",
        lastResult: admission.letter,
        history: [...state.history, admission.letter],
      };
    }
    return { ...state, admission, ending: endingFor(state, admission, input, "", customizeEvent), stage: "ending", lastResult: admission.letter };
  }
  if (state.stage === "international" && academicChoice) {
    const result = internationalResult(state, seed);
    const nationalSelection = {
      ...state.nationalSelection,
      internationalRank: result.rank,
      internationalMedal: result.medal,
    };
    const admission = state.admission ?? resolveAdmission(state, seed);
    const next = {
      ...state, admission, nationalSelection, stage: "ending",
      lastResult: academicChoice.result,
      history: [...state.history, `国际赛第${result.rank}名，获得${result.medal}。`],
    };
    return { ...next, ending: endingFor(next, admission, input, academicChoice.result, customizeEvent) };
  }
  if (state.stage === "crisis" && choiceId === "crisis-continue" && academicChoice) {
    const resumed = state.interventionResumeStage ?? state.resumeStage ?? "first-review";
    const continuation = state.interventionResumeStage
      ? state.resumeStage
      : resumed === "family-midterm" ? stageAfterFamilyMidterm(state)
        : resumed === "score-release" ? stageAfterGaokao(state) : undefined;
    return {
      ...state,
      san: round1(clamp(state.san + 2)),
      mindset: round1(clamp(state.mindset - 4)),
      stage: resumed,
      resumeStage: continuation,
      interventionResumeStage: undefined,
      lastResult: academicChoice.result,
      history: [...state.history, "第一次身心干预后选择继续。"],
    };
  }
  if ((state.stage === "crisis" || state.stage === "withdrawal") && academicChoice) {
    const dropout = choiceId === "withdrawal-dropout";
    const afterExam = state.gaokao != null;
    const title = dropout ? afterExam ? "成绩单和领回的材料" : "从学籍室领回的文件"
      : afterExam ? "没填完的去向表" : "暂时不用到校的日子";
    const subtitle = dropout ? "退学结局 · 非传统教育路径"
      : state.stage === "withdrawal" ? "休学结局 · 等待复学" : "休学结局 · 保留学籍";
    return {
      ...state, stage: dropout ? "dropout-receipt" : "ending", resumeStage: undefined, interventionResumeStage: undefined,
      ending: abnormalEnding(input, state, dropout ? "withdrawal" : "pause", {
        title, subtitle, body: academicChoice.result,
      }, customizeEvent),
      lastResult: academicChoice.result,
    };
  }
  return state;
}

export function postKnowledgeTotal(state: PostCareerState) {
  return totalKnowledge(state);
}

/** Fix the known default admission text in older saves without changing the actual offer. */
export function normalizePostCareerSave(state: PostCareerState | null): PostCareerState | null {
  if (!state) return state;
  let current = state;
  if (state.nationalSelection?.selected !== true &&
      state.lastResult === "你不再准备高考，把剩余时间留给国家队训练、恢复和真正想读的内容。") {
    const result = selectionStoryEvent("recommendation-choice")!.choices[0].result;
    current = { ...state, lastResult: result };
  }
  const admission = current.admission;
  if (!admission || !["普通高考志愿", "普通本科志愿", "国家集训队保送"].includes(admission.routeLabel)) return current;
  const major = admission.major.replace(/（强基计划）$/, "");
  const oldTrainingLine = "高考不再是录取条件，但你的训练仍未结束。";
  const staleLetter = admission.routeLabel === "国家集训队保送" && admission.letter.endsWith(oldTrainingLine);
  if (major === admission.major && !staleLetter) return current;
  const letter = (staleLetter ? admission.letter.replace(oldTrainingLine, "录取不以高考成绩为条件。") : admission.letter)
    .replace(admission.major, () => major);
  const clean = (text: string) => {
    const updated = staleLetter ? text.replaceAll(admission.letter, () => letter) : text;
    return major === admission.major ? updated : updated.replaceAll(admission.major, () => major);
  };
  const ending = current.ending;
  return {
    ...current,
    admission: { ...admission, major, letter },
    lastResult: current.lastResult == null ? undefined : clean(current.lastResult),
    ending: ending && {
      ...ending,
      subtitle: clean(ending.subtitle), body: clean(ending.body),
      epilogue: clean(ending.epilogue),
      epilogueParagraphs: ending.epilogueParagraphs?.map(clean),
    },
  };
}

/**
 * 将高考后流程中存在人物差异的场景完整暴露给开发者文本编辑器。
 * 这里逐个生成家长与 NPC 性格版本，不使用运行时姓名作为归档标题，
 * 但正文仍保留动态姓名占位能力。
 */
export function postCareerDeveloperCatalog(): GameEvent[] {
  const baseInput: PostCareerInput = {
    seed: "developer-post-career",
    name: "{主角}",
    originId: "ordinary",
    originAcademic: 62,
    retiredWeek: 104,
    retired: false,
    academics: 72,
    reasoning: 70,
    biologyMastery: 76,
    experiment: 68,
    san: 58,
    mindset: 61,
    social: 55,
    familySupport: 60,
    coachFavor: 35,
    peerFavor: 45,
    nationalRank: 120,
    nationalMedal: "银牌",
    playerGender: "female",
    modules: [76, 72, 70, 68],
  };
  const events: GameEvent[] = [];
  events.push(dropoutReceiptEvent);
  const earlyReturn: PostCareerInput = { ...baseInput, retired: true, retiredWeek: 12, nationalRank: null, nationalMedal: undefined };
  const earlyState = createPostCareer(earlyReturn);
  const noNational: PostCareerInput = { ...baseInput, nationalRank: null, nationalMedal: undefined };
  events.push(
    postReentryEvent(earlyState, earlyReturn)!,
    postReentryEvent({ ...earlyState, bridgeRemaining: 3, semesterIndex: 2 }, earlyReturn)!,
    postReentryEvent({ ...earlyState, bridgeRemaining: 2, semesterIndex: 3 }, earlyReturn)!,
    postReentryEvent({ ...earlyState, bridgeRemaining: 1, semesterIndex: 4 }, earlyReturn)!,
    postReentryEvent({ ...earlyState, stage: "return", bridgeRemaining: 0 }, earlyReturn)!,
    postReentryEvent(createPostCareer(baseInput), baseInput)!,
    postReentryEvent(createPostCareer(noNational), noNational)!,
  );
  for (const attended of [true, false]) {
    const event = futureLetterForCareer(attended);
    events.push({ ...event, phase: "ending", archive: {
      ...event.archive, category: "高考与后续人生", group: "道具支线 · 未来信的高三后续",
      clusterKey: "post-career-keepsake-letter", order: 9, timingNote: "曾写给未来自己且尚未拆信，高三期中前补交付一次",
    } });
  }
  events.push(academicStoryEvent("first-review")!, academicStoryEvent("midterm")!);
  for (const familyProfileKey of ["anxious", "results", "longterm", "open"] as const) {
    events.push(academicStoryEvent("family-midterm", familyProfileKey)!, academicStoryEvent("score-release", familyProfileKey)!);
  }

  events.push(...examStoryCatalog(), ...endingStoryCatalog(), ...selectionStoryCatalog());
  return events;
}

export const postSubjectMaxima = subjectMax;
import {
  NATIONAL_GOLD_CUTOFF,
  NATIONAL_SILVER_CUTOFF,
  NATIONAL_TRAINING_TEAM_CUTOFF,
  NATIONAL_TEAM_SIZE,
  NATIONAL_TRUE_SILVER_END,
} from "./national-rules.ts";
