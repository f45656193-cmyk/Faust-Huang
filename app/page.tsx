"use client";

import { Fragment, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { NationalRanking } from "./national-ranking";
import { romanceSceneForEvent } from "./romance-art";
import { CompetitionRadar } from "./competition-radar";
import { mergeBadges, mergeEndings, syncCollection } from "./collection-sync";
import { competitionAbilities } from "./competition-abilities";
import { competitionDraw, leagueQuestionUnits, leagueSectionTiers, leagueTiers, provincialPreparationCohort, rivalTrainingOffset } from "./competition-sampling";
import { allowanceChanceLevel } from "./allowance-display";
import { intervention, interventionTag, hasIntervened, promiseTag, dueVisit, returnVisit } from "./household";
import { confirmedSupport, costOfWaiting, familyResponse, initialBond } from "./family-attitude";
import { allowanceReplyEvent } from "./allowance-events";
import { afterAssessmentReview, reviewStressEventPrefix } from "./assessment-review-events";
import { monthMonday, schoolExamForWeek } from "./school-calendar";
import { seniorStageDue, seniorWeekLearning, termChoice } from "./senior-term";
import { regularActionAllowed, regularReturnTag, regularReturnWeek, regularSchoolActions, regularSchoolEvent, regularSchoolHealthHistory, regularSchoolHealthScene, regularSchoolWeek } from "./regular-school";
import { campusActivityForWeek } from "./campus-activities";
import { externalContactTag, externalRelationshipProfile, nextExternalRelationshipEvent } from "./external-relationships";

import { nextCampusRelationshipDay } from "./campus-relationship-days";
import { revealedRivalImpressions } from "./rival-impressions";
import { StoryPassage } from "./story-passage";
import { atRiskOfLowSanExit, consultationCost, earlyLowSanScene, filterLowSanOptionalEvent, freshLowSanHistory, healthExamAbsences, healthExamAttendance, lowSanAllowsAction, lowSanCheckIn, lowSanCollapseScene, lowSanConsultationTime, lowSanFogTier, lowSanStudyLoads, lowSanVisualLevel, observeLowSan, recordLowSanChoice, type HealthExamAbsence, type LowSanSupport } from "./low-san";
import { healthExamAbsenceEvent, makeLowSanEvent, readLowSanScene } from "./low-san-text";
import { watchLowSanVisual } from "./low-san-visual";
import { eventChoicesForDisplay, forcedBreakupFarewellPrefix, forcedBreakupFarewellVariant, makeForcedBreakupFarewell } from "./held-choice-events";
import { eventStoryMotion, retirementStoryMotion, type StoryMotion } from "./story-motion";
import { rankNationalField, reweightNationalAttempt, type NationalFieldEntry } from "./national-reweight";
import { nationalOpponent, scoreNationalEntrant, scoreNationalLabs, scoreNationalTheory } from "./national-performance";
import { nationalCampWeek } from "./national-camp";
import {
  openingEvent,
  leaveMilestoneEvents,
  rivals,
  optionalSchoolPeers,
  textbooks,
  trainingMilestoneEvents,
  weeklyActions,
  weeklySocialEvents,
  type GameChoice,
  type GameEffect,
  type GameEvent,
  type Rival,
  type Textbook,
  type WeeklyAction,
} from "./game-data";
import { linkedWeeklyEvents } from "./event-library";
import { causalLifeEvents, personalizeCausalLifeEvent, type KeepsakeFamilyKey } from "./causal-life-events";
import {
  causalEligibility,
  causalPriority,
  recordNarrativeMemory,
  removeLegacyMemoryPrelude,
  type NarrativeMemory,
} from "./narrative-causality";
import { familyWeeklyScenes as familyWeeklySceneCatalog } from "./family-weekly-content";
import { familyCheckpointContent } from "./family-checkpoint-content";
import { currentGameVersion, developerChangelog } from "./developer-changelog";
import { examCondition, isOrdinarySchoolHealthWeek, normalizeMentalDevelopment, ordinarySchoolSanCost, settleMentalWeek, stressCostMultiplier, sustainedStudyCondition, type MentalDevelopment } from "./mental-state";
import { drawPaper, readingPass, readingStyle, extraReading, paperOrder, topicFit, type ExamPaper } from "./exam-paper";
import { practiceWeek, familiarity } from "./practice-season";
import { examNerves, normalMemory, rememberExam, rememberDecision, settleExamWeek, type ExamMemory } from "./exam-memory";
import { nextRivalCareerEvent, rivalWinterDelta, rivalCareer, rivalComposure, type RivalCareer } from "./rival-career";
import { CampusScene } from "./campus-scene";
import { OriginPortrait, originTitle } from "./origin-portrait";
import { CampusArt, classroom, illustrationFor, seasonalScene, VisualSettings, type Illustration } from "./campus-art";
import { nextExamStory } from "./exam-stories";
import { habitStory } from "./habit-stories";
import { temperamentFor, isCompanyAction, habitChoice, weekHabit, innerVoice, type Temperament } from "./temperament";
import { traitEncounter } from "./trait-stories";
import { drawTraits, requiresLoan, traitOptions, traitPlan, traitTags, type TraitId } from "./challenge-traits";
import { campusStoryForWeek } from "./campus-stories";
import { countySceneForWeek } from "./county-scenes";
import { combineActions, pauseReason, relationshipTurn, repeatPlan } from "./regular-plan";
import { returnStoryForWeek } from "./return-stories";
import { classmateStoryForWeek } from "./classmate-stories";
import { awayRotation } from "./away-rotation";
import { originSerialForWeek } from "./origin-serials";
import { accessForWeek, networkFor, schoolIllustration } from "./school-access";
import { homeForWeek, horizon, portraitForWeek } from "./home-scenes";
import { canTalk, partnerReply, partnerStory, spendTime, waysToSpend, type TimeTogether } from "./partner-life";
import { contactWindow, phoneProfile, type ContactWindow } from "./communication";
import { communicationScene, messageAfterBreak } from "./communication-events";
import { carryHome, enterRoom, giftKey, readGift, treasureAchievements, treasureBoard, treasureEvent, treasureWeek, treasureTag } from "./treasure";
import { faustAside, narcissusAchievement, readToLastSheet, treasureMoment, type TreasureMemory } from "./treasure-stories";
import { TreasureIcon } from "./TreasureIcon";
import { TreasureRoom } from "./TreasureRoom";
import { LeavingDesk } from "./LeavingDesk";
import { badmintonAction } from "./treasure-links";
import { deskGifts, passFaustId, passOnId } from "./desk-gifts";
import { revisitWhy } from "./why-biology";
import { schoolSerialForWeek } from "./school-serials";
import { drawSeniorThread } from "./senior-fiction";
import { inkForWeek, storyImpressions } from "./ink-stories";
import { shortSchoolForWeek } from "./short-school";
import { classroomRotation } from "./classroom-rotation";
import { confidantSerialForWeek } from "./confidant-serials";
import { progressSchoolStudy, schoolCohort, schoolExam, schoolProfiles, type SchoolCohort, subjectActions, type SchoolStudy } from "./school-study";
import { competitionSelfStudyFactor, countyMethod, keptRecall, learnMethod, regularLearning, type CountyMethod } from "./study-path";
import { schoolRankText, schoolStandingFor, type SchoolStanding } from "./school-history";
import { campusAchievementConditions, campusAchievementDefinitions } from "./campus-collection";
import { traitAchievementConditions, traitAchievementDefinitions } from "./trait-collection";
import { advanceTextbookCourse, advanceMastery, textbookRecallGain } from "./textbook-learning";
import { applyStoryTextOverride, loadStoryTextOverrides, resolveEventTextVariables } from "./story-text-runtime";
import { nationalEveText, nationalTheoryText, nationalRestText, nationalAwardText } from "./national-story-text";
import {
  defaultSupplementaryBookStudy,
  effectiveSupplementaryMastery,
  supplementaryBooks,
  supplementaryFinds,
  supplementaryExamBonus,
  supplementaryExperimentBonus,
  type SupplementaryBookState,
} from "./supplementary-books";
import {
  drawRealQuestions,
  readyToSubmitRealQuestions,
  reviewedQuestionBank,
  restoreRealQuestionSession,
  saveRealQuestionSession,
  scoreRealQuestion,
  type MistakeRecord,
  type RealQuestionSession,
  type TruthValue,
} from "./real-questions";
import { latestCareerSave, playableCareerSave } from "./save-slots";
import {
  EXAM_SCORE_CEILING_PERCENT,
  blendRealQuestionScore,
  clampExamScore,
  competitionDisplayPoints,
  examAbilityFromMastery,
  leagueAbilityFromMastery,
  experimentAbilityFromMastery,
  scoreCompetitionAssessment,
  schoolDisplayPoints,
} from "./exam-scoring";
import {
  communityAchievementConditions,
  lowMasteryEntry,
  type StandingsSnapshot,
  communityAchievementDefinitions,
  communityAchievementUnlockMethods,
} from "./community-achievements";
import { applyRelationshipChoice, defaultRelationship, nextRelationshipStoryEvent, nextRejectionMeeting, restoreRelationship, restoreRelationshipEvent, normalizeRelationship, availableSilence, relationshipLearningBoost, relationshipWeeklyMoodEffect, relationshipRouteLabel, breakupRelationship, attemptRelationshipReunion, settleRelationshipWeek, type DeepRelationship, type PlayerGender } from "./relationship-content";
import { nextRelationshipDailyEvent } from "./relationship-dailies";
import { nextPersonalityDailyEvent } from "./relationship-personality-dailies";
import { nextFantasyStoryEvent } from "./fantasy-content";
import { nextAchievementStoryEvent } from "./achievement-events";
import { itemSpriteStyle, shopItemSpriteStyle } from "./item-sprites";
import { DeskDrawer, deskContents, type ShopItem } from "./desk-drawer";
import { Shopfront } from "./shopfront";
import {
  displayKeepsake,
  keepsakeById,
  newlyUnlockedKeepsakes,
  type KeepsakeContext,
  type KeepsakeRecord,
} from "./keepsakes";
import {
  bestCompletedNationalRank,
  NATIONAL_TRAINING_TEAM_CUTOFF,
  isTrueSilverRank,
  nationalMedalForRank,
  nationalParticipantCount,
  type NationalMedal,
} from "./national-rules";
import { advancePostCareer, createPostCareer, getPostScene, INTERNATIONAL_PARTICIPANTS, normalizePostCareerSave, postCareerStoryMotion, postKnowledgeTotal, postSubjectMaxima, type PostCareerInput, type PostCareerState, type PostSubject } from "./post-career";

type Origin = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  story: string;
  upside: string;
  cost: string;
  stats: {
    familyWealth: number;
    familySupport: number;
    schoolSupport: number;
    academics: number;
    social: number;
    resilience: number;
    san: number;
    pocketMoney: number;
    monthlyPocketMoney: number;
  };
  tags: string[];
};

const origins: Origin[] = [
  {
    id: "coach-family",
    number: "01",
    title: "竞赛教练之子",
    subtitle: "你从小就知道，坎贝尔不是一个人名那么简单。",
    story:
      "父母中有一位长期从事学科竞赛训练。你不缺方向，也不缺教材，但餐桌上的每一次闲聊都可能变成训练复盘。",
    upside: "竞赛学习效率 +8%；更容易获得家庭指导与零花钱。",
    cost: "要钱消耗亲子关系 +20%；竞赛考试失利会额外扣SAN与竞赛支持。",
    stats: {
      familyWealth: 58,
      familySupport: 92,
      schoolSupport: 46,
      academics: 72,
      social: 50,
      resilience: 60,
      san: 74,
      pocketMoney: 180,
      monthlyPocketMoney: 80,
    },
    tags: ["路线清晰", "竞赛耳濡目染", "期待压力"],
  },
  {
    id: "top-scorer",
    number: "02",
    title: "中考状元",
    subtitle: "你是被招生老师亲自请进竞赛教室的。",
    story:
      "一张漂亮的中考成绩单让所有人相信你适合竞赛。学校愿意给资源，教练也对你格外关注——尽管你还不知道自己是否真的喜欢生物。",
    upside: "常规学习效率 +15%；学校重视，早期常规退路最宽。",
    cost: "入门快，但连续几场校考退步，光环也会变成压力。",
    stats: {
      familyWealth: 55,
      familySupport: 76,
      schoolSupport: 88,
      academics: 94,
      social: 48,
      resilience: 57,
      san: 68,
      pocketMoney: 160,
      monthlyPocketMoney: 65,
    },
    tags: ["高分光环", "重点培养", "尚未确认热爱"],
  },
  {
    id: "elite-school",
    number: "03",
    title: "名校竞赛生",
    subtitle: "你的身边从来不缺比你更早起步的人。",
    story:
      "学校拥有成熟的竞赛传统、稳定的教练和一整柜往年资料。机会很多，但每一个机会前都排着同样优秀的同学。",
    upside: "竞赛学习效率 +5%；竞赛前20%表现会额外增加教练好感。",
    cost: "外培名额、教练注意力和队内位置需要持续竞争。",
    stats: {
      familyWealth: 62,
      familySupport: 70,
      schoolSupport: 91,
      academics: 82,
      social: 55,
      resilience: 58,
      san: 66,
      pocketMoney: 220,
      monthlyPocketMoney: 75,
    },
    tags: ["资源丰富", "强者环绕", "队内竞争"],
  },
  {
    id: "county-school",
    number: "04",
    title: "普通县中生",
    subtitle: "没有成熟路线，但你愿意把能找到的资料都看一遍。",
    story:
      "学校里很少有人认真准备生物竞赛，教练也需要兼顾常规教学。你可能走很多弯路，却拥有定义自己道路的自由。",
    upside: "靠复盘、回头练和交流摸索出自己的学法，后劲足。",
    cost: "要零花钱成功率 -5%；实验、资料和培训支持需要靠成绩争取。",
    stats: {
      familyWealth: 38,
      familySupport: 57,
      schoolSupport: 28,
      academics: 70,
      social: 62,
      resilience: 65,
      san: 74,
      pocketMoney: 100,
      monthlyPocketMoney: 55,
    },
    tags: ["自主探索", "资源有限", "韧性较强"],
  },
  {
    id: "wealthy-family",
    number: "05",
    title: "富裕家庭",
    subtitle: "家里能承担试错，但不会替你读完任何一本书。",
    story:
      "额外教材、外地课程和更舒适的生活条件都不是难题。真正的问题是，家长愿意为一个结果未知的选择支持多久。",
    upside: "小卖部九折；要钱成功率 +14%、亲子关系消耗 -30%。",
    cost: "资源不直接增加掌握；消费方式会影响同伴关系，支持仍受成绩约束。",
    stats: {
      familyWealth: 94,
      familySupport: 64,
      schoolSupport: 52,
      academics: 68,
      social: 58,
      resilience: 54,
      san: 80,
      pocketMoney: 900,
      monthlyPocketMoney: 180,
    },
    tags: ["选择丰富", "生活宽裕", "结果期待"],
  },
];

const supportLabels = ["谨慎观望", "心存疑虑", "暂时支持", "比较支持", "全力支持"];

const familyProfiles = [
  { key: "anxious", label: "焦虑波动型", volatility: 1.35, moneyFactor: 1.15, romance: "反对", note: "很在意每次排名，态度容易随短期成绩摆动。" },
  { key: "results", label: "结果导向型", volatility: 1.1, moneyFactor: 1, romance: "谨慎", note: "愿意投入，但习惯用看得见的成绩确认这条路是否值得。" },
  { key: "longterm", label: "长期规划型", volatility: 0.65, moneyFactor: 0.8, romance: "可沟通", note: "更在意长期路线、身体状态和退出方案，不会因一场考试立刻翻脸。" },
  { key: "open", label: "包容沟通型", volatility: 0.5, moneyFactor: 0.7, romance: "较包容", note: "未必懂竞赛，但愿意先听完你的理由，再讨论边界。" },
] as const;

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

const allPossibleRivals = [...rivals, ...optionalSchoolPeers];

function rivalsForSeed(seed: string) {
  const extra = seed ? Math.floor(competitionDraw(hashSeed(`${seed}-school-peer-count`)) * 3) : 0;
  return extra ? [...rivals, ...optionalSchoolPeers.slice(0, extra)] : rivals;
}

function makeSeed() {
  const block = Math.floor(Math.random() * 900000 + 100000);
  return `BIO-${block}`;
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

const PROVINCIAL_QUESTION_COUNT = 80;
const PROVINCIAL_POINTS_PER_QUESTION = 2;
const PROVINCIAL_MAX_SCORE =
  PROVINCIAL_QUESTION_COUNT * PROVINCIAL_POINTS_PER_QUESTION;

function leaguePoints(value: number, maximum = PROVINCIAL_MAX_SCORE) {
  return competitionDisplayPoints(clamp(value, 0, maximum * EXAM_SCORE_CEILING_PERCENT / 100));
}

function provincialScoreRate(score: number) {
  return round1((score / PROVINCIAL_MAX_SCORE) * 100);
}

function provinceFieldProfile(base: number) {
  const previousGolds = 2 + ((base >>> 3) % 7);
  return {
    coreSameGrade: 30 + ((base >>> 11) % 16),
    coreUpperGrade: 30 + ((base >>> 15) % 16),
    coreLowerGrade: 30 + ((base >>> 18) % 16),
    previousGolds,
    teamPlaces: 12 + previousGolds,
    provinceParticipants: 1050 + ((base >>> 6) % 451),
    firstPrizeEnd: 80 + ((base >>> 12) % 26),
    secondPrizeEnd: 230 + ((base >>> 16) % 51),
    thirdPrizeEnd: 460 + ((base >>> 20) % 91),
    competitionStrength: 0.9 + ((base >>> 22) % 21) / 100,
  };
}

function statLabel(value: number) {
  if (value >= 85) return "极高";
  if (value >= 70) return "较高";
  if (value >= 50) return "普通";
  if (value >= 35) return "偏低";
  return "有限";
}

function firstMondayOnOrAfter(year: number, month: number, day: number) {
  const date = new Date(year, month, day, 12);
  const offset = (8 - date.getDay()) % 7;
  date.setDate(date.getDate() + offset);
  return date;
}

function secondSundayOfMay(year: number) {
  const date = new Date(year, 4, 1, 12);
  const firstSundayOffset = (7 - date.getDay()) % 7;
  date.setDate(1 + firstSundayOffset + 7);
  return date;
}

function secondSundayOfAugust(year: number) {
  const date = new Date(year, 7, 1, 12);
  const firstSundayOffset = (7 - date.getDay()) % 7;
  date.setDate(1 + firstSundayOffset + 7);
  return date;
}

function weekOfDate(start: Date, target: Date) {
  return Math.floor((target.getTime() - start.getTime()) / 604800000) + 1;
}

function firstExamYearFor(base: number) {
  return 2027 + (base % 2);
}

function calendarFor(firstExamYear: number, week: number) {
  const start = firstMondayOnOrAfter(firstExamYear - 1, 6, 1);
  const weekStart = new Date(start);
  weekStart.setDate(start.getDate() + (week - 1) * 7);
  const firstExam = secondSundayOfMay(firstExamYear);
  const secondExam = secondSundayOfMay(firstExamYear + 1);
  const firstNational = secondSundayOfAugust(firstExamYear);
  const secondNational = secondSundayOfAugust(firstExamYear + 1);
  const firstExamWeek = weekOfDate(start, firstExam);
  const secondExamWeek = weekOfDate(start, secondExam);
  const firstNationalWeek = weekOfDate(start, firstNational);
  const secondNationalWeek = weekOfDate(start, secondNational);
  const formalLeaveWeek = weekOfDate(
    start,
    firstMondayOnOrAfter(firstExamYear, 8, 1),
  );
  const mandatoryLeaveWeek = weekOfDate(
    start,
    firstMondayOnOrAfter(firstExamYear, 10, 1),
  );
  return {
    start,
    weekStart,
    firstExam,
    secondExam,
    firstExamWeek,
    secondExamWeek,
    firstNationalWeek,
    secondNationalWeek,
    firstSchoolWeek: weekOfDate(start, monthMonday(firstExamYear - 1, 9)),
    octoberTrainingWeek: weekOfDate(start, monthMonday(firstExamYear - 1, 10)),
    springSchoolWeek: weekOfDate(start, monthMonday(firstExamYear, 2, 2)),
    firstSummerFinalWeek: weekOfDate(start, monthMonday(firstExamYear, 7)),
    secondSchoolWeek: weekOfDate(start, monthMonday(firstExamYear, 9)),
    temporaryLeaveWeek: firstExamWeek - 12,
    formalLeaveWeek,
    mandatoryLeaveWeek,
    dateLabel: `${weekStart.getFullYear()}年${weekStart.getMonth() + 1}月${weekStart.getDate()}日`,
  };
}

function rankAgainst(scores: number[], score: number) {
  return 1 + scores.filter((competitorScore) => competitorScore > score).length;
}

type NamedExamRivalContext = {
  rival: Rival;
  career?: RivalCareer;
  name: string;
  retiredWeek?: number;
  knownAtExam: boolean;
};

type NamedProvincialResult = {
  rivalId: string;
  name: string;
  school: string;
  scope: Rival["scope"];
  score: number;
  rank: number;
  knownAtExam: boolean;
};

type NamedNationalResult = {
  rivalId: string;
  name: string;
  school: string;
  theoryRaw: number;
  theoryRank: number;
  qualifiedForExperiment: boolean;
  experimentRaw?: number;
  finalRank: number;
  medal: NationalMedal;
  knownAtExam: boolean;
};

function gradeEligibleForProvincial(
  rival: Rival,
  attemptNumber: 1 | 2,
) {
  if (rival.scope === "national") return false;
  return attemptNumber === 1
    ? rival.gradeRelation !== "下届"
    : rival.gradeRelation !== "上届";
}

function character(seed: string, value?: Temperament) {
  return temperamentFor(value, key => competitionDraw(hashSeed(seed + "-" + key)));
}

function playerComposure(stats: Pick<PlayerStats, "mindset" | "examMemory">, seed: string, week: number, stage: string, major: boolean, school = false) {
  return examNerves(stats.examMemory, stats.mindset,
    competitionDraw(hashSeed(seed + "-response")),
    competitionDraw(hashSeed(`${seed}-sitting-${week}-${stage}`)), major, school);
}

function simulateProvincialExam(
  stats: PlayerStats,
  seed: string,
  week: number,
  attemptNumber: 1 | 2,
  world: {
    teamPlaces: number;
    provinceParticipants: number;
    firstPrizeEnd: number;
    secondPrizeEnd: number;
    thirdPrizeEnd: number;
    competitionStrength: number;
  },
  luck = 0,
  namedRivals: NamedExamRivalContext[] = [],
): ProvincialAttempt {
  const paperDraw = (label: string) => competitionDraw(hashSeed(`${seed}-league-${week}-${label}`));
  const paper = drawPaper(paperDraw);
  const composure = playerComposure(stats, seed, week, "league", true);
  const response = stats.mindset < 60 && composure > 0.25 ? "quiet" as const :
    composure < -1.7 && (stats.examMemory?.mockForm ?? 0) > 0.24 ? "freeze" as const : undefined;
  const order = paperOrder(paper, paperDraw);
  const literatureCount = paper.reading;
  const moduleNames = ["第一模块", "第二模块", "第三模块", "第四模块"] as const;
  const moduleKeys = ["module1", "module2", "module3", "module4"] as const;
  const counts = Object.fromEntries(
    [...moduleNames, "文献阅读"].map((name) => [
      name,
      { name, correct: 0, three: 0, two: 0, total: 0 },
    ]),
  ) as Record<string, { name: string; correct: number; three: number; two: number; total: number }>;
  const paperWeirdness = seededUnit(`${seed}-paper-weirdness-${week}`);
  const basics = PROVINCIAL_QUESTION_COUNT - literatureCount;
  const tierOrder = (index: number) => competitionDraw(hashSeed(`${seed}-tier-${week}-${index}`));
  const tiers = [...leagueSectionTiers(basics, false, paperWeirdness, tierOrder),
    ...leagueSectionTiers(literatureCount, true, paperWeirdness, i => tierOrder(i + basics))];
  const difficultyBreakdown = leagueTiers.map(({ name }) => ({ name, total: 0, full: 0, units: 0 }));
  const questions = Array.from({ length: 80 }, (_, index) => {
    const tier = tiers[index];
    const moduleIndex = order[index];
    const difficulty = leagueTiers[tier].factor +
      (competitionDraw(hashSeed(`${seed}-difficulty-${week}-${index}`)) - 0.5) * 0.08;
    return { index, isLiterature: index >= basics, moduleIndex, tier, difficulty };
  });
  const requiredSpeed = paper.load * 0.78 + (42 + paperWeirdness * 13) * 0.22;
  // A challenge concerns one specific T/F judgment. Keep the mark changes
  // in field order, not a second simulation of the entire paper at publication.
  const reviewable: { index: number; gain: number }[] = [];
  let disputed: (typeof reviewable)[number] | undefined;
  const gains: number[] = [];
  const formFor = (candidateKey: string) => (
    competitionDraw(hashSeed(`${candidateKey}-form-a`)) +
    competitionDraw(hashSeed(`${candidateKey}-form-b`)) - 1
  ) * 0.14;
  const examScore = (
    moduleAbilities: number[],
    reasoning: number,
    problemSpeed: number,
    san: number,
    mindset: number,
    neglectWeeks: number,
    candidateKey: string,
    candidateLuck = 0,
    mental?: MentalDevelopment,
    recordSections = false,
    opponentForm = 0,
  ) => {
    const form = formFor(candidateKey) + (recordSections ? composure : opponentForm) / 100;
    const conditionFactor =
      (0.964 * examCondition(san, mindset, mental) / examCondition(65, mindset)) *
      (0.94 + mindset * 0.0008) *
      Math.max(0.52, 1 - neglectWeeks * 0.05);
    const habits = recordSections ? character(seed, stats.temperament).haste : competitionDraw(hashSeed(candidateKey + "-pace-style"));
    const pace = readingPass(paper, problemSpeed, habits).pace;
    const completionShare = clamp(0.7 + pace / (requiredSpeed * 3.25), 0.7, 1);
    const recheck = readingStyle(paper, problemSpeed, reasoning, habits) / 100;
    let units = 0;
    questions.forEach((question) => {
      const ability = moduleAbilities[question.moduleIndex];
      // Familiar material transfers more readily to direct questions. Keep
      // the shift neutral across the paper, including years with more reading.
      const transfer = Math.min(0.105, ability * 0.0015);
      const baseProbability = question.isLiterature
        ? 0.15 + reasoning * 0.0045 + ability * 0.0022 - transfer
        : 0.18 + ability * 0.0052 + reasoning * 0.001 + transfer * literatureCount / basics;
      const relativePosition = (question.index + 1) / questions.length;
      const pacingFactor =
        relativePosition <= completionShare
          ? 1 - Math.max(0, relativePosition - 0.62) * Math.max(0, requiredSpeed - pace) / 95
          : 0.12;
      const probability = clamp(
        // Preserve the whole-paper mean after replacing the previous difficulty divisor.
        (baseProbability - 0.03 + form + recheck) * conditionFactor * pacingFactor *
          question.difficulty + candidateLuck * 0.006,
        0.055,
        0.91,
      );
      const draw = competitionDraw(hashSeed(`${candidateKey}-answer-${question.index}`));
      const points = leagueQuestionUnits(probability, draw, question.tier, question.isLiterature);
      const remaining = (PROVINCIAL_QUESTION_COUNT - 2) * 10 - units;
      const awarded = points <= remaining ? points : remaining >= 5 ? 5 : remaining > 0 ? 1 : 0;
      units += awarded;
      if (recordSections && (awarded === 5 || awarded === 1)) {
        reviewable.push({ index: question.index, gain: awarded === 5 ? 1 : 0.8 });
      } else if (disputed?.index === question.index) {
        // The simulation stores the number correct, not their order. Of the
        // five zero-credit patterns, three improve from one correct to two.
        const roll = competitionDraw(hashSeed(`${candidateKey}-dispute-${question.index}`));
        gains.push(awarded === 5 && roll < .25 ? 1 : awarded === 1 && roll < .5 ? .8 :
          awarded === 0 && roll < .6 ? .2 : 0);
      }
      if (recordSections) {
        const band = difficultyBreakdown[question.tier];
        band.total++;
        band.units += awarded;
        if (awarded === 10) band.full++;
        const section = counts[question.isLiterature ? "文献阅读" : moduleNames[question.moduleIndex]];
        section.total++;
        if (awarded === 10) section.correct++;
        if (awarded === 5) section.three++;
        if (awarded === 1) section.two++;
      }
    });
    const correct = units / 10;
    return Math.min(correct, PROVINCIAL_QUESTION_COUNT - 2);
  };

  const playerFormKey = `${seed}-province-player-${week}`;
  const playerModules = moduleKeys.map((key) =>
    clamp(
      leagueAbilityFromMastery(stats[key]) +
        extraReading(paper, supplementaryExamBonus(stats.supplementaryBookStudy, key)),
    ),
  );
  const correctTotal = examScore(
    playerModules,
    stats.reasoning,
    stats.problemSpeed,
    stats.san,
    stats.mindset,
    stats.competitionNeglectWeeks,
    playerFormKey,
    luck,
    stats.mental,
    true,
  );
  const rawScore = correctTotal * PROVINCIAL_POINTS_PER_QUESTION;
  if (reviewable.length && seededUnit(`${seed}-appeal-opportunity-${week}`) < 0.48) {
    disputed = reviewable[Math.floor(competitionDraw(hashSeed(`${seed}-disputed-question-${week}`)) * reviewable.length)];
  }

  const eligibleNamedRivals = namedRivals.filter(
    ({ rival, retiredWeek }) =>
      gradeEligibleForProvincial(rival, attemptNumber) &&
      (retiredWeek === undefined || retiredWeek > week),
  );
  const cohort = provincialPreparationCohort(world.provinceParticipants, eligibleNamedRivals.length, world.competitionStrength,
    competitionDraw(hashSeed(`${seed}-province-preparation-${attemptNumber}`)));
  const anonymousCompetitorScores = Array.from(
    {
      length: Math.max(
        0,
        world.provinceParticipants - 1 - eligibleNamedRivals.length,
      ),
    },
    (_, index) => {
      const longTerm = index < cohort.otherSerious;
      const eliteBonus =
        longTerm && seededUnit(`${seed}-province-elite-${week}-${index}`) < 0.14
          ? 10
          : 0;
      const gradeBonus = index % 7 === 0 ? 6 : index % 5 === 0 ? -4 : 0;
      const preparation = seededUnit(`${seed}-province-level-a-${week}-${index}`);
      const latent = clamp(
        (longTerm ? 46 + preparation * 23 : 7 + preparation ** 1.7 * 27) +
          (seededUnit(`${seed}-province-level-b-${week}-${index}`) - 0.5) *
            16 +
          eliteBonus +
          gradeBonus +
          (world.competitionStrength - 1) * 35,
        10,
        91,
      );
      const modules = moduleKeys.map((_, moduleIndex) =>
        clamp(
          latent +
            (seededUnit(
              `${seed}-province-specialty-${week}-${index}-${moduleIndex}`,
            ) -
              0.5) *
              22,
        ),
      );
      const reasoning = clamp(
        latent * 0.82 +
          8 +
          (seededUnit(`${seed}-province-reason-${week}-${index}`) - 0.5) *
            20,
      );
      const problemSpeed = clamp(
        latent * 0.76 + 9 +
          (seededUnit(`${seed}-province-speed-${week}-${index}`) - 0.5) * 22,
      );
      return examScore(
        modules,
        reasoning,
        problemSpeed,
        58 + seededUnit(`${seed}-province-san-${week}-${index}`) * 34,
        52 + seededUnit(`${seed}-province-mind-${week}-${index}`) * 38,
        seededUnit(`${seed}-province-neglect-${week}-${index}`) < (longTerm ? 0.12 : 0.65)
          ? 2 : 0,
        `${seed}-province-candidate-${week}-${index}`,
        0,
      ) * PROVINCIAL_POINTS_PER_QUESTION;
    },
  );
  const namedScoreEntries = eligibleNamedRivals.map((context) => {
    const { rival } = context;
    const level = rivalSnapshot(rival, seed, week, context.retiredWeek, context.career).level;
    const modules = moduleKeys.map((module, moduleIndex) =>
      clamp(
        level + (context.career?.moduleDelta[module] ?? 0) +
          (module === rival.specialty ? 8 : -1.5) +
          (seededUnit(
            `${seed}-named-province-module-${week}-${rival.id}-${moduleIndex}`,
          ) -
            0.5) *
            12,
        12,
        96,
      ),
    );
    const reasoning = clamp(
      level * 0.86 +
        7 +
        (seededUnit(`${seed}-named-province-reason-${week}-${rival.id}`) -
          0.5) *
          12,
    );
    const speed = clamp(
      level * 0.8 +
        8 +
        (seededUnit(`${seed}-named-province-speed-${week}-${rival.id}`) -
          0.5) *
          14,
    );
    const score = examScore(
      modules,
      reasoning,
      speed,
      62 + seededUnit(`${seed}-named-province-san-${rival.id}`) * 30,
      56 + seededUnit(`${seed}-named-province-mind-${rival.id}`) * 36,
      0,
      `${seed}-named-province-${week}-${rival.id}`,
      0, undefined, false, rivalComposure(rival, seed, week, context.career),
    ) * PROVINCIAL_POINTS_PER_QUESTION;
    return {
      context,
      score,
    };
  });
  const namedScores = namedScoreEntries.map((entry) => entry.score);
  const competitorScores = [...anonymousCompetitorScores, ...namedScores];
  const namedResults: NamedProvincialResult[] = namedScoreEntries.map(
    ({ context, score }) => ({
      rivalId: context.rival.id,
      name: context.name,
      school: context.rival.school,
      scope: context.rival.scope,
      score,
      rank:
        1 +
        competitorScores.filter((competitorScore) => competitorScore > score)
          .length +
        (rawScore > score ? 1 : 0),
      knownAtExam: context.knownAtExam,
    }),
  );
  const estimateError =
    (seededUnit(`${seed}-estimate-center-${week}`) - 0.5) *
    Math.max(4, 12.8 - stats.reasoning * 0.064);
  const estimateWidth = Math.max(
    4,
    11.2 - stats.reasoning * 0.056 - stats.mindset * 0.0192,
  );
  const estimateCenter = clampExamScore(
    rawScore + estimateError,
    PROVINCIAL_MAX_SCORE,
  );
  const estimateLow = leaguePoints(
    estimateCenter - estimateWidth / 2,
    PROVINCIAL_MAX_SCORE,
  );
  const estimateHigh = leaguePoints(
    estimateCenter + estimateWidth / 2,
    PROVINCIAL_MAX_SCORE,
  );
  const draftDelta = round1(
    (seededUnit(`${seed}-draft-adjustment-${week}`) - 0.42) * 7.2,
  );
  const draftScore = leaguePoints(
    rawScore + draftDelta,
    PROVINCIAL_MAX_SCORE,
  );
  const rankFor = (score: number) => rankAgainst(competitorScores, score);
  const breakdown = Object.values(counts).map((section) => ({
    name: section.name,
    correct: section.correct,
    three: section.three,
    two: section.two,
    total: section.total,
    score: (10 * section.correct + 5 * section.three + section.two) / 5,
    maxScore: section.total * PROVINCIAL_POINTS_PER_QUESTION,
    rate: round1((10 * section.correct + 5 * section.three + section.two) * 10 / Math.max(1, section.total)),
  }));
  return {
    attemptNumber,
    examWeek: week,
    response,
    paper,
    masteryAtExam: moduleKeys.reduce((sum, key) => sum + stats[key], 0) / moduleKeys.length,
    maxModuleAtExam: Math.max(...moduleKeys.map(key => stats[key])),
    difficultyBreakdown,
    rawScore,
    estimateLow,
    estimateHigh,
    estimateRankLow: rankFor(estimateHigh),
    estimateRankHigh: rankFor(estimateLow),
    draftScore,
    draftRank: rankFor(draftScore),
    appealDelta: disputed?.gain ?? 0,
    appealReview: disputed && {
      question: disputed.index + 1,
      accepted: competitionDraw(hashSeed(`${seed}-appeal-decision-${week}`)) < 0.5,
      gains,
    },
    maxScore: PROVINCIAL_MAX_SCORE,
    participants: world.provinceParticipants,
    firstPrizeEnd: world.firstPrizeEnd,
    secondPrizeEnd: world.secondPrizeEnd,
    thirdPrizeEnd: world.thirdPrizeEnd,
    teamPlaces: world.teamPlaces,
    competitionStrength: world.competitionStrength,
    seriousFieldSize: cohort.targetSerious,
    competitorScores,
    namedResults,
    breakdown,
  };
}

function provincialAward(rank: number, attempt: ProvincialAttempt) {
  if (rank <= attempt.firstPrizeEnd) return "省一等奖";
  if (rank <= attempt.secondPrizeEnd) return "省二等奖";
  if (rank <= attempt.thirdPrizeEnd) return "省三等奖";
  return "未获奖";
}

function rankedNamedProvincialResults(
  attempt: ProvincialAttempt,
  playerScore = attempt.finalScore ?? attempt.draftScore ?? attempt.rawScore,
) {
  // Publish equal ranks for equal scores. As with the player's rankAgainst,
  // the player has precedence at a cutoff. Resolve remaining seats by stable ID.
  const named = [...(attempt.namedResults ?? [])].sort((a, b) =>
    b.score - a.score || a.rivalId.localeCompare(b.rivalId));
  const counts = new Map<number, number>();
  for (const score of attempt.competitorScores) counts.set(score, (counts.get(score) ?? 0) + 1);
  counts.set(playerScore, (counts.get(playerScore) ?? 0) + 1);
  const ranks = new Map<number, number>();
  let next = 1;
  for (const score of [...counts.keys()].sort((a, b) => b - a)) {
    ranks.set(score, next);
    next += counts.get(score)!;
  }
  let offset = 0;
  return named.map((result, index) => {
    const rank = ranks.get(result.score) ?? rankAgainst(attempt.competitorScores, result.score) + Number(playerScore > result.score);
    offset = named[index - 1]?.score === result.score ? offset + 1 : Number(playerScore === result.score);
    return { ...result, rank, tied: (counts.get(result.score) ?? 0) > 1,
      enteredTeam: rank + offset <= attempt.teamPlaces };
  });
}

function familiarProvincialLine(
  attempt: ProvincialAttempt,
  playerScore: number,
  knownOnly = false,
) {
  const playerRank = rankAgainst(attempt.competitorScores, playerScore);
  const nearby = rankedNamedProvincialResults(attempt, playerScore)
    .filter((result) => !knownOnly || result.knownAtExam)
    .sort(
      (a, b) =>
        Math.abs(a.rank - playerRank) - Math.abs(b.rank - playerRank),
    )
    .slice(0, 3);
  if (!nearby.length) return null;
  return `${knownOnly ? "熟悉的名字" : "同榜选手"}：${nearby
    .map(
      (result) =>
        `${result.name} ${formatCompetitionPoints(result.score)}/${PROVINCIAL_MAX_SCORE}，全省${result.tied ? "并列" : ""}第${result.rank}名`,
    )
    .join("；")}。`;
}

function nationalLabProfile(stats: PlayerStats, week: number, luck: number) {
  return {
    practical: (["module1", "module2", "module3", "module4"] as const).map(key =>
      (0.85 * experimentAbilityFromMastery(stats.experimentModules[key]) +
       0.15 * experimentAbilityFromMastery(stats.experiment)) * familiarity(stats.lastPractice?.[key], week, stats.practiceRust?.[key])),
    labKnowledge: [stats.module1, stats.module2, stats.module2, (stats.module1 + stats.module4) / 2]
      .map(examAbilityFromMastery),
    luck,
  };
}

function simulateNationalExam(
  stats: PlayerStats,
  seed: string,
  week: number,
  attemptNumber: 1 | 2,
  luck = 0,
  namedRivals: NamedExamRivalContext[] = [],
  provincialAttempt?: ProvincialAttempt,
): NationalAttempt {
  // 国赛每届约 600 人；人数会小幅波动，但奖牌名额按核实后的固定口径划分。
  const participants = nationalParticipantCount(
    hashSeed(`${seed}-national-size-${week}`),
  );
  const paper = drawPaper(label => competitionDraw(hashSeed(`${seed}-national-blueprint-${week}-${label}`)), true);
  const subjects = (["module1", "module2", "module3", "module4"] as const).map(key =>
    examAbilityFromMastery(stats[key]) + extraReading(paper, supplementaryExamBonus(stats.supplementaryBookStudy, key)));
  const moduleAverage = subjects.reduce((s, v) => s + v, 0) / 4;
  const theoryQuestionLoad = paper.load;
  const drawFor = (key: string) => (label: string) =>
    competitionDraw(hashSeed(`${seed}-national-${key}-${label}`));
  const labProfile = nationalLabProfile(stats, week, luck);
  const player = scoreNationalEntrant({
    composure: playerComposure(stats, seed, week, "national", true),
    habits: character(seed, stats.temperament).haste,
    subjects, knowledge: moduleAverage, reasoning: stats.reasoning, speed: stats.problemSpeed,
    san: stats.san, mindset: stats.mindset, mental: stats.mental, neglectWeeks: stats.competitionNeglectWeeks,
    ...labProfile,
  }, theoryQuestionLoad, drawFor(`player-${week}`), paper);
  const { theoryRaw, literatureRaw, foundationRaw } = player;
  const experimentScores = Object.values(experimentModuleLabels)
    .map((name, i) => ({ name, score: player.labs[i] }));
  const provincialQualifiers = new Set(
    (provincialAttempt ? rankedNamedProvincialResults(provincialAttempt) : [])
      .filter((result) => result.enteredTeam)
      .map((result) => result.rivalId),
  );
  const eligibleNamedRivals = namedRivals.filter(
    ({ rival, retiredWeek }) =>
      (retiredWeek === undefined || retiredWeek > week) &&
      (rival.scope === "national" || provincialQualifiers.has(rival.id)),
  ).sort((a, b) => a.rival.id.localeCompare(b.rival.id));
  const anonymousCount = Math.max(0, participants - 1 - eligibleNamedRivals.length);
  const named: Pick<NamedNationalResult, "rivalId" | "name" | "school" | "theoryRaw" | "knownAtExam">[] = [];
  const competitorField: NationalFieldEntry[] = Array.from({ length: participants - 1 }, (_, index) => {
    const context = eligibleNamedRivals[index - anonymousCount];
    const id = context ? `named-${context.rival.id}` : `field-${week}-${index}`;
    const level = context ? rivalSnapshot(context.rival, seed, week, context.retiredWeek, context.career).level : undefined;
    const profile = nationalOpponent(drawFor(`profile-${id}`), level, context
      ? context.rival.gradeRelation === (attemptNumber === 1 ? "同届" : "下届") : undefined);
    if (context && profile.subjects) {
      profile.subjects[Number(context.rival.specialty.slice(-1)) - 1] += 9;
      applyCareerTraining(profile, context.career);
      profile.composure = rivalComposure(context.rival, seed, week, context.career);
    }
    const candidate = scoreNationalEntrant(profile, theoryQuestionLoad, drawFor(`paper-${week}-${id}`), paper);
    if (context) named.push({
      rivalId: context.rival.id, name: context.name, school: context.rival.school,
      theoryRaw: candidate.theoryRaw, knownAtExam: context.knownAtExam,
    });
    return { index, rivalId: context?.rival.id, theoryRaw: candidate.theoryRaw, experimentRaw: candidate.experimentRaw };
  });
  return {
    attemptNumber,
    theoryWeek: week,
    paper,
    participants,
    ...rankNationalField(competitorField, theoryRaw, experimentScores, named),
    literatureRaw,
    foundationRaw,
    experimentScores,
    slippedStation: experimentScores.find((_, i) => player.slips[i] > 2)?.name,
    labProfile,
    competitorField,
    sanAtExam: stats.san,
  };
}

function settleNationalLab(attempt: NationalAttempt, stats: PlayerStats, seed: string, absent: boolean): NationalAttempt {
  if (!attempt.qualifiedForExperiment || (!absent && (attempt.experimentAbsent || attempt.sanAtExperiment != null))) return attempt;
  const field = attempt.competitorField;
  if (absent) {
    const others = field?.length && rankNationalField(field, attempt.theoryRaw, [], attempt.namedResults, true);
    return {
      ...attempt,
      ...(others ? { competitorFinal: others.competitorFinal, namedResults: others.namedResults } : {}),
      experimentAbsent: true, finalRank: null, experimentScores: [], experimentT: 0, finalScore: 0,
      experimentRank: undefined, sanAtExperiment: undefined, slippedStation: undefined, medal: "未参评",
    };
  }
  // Pre-update saves do not identify the original training profile and luck.
  // Preserve the marks they rolled rather than inventing new candidates.
  if (!field?.length || !attempt.labProfile) return attempt;
  const week = attempt.theoryWeek;
  const day = scoreNationalLabs({
    ...attempt.labProfile, san: stats.san, mindset: stats.mindset, mental: stats.mental,
  }, label => competitionDraw(hashSeed(`${seed}-national-player-${week}-${label}`)));
  const experimentScores = Object.values(experimentModuleLabels).map((name, i) => ({ name, score: day.labs[i] }));
  return {
    ...attempt, ...rankNationalField(field, attempt.theoryRaw, experimentScores, attempt.namedResults),
    experimentScores, sanAtExperiment: stats.san,
    slippedStation: experimentScores.find((_, i) => day.slips[i] > 2)?.name,
  };
}

// Rival levels use the league ability scale. Invert the same transfer curve
// before scoring a classroom paper, where the inputs are textbook mastery.
function mockMastery(level: number) {
  let low = 0, high = 100;
  for (let i = 0; i < 12; i++) {
    const mid = (low + high) / 2;
    if (leagueAbilityFromMastery(mid) < level) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function fractionAhead({ rank, participants }: AssessmentRecap) {
  return participants > 1 ? (rank - 1) / (participants - 1) : 0.5;
}

function generateAssessmentRecap(
  assessment: NonNullable<WeekPhase["fixed"][number]["assessment"]>,
  stats: PlayerStats,
  seed: string,
  week: number,
  provincialAttempt?: ProvincialAttempt,
  nationalAttempt?: NationalAttempt,
  nationalStage?: "theory" | "experiment",
  school: SchoolCohort | number = 0.58,
  schoolParticipants = 680,
  activeSchoolTeamSize = 12,
  mockRivals: NamedExamRivalContext[] = [],
  season: 1 | 2 = week > 52 ? 2 : 1,
  campQualifiers = new Set<string>(),
  nationalWeek = week,
): AssessmentRecap {
  if (nationalAttempt && nationalStage === "theory") {
    return {
      id: assessment.id,
      title: assessment.title,
      type: "competition",
      subjects: [
        {
          name: "文献阅读（90%）",
          score: nationalAttempt.literatureRaw ?? nationalAttempt.theoryRaw,
          note: nationalAttempt.literatureRaw === undefined ? "旧记录未保存分项，本栏显示理论总得分率" : "原始分项成绩，合成时占理论的90%",
        },
        {
          name: "基础综合（10%）",
          score: nationalAttempt.foundationRaw ?? nationalAttempt.theoryRaw,
          note: nationalAttempt.foundationRaw === undefined ? "旧记录未保存分项，本栏显示理论总得分率" : "原始分项成绩，合成时占理论的10%",
        },
      ],
      rank: nationalAttempt.theoryRank,
      participants: nationalAttempt.participants,
      lowRegularPenalty: false,
      nationalAttempt,
      nationalStage,
    };
  }
  if (nationalAttempt && nationalStage === "experiment") {
    return {
      id: assessment.id,
      title: assessment.title,
      type: "competition",
      subjects: nationalAttempt.experimentScores.map((item) => ({
        name: item.name,
        score: item.score,
        note: "实验操作、记录与解释综合",
      })),
      rank: nationalAttempt.finalRank ?? nationalAttempt.theoryRank,
      participants: 240,
      lowRegularPenalty: false,
      nationalAttempt,
      nationalStage,
    };
  }
  if (provincialAttempt) {
    return {
      id: assessment.id,
      title: assessment.title,
      type: assessment.type,
      subjects: provincialAttempt.breakdown.map((section) => ({
        name: section.name,
        score: section.score,
        maxScore: section.maxScore,
        note: leagueSectionNote(section),
      })),
      rank: Math.round(
        (provincialAttempt.estimateRankLow +
          provincialAttempt.estimateRankHigh) /
          2,
      ),
      participants: provincialAttempt.participants,
      lowRegularPenalty: false,
      provincialAttempt,
    };
  }
  if (assessment.type === "school") {
    const coverage = regularCoverage(stats, week);
    const { subjects: subjectScores, totalScore, rank, participants } = schoolExam({
      assessment, week, coverage, study: stats.schoolStudy, san: stats.san,
      ...(typeof school === "number" ? { schoolStrength: school, participants: schoolParticipants } : { cohort: school }),
      biology: (stats.module1 + stats.module2 + stats.module3 + stats.module4) / 4,
      composure: playerComposure(stats, seed, week, assessment.id, false, true),
      draw: key => competitionDraw(hashSeed(seed + "-school:" + key)),
    });
    return {
      id: assessment.id,
      title: assessment.title,
      type: "school",
      subjects: subjectScores,
      rank,
      participants,
      lowRegularPenalty: coverage < 0.58,
      totalScore,
      maxScore: 750,
      regularCoverage: round1(coverage * 100),
      projectedGaokao: projectedGaokaoScore(stats, week),
    };
  }
  const competitionDifficultyAdjustment =
    /国庆模考|寒假第.+次模考/.test(assessment.title)
      ? -2
      : assessment.title === "竞赛队阶段小测"
        ? 2
        : 0;
  const camp = assessment.id.startsWith("national-camp-mock-");
  const isNationalTheoryMock = camp && assessment.subjects.includes("基础综合");
  const isProvincialMock = /省赛冲刺机构模考|历年联赛真题测试/.test(assessment.title);
  const mockPaper = isProvincialMock || isNationalTheoryMock
    ? drawPaper(label => competitionDraw(hashSeed(`${seed}-mock-blueprint-${assessment.id}-${week}-${label}`)), isNationalTheoryMock)
    : undefined;
  function mockSection(name: string, score: number) {
    const note = score >= 80 ? "稳定优势" : score >= 65 ? "基本达到预期"
      : score >= 50 ? "存在明显漏洞" : "需要优先复盘";
    return { name, score, note };
  }
  function campTheory(person: Parameters<typeof scoreNationalTheory>[0], key: string, paper: ExamPaper) {
    // The two passages share the paper, reading habits and exam-day form. Only passage fit varies.
    const draw = (label: string) => competitionDraw(hashSeed(`${key}-${assessment.id}-${week}-${label}`));
    const first = scoreNationalTheory(person, paper.load, draw, paper);
    return assessment.subjects.map((subject, index) => {
      if (subject === "基础综合") return mockSection(subject, competitionDisplayPoints(first.foundationRaw));
      const reading = index === 0 ? first : scoreNationalTheory(person, paper.load,
        label => draw(label === "reading-fit" ? `${label}-${index}` : label), paper);
      return mockSection(subject, competitionDisplayPoints(reading.literatureRaw));
    });
  }
  function mockAverage(scores: { name: string; score: number }[]) {
    if (!isNationalTheoryMock || !mockPaper) return scores.reduce((sum, row) => sum + row.score, 0) / scores.length;
    // Weight the displayed 0.2-point units so both sides of a tie round identically.
    const passageWeight = mockPaper.reading / (scores.length - 1);
    const basisWeight = 100 - mockPaper.reading;
    const units = scores.reduce((sum, row) => sum + Math.round(row.score * 5) *
      (row.name === "基础综合" ? basisWeight : passageWeight), 0);
    return Math.round(units / 100) / 5;
  }
  function scorePaper(stats: Pick<PlayerStats, "module1" | "module2" | "module3" | "module4" |
    "practiceRust" | "lastPractice" | "temperament" | "examMemory" | "experimentModules" | "experiment" | "san" | "mindset" | "mental" | "reasoning" | "problemSpeed">, key: string, opponentForm = 0) {
    const competitionModuleAverage =
      (stats.module1 + stats.module2 + stats.module3 + stats.module4) / 4;
    const alignment = mockPaper ? topicFit(mockPaper, [stats.module1, stats.module2, stats.module3, stats.module4]) : 0;
    const nerves = key === seed ? playerComposure(stats, seed, week, assessment.id, false) : opponentForm;
    const pace = mockPaper ? readingStyle(mockPaper, stats.problemSpeed, stats.reasoning, character(key, stats.temperament).haste) : 0;
    return assessment.subjects.map((subject, index) => {
      let ability = stats.reasoning;
      const book = textbooks.find((item) => item.discipline === subject);
      if (book) ability = stats[book.module];
      else if (subject === "第一模块") ability = stats.module1;
      else if (subject === "第二模块") ability = stats.module2;
      else if (subject === "第三模块") ability = stats.module3;
      else if (subject === "第四模块") ability = stats.module4;
      else if (subject.includes("文献阅读")) {
        ability = stats.reasoning * 0.45 + competitionModuleAverage * 0.55;
      } else if (subject === "基础综合") {
        ability = competitionModuleAverage;
      }
      if (subject.includes("实验")) {
        const station = subject.includes("生物化学") ? "module1" : subject.includes("植物") ? "module2"
          : subject.includes("动物") ? "module3" : "module4";
        ability = (stats.experimentModules[station] * 0.7 + stats.experiment * 0.3) *
          familiarity(stats.lastPractice?.[station], week, stats.practiceRust?.[station]);
      }
      const noise =
        (seededUnit(`${key}-${assessment.id}-${week}-${subject}-${index}`) * 2 - 1) * 10;
      const score = competitionDisplayPoints(scoreCompetitionAssessment({
        ability,
        reasoning: stats.reasoning,
        problemSpeed: stats.problemSpeed,
        san: stats.san,
        mindset: stats.mindset,
        mental: stats.mental,
        noise: noise + alignment * 0.65 + nerves + pace,
        difficultyAdjustment: competitionDifficultyAdjustment,
        usesSpeed: !subject.includes("实验"),
      }));
      return mockSection(subject, score);
    });
  }
  function playerScores() {
    if (!isNationalTheoryMock || !mockPaper) return scorePaper(stats, seed);
    const subjects = (["module1", "module2", "module3", "module4"] as const).map(module =>
      examAbilityFromMastery(stats[module]) + extraReading(mockPaper, supplementaryExamBonus(stats.supplementaryBookStudy, module)));
    return campTheory({
      subjects, knowledge: subjects.reduce((sum, value) => sum + value, 0) / subjects.length,
      reasoning: stats.reasoning, speed: stats.problemSpeed, habits: character(seed, stats.temperament).haste,
      composure: playerComposure(stats, seed, week, assessment.id, false),
      san: stats.san, mindset: stats.mindset, mental: stats.mental, neglectWeeks: stats.competitionNeglectWeeks, luck: 0,
    }, seed, mockPaper);
  }
  const subjectScores = playerScores();
  const average = mockAverage(subjectScores);
  const isInstitutionAssessment = /机构|南辰|圆阶|外培/.test(assessment.title);
  // An institution recruits a class per term, not a fresh class per paper.
  const institution = assessment.title.match(/南辰|圆阶/)?.[0] ?? "";
  const cohortKey = assessment.id.replace(/-\d+$/, "") + "-" + season + institution;
  const groupRoll = competitionDraw(hashSeed(`${seed}-${cohortKey}-group`));
  const sizeRoll = competitionDraw(hashSeed(`${seed}-${cohortKey}-seats`));
  const small = groupRoll < (cohortKey.startsWith("provincial-sprint") ? 0.3 : 0.45);
  const participants = isInstitutionAssessment
    ? small ? 30 + Math.floor(sizeRoll * 16) : 101 + Math.floor(sizeRoll * 80)
    : activeSchoolTeamSize === 1 ? 1 : Math.max(2, activeSchoolTeamSize);
  const paperScore = (mean: number) => competitionDisplayPoints(mean * (isProvincialMock ? PROVINCIAL_MAX_SCORE / 100 : 1));
  const mockTotal = paperScore(average);
  const named = mockRivals.filter(({ rival, retiredWeek }) => {
    if (retiredWeek !== undefined && retiredWeek <= week) return false;
    if (camp) return campQualifiers.has(rival.id);
    if (!gradeEligibleForProvincial(rival, season)) return false;
    return rival.scope.startsWith("school-") || (isInstitutionAssessment &&
      competitionDraw(hashSeed(`${seed}-institution-${rival.id}-${cohortKey}`)) < 0.35);
  }).sort((a, b) => a.rival.id.localeCompare(b.rival.id));
  const mockField = Array.from({ length: participants - 1 }, (_, i) => {
    const rival = named[i]?.rival;
    const key = `${seed}-mock-${rival?.id ?? cohortKey + "-guest-" + (i - named.length)}`;
    const draw = (label: string) => competitionDraw(hashSeed(`${key}-${label}`));
    const talent = draw("aptitude");
    const career = named[i]?.career;
    const level = rival ? rivalSnapshot(rival, seed, week, named[i].retiredWeek, career).level : undefined;
    const id = rival ? `named-${rival.id}` : `field-${nationalWeek}-${i - named.length}`;
    const profile = camp ? nationalOpponent(
      label => competitionDraw(hashSeed(`${seed}-national-profile-${id}-${label}`)), level,
      rival ? rival.gradeRelation === (season === 1 ? "同届" : "下届") : undefined,
    ) : null;
    if (profile?.subjects && rival && isNationalTheoryMock) {
      profile.subjects[Number(rival.specialty.slice(-1)) - 1] += 9;
    }
    if (profile) applyCareerTraining(profile, career);
    const weeksLeft = Math.max(0, nationalWeek - week);
    if (profile && isNationalTheoryMock && mockPaper) {
      const scores = campTheory({
        ...profile, knowledge: clamp(profile.knowledge - weeksLeft * 0.45 * 1.1),
        reasoning: clamp(profile.reasoning - weeksLeft * 0.9), speed: clamp(profile.speed - weeksLeft * 0.5),
        composure: rival ? rivalComposure(rival, seed, week, career) * 0.4 : 0,
      }, key, mockPaper);
      const score = paperScore(mockAverage(scores));
      return rival ? { score, rivalId: rival.id } : { score };
    }
    const base = profile ? profile.knowledge / 1.1 - weeksLeft * 0.45
      : mockMastery(level ?? 12 + 34 * talent + Math.min(48, week * (0.45 + 0.25 * talent)));
    const moduleScore = (m: Rival["specialty"]) =>
      clamp(base + (career?.moduleDelta[m] ?? 0) + (rival?.specialty === m ? 8 : 0) + 14 * (draw(m) - 0.5));
    const general = clamp((career?.experimentDelta ?? 0) + 0.75 * base + draw("lab") * 22);
    const lab = (m: number) => clamp(profile
      ? profile.practical[m - 1] / 1.02 - weeksLeft * (1.5 + draw("training") * 1.8)
      : general + 20 * (draw("lab-" + m) - 0.5));
    const experimentModules = { module1: lab(1), module2: lab(2), module3: lab(3), module4: lab(4) };
    const experiment = profile ? Object.values(experimentModules).reduce((s, v) => s + v, 0) / 4 : general;
    const scores = scorePaper({
      module1: moduleScore("module1"), module2: moduleScore("module2"),
      module3: moduleScore("module3"), module4: moduleScore("module4"),
      experiment, experimentModules,
      reasoning: profile ? clamp(profile.reasoning - weeksLeft * 0.9) : clamp(base * 0.85 + 20 * draw("reasoning")),
      problemSpeed: profile ? clamp(profile.speed - weeksLeft * 0.5) : clamp(base + 24 * draw("speed")),
      san: 38 + 54 * draw("san-" + week), mindset: 45 + 45 * draw("mindset"),
    }, key, rival ? rivalComposure(rival, seed, week, career) * 0.4 : 0);
    const score = paperScore(mockAverage(scores));
    return rival ? { score, rivalId: rival.id } : { score };
  });
  const rank = 1 + mockField.filter(row => row.score > mockTotal).length;
  return {
    id: assessment.id,
    title: assessment.title,
    type: assessment.type,
    subjects: subjectScores,
    rank,
    participants,
    lowRegularPenalty: false,
    mockField,
    mockPaper,
    mockRate: competitionDisplayPoints(average),
    ...(isProvincialMock
      ? {
          totalScore: mockTotal,
          maxScore: PROVINCIAL_MAX_SCORE,
        }
      : {}),
  };
}

type PlayerStats = {
  module1: number;
  module2: number;
  module3: number;
  module4: number;
  reasoning: number;
  problemSpeed: number;
  experiment: number;
  experimentUnlocked: boolean;
  experimentModules: Record<
    "module1" | "module2" | "module3" | "module4",
    number
  >;
  social: number;
  mindset: number;
  mental?: MentalDevelopment;
  examMemory?: ExamMemory;
  schoolStudy?: SchoolStudy;
  countyMethod?: CountyMethod;
  lastPractice?: Partial<Record<keyof typeof experimentModuleLabels, number>>;
  practiceRust?: Partial<Record<keyof typeof experimentModuleLabels, number>>;
  temperament?: Temperament;
  academics: number;
  san: number;
  pocketMoney: number;
  coachFavor: number;
  peerFavor: number;
  familySupport: number;
  familyBond: number;
  earplugsUntil?: number;
  regularNeglectWeeks: number;
  competitionNeglectWeeks: number;
  slackDependence: number;
  bookStudy: Record<string, BookStudyState>;
  supplementaryBookStudy: Record<string, SupplementaryBookState>;
};

type BookStudyState = {
  spacedChecks?: number;
  course: number;
  notes: number;
  practice: number;
  retention: number;
  lectureSessions: number;
  lastStudiedWeek: number;
};

type RunningPlan = {
  mode: "once" | "maintain";
  start: number;
  label: string;
  ids: string[];
  before: PlayerStats;
};

type WeekRecord = {
  week: number;
  repeatIds?: string[];
  changedContact?: string;
  findStory?: TreasureMemory;
  findStoryRead?: boolean;
  headline: string;
  changes: Array<{ label: string; value: number }>;
  efficiency: number;
  fluctuation: number;
  sanBefore?: number;
  sanAfter?: number;
  fixedActions?: Array<{ title: string; cost: number }>;
  chosenActions?: Array<{ title: string; count: number; cost: number }>;
  moments?: WeekMoment[];
};

type WeekMoment = {
  kind: "opening" | "event" | "assessment" | "absence";
  schoolScores?: Record<string, number>;
  schoolStanding?: SchoolStanding;
  assessmentType?: "school" | "competition";
  title: string;
  choice?: string;
  result?: string;
  effects?: GameEffect;
};

function schoolResultLine(standing: SchoolStanding) {
  return `${formatNumber(schoolDisplayPoints(standing.totalScore))} 分 · ${schoolRankText(standing)}`;
}

function journalHeadline(record: WeekRecord) {
  const exam = record.moments?.find(moment => moment.schoolStanding);
  if (!exam?.schoolStanding) return record.headline;
  return `${exam.title} · ${schoolResultLine(exam.schoolStanding)}`;
}

function leagueSectionNote(section: ProvincialAttempt["breakdown"][number]) {
  const partial = section.three === undefined ? "" : ` · 对三项 ${section.three} · 对两项 ${section.two}`;
  return `全对 ${section.correct}/${section.total}${partial} · 得分率 ${formatNumber(section.rate)}%`;
}

type AssessmentRecap = {
  id: string;
  title: string;
  type: "school" | "competition";
  subjects: Array<{
    name: string;
    score: number;
    maxScore?: number;
    note: string;
  }>;
  rank: number;
  participants: number;
  lowRegularPenalty: boolean;
  totalScore?: number;
  maxScore?: number;
  mockField?: { score: number; rivalId?: string }[];
  mockRate?: number;
  mockPaper?: ExamPaper;
  regularCoverage?: number;
  projectedGaokao?: number;
  provincialAttempt?: ProvincialAttempt;
  nationalAttempt?: NationalAttempt;
  nationalStage?: "theory" | "experiment";
  conditionNote?: string;
};

type ProvincialAttempt = {
  atList?: StandingsSnapshot;
  attemptNumber: 1 | 2;
  paper?: ExamPaper;
  response?: "quiet" | "freeze";
  examWeek: number;
  masteryAtExam?: number;
  maxModuleAtExam?: number;
  maxScore: number;
  rawScore: number;
  estimateLow: number;
  estimateHigh: number;
  estimateRankLow: number;
  estimateRankHigh: number;
  draftScore: number;
  draftRank: number;
  appealDelta: number;
  appealReview?: { question: number; accepted: boolean; gains: number[] };
  participants: number;
  firstPrizeEnd: number;
  secondPrizeEnd: number;
  thirdPrizeEnd: number;
  teamPlaces: number;
  competitionStrength: number;
  seriousFieldSize?: number;
  competitorScores: number[];
  namedResults: NamedProvincialResult[];
  difficultyBreakdown?: Array<{ name: string; total: number; full: number; units: number }>;
  breakdown: Array<{
    name: string;
    score: number;
    maxScore: number;
    rate: number;
    correct: number;
    three?: number;
    two?: number;
    total: number;
  }>;
  finalScore?: number;
  finalRank?: number;
  enteredTeam?: boolean;
  finalAward?: string;
};

function normalizeProvincialAttemptScoreScale(
  attempt: ProvincialAttempt,
): ProvincialAttempt {
  if (attempt.maxScore === PROVINCIAL_MAX_SCORE) {
    return {
      ...attempt,
      rawScore: clampExamScore(attempt.rawScore, PROVINCIAL_MAX_SCORE),
      estimateLow: clampExamScore(attempt.estimateLow, PROVINCIAL_MAX_SCORE),
      estimateHigh: clampExamScore(attempt.estimateHigh, PROVINCIAL_MAX_SCORE),
      draftScore: clampExamScore(attempt.draftScore, PROVINCIAL_MAX_SCORE),
      finalScore:
        typeof attempt.finalScore === "number"
          ? clampExamScore(attempt.finalScore, PROVINCIAL_MAX_SCORE)
          : undefined,
      competitorScores: attempt.competitorScores.map((score) =>
        clampExamScore(score, PROVINCIAL_MAX_SCORE),
      ),
      namedResults: (attempt.namedResults ?? []).map((result) => ({
        ...result,
        score: clampExamScore(result.score, PROVINCIAL_MAX_SCORE),
      })),
    };
  }
  const scale = PROVINCIAL_MAX_SCORE / 100;
  const convert = (value: number | undefined) =>
    typeof value === "number" ? round1(value * scale) : value;
  return {
    ...attempt,
    maxScore: PROVINCIAL_MAX_SCORE,
    rawScore: convert(attempt.rawScore) ?? 0,
    estimateLow: convert(attempt.estimateLow) ?? 0,
    estimateHigh: convert(attempt.estimateHigh) ?? 0,
    draftScore: convert(attempt.draftScore) ?? 0,
    appealDelta: convert(attempt.appealDelta) ?? 0,
    finalScore: convert(attempt.finalScore),
    competitorScores: attempt.competitorScores.map(
      (score) => convert(score) ?? 0,
    ),
    namedResults: (attempt.namedResults ?? []).map((result) => ({
      ...result,
      score: convert(result.score) ?? 0,
    })),
    breakdown: attempt.breakdown.map((section) => ({
      ...section,
      score: section.correct * PROVINCIAL_POINTS_PER_QUESTION,
      maxScore: section.total * PROVINCIAL_POINTS_PER_QUESTION,
      rate:
        section.rate ??
        round1((section.correct / Math.max(1, section.total)) * 100),
    })),
  };
}

type NationalAttempt = {
  atAward?: StandingsSnapshot;
  attemptNumber: 1 | 2;
  paper?: ExamPaper;
  theoryWeek: number;
  slippedStation?: string;
  participants: number;
  theoryRaw: number;
  literatureRaw?: number;
  foundationRaw?: number;
  theoryT: number;
  theoryRank: number;
  competitorTheory?: number[];
  qualifiedForExperiment: boolean;
  experimentAbsent?: boolean;
  labProfile?: ReturnType<typeof nationalLabProfile>;
  sanAtExperiment?: number;
  experimentScores: Array<{ name: string; score: number }>;
  experimentT: number;
  finalScore: number;
  finalRank: number | null;
  competitorFinal?: number[];
  competitorField?: NationalFieldEntry[];
  rankingApproximate?: boolean;
  medal: NationalMedal | "未参评";
  experimentRank?: number;
  sanAtExam?: number;
  namedResults: NamedNationalResult[];
};

type DisplayEffectKey =
  | "module1"
  | "module2"
  | "module3"
  | "module4"
  | "reasoning"
  | "problemSpeed"
  | "experiment"
  | "social"
  | "mindset"
  | "academics"
  | "san"
  | "coachFavor"
  | "peerFavor"
  | "familySupport"
  | "familyBond"
  | "pocketMoney";

const effectLabels: Array<[DisplayEffectKey, string]> = [
  ["module1", "第一模块"],
  ["module2", "第二模块"],
  ["module3", "第三模块"],
  ["module4", "第四模块"],
  ["reasoning", "思辨"],
  ["problemSpeed", "做题速率"],
  ["experiment", "实验"],
  ["social", "社交"],
  ["mindset", "心态"],
  ["academics", "常规"],
  ["san", "SAN"],
  ["coachFavor", "教练好感"],
  ["peerFavor", "同学好感"],
  ["familySupport", "竞赛支持"],
  ["familyBond", "亲子关系"],
  ["pocketMoney", "零花钱"],
];

function applyEffects(stats: PlayerStats, effects: GameEffect, pressureAlreadyAdjusted = false) {
  const next = { ...stats };
  effectLabels.forEach(([key]) => {
    let amount = effects[key];
    if (typeof amount !== "number") return;
    if (key === "san" && amount < 0 && !pressureAlreadyAdjusted) {
      amount *= stressCostMultiplier(stats.mindset, stats.mental);
    }
    if (key === "mindset" && amount > 0) amount *= Math.min(1, (100 - next.mindset) / 32);
    if (key === "reasoning" && amount > 0) {
      const current = next.reasoning;
      amount *=
        current < 45 ? 0.38 : current < 65 ? 0.25 : current < 80 ? 0.13 : 0.05;
    }
    if (key === "problemSpeed" && amount > 0) {
      const current = next.problemSpeed;
      // At high speed a full week of drills should still matter more than one
      // review, but the remaining room for improvement gets progressively smaller.
      const rate = 0.72 / (1 + Math.pow(Math.max(0, current - 39) / 16.8, 3.25)) * Math.min(1, (100 - current) / 24);
      next.problemSpeed = clamp(current + amount * rate);
      return;
    }
    if (key === "experiment") {
      if (!stats.experimentUnlocked || !amount) return;
      const labs = { ...stats.experimentModules };
      for (const id of Object.keys(labs) as Array<keyof typeof labs>) {
        const value = labs[id];
        labs[id] = amount < 0 ? clamp(value + amount) : advanceMastery(value, amount, "lab");
      }
      next.experimentModules = labs;
      const mean = Object.values(labs).reduce((s, value) => s + value, 0) / 4;
      // Some legacy saves have a higher general mark from event-only rewards.
      next.experiment = amount < 0 ? mean : Math.max(stats.experiment, mean);
      return;
    }
    if (key === "pocketMoney") {
      next.pocketMoney = round1(Math.max(0, next.pocketMoney + amount));
      return;
    }
    if (key === "academics") {
      next.academics = round1(clamp(next.academics + amount, 0, 750));
      return;
    }
    if (key === "coachFavor") {
      next.coachFavor = round1(clamp(next.coachFavor + amount, -100, 100));
      return;
    }
    if (key in next && typeof next[key as keyof PlayerStats] === "number") {
      next[key] = round1(clamp(next[key] + amount));
    }
  });
  return next;
}

function slackProjection(stats: PlayerStats | null, scheduledSlack: number) {
  const dependenceLevel = (stats?.slackDependence ?? 0) + scheduledSlack;
  return {
    cost: Math.min(4, 1 + Math.floor(dependenceLevel / 3)),
    san: round1(Math.max(2.5, 7 - dependenceLevel * 0.55)),
    mindset: round1(-1 - dependenceLevel * 0.12),
  };
}

function actualEffectChanges(before: PlayerStats, after: PlayerStats): GameEffect {
  const changes: GameEffect = {};
  effectLabels.forEach(([key]) => {
    const oldValue = before[key as keyof PlayerStats];
    const newValue = after[key as keyof PlayerStats];
    if (typeof oldValue === "number" && typeof newValue === "number" && oldValue !== newValue) {
      changes[key] = round1(newValue - oldValue);
    }
  });
  return changes;
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function formatNumber(value: number) {
  const rounded = round1(value);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatCompetitionPoints(value: number, maximum?: number) {
  return formatNumber(competitionDisplayPoints(value, maximum));
}

function regularUnlockedScore(week: number) {
  if (week <= 8) return round1(300 + (week - 1) * 2.5);
  if (week <= 52) return round1(317.5 + (week - 8) * 4.4);
  if (week <= 104) return round1(511.1 + (week - 52) * 2.65);
  return round1(Math.min(750, 648.9 + (week - 104) * 1.95));
}

function regularCoverage(stats: PlayerStats, week: number) {
  return clamp(stats.academics / regularUnlockedScore(week), 0, 1.08);
}

function projectedGaokaoScore(stats: PlayerStats, week: number) {
  const coverage = regularCoverage(stats, week);
  const unlocked = regularUnlockedScore(week);
  const accumulatedRatio = stats.academics / 750;
  return round1(
    clamp(
      285 +
        accumulatedRatio * 310 +
        coverage * 45 +
        Math.min(22, unlocked / 34),
      280,
      650,
    ),
  );
}

type RivalRelationship = DeepRelationship;

function privateContactBlocked(action: WeeklyAction, relationships?: Record<string, RivalRelationship>) {
  return action.id.startsWith("rival-study-") &&
    Boolean(relationships?.[action.id.slice("rival-study-".length)]?.friendshipBoundary);
}

type RetirementStage =
  | "before-school"
  | "early-study"
  | "first-loss"
  | "second-team"
  | "after-medal"
  | "second-failure"
  | "mid-course";

type RetirementFlow = {
  stage: RetirementStage;
  step: 0 | 1 | 2;
  resumeWeek?: number;
  initiatedBy?: "self" | "family" | "coach" | "eligibility";
  familyKey?: KeepsakeFamilyKey;
};

function secondExitDue(tags: readonly string[]) {
  return tags.includes("第2次省赛-最终名单确认") && !tags.includes("第2次省赛-进入省队") && !tags.includes("已退赛");
}

function secondStandingsMessage(event?: GameEvent | null) {
  return event?.id.startsWith("rival-career-league-2-") ?? false;
}

function eligibilityExit(week: number): RetirementFlow {
  return { stage: "second-failure", step: 0, resumeWeek: week, initiatedBy: "eligibility" };
}

function WeekReviewTitle({ pendingWeekReview, san }: {
  pendingWeekReview: Pick<WeekRecord, "week" | "headline">;
  san: number;
}) {
  return (
    <aside className="week-review-title">
      <p className="kicker">WEEK {String(pendingWeekReview.week).padStart(2, "0")} · REVIEW</p>
      <h1>{pendingWeekReview.headline}</h1>
      <div className="week-review-san">
        <span>结算后 SAN</span>
        <strong>{formatNumber(san)}</strong>
      </div>
    </aside>
  );
}

type EventResultNotice = {
  illustration?: Illustration;
  title: string;
  choice: string;
  result: string;
  motion?: StoryMotion;
  fadeIn?: boolean; // Compatibility with existing saves.
  effects?: GameEffect;
  nextAction?:
    | { type: "national-finish" }
    | { type: "health-retirement" }
    | { type: "continue-event"; event: GameEvent }
    | { type: "retirement-finish"; stage: RetirementStage };
};

type SaveSlotInfo = {
  name: string;
  week: number;
  savedAt: string;
  seed: string;
  screen: string;
};

type EndingArchiveRecord = {
  id: string;
  seed: string;
  name: string;
  endingTitle: string;
  futureTitle?: string;
  admission?: string;
  route?: string;
  gaokao?: number;
  nationalRank?: number | null;
  recordedAt: string;
};

type AchievementDefinition = {
  id: string;
  title: string;
  description: string;
  creditedBy?: string;
  category?: string;
  unlockMethod?: string;
};

const achievementDefinitions: AchievementDefinition[] = [
  {
    id: "first-week",
    title: "第一页之后",
    description: "完成了竞赛生涯的第一次正式周结算。",
  },
  {
    id: "book-half",
    title: "书脊开始褪色",
    description: "第一次把一本竞赛教材推进到足以形成知识框架的程度。",
  },
  {
    id: "notes-complete",
    title: "手写的第二本书",
    description: "完成了一本教材的整套笔记。",
  },
  {
    id: "library",
    title: "废墟图书馆",
    description: "愿您找到想要的书。",
  },
  {
    id: "shawshank",
    title: "肖申克的救赎",
    description: "有些鸟儿是关不住的。",
  },
  {
    id: "province-upset",
    title: "考场不认识平均值",
    description: "在能力并不占绝对优势时爆冷进入省队。",
  },
  {
    id: "province-one",
    title: "省一不是终点",
    description: "第一次取得省一等奖。",
  },
  {
    id: "national-lab",
    title: "第二天还有考试",
    description: "通过国赛理论筛选，进入实验考试。",
  },
  {
    id: "training-team",
    title: "五十人的下一站",
    description: "国赛最终排名进入国家集训队范围。",
  },
  {
    id: "national-five",
    title: "名单只剩五行",
    description: "在国家集训队理论与实验选拔后进入最终国家队。",
  },
  {
    id: "international-medal",
    title: "世界赛场的显色反应",
    description: "在国际生物学竞赛中获得奖牌。",
  },
  {
    id: "gaokao-600",
    title: "回班以后，六百分",
    description: "经历竞赛或退赛后，高考总分达到600分。",
  },
  {
    id: "gaokao-650",
    title: "迟到的一轮复习",
    description: "高考总分达到650分。",
  },
  {
    id: "ordinary-strong",
    title: "笔试之后，门真的开了",
    description: "通过普通强基笔试、面试并被高校录取。",
  },
  {
    id: "exceptional-strong",
    title: "奖牌的另一种含义",
    description: "通过竞赛破格强基路线收到录取通知书。",
  },
  {
    id: "recommendation",
    title: "不需要七百五十分的夏天",
    description: "凭国家集训队资格完成高校保送接收。",
  },
  {
    id: "early-return",
    title: "只在实验楼待了一个夏天",
    description: "很早离开竞赛路线，并把常规学习重新接了回来。",
  },
  {
    id: "pause",
    title: "暂停键不是删除键",
    description: "在身心危机中接受休学和治疗安排。",
  },
  {
    id: "withdrawal",
    title: "离开那张排名表",
    description: "离开原有学校轨道，进入非传统教育路径。",
  },
  {
    id: "causal-chain-complete",
    title: "事情后来真的有了后来",
    description: "完整经历任意一条十节点事件因果链。",
  },
  {
    id: "team-photo-memory",
    title: "二十七格里的这一格",
    description: "让那张普通训练日的合影在人员变化后重新连接起旧队员。",
  },
  {
    id: "letter-to-past",
    title: "信封上的日期到了",
    description: "回应过去的自己，或兑现信中那件与竞赛无关的小事。",
  },
  {
    id: "layered-evidence",
    title: "不覆盖旧标签",
    description: "让不完整的口述与重新调查的证据并列保存。",
  },
  {
    id: "relationship-renewed",
    title: "旧路线，新站点",
    description: "与久未联系的人从现在的生活重新认识彼此。",
  },
  ...communityAchievementDefinitions,
  ...campusAchievementDefinitions,
  ...treasureAchievements,
  narcissusAchievement,
  ...traitAchievementDefinitions,
];

// Pre-fix collections used the week when the notification was checked.
// A third-year ⑨ cannot be an exam award. Keep undated or ambiguous old records.
const lastLeagueSettlement = Math.max(...[0, 1].map(i => calendarFor(firstExamYearFor(i), 1).secondExamWeek)) + 1;
function restoredCollection(raw: unknown) {
  const ledger: Record<string, string> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return ledger;
  for (const [id, value] of Object.entries(raw)) {
    if (typeof value !== "string") continue;
    if (id === "baka-nine" && Number(value.split("|")[1]) > lastLeagueSettlement) continue;
    ledger[id] = value;
  }
  return ledger;
}

function restoredEndings(raw: unknown): EndingArchiveRecord[] {
  return Array.isArray(raw) ? raw.filter(item => item && typeof item.id === "string" &&
    typeof item.endingTitle === "string") : [];
}

function achievementMethod(achievement: AchievementDefinition) {
  const methods: Record<string, string> = {
    "first-week": "完成第一次正式周结算。",
    "book-half": "任意一本竞赛教材的课程进度达到40%。",
    "notes-complete": "任意一本教材的笔记完成度达到99%。",
    library: "在SAN低于50时，让全部教材课程进度达到70%。",
    shawshank: "在家长和教练都反对的情况下，坚持完成退赛。",
    "province-upset": "在四模块平均掌握低于65时，正式进入省队。",
    "province-one": "在任意一次联赛正式结果中获得省一等奖。",
    "national-lab": "国赛理论排名进入前240，取得实验考试资格。",
    "training-team": "国赛最终排名进入前50。",
    "national-five": "国家集训队选拔后进入五人国家队。",
    "international-medal": "代表国家队参加国际赛并获得奖牌。",
    "gaokao-600": "高考总分达到600分。",
    "gaokao-650": "高考总分达到650分。",
    "ordinary-strong": "通过普通强基笔试与面试，并被高校录取。",
    "exceptional-strong": "通过竞赛破格强基路线被高校录取。",
    recommendation: "凭国家集训队资格完成高校保送接收。",
    "early-return": "在第16周及以前退赛，并将高三流程推进到二轮复习或更后阶段。",
    pause: "在身心危机结局中接受休学与治疗安排。",
    withdrawal: "触发退学结局，离开原有学校轨道。",
    "causal-chain-complete": "完整解决任意一条十节点事件链。",
    "team-photo-memory": "冲洗并分享训练日合影，让旧队员重新开口联系。",
    "letter-to-past": "拆开写给未来自己的信，并回应过去留下的请求。",
    "layered-evidence": "在标本支线中并列保留口述记忆与重新调查结果。",
    "relationship-renewed": "沿旧公交路线重逢后，选择从彼此的近况重新开始。",
  };
  return (
    achievement.unlockMethod ??
    methods[achievement.id] ??
    communityAchievementUnlockMethods[achievement.id] ??
    "该成就的达成记录需要重新核对。"
  );
}

const shopItems: ShopItem[] = [
  {
    id: "coffee",
    name: "冰美式",
    price: 8,
    category: "补给",
    rarity: "green",
    atlasIndex: 0,
    description: "本周行动点 +1，SAN −1.5。每周限一杯。",
    flavor: "冰没化，杯套先湿透了。",
    consumable: true,
    effects: { san: -1.5 },
    bonusActionPoints: 1,
    effectVisible: true,
  },
  {
    id: "chocolate",
    name: "抽屉里的巧克力",
    price: 14,
    category: "补给",
    rarity: "green",
    atlasIndex: 1,
    description: "立即回复 2 点 SAN。连着吃第二周回 1.5 点，之后每周回 1 点。停一周恢复，每周限一块。",
    flavor: "银纸拆得太响，前桌回头问还有没有。",
    consumable: true,
    effects: { san: 2 },
    effectVisible: true,
  },
  {
    id: "energy-drink",
    name: "蓝色功能饮料",
    price: 10,
    category: "补给",
    rarity: "blue",
    atlasIndex: 2,
    description: "本周自主学习的 SAN 消耗减半，最多省 4 点。结算时才喝，没用上就留着。每周限一罐。",
    flavor: "蓝罐拉环刚掰开，气泡就冒上了手指。",
    consumable: true,
    effectVisible: true,
  },
  {
    id: "mint",
    name: "薄荷糖与荧光笔套装",
    price: 24,
    category: "学习",
    rarity: "green",
    atlasIndex: 3,
    description: "本周学习效率提高 8%，SAN +0.5。每周限用一次。",
    flavor: "三支荧光笔里，黄色那支最先写干。",
    consumable: true,
    effects: { san: 0.5 },
    learningBoost: 0.08,
    effectVisible: true,
  },
  {
    id: "earplugs",
    name: "隔音耳塞",
    price: 22,
    category: "补给",
    rarity: "green",
    atlasIndex: 4,
    description: "从本周起连续 4 周，学习效率的随机波动只升不降。低 SAN 仍会影响效率。",
    flavor: "戴上之后听不清隔壁背书，倒听清了自己的呼吸。",
    consumable: true,
    effectVisible: true,
  },
  {
    id: "hardback-notebook",
    name: "深绿色硬壳笔记本",
    price: 30,
    category: "学习",
    rarity: "green",
    atlasIndex: 5,
    description: "本周学习效率提高 6%。每周限用一次。",
    flavor: "开合太多次，绿封皮的四角已经发白。",
    consumable: true,
    learningBoost: 0.06,
    effectVisible: true,
  },
  {
    id: "plant-seeds",
    name: "一包来历不明的植物种子",
    price: 18,
    category: "特殊",
    rarity: "blue",
    atlasIndex: 7,
    description: "没有即时收益，解锁完整的窗台种植事件链。",
    flavor: "包装只写了“混合花种”，甚至没有注明到底是什么科。",
    consumable: false,
    purchaseTag: "shop:plant-seeds",
  },
  {
    id: "lucky-pen",
    name: "据说很灵的考试笔",
    price: 28,
    category: "玩具",
    rarity: "green",
    atlasIndex: 6,
    description: "没有稳定加成，解锁幸运笔、丢笔和迷信模考事件。",
    flavor: "老板坚称上一位使用者成功进了省队，但拒绝提供姓名。",
    consumable: false,
    purchaseTag: "shop:lucky-pen",
  },
  {
    id: "field-kit",
    name: "廉价野外观察盒",
    price: 55,
    category: "学习",
    rarity: "blue",
    atlasIndex: 41,
    customSpriteIndex: "field-kit",
    description: "解锁校园观察、昆虫、雨夜和临时实验事件。",
    flavor: "附赠的塑料放大镜几乎只能把指纹放大。",
    consumable: false,
    purchaseTag: "shop:field-kit",
  },
  {
    id: "card-game",
    name: "物种分类卡牌",
    price: 38,
    category: "玩具",
    rarity: "white",
    atlasIndex: 9,
    customSpriteIndex: "card-game",
    description: "解锁和队友打牌、争论分类及宿舍社交事件。",
    flavor: "规则写着寓教于乐，实际玩起来主要是在互相质疑分类依据。",
    consumable: false,
    purchaseTag: "shop:card-game",
  },
  {
    id: "slide-box",
    name: "空的装片收纳盒",
    price: 42,
    category: "特殊",
    rarity: "green",
    atlasIndex: 29,
    customSpriteIndex: "slide-box",
    description: "寒假实验启蒙后可触发装片收藏与实验事故事件。",
    flavor: "现在里面什么也没有，但你已经开始想象要放些什么。",
    consumable: false,
    purchaseTag: "shop:slide-box",
  },
  {
    id: "strange-mug",
    name: "长得像烧杯的马克杯",
    price: 32,
    category: "玩具",
    rarity: "white",
    atlasIndex: 0,
    customSpriteIndex: "strange-mug",
    description: "解锁教练误会、实验室禁饮和咖啡溢出事件。",
    flavor: "刻度完全不准，唯一可靠的参数是容量很大。",
    consumable: false,
    purchaseTag: "shop:strange-mug",
  },
  {
    id: "microbe-blindbox",
    name: "微生物盲盒",
    price: 20,
    category: "玩具",
    rarity: "white",
    atlasIndex: 9,
    description: "没有数值效果，只会在抽屉里留下一只造型奇怪的小生物。",
    flavor: "老板说它是原核生物，你觉得这个结论缺少证据。",
    consumable: false,
    purchaseTag: "shop:microbe-blindbox",
  },
  {
    id: "folding-umbrella",
    name: "便利店折叠伞",
    price: 36,
    category: "特殊",
    rarity: "green",
    atlasIndex: 10,
    description: "抵消一次普通淋雨事件，并为雨天同行剧情提供额外选择。",
    flavor: "伞面很小，小到两个人使用时必须认真决定偏向哪边。",
    consumable: false,
    purchaseTag: "shop:folding-umbrella",
  },
  {
    id: "shared-snack",
    name: "双人分享装零食",
    price: 22,
    category: "补给",
    rarity: "blue",
    atlasIndex: 11,
    description: "使用后恢复2点SAN，并小幅增加同学好感；每周最多生效一次。",
    flavor: "包装写着两人份，实际分配从来没有那么公平。",
    consumable: true,
    effects: { san: 2, peerFavor: 0.8 },
    effectVisible: true,
  },
  {
    id: "gift-bag",
    name: "牛皮纸礼袋",
    price: 16,
    category: "特殊",
    rarity: "green",
    atlasIndex: 12,
    description: "解锁一次正式赠礼选择；礼物是否合适仍由关系与性格决定。",
    flavor: "纸袋没有写收件人，写名字比买下它困难得多。",
    consumable: false,
    purchaseTag: "shop:gift-bag",
  },
  {
    id: "data-usb",
    name: "16GB旧U盘",
    price: 46,
    category: "特殊",
    rarity: "blue",
    atlasIndex: 13,
    description: "保存一次资料事故中的文件，并参与幻想乡档案支线。",
    flavor: "容量不大，文件夹名称却从“最终版”排到了“真的最终版3”。",
    consumable: false,
    purchaseTag: "shop:data-usb",
  },
  {
    id: "instant-camera",
    name: "一次性胶片相机",
    price: 48,
    category: "特殊",
    rarity: "blue",
    atlasIndex: 14,
    customSpriteIndex: 0,
    description: "解锁队伍合影及照片冲洗后的延迟支线。",
    flavor: "取景框有一角不太清楚，卷片的声音倒很响。",
    consumable: false,
    purchaseTag: "shop:instant-camera",
  },
  {
    id: "letter-set",
    name: "没有收件人的信纸",
    price: 18,
    category: "特殊",
    rarity: "green",
    atlasIndex: 15,
    customSpriteIndex: 1,
    description: "解锁写信、封存与毕业前拆信支线。",
    flavor: "纸薄得透光，写错一行只能另抽一张。",
    consumable: false,
    purchaseTag: "shop:letter-set",
  },
  {
    id: "specimen-labels",
    name: "防水标本标签",
    price: 34,
    category: "学习",
    rarity: "green",
    atlasIndex: 16,
    customSpriteIndex: 2,
    description: "解锁一次校园标本记录和后续归还支线。",
    flavor: "标签能抵抗酒精和雨水，却未必抵抗得住潦草字迹。",
    consumable: false,
    purchaseTag: "shop:specimen-labels",
  },
  {
    id: "old-bus-card",
    name: "旧公交卡套",
    price: 15,
    category: "玩具",
    rarity: "white",
    atlasIndex: 17,
    customSpriteIndex: 3,
    description: "解锁训练结束后的末班车与旧路线重访支线。",
    flavor: "透明夹层里还留着一张早已停运线路的时刻表。",
    consumable: false,
    purchaseTag: "shop:old-bus-card",
  },
];

function weekHeadline(week: number, effects: GameEffect) {
  const studyGain =
    (effects.module1 ?? 0) +
    (effects.module2 ?? 0) +
    (effects.module3 ?? 0) +
    (effects.module4 ?? 0) +
    (effects.reasoning ?? 0);
  if ((effects.san ?? 0) >= 12) return "你终于把睡眠补了回来。";
  if ((effects.coachFavor ?? 0) + (effects.peerFavor ?? 0) >= 10)
    return "竞赛教室开始有了熟悉的人。";
  if (studyGain >= 18) return "这是一周扎实、也有些过载的推进。";
  if (week % 4 === 0) return "月末复盘：你的路线正在逐渐成形。";
  return "日历翻过一页，积累还没有立刻显出形状。";
}

function summarizeChosenActions(actions: WeeklyAction[]) {
  const summaries = new Map<string, { title: string; count: number; cost: number }>();
  actions.forEach((action) => {
    const current = summaries.get(action.title);
    summaries.set(action.title, {
      title: action.title,
      count: (current?.count ?? 0) + 1,
      cost: (current?.cost ?? 0) + action.cost,
    });
  });
  return [...summaries.values()];
}

type WeekPhase = {
  label: string;
  freePoints: number;
  isLeave: boolean;
  hasIndependentLeave: boolean;
  isTraining: boolean;
  trainingName?: string;
  fixed: Array<{
    title: string;
    cost: number;
    effects: GameEffect;
    bookEffect?: WeeklyAction["bookEffect"];
    coachBonus?: number;
    assessment?: {
      id: string;
      type: "school" | "competition";
      title: string;
      subjects: string[];
    };
  }>;
};

const guidedBookOrder = [
  "cell",
  "biochemistry",
  "molecular",
  "botany",
  "zoology",
  "genetics",
  "plant-physiology",
  "animal-physiology",
  "ecology",
  "evolution",
];

function getWeekPhase(
  week: number,
  schoolSupport: number,
  calendar: ReturnType<typeof calendarFor>,
  tags: string[],
): WeekPhase {
  if (regularReturnWeek(tags) !== undefined) {
    const school = regularSchoolWeek(calendar.start, calendar.weekStart);
    const fixed: WeekPhase["fixed"] = school.inClass
      ? [{ title: "五天常规课程", cost: 6, effects: { academics: 5.5, san: -2 } }]
      : [];
    if (school.exam) fixed.push({
      title: school.exam.title, cost: school.exam.cost, effects: { san: school.exam.san },
      assessment: { id: `${school.exam.key}-${week}`, type: "school", title: school.exam.title,
        subjects: ["语文", "数学", "英语", "物理", "化学", "生物"] },
    });
    return { label: `${school.label} · 回班`, fixed,
      freePoints: Math.max(1, 10 - fixed.reduce((sum, item) => sum + item.cost, 0)),
      isLeave: false, hasIndependentLeave: false, isTraining: false };
  }
  let label = "高二十月后 · 全面停课";
  const fixed: WeekPhase["fixed"] = [];
  const temporaryLeave =
    tags.includes("临时停课") &&
    week >= calendar.temporaryLeaveWeek &&
    week <= calendar.firstExamWeek;
  const formalLeave =
    tags.includes("正式停课") && week >= calendar.formalLeaveWeek;
  const mandatoryLeave =
    tags.includes("统一停课") && week >= calendar.mandatoryLeaveWeek;
  const hasIndependentLeave = temporaryLeave || formalLeave || mandatoryLeave;
  const militaryStart = calendar.firstSchoolWeek - 2;
  const winterEnd = calendar.springSchoolWeek - 1;
  const winterStart = calendar.springSchoolWeek - 4;
  const firstWinterTrainingWeek = calendar.springSchoolWeek - 2;
  const nationalDayTraining =
    week === calendar.octoberTrainingWeek &&
    (tags.includes("国庆外培-南辰") || tags.includes("国庆外培-圆阶"));
  const winterTraining =
    [firstWinterTrainingWeek, winterEnd].includes(week) &&
    (tags.includes("寒假外培-南辰") || tags.includes("寒假外培-圆阶"));
  const firstTeamCamp =
    tags.includes("第1次省赛-进入省队") &&
    week >= calendar.firstExamWeek + 4 &&
    week < calendar.firstNationalWeek;
  const secondTeamCamp =
    tags.includes("第2次省赛-进入省队") &&
    week >= calendar.secondExamWeek + 4 &&
    week < calendar.secondNationalWeek;
  const inProvincialTeamCamp = firstTeamCamp || secondTeamCamp;
  const firstNationalTheory =
    tags.includes("第1次省赛-进入省队") &&
    week === calendar.firstNationalWeek;
  const secondNationalTheory =
    tags.includes("第2次省赛-进入省队") &&
    week === calendar.secondNationalWeek;
  // 实验、休息与颁奖由国赛周内的连续事件处理，不再各占一周。
  const inNationalTheory = firstNationalTheory || secondNationalTheory;
  // The estimate is actionable on the first planning week after the league.
  // At +4 the official result alone decides whether camp continues.
  const waitingAttempt = week > calendar.firstExamWeek && week < calendar.firstExamWeek + 4 ? 1
    : week > calendar.secondExamWeek && week < calendar.secondExamWeek + 4 ? 2 : null;
  const earlyLabCamp = waitingAttempt !== null && tags.includes(`第${waitingAttempt}次省赛后-实验路线`);
  const offCampus = earlyLabCamp || inProvincialTeamCamp || inNationalTheory;
  const isLeave = hasIndependentLeave || offCampus;
  const isTraining = nationalDayTraining || winterTraining || offCampus;
  const trainingName =
    (nationalDayTraining && tags.includes("国庆外培-南辰")) ||
    (winterTraining && tags.includes("寒假外培-南辰"))
      ? "南辰学社"
      : nationalDayTraining || winterTraining
        ? "圆阶生科"
        : inProvincialTeamCamp || earlyLabCamp
          ? "本校教练安排的校外机构"
        : undefined;

  if (inNationalTheory) {
    const attemptNumber = firstNationalTheory ? 1 : 2;
    label = `全国决赛 · 第${attemptNumber}次参赛`;
    fixed.push({
      title: "上午报到与开幕式",
      cost: 2,
      effects: { social: 1, san: -1, mindset: 0.5 },
    });
    fixed.push({
      title: "下午 · 全国决赛理论考试",
      cost: 7,
      effects: { reasoning: 1, san: -6, mindset: -1 },
      assessment: {
        id: `national-theory-${attemptNumber}-${week}`,
        type: "competition",
        title: "全国中学生生物学竞赛 · 理论考试",
        subjects: ["文献阅读", "基础综合"],
      },
    });
  } else if (inProvincialTeamCamp) {
    const { lab, extra, index } = nationalCampWeek(tags, firstTeamCamp ? 1 : 2,
      firstTeamCamp ? calendar.firstExamWeek : calendar.secondExamWeek, week);
    label = `本校国赛备赛 · 距国赛 ${(firstTeamCamp ? calendar.firstNationalWeek : calendar.secondNationalWeek) - week} 周`;
    const reading = ["cell", "botany", "ecology", "genetics", "biochemistry", "zoology",
      "behavior", "evolution", "molecular", "animal-physiology"];
    fixed.push({
      title: lab ? "教练安排机构实验培训 · 四科轮转" : "教练安排机构理论培训 · 文献题与套卷",
      cost: extra ? 4 : 3,
      effects: lab
        ? { experiment: extra ? 5.8 : 4.6, san: extra ? -3.4 : -2.5, coachFavor: 0.5 }
        : { reasoning: extra ? 6.2 : 4.8, problemSpeed: extra ? 3 : 2.4, san: extra ? -3.2 : -2.4, coachFavor: 0.5 },
    });
    fixed.push({
      title: lab ? "晚间读图与限时练习" : "本校实验轮训",
      cost: 2,
      effects: lab
        ? { reasoning: 2.8, problemSpeed: 1.4, san: -1.5 }
        : { experiment: 3.2, san: -1.6 },
    });
    const readingClass = fixed[lab ? 1 : 0];
    readingClass.bookEffect = {
      bookId: reading[index % reading.length], course: lab ? 2 : 4, practice: lab ? 0.4 : 0.8,
      retention: lab ? 7 : 10, mode: "guided",
    };
    fixed.push({
      title: lab ? "四科实验循环模考" : "国赛理论全真模考",
      cost: 1,
      effects: lab ? { experiment: 1.5, san: -3 } : { reasoning: 1.2, problemSpeed: 1.4, san: -3 },
      assessment: {
        id: `national-camp-mock-${week}`,
        type: "competition",
        title: lab ? "机构实验循环模考" : "机构理论全真模考",
        subjects: lab ? ["生物化学实验", "植物学实验", "动物学实验", "分子与遗传实验"]
          : ["文献阅读", "文献阅读Ⅱ", "基础综合"],
      },
    });
  } else if (earlyLabCamp) {
    label = "联赛等榜 · 实验集训";
    fixed.push({
      title: "校外实验集训 · 四科轮转", cost: 5,
      effects: { experiment: 8, san: -4, coachFavor: 0.5 },
    }, {
      title: "整理实验记录与读图", cost: 1,
      effects: { reasoning: 1.8, san: -0.8 },
    });
  } else if (week < militaryStart) {
    label = "初三毕业暑假";
    fixed.push({
      title: "校内选拔训练",
      cost: 2,
      effects: { module1: 1, module2: 1, coachFavor: 1, san: -1 },
      bookEffect: {
        bookId: week % 2 === 1 ? "cell" : "botany",
        course: 4,
        notes: 2,
        retention: 6,
        mode: "guided",
      },
    });
  } else if (week < winterStart) {
    label = week < calendar.firstSchoolWeek ? "高一军训" : "高一上学期 · 正常上课";
    if (week < calendar.firstSchoolWeek) {
      fixed.push({
        title: "高一军训",
        cost: 7,
        effects: { social: 2, mindset: 1, san: -3 },
      });
    } else if (isTraining) {
      label = `高一国庆外培 · ${trainingName}`;
      fixed.push({
        title: `${trainingName} · 白天专题课与晚间作业`,
        cost: 6,
        effects: { reasoning: trainingName === "圆阶生科" ? 2 : 1, san: -4 },
        bookEffect: {
          bookId: trainingName === "圆阶生科" ? "genetics" : "molecular",
          course: trainingName === "圆阶生科" ? 16 : 19,
          notes: trainingName === "南辰学社" ? 8 : 4,
          retention: 10,
          lectureSession: 1,
          mode: "guided",
        },
        coachBonus: tags.includes("国庆外培-南辰") ? 1.12 : 1,
      });
      fixed.push({
        title: `${trainingName} · 国庆机构模考`,
        cost: 1,
        effects: { san: -3, reasoning: 0.8 },
        assessment: {
          id: `training-mock-${week}`,
          type: "competition",
          title: `${trainingName}国庆模考`,
          subjects: ["生物化学", "分子生物学", "遗传学", "文献阅读"],
        },
      });
      fixed.push({
        title: `${trainingName} · 统一晚自习与查寝`,
        cost: 1,
        effects: { san: -1, mindset: -0.3 },
      });
    } else if (!isLeave) {
      fixed.push({
        title: "五天常规课程",
        cost: 6,
        effects: { academics: 5.5, san: -2 },
      });
    }
  } else if (week <= winterEnd) {
    label = isTraining ? `高一寒假外培 · ${trainingName}` : "高一寒假";
    if (isTraining) {
      fixed.push({
        title: `${trainingName} · 封闭课程与套卷训练`,
        cost: 6,
        effects: {
          reasoning: trainingName === "圆阶生科" ? 2.5 : 1.2,
          san: -4.5,
        },
        bookEffect: {
          bookId: week === firstWinterTrainingWeek ? "animal-physiology" : "zoology",
          course: trainingName === "圆阶生科" ? 15 : 18,
          notes: trainingName === "南辰学社" ? 9 : 5,
          practice: 1,
          retention: 12,
          lectureSession: 1,
          mode: "guided",
        },
        coachBonus: trainingName === "南辰学社" ? 1.12 : 1,
      });
      fixed.push({
        title: `${trainingName} · 寒假阶段模考`,
        cost: 1,
        effects: { san: -3.5, reasoning: 1 },
        assessment: {
          id: `winter-training-mock-${week}`,
          type: "competition",
          title: `${trainingName}寒假第${week === firstWinterTrainingWeek ? "一" : "二"}次模考`,
          subjects: ["第二模块", "第三模块", "遗传学", "文献阅读"],
        },
      });
      fixed.push({
        title: `${trainingName} · 统一晚自习与查寝`,
        cost: 1,
        effects: { san: -1, mindset: -0.3 },
      });
    } else {
      fixed.push({
        title: "学校寒假集训",
        cost: 3,
        effects: { reasoning: 1, san: -2 },
        bookEffect: {
          bookId: week % 2 === 1 ? "zoology" : "animal-physiology",
          course: 8,
          notes: 5,
          retention: 8,
          mode: "guided",
        },
      });
    }
    if (week === firstWinterTrainingWeek && !isTraining) {
      fixed.push({
        title: "实验启蒙 · 第一次完整进实验室",
        cost: 1,
        effects: { experiment: 2, social: 1, san: -1 },
      });
    }
  } else if (week <= calendar.firstSummerFinalWeek) {
    label = temporaryLeave ? "高一下学期 · 临时停课" : "高一下学期 · 正常上课";
    if (!isLeave) {
      fixed.push({
        title: "五天常规课程",
        cost: 6,
        effects: { academics: 5.5, san: -2 },
      });
    }
  } else if (week < calendar.secondSchoolWeek) {
    label = "高一结束后的暑假";
    fixed.push({
      title: "竞赛队暑期集训",
      cost: 2,
      effects: { reasoning: 1, coachFavor: 1, san: -2 },
    });
  } else if (week <= calendar.mandatoryLeaveWeek) {
    label = mandatoryLeave ? "高二上学期 · 统一停课" : formalLeave ? "高二上学期 · 正式停课" : "高二上学期 · 尚未停课";
    if (!isLeave) {
      fixed.push({
        title: "五天常规课程",
        cost: 6,
        effects: { academics: 5.5, san: -2 },
      });
    }
  } else {
    fixed.push({
      title: "竞赛队固定测验",
      cost: 1,
      effects: { reasoning: 0.5, san: -1.5 },
    });
  }

  if (waitingAttempt && !earlyLabCamp &&
    tags.includes(`第${waitingAttempt}次省赛后-理论路线`)
  ) {
    fixed.push({
      title: "评议稿等待期 · 继续理论",
      cost: 2,
      effects: { reasoning: 1.2, san: -1 },
      bookEffect: {
        bookId: week % 2 === 0 ? "genetics" : "animal-physiology",
        course: 5,
        practice: 0.5,
        retention: 6,
        mode: "guided",
      },
    });
  } else if (
    waitingAttempt && !earlyLabCamp &&
    tags.includes(`第${waitingAttempt}次省赛后-准备退赛`)
  ) {
    fixed.push({
      title: "评议稿等待期 · 回班补常规",
      cost: 2,
      effects: { academics: 3, san: -0.5, mindset: 0.5 },
    });
  }

  const guidedStart = 9;
  const guidedEnd = calendar.temporaryLeaveWeek - 1;
  const guidedBlock = (guidedEnd - guidedStart + 1) / guidedBookOrder.length;
  const guidedIndex = Math.floor((week - guidedStart) / guidedBlock);
  if (
    week >= guidedStart &&
    week <= guidedEnd &&
    !isTraining &&
    schoolSupport >= 40 &&
    guidedIndex >= 0 &&
    guidedIndex < guidedBookOrder.length
  ) {
    const book = textbooks.find((item) => item.id === guidedBookOrder[guidedIndex]);
    if (book) {
      const coachBonus = round1(0.82 + schoolSupport / 300);
      const position = ((week - guidedStart) / guidedBlock) % 1;
      const guidedMode =
        position < 0.5
          ? "lecture"
          : guidedIndex % 4 === 3
            ? "practice"
            : "notes";
      const modeTitle =
        guidedMode === "lecture"
          ? "统一看课"
          : guidedMode === "notes"
            ? "统一抄笔记"
            : "统一刷题";
      fixed.push({
        title: `竞赛队${modeTitle} · ${book.shortTitle}`,
        cost: 1,
        effects: {
          [book.module]: 1,
          coachFavor: schoolSupport >= 72 ? 0.3 : 0,
          san: schoolSupport >= 60 ? -0.5 : -1.2,
        },
        bookEffect: {
          bookId: book.id,
          course:
            guidedMode === "lecture"
              ? round1(book.lectureCap / Math.max(1, guidedBlock * 0.5))
              : guidedMode === "notes"
                ? round1(14 / Math.max(1, guidedBlock * 0.5))
                : 7,
          notes: guidedMode === "notes" ? round1(18 / Math.max(1, guidedBlock * 0.5)) : 0,
          practice: guidedMode === "practice" ? 1 : 0,
          retention: 5,
          lectureSession: guidedMode === "lecture" ? 1 : 0,
          mode: "guided",
        },
        coachBonus,
      });
    }
  }
  if (
    week >= guidedStart &&
    week <= guidedEnd &&
    !isTraining &&
    schoolSupport < 55 &&
    week % 4 === 1
  ) {
    fixed.push({
      title: "教练临时加塞 · 低效统一任务",
      cost: 1,
      effects: { san: -1.5, mindset: -0.4 },
      bookEffect: {
        bookId: guidedBookOrder[
          hashSeed(`coach-burden-${week}`) % guidedBookOrder.length
        ],
        course: 1.2,
        retention: 1,
        mode: "guided",
      },
      coachBonus: 0.72,
    });
  }

  const schoolExam = !isLeave && (!isTraining || nationalDayTraining)
    ? schoolExamForWeek(calendar.start.getFullYear(), calendar.weekStart)
    : undefined;
  if (schoolExam) {
    fixed.push({
      title: schoolExam.title,
      cost: schoolExam.cost,
      effects: { san: schoolExam.san },
      assessment: {
        id: `${schoolExam.key}-${week}`,
        type: "school",
        title: schoolExam.title,
        subjects: ["语文", "数学", "英语", "物理", "化学", "生物"],
      },
    });
  }

  const targetExamWeek = week < calendar.firstExamWeek ? calendar.firstExamWeek : calendar.secondExamWeek;
  const weeksToProvincial = targetExamWeek - week;
  const sprint = weeksToProvincial >= 1 && weeksToProvincial <= 12;
  if (
    !sprint && !isTraining && week >= 12 &&
    week <= 72 &&
    !label.includes("军训") &&
    week % 3 === 0 &&
    week !== calendar.firstExamWeek &&
    week !== calendar.secondExamWeek &&
    !fixed.some((item) => item.assessment)
  ) {
    const subjectStart = hashSeed(`quiz-${week}`) % textbooks.length;
    const quizSubjects = [
      textbooks[subjectStart % textbooks.length].discipline,
      textbooks[(subjectStart + 3) % textbooks.length].discipline,
      textbooks[(subjectStart + 7) % textbooks.length].discipline,
    ];
    fixed.push({
      title: "竞赛队阶段小测",
      cost: 1,
      effects: { reasoning: 0.8, coachFavor: 0.3, san: -1.5 },
      assessment: {
        id: `competition-quiz-${week}`,
        type: "competition",
        title: "竞赛队阶段小测",
        subjects: quizSubjects,
      },
    });
  }

  if (sprint) {
    const isInstitutionMock = weeksToProvincial % 2 === 0;
    const focusBook = textbooks[
      hashSeed(`sprint-paper-${week}`) % textbooks.length
    ];
    fixed.push({
      title: isInstitutionMock
        ? `省赛冲刺 · 第${7 - weeksToProvincial / 2}次机构整卷模考`
        : `省赛冲刺 · 近年联赛真题限时测试`,
      cost: 1,
      effects: {
        san: isInstitutionMock ? -3.2 : -2.4,
        reasoning: isInstitutionMock ? 1.2 : 0.8,
      },
      bookEffect: {
        bookId: focusBook.id,
        course: isInstitutionMock ? 3.2 : 2.4,
        practice: 0.5,
        retention: 5,
        mode: "guided",
      },
      assessment: {
        id: `provincial-sprint-${week}`,
        type: "competition",
        title: isInstitutionMock ? "省赛冲刺机构模考" : "历年联赛真题测试",
        subjects: ["第一模块", "第二模块", "第三模块", "第四模块", "文献阅读"],
      },
    });
  }

  if (week === calendar.firstExamWeek || week === calendar.secondExamWeek) {
    fixed.push({
      title: "五月第二个星期日 · 生物学联赛",
      cost: 2,
      effects: { san: -5, reasoning: 0.5 },
      assessment: {
        id: `provincial-${week}`,
        type: "competition",
        title: "全国中学生生物学联赛",
        subjects: ["第一模块", "第二模块", "第三模块", "第四模块", "文献阅读"],
      },
    });
  }

  const fixedCost = fixed.reduce((total, item) => total + item.cost, 0);
  if (isLeave && !label.includes("停课")) label = `${label} · 停课中`;
  return {
    label,
    freePoints: Math.max(1, 10 - fixedCost),
    fixed,
    isLeave,
    hasIndependentLeave,
    isTraining,
    trainingName,
  };
}

function makeBookAction(
  book: Textbook,
  mode: "lecture" | "notes" | "review-notes" | "practice",
): WeeklyAction {
  const isLecture = mode === "lecture";
  const isNotes = mode === "notes";
  const noteProgress = round1(100 / book.baseWeeks);
  const courseProgress = round1(
    (book.lectureCap / book.maxLectureSessions) * 1.32,
  );
  const masteryProgress =
    isLecture
      ? courseProgress
      : isNotes
        ? round1(noteProgress * 0.58)
        : mode === "review-notes"
          ? 0
          : round1(5.5 + book.difficulty * 0.7);
  return {
    id: `${book.id}-${mode}`,
    category: "study",
    title: `${
      isLecture
        ? "看课"
        : isNotes
          ? "抄笔记"
          : mode === "review-notes"
            ? "看笔记"
            : "刷题"
    } · ${book.shortTitle}`,
    description:
      mode === "lecture"
        ? "短时间搭起知识框架，但次数有限，且无法覆盖全部细节。"
        : mode === "notes"
        ? "把难点和例子记下来，隔一阵还找得到。"
          : mode === "review-notes"
            ? "快速唤回已经整理过的内容，压力最低。"
            : "用题目暴露漏洞。压力最大，但能力增长没有次数上限。",
    cost: isNotes ? 2 : 1,
    effects: {
      reasoning: mode === "practice" ? 0.9 : isNotes ? 0.45 : isLecture ? 0.18 : 0,
      problemSpeed:
        mode === "practice" ? 2.4 : isNotes ? 0.45 : isLecture ? 0.35 : 0,
      san:
        mode === "practice" ? -2.35 : isNotes ? -2 : mode === "review-notes" ? -0.5 : -1,
    },
    bookEffect: {
      bookId: book.id,
      course: masteryProgress,
      notes: isNotes ? noteProgress : 0,
      practice: mode === "practice" ? 1 : 0,
      retention:
        mode === "review-notes" ? 14 : isNotes ? 10 : mode === "practice" ? 8 : 5,
      lectureSession: isLecture ? 1 : 0,
      mode,
    },
  };
}

const experimentModuleLabels = {
  module1: "生物化学实验",
  module2: "植物学实验",
  module3: "动物学实验",
  module4: "分子与遗传实验",
} as const;

// Experiment slot numbers are not theory module numbers.
const experimentBooks = {
  module1: ["biochemistry", "cell"],
  module2: ["botany", "plant-physiology"],
  module3: ["zoology", "animal-physiology"],
  module4: ["molecular", "genetics"],
};

function makeExperimentAction(
  module: keyof typeof experimentModuleLabels,
): WeeklyAction {
  return {
    id: `experiment-practice-${module}`,
    category: "study",
    title: `练习 · ${experimentModuleLabels[module]}`,
    description:
      "完成操作、记录、误差分析与结果解释。理论基础越扎实，本次训练越容易沉淀。",
    cost: 2,
    effects: { san: -3.5, reasoning: 0.4 },
    experimentModule: module,
  };
}

function makeSupplementaryBookAction(bookId: string, mode: "browse" | "research"): WeeklyAction {
  const book = supplementaryBooks.find((item) => item.id === bookId)!;
  return {
    id: `supplementary-${bookId}-${mode}`,
    category: "study",
    title: `${mode === "browse" ? "简单浏览" : "深入研究"} · ${book.title}`,
    description: mode === "browse" ? "快速建立专门领域的地图，收获有限但压力较小。" : "沿着专门问题持续深挖，掌握增长更高，也更消耗精神状态。",
    cost: mode === "browse" ? 1 : 2,
    effects: { san: mode === "browse" ? -1.5 : -4, reasoning: mode === "research" ? 0.35 : 0.1 },
    supplementaryBookEffect: { bookId, mastery: mode === "browse" ? 5 : 11, retention: mode === "browse" ? 6 : 13, mode },
  };
}

function makeSupplementaryUnlockEvent(week: number, seed: string, stats: PlayerStats, onCampus: boolean, atHome: boolean): GameEvent | null {
  if (week < 8 || seededUnit(`${seed}-supplementary-unlock-${week}`) >= 0.075) return null;
  const locked = supplementaryBooks.filter((book) => !stats.supplementaryBookStudy[book.id]?.unlocked);
  if (!locked.length) return null;
  const book = locked[hashSeed(`${seed}-${week}-supplementary-choice`) % locked.length];
  if (book.id === "biological-evolution" ? !atHome : !onCampus) return null;
  return supplementaryUnlockEventForBook(book, week);
}

function supplementaryUnlockEventForBook(
  book: (typeof supplementaryBooks)[number],
  week = 8,
): GameEvent {
  return {
    id: `supplementary-unlock-${book.id}`,
    phase: "weekly",
    label: "偶然所得 · 扩充书目",
    title: `一本不在教练书单里的${book.title}`,
    body: [supplementaryFinds[book.id].body],
    trigger: { earliestWeek: week, latestWeek: week },
    concealConsequences: true,
    choices: [
      { id: `unlock-supplementary-${book.id}`, title: "把它加入自己的扩充书目", preview: "", result: supplementaryFinds[book.id].take, effects: { tags: [`扩充书目:${book.id}:已解锁`] } },
      { id: `skip-supplementary-${book.id}`, title: "先不借阅", preview: "", result: supplementaryFinds[book.id].leave, effects: { mindset: 0.2 } },
    ],
  };
}



const learningKeys: Array<keyof GameEffect> = [
  "module1",
  "module2",
  "module3",
  "module4",
  "reasoning",
  "problemSpeed",
  "academics",
  "experiment",
];

const relationshipKeys: Array<keyof GameEffect> = [
  "social",
  "coachFavor",
  "peerFavor",
];

function sanEfficiency(san: number, mental?: MentalDevelopment) {
  return sustainedStudyCondition(san, mental);
}

function mindsetSanCostMultiplier(mindset: number, mental?: MentalDevelopment) {
  return stressCostMultiplier(mindset, mental);
}

function seededUnit(value: string) {
  return (hashSeed(value) % 10000) / 9999;
}

function adjustedWeeklyEffects(
  actions: WeeklyAction[],
  stats: PlayerStats,
  seed: string,
  week: number,
  studyBoost = 0,
  originId = "",
  cohort?: SchoolCohort,
) {
  const baseEfficiency = sanEfficiency(stats.san, stats.mental);
  const aptitude = competitionDraw(hashSeed(seed + "-pace-style"));
  const haste = stats.temperament?.haste ?? aptitude;
  const fatigue = Math.max(0, 60 - stats.san) / 60;
  const roll = seededUnit(`${seed}-efficiency-${week}`) * 2 - 1;
  const quiet = (stats.earplugsUntil ?? 0) >= week;
  const fluctuation = quiet && roll < 0 ? 1 : 1 + roll * (roll < 0 ? 0.12 + fatigue * 0.18 : 0.12 + fatigue * 0.06);
  const familyLearningModifier =
    stats.familySupport >= 80
      ? 0.02
      : stats.familySupport < 25
        ? -0.05
        : stats.familySupport < 40
          ? -0.025
          : 0;
  const regularFactor = baseEfficiency * fluctuation * (1 + studyBoost) * regularLearning(stats.schoolStudy, cohort);
  const learningFactor =
    baseEfficiency * fluctuation * (1 + studyBoost + familyLearningModifier);
  const socialFactor =
    (0.78 + stats.social * 0.004) *
    (0.92 + seededUnit(`${seed}-social-${week}`) * 0.16);
  const effects: GameEffect = {};

  actions.forEach((action) => {
    effectLabels.forEach(([key]) => {
      const raw = action.effects[key];
      if (typeof raw !== "number") return;
      let adjusted = raw;
      if (raw > 0 && learningKeys.includes(key)) {
        const originFactor = action.category === "study" ? competitionSelfStudyFactor(originId, stats.countyMethod)
          : originId === "top-scorer" && action.category === "regular" ? 1.15 : 1;
        adjusted = raw * (key === "academics" ? regularFactor : learningFactor) * originFactor;
        if (key === "problemSpeed") {
          const drill = action.bookEffect?.mode === "practice";
          adjusted *= drill ? 0.28 + 0.82 * aptitude + 0.62 * haste : 0.72 + 0.52 * aptitude;
        }
      }
      if (raw > 0 && relationshipKeys.includes(key)) adjusted = raw * socialFactor;
      if (key === "san" && raw < 0) {
        adjusted = raw * mindsetSanCostMultiplier(stats.mindset, stats.mental);
      }
      effects[key] = Number(
        (((effects[key] as number | undefined) ?? 0) + adjusted).toFixed(1),
      );
    });
  });

  return {
    effects,
    baseEfficiency,
    fluctuation,
    learningFactor, regularFactor,
  };
}

function effectiveBookProgress(state: BookStudyState) {
  return round1(
    clamp(
      clamp(state.course) *
        (clamp(state.retention) / 100),
      0,
      100,
    ),
  );
}

function weightedModuleProgress(
  bookStudy: Record<string, BookStudyState>,
  module: Textbook["module"],
) {
  const books = textbooks.filter((book) => book.module === module);
  const totalWeight = books.reduce(
    (total, book) => total + book.baseWeeks * (0.7 + book.difficulty * 0.1),
    0,
  );
  if (totalWeight === 0) return 0;
  const weighted = books.reduce((total, book) => {
    const weight = book.baseWeeks * (0.7 + book.difficulty * 0.1);
    return total + effectiveBookProgress(bookStudy[book.id]) * weight;
  }, 0);
  return round1(weighted / totalWeight);
}

function updateBookStudy(
  current: Record<string, BookStudyState>,
  actions: WeeklyAction[],
  fixed: WeekPhase["fixed"],
  learningFactor: number,
  week: number,
  competitionNeglectWeeks: number,
  selfStudyFactor = 1,
  traits?: ReturnType<typeof traitPlan>,
  method?: CountyMethod,
) {
  const next = Object.fromEntries(
    Object.entries(current).map(([id, state]) => [id, { ...state }]),
  ) as Record<string, BookStudyState>;
  const studied = new Set<string>();
  const weeklyBookRepeats: Record<string, number> = {};

  Object.entries(next).forEach(([bookId, state]) => {
    const idleWeeks = state.lastStudiedWeek === 0 ? 0 : week - state.lastStudiedWeek;
    if (idleWeeks > 2) {
      const noteProtection = state.notes * 0.0002;
      const decay = Math.min(0.985, 0.955 + noteProtection);
      const retained = decay + (1 - decay) * keptRecall(method, state);
      state.retention = round1(Math.max(15, state.retention * retained * (traits?.rush ? 0.955 + state.notes * .00045 : 1)));
      next[bookId] = state;
    }
    if (competitionNeglectWeeks >= 2) {
      const neglectDecay = 1 - Math.min(0.08, (competitionNeglectWeeks - 1) * 0.012);
      state.retention = round1(Math.max(12, state.retention * neglectDecay));
      next[bookId] = state;
    }
  });

  const applyBookEffect = (
    effect: NonNullable<WeeklyAction["bookEffect"]>,
    bonus = 1,
  ) => {
    const book = textbooks.find((item) => item.id === effect.bookId);
    const state = next[effect.bookId];
    if (!book || !state) return;
    if (
      (effect.lectureSession ?? 0) > 0 &&
      state.lectureSessions >= book.maxLectureSessions
    )
      return;
    const progressFactor = learningFactor * bonus;
    const repeatIndex = weeklyBookRepeats[effect.bookId] ?? 0;
    weeklyBookRepeats[effect.bookId] = repeatIndex + 1;
    const repeatFactor = [1, 0.72, 0.55, 0.45, 0.38][
      Math.min(4, repeatIndex)
    ];
    const isRecall = effect.mode === "review-notes";
    if (isRecall && state.notes < 25) return;
    const idleWeeks = state.lastStudiedWeek === 0 ? 0 : week - state.lastStudiedWeek;
    state.course = advanceTextbookCourse(state.course, (effect.course ?? 0) * progressFactor * repeatFactor);
    state.notes = round1(
      Math.min(100, state.notes + (effect.notes ?? 0) * progressFactor),
    );
    state.practice = round1(state.practice + (effect.practice ?? 0));
    state.retention = round1(
      clamp(state.retention + textbookRecallGain(effect.retention ?? 0, idleWeeks, state.notes, isRecall) * progressFactor * (isRecall ? repeatFactor : 1)),
    );
    state.lectureSessions = Math.min(
      book.maxLectureSessions,
      state.lectureSessions + (effect.lectureSession ?? 0),
    );
    state.lastStudiedWeek = week;
    next[effect.bookId] = state;
    studied.add(effect.bookId);
    return true;
  };

  fixed.forEach((item) => {
    if (item.bookEffect) {
      applyBookEffect(item.bookEffect, item.coachBonus ?? 1);
    }
  });
  const completed = actions.filter(({ bookEffect }) =>
    bookEffect && applyBookEffect(bookEffect, selfStudyFactor * (traits?.progress(bookEffect) ?? 1)));
  if (method) {
    const checked = new Set(completed.flatMap(({ bookEffect: b }) =>
      b && (b.mode === "practice" || b.mode === "review-notes") ? [b.bookId] : []));
    for (const id of checked) {
      const last = current[id].lastStudiedWeek;
      if (last > 0 && last < week) next[id].spacedChecks = (current[id].spacedChecks ?? 0) + 1;
    }
  }
  return { next, studied, completed };
}

// 成绩贴出后只在接下来的两周里抽开场。后面的节点靠上一件事衔接，
// 不必每一步都刚考完月考，但不能离开常规课堂后还被叫去看班级排名。
function recentlySatMonthly(week: number, records: WeekRecord[]) {
  return records.some(record => record.week < week && record.week >= week - 2 &&
    record.moments?.some(moment => moment.kind === "assessment" && moment.title === "学校月考"));
}

function schoolStoryFits(id: string, recentMonthly: boolean, phase?: WeekPhase) {
  if (!id.startsWith("chain-school-exam-")) return true;
  if (phase && (phase.isLeave || phase.isTraining || !phase.fixed.some(item => item.title === "五天常规课程"))) return false;
  if (id === "chain-school-exam-01") return recentMonthly;
  if (id === "chain-school-exam-05") return phase?.fixed.some(item => item.assessment?.title === "学校期中考试") ?? false;
  return true;
}

function findWeeklyEvent(
  week: number,
  stats: PlayerStats,
  seed: string,
  resolved: string[],
  tags: string[],
  counts: Record<string, number>,
  isTrainingWeek: boolean,
  retiredRivalIds: string[],
  narrativeMemories: NarrativeMemory[],
  familyProfileKey: KeepsakeFamilyKey = "open",
  recentMonthly = false,
  isMilitaryWeek = false,
  currentTrainingName?: string,
  schoolPhase?: WeekPhase,
  contact?: ContactWindow,
) {
  const pool = [...weeklySocialEvents, ...linkedWeeklyEvents, ...causalLifeEvents];
  const eligible = pool.filter((event) => {
      const trigger = event.trigger;
      if (resolved.includes(event.id)) return false;
      if (contact) {
        if (event.id === "rival-study-invite" && !contact.online) return false;
        if (/^chain-slack-0[46]$/.test(event.id) && !contact.canSneak && !contact.informal && !contact.holiday) return false;
        if (event.id === "chain-meals-06" && !contact.canSneak && !contact.online) return false;
      }
      if (event.phase === "exam") return false;
      if (!stats.experimentUnlocked && trigger.requiresLab) return false;
    if (isMilitaryWeek && (event.id === "quiz-collapse" || event.id.startsWith("chain-practice-") || event.id.startsWith("chain-school-exam-"))) return false;
    if (!schoolStoryFits(event.id, recentMonthly, schoolPhase)) return false;
      const mentionedRival = rivalMentionedBy(event);
      if (mentionedRival && retiredRivalIds.includes(mentionedRival.id))
        return false;
      if (isTrainingWeek && event.phase !== "training") return false;
      if (!isTrainingWeek && event.phase === "training") return false;
    if (trigger.externalTraining &&
      ((currentTrainingName !== "南辰学社" && currentTrainingName !== "圆阶生科") ||
        (trigger.externalTraining !== "any" && trigger.externalTraining !== currentTrainingName))) return false;
      if (week < trigger.earliestWeek || week > trigger.latestWeek) return false;
      if (
        !causalEligibility(event, {
          week,
          resolvedEvents: resolved,
          memories: narrativeMemories,
        }).eligible
      )
        return false;
      if (trigger.allowedWeeks && !trigger.allowedWeeks.includes(week)) return false;
      const chainMatch = event.id.match(/^chain-(.+)-(\d{2})$/);
      if (chainMatch && Number(chainMatch[2]) > 1) {
        const previousStep = Number(chainMatch[2]) - 1;
        const previousWeekTag = tags.find((tag) => tag.startsWith(`chain:${chainMatch[1]}:${previousStep}:week:`));
        if (previousWeekTag) {
          const previousWeek = Number(previousWeekTag.split(":").at(-1));
          const requiredGap = 2 + (hashSeed(`${seed}-${event.id}-chain-gap`) % 4);
          if (Number.isFinite(previousWeek) && week - previousWeek < requiredGap) return false;
        }
      }
      if (stats.social < (trigger.minSocial ?? 0)) return false;
      if (stats.peerFavor < (trigger.minPeerFavor ?? 0)) return false;
      if (stats.peerFavor > (trigger.maxPeerFavor ?? 100)) return false;
      if (trigger.minCoachFavor !== undefined && stats.coachFavor < trigger.minCoachFavor) return false;
      if (stats.san > (trigger.maxSan ?? 100)) return false;
      if (
        stats.regularNeglectWeeks < (trigger.minRegularNeglectWeeks ?? 0)
      )
        return false;
      if (
        trigger.requiredTags?.some((requiredTag) => !tags.includes(requiredTag))
      )
        return false;
      if (trigger.blockedTags?.some((blockedTag) => tags.includes(blockedTag)))
        return false;
      const taggedWeek = (requiredTag: string) => {
        const prefix = `tag-week:${requiredTag}:`;
        const weeks = tags
          .filter((tag) => tag.startsWith(prefix))
          .map((tag) => Number(tag.slice(prefix.length)))
          .filter(Number.isFinite);
        return weeks.length > 0 ? Math.max(...weeks) : undefined;
      };
      if (
        trigger.minimumWeeksAfterTags &&
        Object.entries(trigger.minimumWeeksAfterTags).some(([requiredTag, gap]) => {
          const happenedAt = taggedWeek(requiredTag);
          return happenedAt !== undefined && week - happenedAt < gap;
        })
      )
        return false;
      if (
        trigger.maximumWeeksAfterTags &&
        Object.entries(trigger.maximumWeeksAfterTags).some(([requiredTag, gap]) => {
          const happenedAt = taggedWeek(requiredTag);
          return happenedAt !== undefined && week - happenedAt > gap;
        })
      )
        return false;
      if (
        trigger.requiredActionCounts &&
        Object.entries(trigger.requiredActionCounts).some(
          ([actionKey, minimum]) => (counts[actionKey] ?? 0) < minimum,
        )
      )
        return false;
      if (
        trigger.maximumActionCounts &&
        Object.entries(trigger.maximumActionCounts).some(
          ([actionKey, maximum]) => (counts[actionKey] ?? 0) > maximum,
        )
      )
        return false;
      return true;
    });
  if (eligible.length === 0)
    return isTrainingWeek
      ? makeTrainingRoutineEvent(week, seed)
      : makeRoutineEvent(week, seed);
  const trainingEligible = eligible.filter((event) => event.phase === "training");
  const isolationEligible =
    stats.peerFavor <= 8
      ? eligible.filter((event) => event.id.startsWith("chain-isolation"))
      : [];
  const priorityPool =
    trainingEligible.length > 0
      ? trainingEligible
      : isolationEligible.length > 0
        ? isolationEligible
        : eligible;
  const probabilistic = priorityPool.filter(
    (event) =>
      seededUnit(`${seed}-${event.id}-${week}`) < (event.trigger.probability ?? 1),
  );
  if (probabilistic.length === 0)
    return isTrainingWeek
      ? makeTrainingRoutineEvent(week, seed)
      : makeRoutineEvent(week, seed);
  const candidates = probabilistic;
  // A conversation left open for weeks has a better claim on a free evening
  // than a new opener. Still respect its conditions, gaps and probability roll.
  const continuation = candidates.find(e => e.causality?.chainId === "family" && (e.causality.step ?? 0) > 1);
  if (continuation) {
    const prefix = `chain:family:${Number(continuation.causality?.step) - 1}:week:`;
    const last = Number(tags.find(tag => tag.startsWith(prefix))?.slice(prefix.length));
    if (week - last >= 5) return personalizeCausalLifeEvent(continuation, familyProfileKey);
  }
  const ranked = [...candidates].sort((left, right) => {
    const leftScore =
      seededUnit(`${seed}-weekly-event-${week}-${left.id}`) *
      causalPriority(left);
    const rightScore =
      seededUnit(`${seed}-weekly-event-${week}-${right.id}`) *
      causalPriority(right);
    return rightScore - leftScore;
  });
  return personalizeCausalLifeEvent(ranked[0], familyProfileKey);
}

function makeTrainingRoutineEvent(week: number, seed: string): GameEvent {
  const variants: GameEvent[] = [
    {
      id: `training-routine-handout-${week}`,
      phase: "training",
      label: "外培日常 · 课间",
      title: "讲义在课间多出了一页",
      body: [
        "上午的讲师拖堂了十分钟，下一节课的人已经抱着电脑站在门口。你收拾桌面时，发现讲义最后多夹了一页没有页码的补充材料：像是上一届留下的整理，也可能只是助教临时打印的延伸题。周围的人有的抓紧拍照，有的趴在桌上补觉。培训日程不会为这页纸停下，你只能决定现在把注意力放在哪里。",
      ],
      trigger: { earliestWeek: week, latestWeek: week },
      concealConsequences: true,
      choices: [
        { id: `training-routine-handout-copy-${week}`, title: "拍下来，午休再判断是否值得看", preview: "", result: "你没有立刻挤进新知识里，只把页面拍清楚，并在文件名里记下讲师和章节。午休时你发现其中一半只是旧题重排，另一半却正好补上上午跳过的推导。筛选花去一点休息，却避免了把所有额外资料都当作必须完成；真正有用的两段被抄进了当天笔记，其余内容留在相册里等待以后再说。", effects: { reasoning: 0.3, san: -0.3 } },
        { id: `training-routine-handout-rest-${week}`, title: "把纸交给同桌，先去走廊透气", preview: "", result: "你请同桌替你保留一张，自己走到窗边喝水。十分钟里没有增加任何页数，耳边密集了一上午的术语却终于慢慢退开。下一节课开始前，同桌告诉你那页并非必讲内容，还把拍好的照片发来。你没有失去资料，只是不再要求自己在每一次偶然发现面前立即进入战斗状态。", effects: { san: 1.3, peerFavor: 0.3 } },
      ],
    },
    {
      id: `training-routine-dorm-${week}`,
      phase: "training",
      label: "集训日常 · 宿舍",
      title: "熄灯前的二十分钟",
      body: [
        "晚课结束后，宿舍里四个人都说只再看一会儿，台灯却一盏接一盏亮起来。有人复盘白天模考，有人排队洗澡，还有人把明早的闹钟设了三遍。你今天确实有几处没弄懂，也确实已经困得需要反复读同一句话。集训把学习、休息和同伴生活压进一个房间，继续或停下都会影响明天的状态。",
      ],
      trigger: { earliestWeek: week, latestWeek: week },
      concealConsequences: true,
      choices: [
        { id: `training-routine-dorm-one-${week}`, title: "只订正最关键的一题，然后按时熄灯", preview: "", result: "你把目标缩到那道真正影响后续理解的题，和上铺核对完关键前提便合上讲义。剩余错题仍在红笔圈里，没有因为停下而消失；可闹钟响起时，你至少能清楚记得昨晚弄懂了什么。克制没有换来夸张进步，只保护了第二天第一节课仍能工作的注意力。", effects: { reasoning: 0.25, san: 0.8 } },
        { id: `training-routine-dorm-all-${week}`, title: "趁记忆还热，把整套卷重新过完", preview: "", result: "你压低台灯，把每道错题都重新算了一遍。凌晨时思路一度变得很顺，几处漏洞也确实被补上；代价在第二天早课才出现，讲师讲到新的关键步骤时，你必须掐着手心才能保持清醒。下课后你从昨晚的订正里抽出一张空纸，请同桌补上早课漏听的那一步。", effects: { reasoning: 0.7, san: -2.2 } },
        { id: `training-routine-dorm-talk-${week}`, title: "收起卷子，听室友讲今天最崩溃的时刻", preview: "", result: "话题从一道离谱的实验题开始，很快变成谁在课堂上走神、谁偷偷想家、谁其实没听懂却不敢举手。没有人替别人解决问题，房间里的比较却松了一点。熄灯后你仍记得白天的失误，也知道它们并非只发生在自己身上；这段闲聊占去复盘时间，换回了几个人都更容易入睡的夜晚。", effects: { peerFavor: 0.8, san: 1.2 } },
      ],
    },
    {
      id: `training-routine-lunch-${week}`,
      phase: "training",
      label: "外培日常 · 午休",
      title: "陌生食堂里的一张空桌",
      body: [
        "培训点的食堂比学校更拥挤，课程表只给了四十分钟午休。你端着餐盘找到一张空桌，旁边几名外校选手正在讨论上午讲师留下的争议结论；另一侧靠窗的位置很安静，足够吃完饭后趴一会儿。外培机会珍贵，结识新同伴和保护下午状态也都不是浪费时间，区别只在你愿意承担哪一种缺失。",
      ],
      trigger: { earliestWeek: week, latestWeek: week },
      concealConsequences: true,
      choices: [
        { id: `training-routine-lunch-join-${week}`, title: "坐过去，先听他们怎样理解那段结论", preview: "", result: "你没有一坐下就宣布自己的答案，而是先听清几个人争论的其实是不同层级的问题。等你补上一条例外条件时，讨论终于从互相否定变成可以查证的分歧。午饭吃得有些匆忙，你却记住了两个外校名字，也得到一份晚上会发来的参考页码；收餐盘前，你们把名字对上了群里的头像。", effects: { social: 0.8, reasoning: 0.25, san: -0.5 } },
        { id: `training-routine-lunch-rest-${week}`, title: "坐到窗边，把这顿饭安静吃完", preview: "", result: "你没有因为身处外培就强迫自己抓住每一次交流，只把手机调成静音，慢慢吃完午饭。窗外没有熟悉的操场，楼下送货车倒车的声音反而让脑子短暂空了下来。下午回教室时，你错过了一段可能有用的讨论，却没有错过讲师开场的前二十分钟；这也是培训日程里一种真实的收益。", effects: { san: 1.5 } },
      ],
    },
  ];
  return variants[hashSeed(`${seed}-training-routine-${week}`) % variants.length];
}

function makeRoutineEvent(week: number, seed: string): GameEvent {
  const variants: GameEvent[] = [
    {
      id: `routine-library-${week}`,
      phase: "weekly",
      label: "每周日常 · 校园",
      title: "图书馆最后一排",
      body: ["晚自习临近结束，图书馆最后一排只剩你和两名竞赛生。管理员已经关掉半边灯，窗外的操场广播也停了。今天没有突发事件，恰恰因此，最后四十分钟显得完全属于你：可以再逼自己推进一点，也可以和身边的人交换那些不会写进周计划的近况。"],
      inspiration: "原创",
      trigger: { earliestWeek: week, latestWeek: week },
      choices: [
        {
          id: `routine-library-study-${week}`,
          title: "再看一节书",
          preview: "微小但稳定的积累",
          result: "你把计时器调到三十五分钟，只处理刚才卡住的那一小节。闭馆提示响起时，进度条并没有出现惊人的跳跃，但页边多了两个真正由自己推出来的箭头。你合上书时仍有些疲惫，却没有平日那种“坐了很久却不知道学了什么”的空心感；这几页会在之后的复习里成为可靠的落脚点。",
          effects: { module1: 0.4, san: -0.5 },
        },
        {
          id: `routine-library-chat-${week}`,
          title: "和队友聊几句",
          preview: "交换一点近况和情报",
          result: "你压低声音问起最近的训练，话题很快从一道难题滑到睡眠、家长和谁又在群里假装毫不焦虑。没有人提供秘密资料，也没有一句话能直接提高分数，但你终于知道别人同样会在熟悉章节里卡住、会害怕被队友超过。离开图书馆时，问题仍然存在，只是不再像只发生在你一个人身上。",
          effects: { peerFavor: 0.8, san: 0.5 },
        },
      ],
    },
    {
      id: `routine-canteen-${week}`,
      phase: "weekly",
      label: "每周日常 · 队内社交",
      title: "食堂的十分钟",
      body: ["午休只剩十分钟，食堂窗口已经开始收餐。队伍里两个人端着餐盘争论一道生态题，筷子在半空比画捕食关系；另一边的人埋头吃饭，只想在下午训练前获得片刻安静。你坐在两拨人中间，胃和大脑提出了完全不同的优先级。"],
      inspiration: "原创",
      trigger: { earliestWeek: week, latestWeek: week },
      choices: [
        {
          id: `routine-canteen-talk-${week}`,
          title: "加入讨论",
          preview: "也许能理清一个概念",
          result: "你把餐盘挪过去，先要求他们把“种群下降”究竟指数量、密度还是增长率说清楚。争论没有在十分钟内得到标准答案，却从互相重复结论变成了三个可以查证的问题。回教室后，有人真的找出教材页码发进群里。你把三个问题抄到页边，上课铃响时，餐盘里的饭还剩了几口。",
          effects: { reasoning: 0.5, peerFavor: 0.5, san: -0.3 },
        },
        {
          id: `routine-canteen-rest-${week}`,
          title: "安静吃饭",
          preview: "给脑子留一点空白",
          result: "你没有加入争论，把手机扣在桌面，认真吃完已经有些凉的饭。周围的术语仍不断飘过来，你却第一次允许自己不在每句话后面寻找考点。十分钟里没有任何知识增量，下午回到教室时，太阳穴的紧绷却缓了下来；老师翻出第一张图时，你还能把图例从头读完。",
          effects: { san: 1.2 },
        },
      ],
    },
    {
      id: `routine-corridor-${week}`,
      phase: "weekly",
      label: "每周日常 · 教练",
      title: "办公室门口",
      body: ["晚训结束后，你路过竞赛教练办公室，门开着一条缝。教练正对着电脑整理下周课表，桌边还摞着没有批完的卷子。你本来只是想问一道题，却在门口站了半分钟：问题还很模糊，进去可能得到指点，也可能只是暴露自己连哪里没懂都说不清。"],
      inspiration: "原创",
      trigger: { earliestWeek: week, latestWeek: week },
      choices: [
        {
          id: `routine-corridor-ask-${week}`,
          title: "进去问问",
          preview: "一次普通的请教",
          result: "你敲门后先把自己的推理从头讲了一遍，讲到第三步时便听出哪里不对。教练没有接过草稿替你算完，只圈出那个被你默认成立的条件，又从书架抽出一本参考书让你查。谈话不到五分钟，却比直接得到答案更让人踏实；离开办公室时，你知道下一步该验证什么，也更清楚以后怎样提出一个值得讨论的问题。",
          effects: { coachFavor: 0.6, reasoning: 0.4, san: -0.3 },
        },
        {
          id: `routine-corridor-note-${week}`,
          title: "先自己想",
          preview: "把问题记下来，暂时不打扰",
          result: "你没有敲门，而是在走廊长椅上把疑问重新写了一遍：已知条件、自己的推导、矛盾出现的位置，以及最想确认的一步。写到最后，你已经解决了其中一半，剩下的部分也不再是一团“我不会”。第二天再去办公室时，教练看完只问了两个问题；暂缓请教没有变成逃避，反而让这次交流更具体。",
          effects: { mindset: 0.3 },
        },
      ],
    },
  ];
  return variants[hashSeed(`${seed}-routine-${week}`) % variants.length];
}

function makeHotelEvent(attemptNumber: 1 | 2): GameEvent {
  return {
    id: `provincial-${attemptNumber}-hotel`,
    phase: "exam",
    label: `省赛流程 · 第${attemptNumber}次参赛 · 考前入住`,
    title: "考试前一晚，你抵达考点附近的酒店。",
    archive: { category: "赛事与考试", group: "联赛流程", clusterKey: "provincial-eve",
      variantKey: String(attemptNumber), variantLabel: `第${attemptNumber}次联赛`, order: 1, timingNote: "联赛考试周，正式考试之前" },
    body: [
      "大堂里全是抱着教材和透明文件袋的竞赛生。教练在群里发了最后一条通知：晚上九点后禁止集体对题。",
      "父母可以留下陪你，也可以让你跟队伍统一行动。床头的水杯已经放好，爸爸还在门口问，明早谁来叫你。",
    ],
    trigger: { earliestWeek: 1, latestWeek: 104 },
    choices: [
      {
        id: `hotel-parent-${attemptNumber}`,
        title: "让父母陪同，早点结束复习",
        preview: "SAN +3 · 竞赛支持 +1 · 心态 +1",
        result: "父母把房间里的速查页收拢到桌角，没有再追问省队线，也没有临时搜来所谓押题资料。母亲确认了三遍闹钟，父亲把准考证、身份证和两支笔并排放在门边，随后主动结束话题。十点前灯便熄了，隔壁队员还在走廊讨论争议题时，你已经躺下。焦虑没有完全消失，却终于不必同时照顾一家人的期待。",
        effects: {
          san: 3,
          familySupport: 1,
          mindset: 1,
          tags: [`第${attemptNumber}次省赛-父母陪考`],
        },
      },
      {
        id: `hotel-team-${attemptNumber}`,
        title: "跟队友拼房，参加教练考前会",
        preview: "同学好感 +2 · 教练好感 +1 · SAN -1",
        result: "教练把考前会严格控制在二十分钟，只重复入场时间、涂卡顺序和遇到陌生题时的弃题原则，没有再塞进任何新知识。散会后，室友仍忍不住提起群里争了半天的那道题，你们约好只查一个条件便关灯。讨论最终多用了十分钟，却也让彼此确认明天有人会一起出门、一起承担紧张，而不是独自守着倒计时。",
        effects: {
          peerFavor: 2,
          coachFavor: 1,
          san: -1,
          tags: [`第${attemptNumber}次省赛-队伍住宿`],
        },
      },
      {
        id: `hotel-late-study-${attemptNumber}`,
        title: "独自住下，把速查页再过一遍",
        preview: "教材保持率小幅提高 · SAN -4 · 心态 -1",
        result: "你把速查页摊满半张床，从熟悉章节一路翻到最担心的细节。凌晨一点时，你确实重新记住了几个术语和两条易混结论，却也开始把每一页都想象成明天一定会考的内容。关灯以后，大脑仍在自动出题，走廊每次开门都让你醒来。新增的记忆是否能抵消睡眠损失还不知道，考前夜却已经被复习完整占据。",
        effects: {
          san: -4,
          mindset: -1,
          reasoning: 0.5,
          tags: [`第${attemptNumber}次省赛-考前熬夜`],
        },
      },
    ],
  };
}

function makePostExamRouteEvent(attemptNumber: 1 | 2): GameEvent {
  return {
    id: `provincial-${attemptNumber}-post-route`,
    phase: "exam",
    label: "省赛流程 · 等待评议稿",
    title: "教练问，明天去不去集训？",
    body: [
      "你还在跟旁边的人核最后一题，教练已经在群里收名字了。有人问能不能等评议稿出来再报，教练回了一张车票截图。明早七点二十，学校门口集合。",
      "「你们自己估一下。先去的我给办假，名单出来没进就回来。要去的把名字打上，别光在群里接龙问带几件衣服。」",
    ],
    trigger: { earliestWeek: 1, latestWeek: 104 },
    choices: [
      {
        id: `post-experiment-${attemptNumber}`,
        title: "先去集训，等名单",
        preview: "",
        result: "你把名字打进群里，回家翻出旅行袋。第二天车都开上高架了，后排还在争那一小问到底该选什么。到了地方，老师照着刚打印的花名册点人，点完又问了一遍，谁是先来跟班、还在等消息的？你举了手。回头一看，后排那几个也都举着。",
        effects: {
          experiment: 4,
          san: -2,
          tags: [`第${attemptNumber}次省赛后-实验路线`],
        },
      },
      {
        id: `post-theory-${attemptNumber}`,
        title: "继续理论，为下一次机会准备",
        preview: "思辨 +2 · 心态 +1",
        result: "你按照先前的计划摊开下一本书，挑了那几道考场上读不懂的题去查。群里有人算出新的省队线，你停下来点开过一次，表格还没有出处。关掉手机时窗外已经暗了，你用铅笔把没查完的那题抄到新一页，明早还能接着找。",
        effects: {
          reasoning: 2,
          mindset: 1,
          tags: [`第${attemptNumber}次省赛后-理论路线`],
        },
      },
      {
        id: `post-quit-${attemptNumber}`,
        title: "暂时退赛，开始补常规",
        preview: "常规 +5 · SAN +3 · 教练好感 -2",
        result: "你把竞赛书按模块收进柜子，只留下可能与常规课程重合的部分，第二天便回到原班跟随课表。正式结果仍会公布，你也没有宣布自己永远离开，但等待不再占满全部生活。陌生章节和堆积的作业很快暴露出回归的难度，班主任为你列出补课顺序。暂时退赛带来了喘息，也意味着必须用行动重新接上另一条被搁置许久的路线。",
        effects: {
          academics: 5,
          san: 3,
          coachFavor: -2,
          tags: [`第${attemptNumber}次省赛后-准备退赛`],
        },
      },
    ],
  };
}

function makeEvaluationDraftEvent(attempt: ProvincialAttempt): GameEvent {
  const individual = !attempt.appealReview && attempt.appealDelta > 0;
  return {
    id: `provincial-${attempt.attemptNumber}-evaluation-draft`,
    phase: "exam",
    label: "省赛流程 · 答案评议稿",
    title: `评议稿公布：重新估分 ${formatCompetitionPoints(attempt.draftScore)} / ${PROVINCIAL_MAX_SCORE}。`,
    body: [
      `得分率 ${formatNumber(provincialScoreRate(attempt.draftScore))}%。机构答案经过三周争议后，部分题目接受了新答案，也有题目被建议删除；重新计算后，你的暂估排名约为全省第 ${attempt.draftRank} 名。`,
      ...(familiarProvincialLine(attempt, attempt.draftScore, true)
        ? [familiarProvincialLine(attempt, attempt.draftScore, true)!]
        : []),
      individual ? "你把记下来的答案和分数明细对了两遍，有一道题还是算不拢。教练让你把题号圈出来，问要不要替你申请核分。"
      : attempt.appealDelta > 0
        ? "你发现仍有一道题存在可以引用教材或论文反驳的空间。申诉若被接受，会对所有相关选手统一改分。"
        : "你检查了争议题，目前没有发现足以改变统一评分规则的明确证据。",
    ],
    trigger: { earliestWeek: 1, latestWeek: 104 },
    choices: [
      {
        id: `appeal-${attempt.attemptNumber}`,
        title: individual ? "请教练替我核一下这道题" : "整理证据，请教练提交申诉",
        preview:
          individual ? "申请个人核分 · SAN -3"
          : attempt.appealDelta > 0
            ? "存在有效证据 · 可能触发统一改分 · SAN -3"
            : "证据较弱 · 仍可尝试 · SAN -3",
        result:
          individual ? "教练把你的准考证号念了一遍。你跟着核到最后一位，才把圈了题号的那张纸递过去。他把纸夹在登记表里，说等名单下来一起看。"
          : attempt.appealDelta > 0
            ? "你把教材页码、论文图表、题干条件和推理链压缩成一页说明，逐项区分知识错误、表述歧义与自己可能的误读。教练删去情绪化措辞，又要求你补上原文截图，才以学校名义提交评议组。证据并不保证改分，但这份不同意见终于不再只是群聊里的愤怒，而成为所有相关选手都能被统一核验的正式材料。"
            : "你仍把能够找到的教材表述和答题回忆整理出来，教练看完后指出证据不足，却没有阻止你提交。材料最终被转交评议组，同时明确标注目前无法证明统一评分存在错误。你完成了申诉流程，也必须接受它很可能不会改变结果；之后的准备仍按原估分区间进行，不能把全部希望寄托在一次缺少关键依据的复核上。",
        effects: {
          san: -3,
          coachFavor: 1,
          reasoning: 1,
          tags: [`第${attempt.attemptNumber}次省赛-提交申诉`],
        },
      },
      {
        id: `accept-draft-${attempt.attemptNumber}`,
        title: "接受评议稿，停止反复估分",
        preview: "SAN +2 · 心态 +1",
        result: "你接受教练整理后的评议稿，把教材依据、争议点和自己的估分区间一并存档，随后关闭不断滚动的群聊提醒。有人仍在传播新的答案版本，也有人声称掌握内部名次，但这些消息都无法再被核实。最终线尚未公布，焦虑当然没有结束；只是此刻已经没有新的证据值得用一整晚追逐。你决定先让等待恢复成等待，而不是另一场无法交卷的考试。",
        effects: {
          san: 2,
          mindset: 1,
          tags: [`第${attempt.attemptNumber}次省赛-接受评议稿`],
        },
      },
    ],
  };
}

function officialProvincialResult(attempt: ProvincialAttempt, storyTags: string[]) {
  const appealed = storyTags.includes(`第${attempt.attemptNumber}次省赛-提交申诉`);
  const review = attempt.appealReview;
  // Older saves have only the player's pre-rolled adjustment. Never reroll an
  // existing list or invent answers for competitors missing from a legacy save.
  const apply = appealed && (review?.accepted ?? true);
  const finalScore = attempt.finalScore ?? leaguePoints(attempt.draftScore + (apply ? attempt.appealDelta : 0));
  let field = attempt;
  if (apply && review && attempt.finalScore === undefined) {
    const competitorScores = attempt.competitorScores.map((score, i) => leaguePoints(score + (review.gains[i] ?? 0)));
    // simulateProvincialExam appends named rivals after anonymous entrants.
    const firstNamed = competitorScores.length - attempt.namedResults.length;
    const namedResults = attempt.namedResults.map((row, i) => ({ ...row, score: competitorScores[firstNamed + i] }));
    field = { ...attempt, competitorScores, namedResults };
  }
  const finalRank = rankAgainst(field.competitorScores, finalScore);
  return { ...field, finalScore, finalRank, enteredTeam: finalRank <= attempt.teamPlaces,
    finalAward: provincialAward(finalRank, attempt),
    namedResults: rankedNamedProvincialResults(field, finalScore) };
}

function makeOfficialResultEvent(
  attempt: ProvincialAttempt,
  storyTags: string[],
): GameEvent {
  const official = officialProvincialResult(attempt, storyTags);
  const { finalScore, finalRank, finalAward: award, enteredTeam: entersTeam } = official;
  const nearby = familiarProvincialLine(official, finalScore);
  const review = attempt.appealReview;
  const trainedEarly = storyTags.includes(`第${attempt.attemptNumber}次省赛后-实验路线`);
  const lastList = !entersTeam && attempt.attemptNumber === 2
    ? faustAside("list", storyTags, e => applyStoryTextOverride(e, loadStoryTextOverrides())) : "";
  const outcomeTag = entersTeam
    ? `第${attempt.attemptNumber}次省赛-进入省队`
    : `第${attempt.attemptNumber}次省赛-${award}`;
  return {
    id: `provincial-${attempt.attemptNumber}-official-result`,
    phase: "exam",
    label: "省赛流程 · 最终名单",
    title: entersTeam
      ? `省队线公布：全省第 ${finalRank} 名，进入省队。`
      : `最终排名：全省第 ${finalRank} 名，${award}。`,
    body: [
      `最终有效得分 ${formatCompetitionPoints(finalScore)} / ${PROVINCIAL_MAX_SCORE}，得分率 ${formatNumber(provincialScoreRate(finalScore))}%。本届省一截止第 ${attempt.firstPrizeEnd} 名，省二截止第 ${attempt.secondPrizeEnd} 名，省三截止第 ${attempt.thirdPrizeEnd} 名。`,
      ...(!review && attempt.appealDelta > 0 && storyTags.includes(`第${attempt.attemptNumber}次省赛-提交申诉`)
        ? [`教练把核分回执递给你。复核过那道题，你的成绩比评议稿多了${formatCompetitionPoints(finalScore - attempt.draftScore)}分。`] : []),
      ...(review && storyTags.includes(`第${attempt.attemptNumber}次省赛-提交申诉`) ? [
        review.accepted
          ? `第${review.question}题的那一小问，两种答案都算对。全省的卷子按新答案重算了一遍，你多了${formatCompetitionPoints(finalScore - attempt.draftScore)}分。`
          : `你先去看第${review.question}题。评议组保留了原答案，分数没变。`,
      ] : []),
      ...(nearby ? [nearby] : []),
      `本届省队共 ${attempt.teamPlaces} 人。` + (entersTeam
        ? trainedEarly ? "教练把你的假条续到了国赛结束。" : "从本周起停课集训，直到国赛结束。"
        : attempt.attemptNumber === 1
          ? trainedEarly ? "这期集训到今天为止，班主任让你这周回班。" : "你还可以参加明年的联赛。"
          : "两次联赛都考完了，教练约你回校办离队手续。"),
      ...(lastList ? [lastList] : []),
    ],
    trigger: { earliestWeek: 1, latestWeek: 104 },
    choices: [
      {
        id: `record-official-${attempt.attemptNumber}`,
        title: entersTeam
          ? "确认名单，准备国赛阶段"
          : attempt.attemptNumber === 2
            ? "确认最后一次联赛结果，开始离队交接"
            : trainedEarly ? "收拾东西，回班" : "记下成绩",
        preview: "",
        result: trainedEarly
          ? entersTeam
            ? "行李袋已经拉上了，车票还差一步付款。教练打来电话问你跑哪儿去了，下午换教室，大家都在等你。你把付款页面关掉，从包底翻出那本记录册。走到楼梯口才想起来，得先给家里发一句，今晚不用来接了。"
            : attempt.attemptNumber === 1
              ? "同屋帮你把箱子拎下楼，说有空回学校找你吃饭。你在车上睡了一路，醒来时班长发来一张座位表，怕你找不到，还在你的名字上画了个圈。回班一看，桌上那摞卷子倒是没挪地方，最上面一张写着你的名字，底下全是空白。"
              : "你把借来的钥匙还给前台。对方翻到登记簿那一页，问下期来的时候还住这间吗。你说不来了。车上教练把离队表发了过来，手机横过来才看得全。最后一栏要填离队日期，你看了眼屏幕顶上的星期，点开日历。"
          : entersTeam
            ? "教练在群里发了句「今晚开会」，随后上传了实验服尺寸表和第一轮集训安排。你截完榜单，退出来又点开一回，对着那一行重新认了自己的名字。旁边有人已经在问哪天报到。你翻出校服的标签对照尺码，发现表格要求今晚就填。"
            : attempt.attemptNumber === 1
              ? "班里有人隔着两排桌子问你，明年还考吗？你说等会儿再聊，低头把成绩截了图。那张图你裁了两遍，第二遍又把刚裁掉的省队线留了下来。"
              : "教练来收柜子钥匙。你把里面的东西一样样掏出来，摸到一本没写名字的习题集，翻到扉页才认出是上届借来的。你给对方拍了张照片，问寄到哪儿。",
        effects: {
          coachFavor: entersTeam ? 5 : award === "省一等奖" ? 2 : -1,
          familySupport: entersTeam
            ? 18
            : award === "省一等奖"
              ? 4
              : award === "省二等奖"
                ? 0.5
                : award === "省三等奖"
                  ? -1
                  : -3,
          mindset: entersTeam ? 3 : -1,
          tags: [
            outcomeTag,
            `第${attempt.attemptNumber}次省赛-${award}`,
            `第${attempt.attemptNumber}次省赛-最终名单确认`,
          ],
        },
      },
    ],
  };
}

type StandingContacts = {
  relationships?: Readonly<Record<string, DeepRelationship>>;
  storyTags?: readonly string[];
  retiredRivalIds?: readonly string[];
  week?: number;
  social?: number;
};

function personallyKnownRival(rival: Rival, { relationships, storyTags }: StandingContacts) {
  const relation = relationships?.[rival.id];
  return storyTags?.includes(externalContactTag(rival.id)) || Boolean(relation &&
    (["friend", "dating", "crush", "broken-up", "strained"].includes(relation.route) ||
      (rival.scope.startsWith("school-") && relation.meaningfulInteractions > 0)));
}

// A published name isn't permission to message someone. Check the current
// relationship as well: the player may have met them since the exam.
function standingContact(
  row: { rivalId: string; knownAtExam?: boolean },
  contacts: StandingContacts,
) {
  const id = row.rivalId;
  const boundary = contacts.relationships?.[id]?.friendshipBoundary;
  if (contacts.retiredRivalIds?.includes(id) || boundary === "closed") return;
  if (boundary === "civil") return "civil";
  const rival = allPossibleRivals.find(r => r.id === id);
  if (rival && personallyKnownRival(rival, contacts)) return "private";
  if (externalRelationshipProfile(id)) return;
  if (row.knownAtExam) return "private";
  if (row.knownAtExam === false) return;
  // Old generated entrants have no unlock thresholds. Allow a first meeting
  // in the corridor, never an unsolicited message through a missing contact.
  if (!rival) return "introduce";
  if ((contacts.week ?? 0) >= rival.revealWeek && (contacts.social ?? 0) >= rival.revealSocial) return "private";
}

function makeNamedProvincialAftermathEvent(
  attempt: ProvincialAttempt,
  contacts: StandingContacts,
): GameEvent | null {
  const playerScore = attempt.finalScore ?? attempt.draftScore;
  const playerRank = attempt.finalRank ?? rankAgainst(attempt.competitorScores, playerScore);
  const nearby = rankedNamedProvincialResults(attempt, playerScore).sort(
    (a, b) => {
      const aStory = allPossibleRivals.some((rival) => rival.id === a.rivalId) ? 0 : 1;
      const bStory = allPossibleRivals.some((rival) => rival.id === b.rivalId) ? 0 : 1;
      return (
        aStory - bStory ||
        Math.abs(a.rank - playerRank) - Math.abs(b.rank - playerRank)
      );
    },
  );
  const focus = nearby.find(row => standingContact(row, contacts) === "private");
  if (!focus) {
    const civil = nearby.find(row => standingContact(row, contacts) === "civil");
    if (!civil) return null;
    return {
      id: `provincial-${attempt.attemptNumber}-named-aftermath-civil-${civil.rivalId}`,
      phase: "exam", label: "联赛之后 · 熟人榜单", title: "碰见了",
      body: [
        playerRank === civil.rank ? `你和${civil.name}并列全省第 ${playerRank} 名。`
          : `你是全省第 ${playerRank} 名，${civil.name}是第 ${civil.rank} 名。`,
        civil.school === "本校"
          ? `你拐过楼梯口，差点跟${civil.name}撞上。你们各往旁边让了让，点了点头。楼下有人喊你，问名单是不是已经贴出来了。`
          : `群里有人发了张考场门口的合照。你认出后排的${civil.name}。照片拍糊了，你把它放大了两次，才看清那只举起来挡太阳的手。`,
      ],
      concealConsequences: true, visualNovel: true, trigger: { earliestWeek: 1, latestWeek: 120 },
      choices: [
        { id: "named-result-keep", title: "把名单存下来", preview: "",
          result: "文件名后面多了个（1）。你这才发现，早上在班群里已经存过一份。", effects: {} },
        { id: "named-result-leave", title: "先去吃饭", preview: "",
          result: "到食堂还不到十一点半，卖面的窗口没人排队。你端着碗，在靠风扇的那一排坐下。", effects: { san: 1 } },
      ],
    };
  }
  const playerAhead = playerRank < focus.rank;
  const playerTied = playerRank === focus.rank;
  return {
    id: `provincial-${attempt.attemptNumber}-named-aftermath-${focus.rivalId}`,
    phase: "exam",
    label: "联赛之后 · 熟人榜单",
    title: playerTied
      ? `你和${focus.name}并列了。`
      : playerAhead
      ? `这一次，你的名字排在${focus.name}前面。`
      : `${focus.name}的名字先于你出现在榜单上。`,
    body: [
      playerTied
        ? `你和${focus.name}并列全省第 ${playerRank} 名。`
        : `你是全省第 ${playerRank} 名，${focus.name}是第 ${focus.rank} 名。`,
      "表格太宽，拖到右边就看不见姓名了。你拿指甲抵着屏幕边沿，从名字那一栏一点点划到分数那一栏，又倒回去核对了一遍。",
    ],
    concealConsequences: true,
    visualNovel: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [
      {
        id: `named-result-message-${focus.rivalId}`,
        title: "发条消息",
        preview: "",
        result: playerTied
          ? `${focus.name}截了并排的两行名字，问你是不是也卡在最后那张图上。你们各拍了一页草稿纸，圈出来的地方倒不太一样。`
          : playerAhead
          ? `${focus.name}先祝贺了你，随后才说自己会不会继续。你删掉了原本想发的复盘建议，只问TA暑假准备怎么过。`
          : `${focus.name}没有用安慰的语气，只把自己也做错的几道题发了过来。你们第一次承认，同一张卷子可以让两个人同时不甘心。`,
        effects: { peerFavor: 2, san: 0.5, tags: [`${focus.rivalId}-联赛后保持联系`] },
      },
      {
        id: `named-result-compare-${focus.rivalId}`,
        title: "把两人的分模块结果逐项比较",
        preview: "比较可能带来进步，也会延长考后的紧绷。",
        result: playerTied
          ? "四个模块对下来，你们只有总分碰巧一样。你把最后两题空着，对方写完了，却在植物那几页丢掉了同样多的分。你们用了两种颜色标出各自想回头看的题，一页纸上几乎没有重叠。"
          : "你们把四个模块的得分、犹豫题和时间分配逐项摊开，找到了差距最大的部分，也发现总分接近并不意味着失分方式相同：有人败在知识空白，有人则把会做的题留在最后。榜单被重新拆回一道道可以复盘的题，原本笼统的输赢因此有了可执行的方向；只是每次看见对方领先的那一栏，胜负感仍会从分析表格下面冒出来。",
        effects: { reasoning: 0.5, problemSpeed: 0.5, san: -2, tags: [`${focus.rivalId}-联赛后对表`] },
      },
      {
        id: `named-result-distance-${focus.rivalId}`,
        title: "暂时不联系，让结果先沉淀一周",
        preview: "保持距离也是一种处理方式。",
        result: "你关掉榜单，也暂时退出不断更新的群聊，没有立刻把祝贺、遗憾或不甘投向另一个人。接下来一周，你几次点开对话框，又觉得任何一句话都像在借名次索要回应，于是重新按灭屏幕。这段停顿让情绪有机会从比赛结果里分离，也让对方无法知道你是在体谅、逃避还是疏远；有些关系经得住安静，有些张力则会被未说明的沉默留下。",
        effects: { san: 1.5, mindset: 0.3, peerFavor: -0.5 },
      },
    ],
  };
}

function makeNationalCampChoiceEvent(attemptNumber: 1 | 2): GameEvent {
  return {
    id: `national-${attemptNumber}-camp-choice`,
    phase: "training",
    label: "国赛备赛 · 本校外培路线",
    title: "省队名单确认后，本校教练开始联系实验机构与模考。",
    body: [
      "省队并不会把所有学校集中起来训练。五月到八月，各校教练分别联系机构、大学实验室和模考；不同学校的安排甚至可能完全不同。",
      "你的教练给出了几套可报销的方案。理论卷与实验模考都会有，但实验训练更密集；你仍可以决定额外时间偏向哪一端。",
    ],
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [
      {
        id: `national-camp-experiment-${attemptNumber}`,
        title: "额外参加实验强化外培",
        preview: "实验增长更快 · 理论自由时间更少 · SAN -2",
        result: "你接受了额外实验安排，开始在几间设备和规程都不同的实验室之间轮转。第一次离心时你因为配平被叫停，解剖课上也不得不重新适应刀具，但记录表上逐渐少了低级失误。离心机、显微镜和解剖台取代了大部分普通课桌，手上的熟练度确实增长；与此同时，理论整卷只能被压到晚间，恢复时间也比计划中更快消失。",
        effects: {
          experiment: 3,
          san: -2,
          tags: ["国赛集训-实验强化"],
        },
      },
      {
        id: `national-camp-theory-${attemptNumber}`,
        title: "额外参加文献题与理论模考",
        preview: "思辨增长更快 · 实验训练主要依赖本校教练安排",
        result: "外培群从第一天起便不断上传论文、图表题和限时整卷，你把额外时段几乎全留给文献阅读与理论模考。教练报名的基础实验课仍照常参加，但你不再追加操作训练，更多时候只在纸面上推演实验结果。几周后，陌生材料不再轻易打乱节奏，理论判断也更连贯；只是当同队成员讨论仪器手感时，你清楚这条路线把风险留在了另一端。",
        effects: {
          reasoning: 2.5,
          san: -1,
          tags: ["国赛集训-理论强化"],
        },
      },
      {
        id: `national-camp-balanced-${attemptNumber}`,
        title: "只跟本校教练安排，保留恢复时间",
        preview: "实验与理论均衡 · 心态 +2 · 教练好感 +1",
        result: "你没有追着其他学校的课表继续加码，只完成本校教练已经报名的实验与理论训练，并把空出的晚上固定留给复盘和睡眠。看见外培群晒出新题时，你仍会担心自己少学了一层，教练也要求你用阶段成绩证明这不是懈怠。好在课程之间终于留下了消化的间隙，错题能够回到教材，操作失误也能在下一次训练前被真正整理。",
        effects: {
          mindset: 2,
          coachFavor: 1,
          tags: ["国赛集训-均衡路线"],
        },
      },
    ],
  };
}

function nationalHost(seed: string, attemptNumber: 1 | 2) {
  const hosts = ["海岚省", "江岳省", "云川省", "南岭省", "临海省", "北湖省"];
  return hosts[
    hashSeed(`${seed}-national-host-${attemptNumber}`) % hosts.length
  ];
}

function makeNationalEveEvent(attemptNumber: 1 | 2, week: number): GameEvent {
  const story = nationalEveText[attemptNumber];
  return {
    id: `national-${attemptNumber}-eve`,
    phase: "exam",
    label: "全国决赛 · 报到前夜",
    title: story.title,
    body: [story.body],
    archive: { category: "赛事与考试", group: "国赛流程", clusterKey: "national-eve",
      variantKey: String(attemptNumber), variantLabel: `第${attemptNumber}次联赛晋级国赛`,
      order: 1, timingNote: "国赛周，报到与开幕式之前" },
    concealConsequences: true,
    trigger: { earliestWeek: week, latestWeek: week },
    choices: story.choices.map(([key, title, result]) => ({
      id: `national-eve-${key}-${attemptNumber}`, title, result, preview: "", effects: {},
    })),
  };
}

function makeNationalOpeningEvent(
  attemptNumber: 1 | 2,
  seed: string,
): GameEvent {
  const host = nationalHost(seed, attemptNumber);
  return {
    id: `national-${attemptNumber}-opening`,
    phase: "exam",
    label: `全国决赛 · ${host}`,
    title: "各省队伍在门外排齐了",
    body: [
      attemptNumber === 1
        ? `今年国赛在${host}举行。你把省队服的袖口卷起来，转身才发现刚对过名字的人就排在身后。开幕前领队发了下午的考场图，有几个人已经在查看怎么走。`
        : `今年的国赛会场在${host}。签到处沿墙贴了一整排省牌，你绕到另一边，才看见领队举手。把胸牌翻正时，有人从队尾喊你，问侧门出去能不能绕到吃饭的地方，你抬头看了一眼图，正好和下午进考场走的是同一段路。`,
      "等完开幕式，离下午进理论考场还有一段时间。",
    ],
    concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [
      {
        id: `national-opening-network-${attemptNumber}`,
        title: "和外省熟人交换队徽，观察全国对手",
        preview: "社交 +2 · 同学好感 +1 · SAN -1",
        result: "你拆开队徽的包装，问旁边那队愿不愿意换。他们有个人在群里说话很多，站到跟前倒只问你午饭去哪吃。聊了几句，有人过来数队伍，把你也算进了他们那一排。你赶忙说自己还要回本队，临走把对方刚画的食堂路线存了下来。",
        effects: { social: 2, peerFavor: 1, san: -1 },
      },
      {
        id: `national-opening-rest-${attemptNumber}`,
        title: "仪式结束后立刻回房休息",
        preview: "SAN +2 · 心态 +1",
        result: "你和队友说一声就回房，吃完带上来的东西，把窗帘拉了一半。闹钟响前，楼下有人发了几张合照，你只打开最上面那张看了一眼。等去集合时，室友把没换出去的队徽从兜里倒给你看。你认出其中一枚，想起那队就坐在你们斜对面。",
        effects: { san: 2, mindset: 1 },
      },
    ],
  };
}

function nearbyNationalResults(
  attempt: NationalAttempt,
  stage: "theory" | "final" = "final",
) {
  const playerRank =
    stage === "theory" ? attempt.theoryRank : (attempt.finalRank ?? attempt.theoryRank);
  return [...(attempt.namedResults ?? [])].sort((a, b) => {
    const aStory = allPossibleRivals.some((rival) => rival.id === a.rivalId) ? 0 : 1;
    const bStory = allPossibleRivals.some((rival) => rival.id === b.rivalId) ? 0 : 1;
    const rankA = stage === "theory" ? a.theoryRank : a.finalRank;
    const rankB = stage === "theory" ? b.theoryRank : b.finalRank;
    return aStory - bStory || Math.abs(rankA - playerRank) - Math.abs(rankB - playerRank);
  });
}

function makeNationalListRevisionEvent(attempt: NationalAttempt): GameEvent {
  const source = weeklySocialEvents.find((event) => event.id === "national-list-midnight-revision");
  if (!source) throw new Error("缺少国赛名单深夜更正事件");
  return {
    ...source,
    id: `national-${attempt.attemptNumber}-list-revision`,
    phase: "exam",
    label: "全国决赛 · 实验分组更正",
    concealConsequences: true,
    archive: { category: "赛事与考试", group: "国赛流程", clusterKey: "national-list-revision", variantKey: String(attempt.attemptNumber), variantLabel: `第${attempt.attemptNumber}次国赛`, order: 4, timingNote: "仅在理论晋级实验后、实验考试开始前触发" },
    trigger: { earliestWeek: attempt.theoryWeek, latestWeek: attempt.theoryWeek },
    choices: source.choices.map((choice) => ({ ...choice, id: `${choice.id}-${attempt.attemptNumber}` })),
  };
}

function assessmentFollowUpEvent(recap: AssessmentRecap, queued: GameEvent | null) {
  return recap.nationalStage === "theory" && recap.nationalAttempt
    ? makeTheoryNightEvent(recap.nationalAttempt)
    : queued;
}

function healthAwareEventChoices(event: GameEvent, stats: Pick<PlayerStats, "san" | "mindset">, week: number) {
  const choices = eventChoicesForDisplay(event);
  const lab = event.id.match(/^national-([12])-list-revision$/);
  if (!lab) return choices;
  const attendance = healthExamAttendance(stats.san, stats.mindset,
    { id: `national-experiment-${lab[1]}-${week}`, title: "国赛实验考试", type: "competition" });
  if (attendance === "attend") return choices;
  const absence: GameChoice = { id: "health-skip-national-lab", title: attendance === "unable" ? "把名单上的情况告诉领队" : "向领队说明，实验请假", preview: "",
    result: "领队在自己那张名单上做了记号。你把还没拆开的材料放回文件袋，跟他核对由谁向赛务登记。理论成绩还在；已经排好的实验位由赛务另作安排。", effects: {} };
  return attendance === "unable" ? [absence] : [...choices, absence];
}

function nationalFlowArchive(attempt: NationalAttempt, stage: string, order: number, timingNote: string, byQualification = true) {
  const variant = attempt.qualifiedForExperiment ? "advanced" : "theory-only";
  return {
    category: "赛事与考试", group: "国赛流程", clusterKey: `national-${stage}`,
    variantKey: byQualification ? `${attempt.attemptNumber}-${variant}` : String(attempt.attemptNumber),
    variantLabel: `第${attempt.attemptNumber}次国赛${byQualification ? (variant === "advanced" ? " · 进入实验" : " · 理论止步") : ""}`,
    order, timingNote,
  };
}

function makeTheoryNightEvent(attempt: NationalAttempt, forEditor = false): GameEvent {
  const nearby = [...(attempt.namedResults ?? [])]
    .sort((a, b) => Math.abs(a.theoryRank - attempt.theoryRank) - Math.abs(b.theoryRank - attempt.theoryRank))
    .slice(0, 3);
  const qualified = attempt.qualifiedForExperiment;
  const story = nationalTheoryText[qualified ? "advanced" : "theory-only"];
  return resolveEventTextVariables({
    id: `national-${attempt.attemptNumber}-theory-night`,
    phase: "exam", label: "全国决赛 · 理论排名公布",
    title: story.title,
    body: [story.body, "理论原始分 {理论原始分}，T 分 {理论T分}。", ...(forEditor || nearby.length ? ["同榜选手 · {熟人理论名单}"] : [])],
    textVariables: forEditor ? undefined : {
      理论排名: String(attempt.theoryRank), 理论原始分: formatCompetitionPoints(attempt.theoryRaw, EXAM_SCORE_CEILING_PERCENT), 理论T分: formatCompetitionPoints(attempt.theoryT),
      熟人理论名单: nearby.map((item) => `${item.name}第${item.theoryRank}名（${item.qualifiedForExperiment ? "进入实验" : "理论止步"}）`).join("；"),
    },
    archive: nationalFlowArchive(attempt, "theory-night", 3, "理论复盘之后，按本局最终理论结算分流"),
    concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [{
      id: `national-theory-confirm-${attempt.attemptNumber}`, title: story.choice, preview: "", result: story.result,
      effects: {
        san: qualified ? -2 : -3, mindset: qualified ? 2 : -2,
        tags: [`第${attempt.attemptNumber}次国赛-${qualified ? "进入实验" : "理论止步"}`],
      },
    }],
  });
}

function makeNationalRestEvent(attempt: NationalAttempt, forEditor = false, contacts: StandingContacts = {}): GameEvent {
  const rows = nearbyNationalResults(attempt, "theory");
  const familiar = rows.find(row => standingContact(row, contacts) === "private");
  const civil = !familiar && !forEditor && rows.find(row => standingContact(row, contacts) === "civil");
  const nearby = familiar ?? (civil || forEditor ? undefined : rows.find(row => standingContact(row, contacts) === "introduce"));
  const story = nationalRestText[attempt.qualifiedForExperiment ? "advanced" : "theory-only"];
  const rivalTextId = `national-rest-rival-editor-${attempt.attemptNumber}`;
  return resolveEventTextVariables({
    id: `national-${attempt.attemptNumber}-rest-day`, phase: "exam", label: "全国决赛 · 休息日",
    title: story.title, body: [story.body, ...(civil ? [
      "电梯门开了，{赛场对手}正从里面出来。你往边上让了半步，两个人点点头。等你进去，楼层已经有人替你按了。",
    ] : [])], concealConsequences: true,
    textVariables: forEditor ? undefined : { 赛场对手: nearby?.name ?? (civil ? civil.name : "同队选手") },
    archive: nationalFlowArchive(attempt, "rest-day", 6, "本次国赛颁奖前，按是否参加实验分流"),
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [
      { id: `national-rest-walk-${attempt.attemptNumber}`, title: "和队友去附近吃点东西", preview: "", result: story.walk, effects: { san: 4, peerFavor: 2 } },
      { id: `national-rest-estimate-${attempt.attemptNumber}`, title: story.estimateTitle, preview: "", result: story.estimate, effects: { san: -3, mindset: -1 } },
      ...(forEditor || nearby ? [{
        id: nearby ? `national-rest-rival-${nearby.rivalId}-${attempt.attemptNumber}` : rivalTextId,
        textAlias: rivalTextId, title: nearby && !familiar ? "向{赛场对手}自我介绍" : "和{赛场对手}在走廊聊一会儿",
        preview: "", result: nearby && !familiar
          ? "「你怎么知道我叫什么？」你指了指胸牌。对方把你的也翻过来看了看，问你们学校是不是就在火车站旁边。你说那是老校区。等到电梯来，连老校门口那家炸串摊搬去了哪儿，你也说了。"
          : story.talk,
        effects: { peerFavor: 2, san: 1, mindset: 0.5 },
      }] : []),
    ],
  });
}

function makeNationalExperimentEvent(attempt: NationalAttempt, forEditor = false): GameEvent {
  return resolveEventTextVariables({
    id: `national-${attempt.attemptNumber}-experiment-day`, phase: "exam", label: "全国决赛 · 实验考试日",
    title: "第四场实验交卷了",
    body: [
      "收卷铃响后，监考员让靠门的一排先出去。你等走道空出来才起身，桌面上还留着一处擦不掉的笔印。出门时，队友问最后一项你记在哪张纸上。你说等到了集合点再想，先把写着分组号的牌子贴回外套上，省得领队在人群里找。",
      ...(forEditor || attempt.slippedStation ? ["回去的路上，你又想起{失手场次}那张记录纸。最后核对时才发觉写串了一行，橡皮还没找到，收卷的人已经走到了跟前。"] : []),
      "{实验分项}，实验 T 分 {实验T分}。",
    ],
    textVariables: forEditor ? undefined : {
      失手场次: attempt.slippedStation ?? "",
      实验分项: attempt.experimentScores.map((item) => `${item.name} ${formatCompetitionPoints(item.score, EXAM_SCORE_CEILING_PERCENT)}`).join("；"),
      实验T分: formatCompetitionPoints(attempt.experimentT),
    },
    archive: nationalFlowArchive(attempt, "experiment-day", 5, "仅实验入围者参加", false),
    concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [{
      id: `national-experiment-finish-${attempt.attemptNumber}`, title: "到楼外的集合点找队友", preview: "",
      result: "你走到楼外才发现手套还攥在左手里，一路忘了收。领队先点人数，又去叫排错队的那两个人。等他们回来的工夫，你把袖口卷下来，才看见手腕上那串座位号，洗了好几遍手还在。早上来的车歇在路对面，你跟着队友往那边走，这回没人再拿着下一场的准考证。",
      effects: { san: -5, mindset: -1 },
    }],
  });
}

function makeNationalAwardEvent(attempt: NationalAttempt, forEditor = false): GameEvent {
  const hasFinalRank = attempt.finalRank != null;
  const qualified = attempt.qualifiedForExperiment;
  const rank = attempt.finalRank ?? (!qualified ? attempt.theoryRank : null);
  const nearby = nearbyNationalResults(attempt)[0];
  const story = nationalAwardText[qualified ? "advanced" : "theory-only"];
  const trueSilver = isTrueSilverRank(rank);
  return resolveEventTextVariables({
    id: `national-${attempt.attemptNumber}-award`, phase: "exam", label: "全国决赛 · 颁奖典礼",
    title: rank != null ? "全国第 {最终排名} 名 · {奖牌}" : "礼堂开始公布奖牌名单",
    body: [
      story.body,
      qualified ? "理论 T 分 {理论T分}，实验 T 分 {实验T分}，综合 {综合分}。" : "未参加实验，按理论排名颁奖。",
      ...(forEditor || trueSilver ? ["{真银牌说明}"] : []),
      ...(forEditor || nearby ? ["同榜选手 · {赛场对手}第 {对手名次} 名 · {对手奖牌}"] : []),
    ],
    textVariables: forEditor ? undefined : {
      最终排名: rank?.toString() ?? "—", 奖牌: attempt.medal, 理论T分: formatCompetitionPoints(attempt.theoryT),
      实验T分: formatCompetitionPoints(attempt.experimentT), 综合分: formatCompetitionPoints(attempt.finalScore),
      真银牌说明: trueSilver ? "本次名次处于真银牌区间。" : "",
      赛场对手: nearby?.name ?? "—", 对手名次: nearby?.finalRank?.toString() ?? "—", 对手奖牌: nearby?.medal ?? "—",
    },
    archive: nationalFlowArchive(attempt, "award", 7, "按本次最终名次颁奖；理论止步仍按理论名次颁奖"),
    concealConsequences: true,
    trigger: { earliestWeek: 1, latestWeek: 120 },
    choices: [{
      id: `national-award-record-${attempt.attemptNumber}`, title: "拍完省队合影再走", preview: "", result: story.result,
      effects: {
        mindset: attempt.medal === "金牌" ? 6 : attempt.medal === "银牌" ? 3 : hasFinalRank ? 1 : -2,
        coachFavor: attempt.medal === "金牌" ? 6 : hasFinalRank ? 3 : -1,
        tags: [`第${attempt.attemptNumber}次国赛-${attempt.medal}`],
      },
    }],
  });
}

function nextNationalFlowEvent(eventId: string, attempts: readonly NationalAttempt[], seed = "", contacts: StandingContacts = {}): GameEvent | undefined {
  const eve = eventId.match(/^national-([12])-eve$/);
  if (eve) return makeNationalOpeningEvent(eve[1] === "1" ? 1 : 2, seed);
  const match = eventId.match(/^national-([12])-(theory-night|list-revision|experiment-day|rest-day)$/);
  const attempt = match && attempts.find((item) => item.attemptNumber === Number(match[1]));
  if (!match || !attempt || attempt.experimentAbsent) return;
  switch (match[2]) {
    case "theory-night": return attempt.qualifiedForExperiment ? makeNationalListRevisionEvent(attempt) : makeNationalRestEvent(attempt, false, contacts);
    case "list-revision": return attempt.qualifiedForExperiment ? makeNationalExperimentEvent(attempt) : makeNationalRestEvent(attempt, false, contacts);
    case "experiment-day": return makeNationalRestEvent(attempt, false, contacts);
    case "rest-day": return makeNationalAwardEvent(attempt);
  }
}

function restoreNationalFlowEvent(event: GameEvent | null, attempts: readonly NationalAttempt[], resolved: readonly string[], contacts: StandingContacts = {}): GameEvent | null {
  const match = event?.id.match(/^national-([12])-(theory-night|list-revision|experiment-day|rest-day|award)$/);
  const attempt = match && attempts.find((item) => item.attemptNumber === Number(match[1]));
  if (!event || !match || !attempt) return event;
  if (attempt.experimentAbsent) return null;
  const prefix = `national-${attempt.attemptNumber}`;
  switch (match[2]) {
    case "theory-night": return makeTheoryNightEvent(attempt);
    case "list-revision": return attempt.qualifiedForExperiment ? makeNationalListRevisionEvent(attempt) : makeNationalRestEvent(attempt, false, contacts);
    case "experiment-day": return attempt.qualifiedForExperiment ? makeNationalExperimentEvent(attempt) : makeNationalRestEvent(attempt, false, contacts);
    case "rest-day":
      if (attempt.qualifiedForExperiment && resolved.includes(`${prefix}-theory-night`) && !resolved.includes(`${prefix}-experiment-day`)) {
        return resolved.includes(`${prefix}-list-revision`) ? makeNationalExperimentEvent(attempt) : makeNationalListRevisionEvent(attempt);
      }
      return makeNationalRestEvent(attempt, false, contacts);
    case "award": return makeNationalAwardEvent(attempt);
    default: return event;
  }
}

function restoreNationalTheoryTags(tags: string[], attempts: readonly NationalAttempt[], resolved: readonly string[]) {
  const current = new Set(tags);
  for (const attempt of attempts) {
    if (!resolved.includes(`national-${attempt.attemptNumber}-theory-night`)) continue;
    const prefix = `第${attempt.attemptNumber}次国赛-`;
    current.delete(`${prefix}${attempt.qualifiedForExperiment ? "理论止步" : "进入实验"}`);
    current.add(`${prefix}${attempt.qualifiedForExperiment ? "进入实验" : "理论止步"}`);
  }
  return [...current];
}

function findMilestoneEvent(
  week: number,
  calendar: ReturnType<typeof calendarFor>,
  resolved: string[],
  attempts: ProvincialAttempt[],
  nationalAttempts: NationalAttempt[],
  storyTags: string[],
  seed: string,
  contacts: StandingContacts = {},
) {
  const firstAttempt = attempts.find((attempt) => attempt.attemptNumber === 1);
  const secondAttempt = attempts.find((attempt) => attempt.attemptNumber === 2);
  const firstNamedAftermath = firstAttempt && week === calendar.firstExamWeek + 6
    ? makeNamedProvincialAftermathEvent(firstAttempt, { ...contacts, storyTags })
    : null;
  const secondNamedAftermath = secondAttempt && week === calendar.secondExamWeek + 6
    ? makeNamedProvincialAftermathEvent(secondAttempt, { ...contacts, storyTags })
    : null;
  const candidates: Array<[number, GameEvent]> = [
    [calendar.octoberTrainingWeek - 1, trainingMilestoneEvents.nationalDay],
    [calendar.springSchoolWeek - 5, trainingMilestoneEvents.winter],
    [calendar.firstExamWeek, makeHotelEvent(1)],
    [calendar.secondExamWeek, makeHotelEvent(2)],
    ...(firstAttempt
      ? ([
          [calendar.firstExamWeek + 3, makeEvaluationDraftEvent(firstAttempt)],
          [
            calendar.firstExamWeek + 4,
            makeOfficialResultEvent(firstAttempt, storyTags),
          ],
        ] as Array<[number, GameEvent]>)
      : []),
    ...(firstNamedAftermath
      ? ([[calendar.firstExamWeek + 6, firstNamedAftermath]] as Array<[
          number,
          GameEvent,
        ]>)
      : []),
    ...(secondAttempt
      ? ([
          [calendar.secondExamWeek + 3, makeEvaluationDraftEvent(secondAttempt)],
          [
            calendar.secondExamWeek + 4,
            makeOfficialResultEvent(secondAttempt, storyTags),
          ],
        ] as Array<[number, GameEvent]>)
      : []),
    ...(secondNamedAftermath
      ? ([[calendar.secondExamWeek + 6, secondNamedAftermath]] as Array<[
          number,
          GameEvent,
        ]>)
      : []),
    ...(storyTags.includes("第1次省赛-进入省队")
      ? ([
          [calendar.firstExamWeek + 5, makeNationalCampChoiceEvent(1)],
          [calendar.firstNationalWeek, makeNationalEveEvent(1, calendar.firstNationalWeek)],
        ] as Array<[number, GameEvent]>)
      : []),
    ...(storyTags.includes("第2次省赛-进入省队")
      ? ([
          [calendar.secondExamWeek + 5, makeNationalCampChoiceEvent(2)],
          [calendar.secondNationalWeek, makeNationalEveEvent(2, calendar.secondNationalWeek)],
        ] as Array<[number, GameEvent]>)
      : []),
    [calendar.temporaryLeaveWeek, leaveMilestoneEvents.temporary],
    [calendar.formalLeaveWeek, leaveMilestoneEvents.formal],
    [calendar.mandatoryLeaveWeek, leaveMilestoneEvents.mandatory],
  ];
  return (
    candidates.find(
      ([triggerWeek, event]) =>
        triggerWeek === week && !resolved.includes(event.id),
    )?.[1] ?? null
  );
}

const specialtyLabels: Record<Rival["specialty"], string> = {
  module1: "第一模块",
  module2: "第二模块",
  module3: "第三模块",
  module4: "第四模块",
};

const schoolPeerTrainingProfiles = [
  { start: 26, growth: 0.31, ceiling: 76 },
  { start: 30, growth: 0.39, ceiling: 81 },
  { start: 34, growth: 0.48, ceiling: 87 },
  { start: 41, growth: 0.42, ceiling: 89 },
  { start: 46, growth: 0.37, ceiling: 91 },
  { start: 56, growth: 0.40, ceiling: 95 },
] as const;

function schoolPeerTrainingProfile(rivalId: string, seed: string) {
  const order = rivalsForSeed(seed).filter(({ scope }) => scope === "school-peer")
    .map(({ id }) => ({ id, draw: competitionDraw(hashSeed(`${seed}-team-training-profile-${id}`)) }))
    .sort((a, b) => a.draw - b.draw || a.id.localeCompare(b.id));
  const slots = order.length === 4 ? [0, 2, 4, 5] : order.length === 5 ? [0, 1, 2, 4, 5] : [0, 1, 2, 3, 4, 5];
  return schoolPeerTrainingProfiles[slots[order.findIndex(({ id }) => id === rivalId)]];
}

function applyCareerTraining(profile: ReturnType<typeof nationalOpponent>, career?: RivalCareer) {
  if (!career) return;
  profile.practical = profile.practical.map(v => clamp(v + career.experimentDelta));
  profile.subjects = profile.subjects?.map((v, i) => clamp(v + career.moduleDelta[(["module1", "module2", "module3", "module4"] as const)[i]]));
}

function rivalSnapshot(
  rival: Rival,
  seed: string,
  week: number,
  retiredWeek?: number,
  career?: RivalCareer,
) {
  const calendarWeek = Math.min(week, retiredWeek ?? week);
  const effectiveWeek = rival.gradeRelation === "下届" ? Math.max(0, calendarWeek - 52)
    : rival.gradeRelation === "上届" ? Math.min(110, calendarWeek + 52) : calendarWeek;
  const profile = rival.scope === "school-peer" ? schoolPeerTrainingProfile(rival.id, seed) : undefined;
  const basisHash = hashSeed(`${seed}-${rival.id}-base`);
  const startingLevel = profile ? profile.start + (basisHash % 5) - 2 : 28 + (basisHash % 27);
  const growthRate =
    profile?.growth ?? (rival.gradeRelation === "上届"
      ? 0.3
      : rival.gradeRelation === "下届"
        ? 0.48
        : 0.39);
  const trainingCurve = effectiveWeek > 40 ? Math.min(12, (effectiveWeek - 40) * 0.12) : 0;
  const formNoise =
    (seededUnit(`${seed}-${rival.id}-form-${Math.floor(effectiveWeek / 3)}`) - 0.5) *
    12;
  const personalized = (at: number) => rivalTrainingOffset(at,
    competitionDraw(hashSeed(`${seed}-rival-pace-${rival.id}`)),
    competitionDraw(hashSeed(`${seed}-rival-turn-${rival.id}`)),
    competitionDraw(hashSeed(`${seed}-rival-rhythm-${rival.id}`))) + rivalWinterDelta(rival, seed, at);
  const ceiling = profile?.ceiling ?? 96;
  const level = clamp(startingLevel + effectiveWeek * growthRate + trainingCurve + personalized(effectiveWeek) + formNoise + (career?.levelDelta ?? 0), 18, ceiling);
  const pastWeek = Math.max(0, effectiveWeek - 3);
  const previous =
    startingLevel +
    pastWeek * growthRate +
    Math.min(12, Math.max(0, pastWeek - 40) * 0.12) +
    personalized(pastWeek) +
    (seededUnit(
      `${seed}-${rival.id}-form-${Math.max(0, Math.floor(effectiveWeek / 3) - 1)}`,
    ) -
      0.5) *
      12;
  const trend = level - clamp(previous + (career?.previousLevelDelta ?? 0), 18, ceiling);
  return {
    level: round1(level),
    trendLabel:
      retiredWeek !== undefined && week > retiredWeek
        ? "退赛后停止训练"
        : trend > 2
          ? "近期上升"
          : trend < -2
            ? "近期波动"
            : "发挥稳定",
  };
}

function rivalStrengthBand(level: number) {
  if (level < 35) return "仍在搭建基础";
  if (level < 50) return "校内竞争阶段";
  if (level < 64) return "省奖竞争阶段";
  if (level < 77) return "省队竞争阶段";
  if (level < 88) return "国赛竞争阶段";
  return "全国顶尖阶段";
}

function seededRivalIdentity(rival: Rival, seed: string) {
  const token = hashSeed(`${seed}-identity-${rival.id}`);
  const rivalIndex = Math.max(0, allPossibleRivals.findIndex((item) => item.id === rival.id));
  const gender = (Math.floor(token / 47) % 2 === 0
    ? "male"
    : "female") as "male" | "female";
  const surnames = [
    "王", "李", "张", "刘", "陈", "杨", "黄", "赵", "吴", "周",
    "徐", "孙", "马", "朱", "胡", "郭", "何", "高", "林", "罗",
    "郑", "梁", "谢", "宋", "唐", "许", "韩", "冯", "邓", "曹",
    "彭", "曾", "肖", "田", "董", "潘", "袁", "蔡", "蒋", "余",
    "杜", "叶", "程", "苏", "魏", "吕", "丁", "任", "沈", "姚",
    "卢", "姜", "崔", "钟", "谭", "陆", "汪", "范", "金", "石",
    "廖", "贺", "夏", "韦", "傅", "方", "白", "邹", "孟", "熊",
    "秦", "邱", "江", "尹", "薛", "闫", "段", "雷", "侯", "龙",
    "欧阳",
  ];
  const maleGivenNames = [
    "浩宇", "宇航", "子轩", "俊杰", "嘉豪", "宇辰", "浩然", "博文",
    "皓轩", "明宇", "天宇", "子豪", "奕辰", "嘉诚", "志远", "睿哲",
    "泽宇", "俊宇", "文博", "晨阳", "启航", "思源", "承宇", "振宇",
    "彦博", "明轩", "昊宇", "嘉伟", "子涵", "凯文", "文杰", "佳乐",
    "宇恒", "俊豪", "浩轩", "梓睿", "明哲", "嘉铭", "泽楷", "皓然",
    "建华", "俊驰", "致远", "卓然", "一鸣", "睿阳", "晨浩", "景程",
    "彦辰", "正阳", "博宇", "嘉佑", "修远", "逸凡", "昱辰", "思远",
    "承泽", "文昊", "泽林", "宇泽",
  ];
  const femaleGivenNames = [
    "欣怡", "雨桐", "梓涵", "佳琪", "思妍", "语彤", "可欣", "雅雯",
    "晓彤", "诗涵", "子涵", "心怡", "佳宁", "雨欣", "婉婷", "嘉怡",
    "思琪", "怡然", "欣妍", "依琳", "晨曦", "嘉宁", "语欣", "思涵",
    "雨萱", "若涵", "昕怡", "梦琪", "佳怡", "晓雯", "静怡", "雨婷",
    "思雨", "欣然", "嘉慧", "雅婷", "可馨", "子晴", "佳颖", "晓琳",
    "文静", "思佳", "雨晴", "嘉欣", "心悦", "雅琪", "婧怡", "紫涵",
    "慧敏", "佳雯", "思颖", "雨菲", "欣悦", "晓晴", "嘉敏", "诗雨",
    "梦婷", "语晴", "思宁", "欣桐",
  ];
  const givenNames = gender === "male" ? maleGivenNames : femaleGivenNames;
  const personalities = [
    "话不多，但一旦讨论问题就会追问到证据链闭合",
    "健谈、消息灵通，很快能和不同年级的人熟悉起来",
    "平时看起来松弛，考试时却会进入近乎屏蔽外界的状态",
    "耐心而有边界感，愿意共享方法但不喜欢比较进度",
    "胜负欲写在脸上，考后却愿意坦率讲清自己的失误",
    "好奇心很重，经常提出看似基础却直指漏洞的问题",
  ];
  const methods = [
    "先快速看完课程建立框架，再靠错题逐层补漏洞。",
    "习惯逐页整理笔记，推进不快，但隔很久仍能复述细节。",
    "喜欢把论文图表遮住结论，自己重新写一遍证据链。",
    "按题型建立错题档案，每隔几周闭卷重做一次。",
    "常用口头讲题检验理解，一旦讲不清就回教材查机制。",
    "学习时间不算最长，却很擅长在模考后找出高收益漏洞。",
  ];
  const peerIndex = allPossibleRivals
    .filter((item) => item.scope === "school-peer")
    .findIndex((item) => item.id === rival.id);
  const stablePeerPersonalities = ["competitive", "playful", "curious", "warm", "reserved", "curious"] as const;
  const stablePeerConflicts = ["burden", "abandonment", "achievement", "family", "distance", "caretaking"] as const;
  const randomPersonalityKey = (["reserved", "warm", "competitive", "playful", "curious"] as const)[Math.floor(token / 31) % 5];
  const externalProfile = externalRelationshipProfile(rival.id);
  const personalityKey = peerIndex >= 0
    ? stablePeerPersonalities[peerIndex % stablePeerPersonalities.length]
    : externalProfile?.key ?? randomPersonalityKey;
  const personalityDescriptions = {
    reserved: "话不多，但一旦讨论问题就会追问到证据链闭合",
    warm: "耐心而有边界感，愿意共享方法但不喜欢替别人作决定",
    competitive: "胜负欲写在脸上，考后却愿意坦率讲清自己的失误",
    playful: "平时看起来松弛，总用玩笑缓冲压力，认真时反而格外直接",
    curious: "好奇心很重，经常提出看似基础却直指漏洞的问题",
  } as const;
  return {
    name: `${surnames[(token + rivalIndex * 17) % surnames.length]}${
      givenNames[
        (Math.floor(token / 7) + hashSeed(rival.id) + rivalIndex * 13) %
          givenNames.length
      ]
    }`,
    personality: peerIndex >= 0
      ? peerIndex >= 4 ? rival.personality : personalityDescriptions[personalityKey]
      : externalProfile?.impression ?? personalities[Math.floor(token / 13) % personalities.length],
    studyStyle: methods[Math.floor(token / 29) % methods.length],
    temperament: [
      "reserved",
      "social",
      "calm",
      "steady",
      "competitive",
      "curious",
    ][Math.floor(token / 13) % 6],
    personalityKey,
    innerConflictKey: peerIndex >= 0
      ? stablePeerConflicts[peerIndex % stablePeerConflicts.length]
      : (["abandonment", "burden", "achievement", "distance", "caretaking", "family"] as const)[Math.floor(token / 53) % 6],
    gender,
  };
}

function relationshipCandidate(rival: Rival, seed: string) {
  const { name, personality, studyStyle, gender, personalityKey, innerConflictKey } = seededRivalIdentity(rival, seed);
  return { rival: { ...rival, name, personality, studyStyle }, gender, personalityKey, innerConflictKey };
}

function generatedCoreRivalContexts(
  seed: string,
  week: number,
  social: number,
  targets: Record<Rival["gradeRelation"], number>,
): NamedExamRivalContext[] {
  const schoolPool = [
    "临江第一中学",
    "青屿高级中学",
    "望河外国语学校",
    "海岳中学",
    "云川实验中学",
    "北湖附中",
    "南岭高级中学",
    "东江第一中学",
    "澄海中学",
    "西陵外国语学校",
    "榕城实验学校",
    "江岳中学",
  ];
  const specialties = ["module1", "module2", "module3", "module4"] as const;
  const generatedContexts: NamedExamRivalContext[] = [];
  const rivals = rivalsForSeed(seed);
  const usedNames = new Set(
    rivals.map((rival) => seededRivalIdentity(rival, seed).name),
  );
  (["上届", "同届", "下届"] as const).forEach((gradeRelation) => {
    const existing = rivals.filter(
      (rival) =>
        rival.scope !== "national" && rival.gradeRelation === gradeRelation,
    ).length;
    const needed = Math.max(0, targets[gradeRelation] - existing);
    for (let index = 0; index < needed; index += 1) {
      const id = `core-${gradeRelation}-${index}`;
      const token = hashSeed(`${seed}-${id}`);
      const revealSocial = 42 + (token % 27);
      const synthetic: Rival = {
        id,
        name: "省内核心选手",
        school: schoolPool[(token >>> 4) % schoolPool.length],
        gradeRelation,
        scope: "province",
        revealWeek: 16 + ((token >>> 7) % 18),
        specialty: specialties[(token >>> 10) % specialties.length],
        personality: "只有在培训、联考或正式榜单上才逐渐显出轮廓",
        studyStyle: "训练方式尚未完全公开。",
        hiddenStrength: "本届省内核心竞争者。",
        revealSocial,
      };
      const retirementRoll = seededUnit(`${seed}-${id}-retirement-roll`);
      const entryOffset = gradeRelation === "下届" ? 52 : gradeRelation === "上届" ? -52 : 0;
      const retirementWeek = retirementRoll < 0.17
        ? entryOffset + 16 + (hashSeed(`${seed}-${id}-retirement-week`) % 62)
        : undefined;
      let name = seededRivalIdentity(synthetic, seed).name;
      let nameSalt = 1;
      while (usedNames.has(name) && nameSalt <= 12) {
        name = seededRivalIdentity(
          { ...synthetic, id: `${id}-name-${nameSalt}` },
          seed,
        ).name;
        nameSalt += 1;
      }
      usedNames.add(name);
      generatedContexts.push({
        rival: synthetic,
        name,
        retiredWeek: retirementWeek,
        knownAtExam: week >= synthetic.revealWeek && social >= revealSocial,
      });
    }
  });
  return generatedContexts;
}

function seedRivalText(text: string, seed: string) {
  return rivalsForSeed(seed)
    .reduce(
      (value, rival) =>
        value.replaceAll(rival.name, seededRivalIdentity(rival, seed).name),
      text,
    );
}

function rivalMentionedBy(event: GameEvent) {
  const source = [
    event.title,
    ...event.body,
  ].join(" ");
  return allPossibleRivals.find(
    (rival) => rival.scope.startsWith("school") && source.includes(rival.name),
  );
}

function adaptRivalChoiceEffects(
  event: GameEvent,
  effects: GameEffect,
  seed: string,
  stats: PlayerStats,
  relationships: Record<string, DeepRelationship>,
) {
  const rival = rivalMentionedBy(event);
  if (!rival) return effects;
  const temperament = seededRivalIdentity(rival, seed).temperament;
  const relation = normalizeRelationship(relationships[rival.id], seed, rival.id);
  if (relation.friendshipBoundary) return effects;
  const adapted = { ...effects };
  if ((adapted.peerFavor ?? 0) > 0) {
    const relationshipFactor = stats.peerFavor >= 55 ? 1.2 : stats.peerFavor < 20 ? 0.8 : 1;
    const temperamentFactor =
      temperament === "social" ? 1.25 : temperament === "reserved" ? 0.8 : 1;
    adapted.peerFavor = round1(
      (adapted.peerFavor ?? 0) * relationshipFactor * temperamentFactor,
    );
  }
  if (
    (temperament === "reserved" || temperament === "competitive") &&
    (adapted.reasoning ?? 0) > 0
  ) {
    adapted.reasoning = round1((adapted.reasoning ?? 0) + 0.5);
  }
  if (temperament === "curious" && (adapted.social ?? 0) >= 0) {
    adapted.social = round1((adapted.social ?? 0) + 0.5);
  }
  if (relation.tension >= 35 && /竞争|模考|排名|榜/.test(`${event.label}${event.title}`)) {
    adapted.reasoning = round1((adapted.reasoning ?? 0) + 0.3);
    adapted.san = round1((adapted.san ?? 0) - 0.4);
    if ((adapted.peerFavor ?? 0) > 0)
      adapted.peerFavor = round1((adapted.peerFavor ?? 0) * 0.88);
    else adapted.mindset = round1((adapted.mindset ?? 0) - 0.2);
  }
  return adapted;
}

function retirementStageFor(
  week: number,
  tags: string[],
  nationalAttempts: NationalAttempt[],
): RetirementStage {
  const hasOfficialOutcome = (attempt: 1 | 2) =>
    ["省一等奖", "省二等奖", "省三等奖", "未获奖"].some((award) =>
      tags.includes(`第${attempt}次省赛-${award}`),
    );
  if (
    hasOfficialOutcome(2) &&
    !tags.includes("第2次省赛-进入省队")
  )
    return "second-failure";
  if (
    tags.includes("第2次省赛-进入省队") &&
    !nationalAttempts.some((attempt) => attempt.attemptNumber === 2)
  )
    return "second-team";
  if (
    nationalAttempts.some(
      (attempt) =>
        attempt.finalRank !== null &&
        ["金牌", "银牌", "铜牌"].includes(attempt.medal),
    )
  )
    return "after-medal";
  if (
    hasOfficialOutcome(1) &&
    !tags.includes("第1次省赛-进入省队")
  )
    return "first-loss";
  if (week <= 8) return "before-school";
  if (week <= 24) return "early-study";
  return "mid-course";
}

const retirementStageCopy: Record<
  RetirementStage,
  { label: string; title: string; body: string[] }
> = {
  "before-school": {
    label: "退赛事件 · 高一开学之前",
    title: "新书上的名字",
    body: [
      "你找家里人要了支油性笔，打算给这一摞书都写上名字。写完第一本，家里人忽然说：「后头那几本先别拆封，万一开学以后不学了呢？」",
      "你把那支笔盖好。其实，从拿到这摞书起，你就想问这句话了。",
    ],
  },
  "early-study": {
    label: "退赛事件 · 第一轮学习中",
    title: "等我下了课再说",
    body: [
      "同班同学又来问你放学一起走不走。你把这周的安排从头看到尾，手指挪到星期五，底下还有半行小字。",
      "「那就等你们生竞上完了再约。」你说行。等他回去，才想起来，他以为你报的这个班总共就上几个星期。",
    ],
  },
  "first-loss": {
    label: "退赛事件 · 第一次省赛失利后",
    title: "明年还报吗？",
    body: [
      "你把省队名单从上往下看了一遍，又按学校找了一遍。没有你的名字。回去收东西，碰到有人正把书往纸箱里装，问你要不要分一个。",
      "「我明年还有一次。」你说。他点点头，继续往箱子里码书。过了一会儿，你捡起地上剩下的那只空纸箱，把底折好了。",
    ],
  },
  "second-team": {
    label: "退赛事件 · 第二年省队集训期",
    title: "队服先填多大？",
    body: [
      "第二次联赛的名单出来，你进了省队。集训安排一张张往下发，有人低头数着日子，问今年还能不能赶上班里的暑假补课。",
      "轮到你填队服尺码，后面的人催你快写。你让他先填，拿着集训安排去找教练。「老师，有件事我想单独问问。」",
    ],
  },
  "after-medal": {
    label: "退赛事件 · 国赛获奖之后",
    title: "照片拍完了",
    body: [
      "从国赛回来，有人借你的奖牌去拍照。你帮忙把绶带抻平，拍了两张，对方把奖牌递回来，问你最想把照片发给谁。",
      "你想起班主任。他给你发过一张全班给你加油的合照。你还有一句话想单独问他：现在回班，座位怎么排？",
    ],
  },
  "second-failure": {
    label: "退赛事件 · 第二次省赛结束",
    title: "两次机会已经用完，这一次“退赛”更接近被时间推离赛道。",
    body: [
      "竞赛书仍在桌上，但名单不会再为你改写。教练开始谈回班安排，家长询问常规缺口，同学们不知道该安慰还是沉默。",
      "教练把离队交接单翻到最后一页，让你认一下自己借走的讲义和器材。窗边还摆着你用惯的椅子，下午原本也该坐在那里。你把自己的名字对了一遍，在还没归还的资料旁打了一个小圈。",
    ],
  },
  "mid-course": {
    label: "退赛事件 · 学习进行中",
    title: "今天也照常上课",
    body: [
      "一页讲义发到手里，右上角印着「下阶段安排」。你习惯先把要交作业的日子圈出来，再抄到本子上。刚抄了两行，忽然想，自己要是不在这里，这会儿在干什么？",
      "有个同学绕过来借笔。你把笔递过去，顺口问他知不知道，想退出竞赛的话，得先跟谁说。",
    ],
  },
};

type RetirementSceneChoice = {
  id: string;
  title: string;
  preview: string;
  result: string;
  action: "advance" | "cancel" | "retire";
  effects: GameEffect;
};

type RetirementStats = Pick<PlayerStats, "familySupport" | "coachFavor" | "peerFavor">;

function retirementResponses(stats: RetirementStats) {
  return {
    familyOpposes: stats.familySupport >= 62,
    coachRetains: stats.coachFavor >= 15,
    coachHostile: stats.coachFavor <= 5,
    peersRetain: stats.peerFavor >= 28,
  };
}

function retirementTemplate(
  flow: RetirementFlow,
  stats: RetirementStats,
): {
  label: string;
  title: string;
  body: string[];
  choices: RetirementSceneChoice[];
} {
  const base = retirementStageCopy[flow.stage];
  if (flow.stage === "second-failure") {
    if (flow.step === 0) {
      return {
        label: "竞赛资格结束 · 第二次联赛未进省队",
        title: "两次参赛机会已经用完，这不是一道还能选择“继续竞赛”的题。",
        body: [
          "最终省队名单公布后，教练把你的名字从下一阶段训练表里划掉。两次高中联赛都考完了，下一阶段的训练表上没有这一栏。",
          "接下来仍要处理资料、回班和常规缺口，但高三不会再开放竞赛学习行动。",
        ],
        choices: ["first", "second", "third"].map((echo) => ({
          id: `second-failure-confirm-end-${echo}`,
          title: "确认结果，开始办理离队与回班",
          preview: "",
          result: "你把最后一次成绩单收进文件夹，和教练确认参赛资格已经不会再延续。此前总觉得还能靠下一次考试修正的错题、争执和遗憾，到这里都失去了第三次机会。竞赛生涯并没有用理想方式结束，但接下来的问题已经改变：不再是还能不能再考一次，而是怎样向班级、家人和自己交代这两年，并从明天开始把另一条生活真正接回来。",
          action: "advance" as const,
          effects: { san: -3, mindset: -2 },
        })),
      };
    }
    if (flow.step === 1) {
      return {
        label: "被迫退赛 · 回班交接",
        title: "教练、家长和班主任开始讨论你落下的常规课程。",
        body: [
          "教练的语气可能冷淡，也可能带着遗憾，但训练名额和实验安排已经不再包括你。家长更关心的是常规还剩多少、回班后从哪一章补起。",
          "你可以决定怎样完成告别，却不能把已经耗尽的参赛资格重新变成第三次机会。",
        ],
        choices: [
          {
            id: "second-failure-orderly-handover",
            title: "整理笔记与资料，认真完成交接",
            preview: "同学好感 +1 · 常规 +5 · SAN -2",
            result: "你把公共讲义按模块归还书架，将自己的勘误和实验记录复印给仍在队里的学弟学妹，又请班主任列出回班后的第一轮补课清单。整理期间不断有人来问某份资料放在哪里，仿佛你仍是这间教室的一部分。直到桌面被彻底清空、姓名从值日表上划去，离开才终于有了边界；你带走私人笔记，也留下足够让后来者继续使用的痕迹。",
            action: "advance",
            effects: { peerFavor: 1, academics: 5, san: -2 },
          },
          {
            id: "second-failure-leave-quietly",
            title: "不再复盘竞赛，先回班把生活接上",
            preview: "SAN +1 · 心态 -2 · 教练好感 -3",
            result: "你没有参加那场以“最后一次”为名的训练复盘，只在群里简短说明自己要先回班处理积欠课程。教练认为这是逃避，也没有回复你之后发去的告别消息；你则不愿再用一晚重新计算已经确定的结果。第二天，语文早读、数学作业和陌生的课程进度重新占满日程。竞赛没有得到完整收尾，但普通生活也不会等到所有情绪整理好才开始。",
            action: "advance",
            effects: { san: 1, mindset: -2, coachFavor: -3 },
          },
        ],
      };
    }
    return {
      label: "被迫退赛 · 竞赛生涯结束",
      title: "竞赛教室的座位空了出来，高三常规线从这里开始。",
      body: [
        "第二次联赛名单已经确认，竞赛训练到这里结束。教练收好了旧训练表，班主任发来原班的课表，请你带着现在用的教材去找他。你点开图，把周一第一节的页码写在了手背上。",
      ],
      choices: [
        {
          id: "second-failure-return-class",
          title: "正式离队，进入高三常规学习",
          preview: "结束竞赛主线 · 开始回班与高考流程",
          result: "离队手续完成后，你抱着常规教材回到原来的班级。熟悉的同学已经讲到你没见过的章节，课桌里还塞着离开前留下的旧卷子；班主任没有要求你立刻追平，只安排了第一轮补测。从这一周起，训练群的通知不再决定你的日程，下一张需要面对的成绩单也不再是联赛排名，而是六科总分。结束竞赛没有让压力消失，只是把它换成另一种更宽、更现实的形状。",
          action: "retire",
          effects: {
            academics: 5,
            san: -1,
            mindset: -2,
            coachFavor: -4,
            tags: ["已退赛", "第二次省赛后被迫退赛"],
          },
        },
      ],
    };
  }
  if (flow.step === 0) {
    if (flow.initiatedBy && flow.initiatedBy !== "self") {
      const fromCoach = flow.initiatedBy === "coach";
      const meeting = intervention[fromCoach ? "coach" : flow.familyKey ?? "results"];
      return {
        label: fromCoach ? "劝退事件 · 教练约谈" : "劝退事件 · 家庭施压",
        title: meeting.title,
        body: [meeting.body],
        choices: [
          {
            id: "forced-retire-enter-talks",
            title: fromCoach ? "先问问回班的手续" : "找教练谈谈",
            preview: "",
            result: meeting.talk,
            action: "advance",
            effects: {
              san: fromCoach ? -5 : -4,
              mindset: -2,
              coachFavor: fromCoach ? -6 : 0,
              familySupport: fromCoach ? 0 : -3,
            },
          },
          {
            id: "forced-retire-refuse",
            title: "我还想再学一阵",
            preview: "",
            result: meeting.refuse,
            action: "cancel",
            effects: {
              san: -5,
              mindset: -2,
              coachFavor: fromCoach ? -4 : 0,
              familySupport: fromCoach ? 0 : -2,
            },
          },
        ],
      };
    }
    return {
      ...base,
      choices: [
        {
          id: "retire-think-seriously",
          title: "承认自己在认真考虑退赛",
          preview: "进入家长、教练与同伴协商",
          result: "你把这几周最难办的事写了下来，底下添了一行如果现在回班，哪些课得从头补。写到几本书的钱时笔停了一阵。对方看了一遍，问你什么时候开始认真想这件事，你报了一个比自己以为更早的日期。纸还没交出去，你把最上面原先空着的那一栏也补了。",
          action: "advance",
          effects: { san: -1 },
        },
        {
          id: "retire-not-now",
          title: "现在还不做决定",
          preview: "暂时取消 · 四周内不能反复提出",
          result: "你把申请留在草稿里，另拿日历往后翻四周，在周末那一格画了个圈。第二天照常到了教室，桌上还是昨晚没做完的两页。午休你把新的周计划写得短了一点，原来圈过的日期还留在那里。等到那天，你准备把这几周的作息和卷子摆在一起看。",
          action: "cancel",
          effects: { san: -0.5, mindset: -0.5 },
        },
      ],
    };
  }
  if (flow.step === 1) {
    const { familyOpposes, coachRetains, coachHostile, peersRetain } = retirementResponses(stats);
    return {
      label: "退赛协商",
      title: "谈到回班的事",
      body: [
        familyOpposes
          ? "家里人算了一遍到今天为止花在竞赛上的钱。「这些先不说。你告诉我，回班以后，空下来的晚自习准备怎么用？」"
          : "家里人把椅子拉近了些。「先听你说。一天从早到晚怎么过的，你在家也不太讲。」",
        coachRetains
          ? "教练从文件夹里抽出下一轮的安排，摊在你面前。「这几次我看你做题，总算摸着门了。再跟我学一段，行不行？」"
          : coachHostile
            ? "教练听到一半就把文件夹合上了。「都嫌苦。你问问外面那几个，哪个不想早点回去睡觉？」"
            : "教练抬头看了一眼钟。「我这边得知道下次发卷子算不算你。你们商量好，给我个准话。」",
        peersRetain
          ? "门口等着问题的队友探了个头进来。「你真要走啊？晚自习你想补哪门就补哪门，我帮你把讲的题号记下来，行不行？」"
          : "门边几个等着问题的同学往外退了退，把门带上了。隔着门板，还听得见他们在核对页码。",
      ],
      choices: [
        {
          id: "retire-open-conversation",
          title: "「先让我把话说完。」",
          preview: familyOpposes || coachRetains
            ? "可能发生激烈冲突 · 但减少长期误解"
            : "获得理解 · 进入最终决定",
          result: flow.initiatedBy === "coach"
            ? "「您叫我回来谈回班，我想先问清楚，您觉得我哪里跟不上？」教练把最近批过的作业拿出来。你听着，碰到有两题明明订正过，忍不住翻给他看。末了，你问的还是那一句：「我要是留下，下次交给您的作业，您还看吗？」"
            : flow.initiatedBy === "family"
              ? "「来之前说好是来问问的，刚才怎么听着，像是我已经答应回班了？」家里人张了张嘴，没接上。你从早读说起，讲到晚自习，还把上周回家怕挨骂、挑着没讲的几件事也交代了。这回，中间没人插嘴。"
              : flow.stage === "before-school"
                ? "「我想先知道，开学以后，普通班的同学上什么课，几时回家。我连高中一天怎么过都没试过，怎么知道自己还挤不挤得出时间？」说完这句，你才敢抬头。教练找了一张去年的课表，让你把椅子挪近点看。"
                : "「我喜欢学生物。可我也想有一天，晚自习写完作业，别人收拾书包，我就跟着他们一块儿走。」你说到这儿，发现大人都在等你说下一个理由。你在裤子上蹭了蹭手心。「就这个。我想了好一阵了。」",
          action: "advance",
          effects: {
            san:
              -(familyOpposes ? 4 : 0) -
              (coachRetains ? 2.5 : 0) -
              (coachHostile ? 4 : 0) -
              (peersRetain ? 1.5 : 0) +
              1,
            mindset: familyOpposes || coachRetains || coachHostile ? -2 : 1,
            coachFavor: coachRetains ? -4 : coachHostile ? -7 : -2,
            peerFavor: peersRetain ? -1 : 0,
          },
        },
        {
          id: "retire-write-plan",
          title: "摊开课表，一起算算时间",
          preview: "常规积累 +8 · SAN -2 · 冲突较小",
          result: "你把一周的晚自习抄在纸上，先排数学，再排英语。写到星期四，家里人指着空白处问：「那每天学校布置的作业，你打算什么时候写？」你咬着笔帽看了半天，把原先写的「每天一套卷」划掉，改成先去找数学老师，问清楚下周要用哪本练习册。",
          action: "advance",
          effects: {
            academics: 8,
            san: -2,
            familySupport: familyOpposes ? 1 : 0.5,
            mindset: 0.5,
          },
        },
        {
          id: "retire-back-down",
          title: "「我还是先留下。」",
          preview: "取消退赛 · SAN -2 · 心态 -1",
          result: peersRetain
            ? "你拉开门，刚才那位还等在外面。听见你说留下，他从口袋里摸出半截铅笔：「那你要补课的时候，把本子搁我桌上。说好了啊，我只记题号，你自己去问。」你说好。他又问了一遍：「真不走了？」"
            : coachRetains
              ? "教练把笔递过来，让你自己在下一轮安排上填名字。签完你才发现，别人的名字都是打印的，只有你这一行，字写大了，最后一笔落在格子外面。"
              : "「下次发卷子，算我一个。」你听见自己说。教练在人数那儿画了一笔，朝门外喊了声「下一位」。等着问题的同学一拥而入，你和家里人只好把剩下的话留到走廊上说。",
          action: "cancel",
          effects: { san: -2, mindset: -1, coachFavor: 1 },
        },
      ],
    };
  }
  return {
    label: "退赛协商 · 最终决定",
    title: "下周的讲义",
    body: [
      "竞赛组要去文印室印下周的讲义，负责数份数的同学过来问你：「还印你那份吗？」",
      "班主任也在等你的答复。他让你想好了就去办公室找他，今天还来得及把晚自习的名单改过来。",
    ],
    choices: [
      {
        id: "retire-confirm-final",
        title: "仍然决定退赛",
        preview: "结束竞赛路线 · 进入“您已退赛”页面",
        result: "「不用了。」你跟着他走到文印室，跟里面的老师说，往后也不用给自己印了。回去收书时，你把借来的资料一一还掉。班主任在办公室里给你腾出一把椅子，翻开点名册。「晚自习你原来坐哪一组来着？」",
        action: "retire",
        effects: {
          academics: 2,
          coachFavor: -8,
          familySupport: -2,
          mindset: flow.stage === "after-medal" ? -1 : -3,
          san: -4,
          tags: ["已退赛"],
        },
      },
      {
        id: "retire-stay-final",
        title: "撤回申请，再给自己四周",
        preview: "撤回申请，四周后可再次提出",
        result: "你撤回申请，却没有许诺一定坚持到最后，而是在日历上圈出四周后的复盘日，并写下睡眠、常规成绩和训练完成率三项判断标准。教练接受了这个有期限的决定，家人仍觉得你在拖延，但至少每个人知道下次谈话会依据什么。接下来的训练不再只是咬牙撑住；这四周既是继续争取的机会，也是验证离开是否更合适的一段真实样本。",
        action: "cancel",
        effects: { mindset: -1, san: -2, coachFavor: -1 },
      },
    ],
  };
}

function retirementEvent(flow: RetirementFlow, stats: RetirementStats, scene = retirementTemplate(flow, stats)): GameEvent {
  const pressure = flow.stage !== "second-failure" && flow.step === 0 &&
    (flow.initiatedBy === "family" || flow.initiatedBy === "coach");
  const suffix = pressure ? `${flow.initiatedBy}-pressure` : `${flow.stage}-${flow.step}`;
  const clusterKey = `developer-retirement-${suffix}`;
  let id = clusterKey;
  let variantLabel: string | undefined;
  if (pressure && flow.initiatedBy === "family") {
    if (flow.familyKey && flow.familyKey !== "results") id += "-" + flow.familyKey;
    variantLabel = familyProfiles.find(p => p.key === (flow.familyKey ?? "results"))?.label;
  }
  if (flow.step === 1 && flow.stage !== "second-failure") {
    const { familyOpposes, coachRetains, coachHostile, peersRetain } = retirementResponses(stats);
    // The original catalog exposed only this one combination. Using its ID
    // as a shared fallback would replace other families' entire paragraphs.
    if (!(familyOpposes && coachRetains && peersRetain)) {
      const coach = coachRetains ? "retain" : coachHostile ? "blame" : "wait";
      id += `-${familyOpposes ? "oppose" : "listen"}-${coach}-${peersRetain ? "close" : "quiet"}`;
    }
    variantLabel = [familyOpposes ? "家长反对" : "家长担心",
      coachRetains ? "教练挽留" : coachHostile ? "教练责备" : "教练观望",
      peersRetain ? "队友挽留" : "队友沉默"].join(" · ");
  }
  return {
    id, phase: "weekly", label: scene.label, title: scene.title, body: scene.body,
    archive: { category: "离队与退赛", group: pressure ? "家长与教练劝退" : retirementStageCopy[flow.stage].label,
      clusterKey, variantLabel, order: flow.step },
    trigger: { earliestWeek: 1, latestWeek: 104 }, concealConsequences: true,
    choices: scene.choices.map(({ id, title, preview, result, effects }) => ({ id, title, preview, result, effects })),
  };
}

function retirementScene(flow: RetirementFlow, stats: RetirementStats, names: Record<string, string> = {}) {
  const scene = retirementTemplate(flow, stats);
  const copy = applyStoryTextOverride(retirementEvent(flow, stats, scene), loadStoryTextOverrides(), names);
  return {
    ...scene, title: copy.title, body: copy.body,
    choices: scene.choices.map((choice, index) => {
      const { title, preview, result } = copy.choices[index];
      return { ...choice, title, preview, result };
    }),
  };
}





function closeEnoughToAsk(relation: DeepRelationship, week: number) {
  if (relation.route === "broken-up" || relation.route === "strained" ||
      relation.estrangement >= 24 || relation.tension >= 35 || relation.conflict >= 30 ||
      (relation.lastMeaningfulWeek > 0 && availableSilence(relation, week, relation.lastMeaningfulWeek) > 12)) return false;
  const close = relation.route === "dating" || relation.route === "friend" || relation.route === "crush";
  return close ? relation.bond >= 34 && relation.trust >= 16 :
    relation.bond >= 46 && relation.trust >= 25 && relation.meaningfulInteractions >= 4;
}

function makeTeammateDepartureEvent(
  targetWeek: number,
  seed: string,
  activeTeamSize: number,
  initialTeamSize: number,
  retiredRivalIds: string[],
  calendar: ReturnType<typeof calendarFor>,
  relationships: Record<string, DeepRelationship>,
  storyTags: string[],
): GameEvent | null {
  const inNationalPreparation =
    (storyTags.includes("第1次省赛-进入省队") &&
      targetWeek > calendar.firstExamWeek + 4 &&
      targetWeek <= calendar.firstNationalWeek) ||
    (storyTags.includes("第2次省赛-进入省队") &&
      targetWeek > calendar.secondExamWeek + 4 &&
      targetWeek <= calendar.secondNationalWeek);
  if (
    inNationalPreparation &&
    seededUnit(`${seed}-unavoidable-departure-${targetWeek}`) >= 0.018
  )
    return null;
  const waveBases = [23, calendar.firstExamWeek + 4, 47, calendar.secondExamWeek + 4];
  const waveWeek = waveBases.find(
    (baseWeek, index) =>
      targetWeek === baseWeek + 1 + (hashSeed(`${seed}-wave-week-${index}`) % 2),
  );
  const waveRoll = seededUnit(`${seed}-wave-trigger-${targetWeek}`);
  if (waveWeek !== undefined && activeTeamSize >= 2 && waveRoll < 0.58) {
    const severity = seededUnit(`${seed}-wave-severity-${targetWeek}`);
    const maximumLeaving = Math.max(1, activeTeamSize - 1);
    const leaving = Math.min(
      maximumLeaving,
      severity > 0.94
        ? Math.max(2, Math.round(activeTeamSize * (0.65 + severity * 0.2)))
        : 1 + Math.floor(severity * Math.min(6, maximumLeaving)),
    );
    const after = Math.max(1, activeTeamSize - leaving);
    const afterExam =
      targetWeek > calendar.firstExamWeek &&
      Math.abs(targetWeek - calendar.firstExamWeek) <= 7 ||
      targetWeek > calendar.secondExamWeek &&
      Math.abs(targetWeek - calendar.secondExamWeek) <= 7;
    const waveScenes = [
      ["借书证", "教练从铁皮柜里翻出借书证，问《普通生物学》下册是谁借的。书就在窗台上。你翻到扉页，才发现那一列借阅日期旁边，最后三个名字全是同一个人写的。那人今天来还书。"],
      ["谁还要拼桌", "教练说下周起把最后一排搬回隔壁。你拿尺子量了量，往后挪半块地砖，原来怎么也拉不开的椅子就能拉开了。旁边的人已经把桌肚里的东西全掏了出来，问你要不要一沓横线纸。"],
      ["钥匙", "办公室的窗台上有只盛粉笔头的搪瓷缸。有人进来，把竞赛教室的钥匙往里一丢，叮的一声。临出门又折回来，伸进去掏了半天。原来家里的钥匙还跟它串在一块儿。"],
      ["少印一份", "印卷子的大爷认识你，一见你就伸手去按上次的份数。你赶紧喊停。他的手指悬在绿色键上，问你这回印多少。你掏出手机，往上翻群里那几句“老师，我想好了”。"],
      ["失物招领", "讲台上摆了一排从桌肚里清出来的东西。饭卡、发圈、一小瓶风油精。教练举着根咬得不成样子的笔问，没人要就扔了啊？后排立刻有人喊，别扔，那个我替人带回去。"],
    ] as const;
    const [waveTitle, waveBody] = waveScenes[hashSeed(`${seed}-wave-copy-${targetWeek}`) % waveScenes.length];
    return {
      id: `teammate-wave-${leaving}-${targetWeek}`,
      phase: "weekly",
      label: afterExam ? "队伍变化 · 联赛后的退赛潮" : "队伍变化 · 离队",
      title: waveTitle,
      body: [
        waveBody,
        `这周有 ${leaving} 人退了。教练在群里发了份新名单。算上你，还剩 ${after} 人。`,
      ],
      trigger: { earliestWeek: targetWeek, latestWeek: targetWeek },
      choices: [
        {
          id: `wave-hold-${targetWeek}`,
          title: "帮忙搬书",
          preview: "",
          result: "你把最沉的几本往怀里一搂，没走两步，最底下那本就往外滑。两个人只好在楼梯拐角蹲下来重新码。到了班门口，对方说了句明天见。你也说了明天见。回去的路上才想起，你们俩的教室隔着两栋楼，连做操都分两个场地。",
          effects: { peerFavor: 3, san: -3, mindset: -1, tags: ["经历退赛潮"] },
        },
        {
          id: `wave-focus-${targetWeek}`,
          title: "再掐一套卷子",
          preview: "",
          result: "教练来收卷子的时候看了眼表：“今天倒是快。”你伸了个懒腰，胳膊肘一路伸到邻桌上，没碰着人。平常写到这儿，那边早该拿笔帽敲你的手了。你把表拨回零，又管教练要了一套。",
          effects: { problemSpeed: 1.5, coachFavor: 1, san: -4, tags: ["退赛潮后加练"] },
        },
        {
          id: `wave-rethink-${targetWeek}`,
          title: "给家里打个电话",
          preview: "",
          result: "你说了半天别人的事，电话那头问：“那你现在回班，数学还能听懂吗？”你张了张嘴，没答上来。晚上家里托人把班上的作业拍给你。你对着例题写完第一页，一看右上角，老师批的是上上周的日期。",
          effects: { familySupport: 2, academics: 4, mindset: -1, tags: ["退赛潮后讨论退路"] },
        },
      ],
    };
  }
  const windows = [15, 23, calendar.springSchoolWeek - 4, 45, 57, 69];
  const scheduledWeek = windows.find(
    (baseWeek, index) =>
      targetWeek ===
      baseWeek + (hashSeed(`${seed}-departure-week-${index}`) % (index === 2 ? 2 : 3)),
  );
  if (scheduledWeek === undefined || activeTeamSize <= 2)
    return null;
  const candidates = rivalsForSeed(seed).filter(
    (rival) =>
      rival.scope.startsWith("school") && rival.revealWeek <= targetWeek &&
      gradeEligibleForProvincial(rival, targetWeek > calendar.firstNationalWeek ? 2 : 1) &&
      !retiredRivalIds.includes(rival.id),
  );
  if (candidates.length === 0) return null;
  const rival =
    candidates[
      hashSeed(`${seed}-departure-rival-${targetWeek}`) % candidates.length
    ];
  const relation = normalizeRelationship(relationships[rival.id], seed, rival.id);
  const protectedRoute = closeEnoughToAsk(relation, targetWeek);
  const rivalFamilyType = hashSeed(`${seed}-${rival.id}-family-profile`) % 5;
  const familyRetirementPressure = [0.13, 0.07, -0.05, -0.09, 0.02][rivalFamilyType];
  const departureChance = clamp(
    0.72 - relation.bond * 0.005 - relation.trust * 0.003 -
      (relation.route === "dating" ? 0.24 : relation.route === "crush" ? 0.14 : 0) +
      familyRetirementPressure,
    protectedRoute ? 0.08 : 0.24,
    0.72,
  );
  if (seededUnit(`${seed}-departure-trigger-${targetWeek}-${rival.id}`) >= departureChance)
    return null;
  if (relation.friendshipBoundary)
    return observedDeparture("school", relation.friendshipBoundary, rival.id, targetWeek, seededRivalIdentity(rival, seed).name);
  const reasons = [
    {
      title: "家长反对", lead: "书包在你这里吗",
      detail: `家长在楼下等，车子拦住了食堂进货的三轮。${rival.name}连跑了两趟楼梯，问你看见书包没有。你指指背后。书包一直背着。`,
      stay: `你陪${rival.name}下楼。三轮车已经进去了，家长听完，说往后晚饭得回家吃，白天的课可以先跟。车开出去一截，后窗降下来一半，「我书包呢？」这回真落在了台阶上。`,
      leave: `车门没关，里面还坐了个亲戚。你刚说了个开头，${rival.name}冲你摇头，上车，拉上门。第二天你才收到一条消息，「多亏你没接着说。昨晚在车里我已经听了一路。」`,
    },
    {
      title: "常规成绩压力", lead: "借一本数学笔记",
      detail: `${rival.name}把你的笔记摊在桌上，指着其中一行，「从这儿开始，后面的我全没听过。」你往前翻了翻，那天的日期还在开学那个月。`,
      stay: `「那你得把另一门的也借我。」${rival.name}开口列条件，数学课绝对不请假，晚训也得早走一节。教练答应了。你回班找另一本笔记，在一摞旧卷子底下翻出封面，里面全是白纸。`,
      leave: `「你借我一晚上就行，明天开始我自己记。」${rival.name}把笔记夹在腋下，回办公室找班主任。你到第二天早读才收到本子，末页多了张按日期列的补课表，排到了纸边上。`,
    },
    {
      title: "政策变化", lead: "截图最上面那行",
      detail: `${rival.name}拿着一张打印出来的聊天截图找教练。家里说今年招生办法改了，正催着把课停了。纸上圈了好几条红线，最上面那行学校的名字，打印的时候给裁掉了。`,
      stay: `办公室那台老电脑开了好一会儿。你跟${rival.name}挤在屏幕前找原文，找到一份去年的，一份今年的，居然还真不一样。「这两页都给我打吧。课我先上。」`,
      leave: `「你们慢慢找吧，我爸连我回去坐哪儿都问好了。」${rival.name}没拿走那张纸。风扇一转，纸就往桌子底下钻。教练顺手拿订书机把它压住了。`,
    },
    {
      title: "长期耗竭", lead: "下课叫我一下",
      detail: `你把新发的卷子往旁边传，手碰到一块发凉的额头。${rival.name}伏在自己那一摞卷子上，说要去跟教练说不来了，又说下课叫我一下。`,
      stay: `下课你叫了三回。${rival.name}慢吞吞地穿上外套，跟教练请了几天假。走到楼下，隔着栏杆又叫你一声，「别把我那摞也发了，我回来还得用。」`,
      leave: `「歇两周，回来补四周的量？」${rival.name}把卷子往讲台上一放。你站那儿算了一下，想说也用不着四周。门关上了。`,
    },
    {
      title: "路线转向", lead: "借走的三角板",
      detail: `你去要三角板。${rival.name}从书包里翻出一沓画着斜面和滑块的纸，三角板就夹在里头。「物竞那边肯收我了，我今天来跟你们说一声。」`,
      stay: `两边排课的纸叠在一起，对着灯看。${rival.name}拿铅笔在光透过来的地方画圈，数出来还能来听两节生物。你抢救回三角板，转头又被借去了。`,
      leave: `「上个月我就问好了，没敢说。」${rival.name}把三角板还给你，第二天又来借。这回站在门外伸进来一只手，你不用看脸就知道要拿什么。`,
    },
    {
      title: "省赛预期落差", lead: "这张算不算",
      detail: `${rival.name}在一张周历上打了好些叉，问你上回那场少印了一页的模考算不算。你问算什么。「跟我妈说好了，再考三次，不见起色就回班。这是第三次。」`,
      stay: `「少一页当然不算。」你说。${rival.name}早就把橡皮捏在手里了，等你这句话一说完，就擦掉了最后一个叉。下面还有个没擦干净的，倒着看也看得出来。`,
      leave: `${rival.name}把那一页对折，顺着折痕撕下去。「上次说做过原题不算，上上次发烧也不算。再这样，明年还差第三次。」剩下的半张留给了你，背面记着周末的值日。`,
    },
    {
      title: "健康暂停", lead: "又凉了",
      detail: `${rival.name}从家里带来的粥，第一节下课烫嘴，第三节下课凉透了。胃疼有些日子了，家里想把晚上的课全停掉。你拿起保温桶，问还喝不喝。`,
      stay: `「白天那节我还想来。」${rival.name}去找教练调了课。你把保温桶刷干净，还的时候拧得太紧，第二天一早，隔了两排桌子，又递到你手上来。`,
      leave: `「你也知道，我一来就不会只上一节。」${rival.name}把两本借来的书塞进包里，拎着空桶走了。后来在食堂遇见，隔着一大排人，举起那只桶朝你晃了晃。`,
    },
    {
      title: "与教练长期冲突", lead: "请再说一遍",
      detail: `教练说讲过多少遍了，还要我再讲一遍？往常大家低下头，这事就过去了。今天${rival.name}没低头。「对，我就是想听您再讲一遍。」`,
      stay: `你把当时记的那半页笔记拿给教练看。旁边又递过来两本，同一个地方，三个问号。教练把投影往回倒了几页。${rival.name}放下书包，又把椅子拖回桌前去。`,
      leave: `你说不然我给你讲。${rival.name}说你也没听懂，笔记我昨天就看过了。话说得你脸上发热。人走了，教练把那道题留作自习，你盯着题号看了好久。`,
    },
    {
      title: "兴趣转移", lead: "下个月有场戏",
      detail: `${rival.name}给你念了一段独白。你以为是语文要背的，忙去翻书包。「我自己写的。下个月要演。往后晚上我都去排练了。」`,
      stay: `把排练表跟课表一对，你问周四不是空的吗。${rival.name}说周四本来想洗衣服的。你俩商量好，周四照旧来听课，周五一人占一个水池，先把攒下来的衣服洗了。`,
      leave: `「我等这个角色等了一年了。」${rival.name}把票给你。你翻到背面，铅笔写着第三排靠边。连哪天你可能得提前走，给你留什么位置，人家都想过了。`,
    },
    {
      title: "家庭突发变故", lead: "今天得我去接",
      detail: `家里出了点事，这几天一到放学，${rival.name}就往校门口跑。有一天你追下楼去还钥匙，听见电话那边的小孩问，今天还得在传达室等到天黑吗？`,
      stay: `你问能不能把要一起上的课挪到中午。${rival.name}让你等一下，先对着电话说，今天不用等，我已经在路上了。第二天中午你到教室，发现两份盒饭已经摊在讲台上。`,
      leave: `「我也想再来，放学的时候谁去接呢？」${rival.name}把钥匙交回你手里，赶着去坐车。你回去收东西，发现钥匙环上挂了只橡皮泥小兔子，少了只耳朵。`,
    },
  ];
  const reasonIndex =
    rivalFamilyType === 0 &&
    seededUnit(`${seed}-family-driven-departure-${targetWeek}-${rival.id}`) < 0.46
      ? hashSeed(`${seed}-family-reason-${targetWeek}`) % 2
      : hashSeed(`${seed}-departure-reason-${targetWeek}`) % reasons.length;
  const reason = reasons[reasonIndex];
  const persuadeChance = clamp(
    0.18 + relation.bond * 0.006 + relation.trust * 0.004 +
      (relation.route === "dating" ? 0.2 : relation.route === "friend" ? 0.12 : relation.route === "crush" ? 0.1 : 0),
    0.18,
    0.88,
  );
  const persuasionSucceeds =
    seededUnit(`${seed}-departure-persuade-${targetWeek}-${rival.id}`) < persuadeChance;
  return {
    id: `teammate-departure-${rival.id}-${targetWeek}`,
    phase: "weekly",
    label: `队伍变化 · ${reason.title}`,
    title: reason.lead,
    body: [reason.detail],
    concealConsequences: true,
    visualNovel: true,
    archive: { category: "离队与退赛", group: "同学要走", clusterKey: "teammate-leaving",
      variantKey: reason.title, variantLabel: reason.title },
    trigger: { earliestWeek: targetWeek, latestWeek: targetWeek },
    choices: [
      ...(protectedRoute
        ? [
            {
              id: `departure-persuade-${persuasionSucceeds ? "success" : "fail"}-${rival.id}`,
              title: "「能不能再等等？」",
              preview: "",
              result: persuasionSucceeds ? reason.stay : reason.leave,
              effects: {
                peerFavor: persuasionSucceeds ? 3 : 2,
                san: persuasionSucceeds ? -1 : -3,
                mindset: persuasionSucceeds ? 1 : -1,
                tags: [
                  persuasionSucceeds
                    ? `${rival.id}-被羁绊劝回`
                    : `${rival.id}-挽留未果`,
                ],
              },
            },
          ]
        : []),
      {
        id: `departure-message-${rival.id}`,
        title: "问下次还一起吃饭吗",
        preview: "",
        result: seededUnit(`${seed}-departure-aftermath-${targetWeek}-${rival.id}`) < 0.5
          ? "等到晚上，手机上才多了一条语音。头两秒全是桌椅挪动的声音，接着有人喊，书先放下！又过了几秒，才听见一句贴着话筒的「吃啊，你明天来我们班门口等我」。"
          : "「你们几点放？」你打了个五点，删掉，改成五点半。想起教练还要拖堂，又在后面添了个左右。那边回，算了，你下课就往食堂跑，我先占着。",
        effects: {
          peerFavor: 2,
          san: -2,
          tags: [`${rival.id}-退赛后保持联系`],
        },
      },
      {
        id: `departure-reflect-${rival.id}`,
        title: "回班找人借笔记",
        preview: "",
        result: "课代表以为你也退了，扭头就往后排喊，那张空桌子有人了。你说没有没有，我来借个本。后排的人如释重负，把刚抱起来的一摞书又放了回去。你坐在过道里抄到打铃。",
        effects: {
          academics: 4,
          mindset: -1,
          reasoning: 0.5,
          tags: ["目睹队友退赛"],
        },
      },
      {
        id: `departure-train-harder-${rival.id}`,
        title: "留下来多做一套",
        preview: "",
        result: "你把旁边的椅子推了进去，摊开卷子。教练从门口路过两次，第二次给你带了杯水。临走前你在有争议的题号旁边照旧画了个圈，等着明天有人跟你吵。",
        effects: {
          reasoning: 1,
          coachFavor: 1,
          san: -3,
          tags: ["队友退赛后加练"],
        },
      },
    ],
  };
}

type FamilyProfile = (typeof familyProfiles)[number];

function healthContacts(relations: Record<string, DeepRelationship>, seed: string): LowSanSupport[] {
  const rivals = rivalsForSeed(seed);
  return (["dating", "friend"] as const).flatMap((route) => {
    const entry = Object.entries(relations).filter(([id, relation]) => relation.route === route && relation.trust >= 28 && rivals.some((rival) => rival.id === id))
      .sort(([, left], [, right]) => right.trust + right.bond - left.trust - left.bond)[0];
    const rival = entry && rivals.find(({ id }) => id === entry[0]);
    return entry && rival ? [{ id: entry[0], name: seededRivalIdentity(rival, seed).name,
      role: route === "dating" ? "partner" as const : "friend" as const, remote: rival.scope !== "school-peer" }] : [];
  });
}


function makeFamilyWeeklyEvent(
  targetWeek: number,
  seed: string,
  profile: FamilyProfile,
  stats: PlayerStats,
  storyTags: string[],
  resolvedEvents: string[],
  forcedSceneIndex?: number,
  recentAssessment = false,
  online = false,
): GameEvent | null {
  if (forcedSceneIndex === undefined) {
    if (targetWeek < 8 || targetWeek % 7 !== hashSeed(`${seed}-family-rhythm`) % 7)
      return null;
    if (seededUnit(`${seed}-family-event-${targetWeek}`) > 0.66) return null;
  }
  const preparingForNational =
    (storyTags.includes("第1次省赛-进入省队") &&
      !storyTags.some((tag) => /^第1次国赛-/.test(tag))) ||
    (storyTags.includes("第2次省赛-进入省队") &&
      !storyTags.some((tag) => /^第2次国赛-/.test(tag)));
  const hasImportantRelationship = storyTags.some((tag) =>
    tag.includes("正式恋爱") || tag.includes("朦胧好感") || tag.includes("确认挚友"),
  );
  const eligibleFamilyScenes = forcedSceneIndex === undefined
    ? familyWeeklySceneCatalog.filter((candidateScene) => {
        if (resolvedEvents.includes(`family-weekly-${candidateScene.key}-${profile.key}`)) return false;
        if (candidateScene.key === "score-shot") return recentAssessment;
        if (candidateScene.key === "training-bill") return preparingForNational || /外培/.test(storyTags.join(" ")) && ((targetWeek >= 11 && targetWeek <= 16) || (targetWeek >= 26 && targetWeek <= 33));
        if (candidateScene.key === "teacher-note") return stats.regularNeglectWeeks >= 1;
        if (candidateScene.key === "fever-bag") return stats.san <= 54;
        if (candidateScene.key === "late-chat") return online && (hasImportantRelationship || stats.peerFavor >= 38);
        return true;
      })
    : familyWeeklySceneCatalog;
  if (!eligibleFamilyScenes.length) return null;
  const scene = forcedSceneIndex === undefined
    ? eligibleFamilyScenes[hashSeed(`${seed}-family-scene-${targetWeek}`) % eligibleFamilyScenes.length]
    : familyWeeklySceneCatalog[forcedSceneIndex];
  if (!scene) return null;
  const sceneIndex = familyWeeklySceneCatalog.findIndex((candidateScene) => candidateScene.key === scene.key);
  const { title, body, key: sceneKey } = scene;
  const id = `family-weekly-${sceneKey}-${profile.key}`;
  if (resolvedEvents.includes(id)) return null;
  const rebuilding = stats.familyBond < 48;
  const script = scene.variants[profile.key];
  return {
    id,
    phase: "weekly",
    label: "家庭生活",
    title,
    body: [body, script.voice],
    concealConsequences: true,
    visualNovel: true,
    archive: { category: "家庭与教练", group: "家庭日常谈话", clusterKey: `family-weekly-${sceneKey}`, variantKey: profile.key, variantLabel: profile.label, order: sceneIndex + 1, timingNote: "第 8 周后，每隔约七周进入一次家庭事件判定；具体周次随人生种子错开" },
    trigger: { earliestWeek: targetWeek, latestWeek: targetWeek },
    choices: script.choices.map((choice, index) => {
      const support = choice.effects.familySupport ?? 0;
      const factor = support > 0 ? (rebuilding ? 1.2 : 1) : profile.volatility;
      return { id: `family-${sceneKey}-${profile.key}-${index + 1}`, title: choice.title, preview: "", result: choice.result,
        effects: { ...choice.effects, familySupport: round1(support * factor), tags: [`家庭谈话:${profile.key}:${sceneKey}`] } };
    }),
  };
}

function makeFamilyCheckpointEvent(
  targetWeek: number,
  seed: string,
  profile: FamilyProfile,
  stats: PlayerStats,
  storyTags: string[],
  resolvedEvents: string[],
  calendar: ReturnType<typeof calendarFor>,
): GameEvent | null {
  const jitter = (key: string) => (hashSeed(`${seed}-family-checkpoint-${key}`) % 3) - 1;
  const checkpoints = [
    { week: 9 + jitter("first-meeting"), key: "first-meeting", phase: "第一次家校沟通" },
    { week: calendar.springSchoolWeek - 6 + jitter("winter-training"), key: "winter-training", phase: "第一次寒假外培前" },
    { week: calendar.firstExamWeek - 2 + jitter("province-one"), key: "province-one", phase: "第一次联赛前" },
    ...(storyTags.includes("第1次省赛-进入省队")
      ? [{ week: calendar.firstNationalWeek - 3 + jitter("national-one"), key: "national-one", phase: "第一次国赛备考中段" }]
      : []),
    { week: calendar.formalLeaveWeek - 1 + jitter("formal-leave"), key: "formal-leave", phase: "正式停课前" },
    { week: calendar.secondExamWeek - 2 + jitter("province-two"), key: "province-two", phase: "第二次联赛前" },
    ...(storyTags.includes("第2次省赛-进入省队")
      ? [{ week: calendar.secondNationalWeek - 3 + jitter("national-two"), key: "national-two", phase: "第二次国赛备考中段" }]
      : []),
  ];
  const checkpointIndex = checkpoints.findIndex((item) => item.week === targetWeek);
  const checkpoint = checkpoints[checkpointIndex];
  if (!checkpoint) return null;
  const id = `family-checkpoint-${checkpoint.key}-${profile.key}`;
  if (resolvedEvents.includes(id)) return null;
  const enteredNational =
    (targetWeek > calendar.firstExamWeek &&
      targetWeek <= calendar.firstNationalWeek &&
      storyTags.includes("第1次省赛-进入省队")) ||
    (targetWeek > calendar.secondExamWeek &&
      targetWeek <= calendar.secondNationalWeek &&
      storyTags.includes("第2次省赛-进入省队"));
  const lowTrust = stats.familySupport < 38;
  const bodies: Record<string, string> = {
    "first-meeting":
      "班主任腾出办公室里的一角，让你和父母坐下。教练带来训练课表，班主任手边放着常规课的记录，你坐在两份材料之间，听他们从课程讲到选拔。门外不时有人经过，你几次以为谈话已经结束，父母却还有问题没有问完。",
    "winter-training":
      "寒假外培的通知已经发来，你把课程、集合地点和住宿说明分别打开，行李箱放在桌边，还没有装满。父母坐过来帮着核对，想起什么就补问一句。手机里同伴也在讨论出行，几个窗口来回切换，你暂时不知道该先回哪一条。",
    "province-one":
      "第一次联赛临近，考试通知被你存到手机最容易找到的位置。父母吃完饭没有立刻收桌，问起出发安排，也想知道你最近准备得怎样。你手里还拿着一份没看完的材料，先找出集合时间给他们看，话题却没有停在交通上。",
    "national-one":
      "进省队以后，新的课程和行程接连发来，手机里的通知比之前更长。父母拿着日程找你核对，你要先解释哪些已经确定，哪些还等领队通知。桌边放着刚整理的理论材料，实验记录夹在里面，一翻就掉出几张零散的纸。",
    "formal-leave":
      "停课申请放在桌上，家长签名那一栏还是空的。你把笔递过去，父母没有马上接，先看了一遍起止时间，又翻到背面的说明。班级群还在发作业提醒，你把通知划掉，等他们看完，才发现自己一直按着纸张的一角。",
    "province-two":
      "第二次联赛快到了，父母拿出你以前留在家里的考试材料，想找上次用过的文件袋。里面还夹着旧车票和那时的草稿，你看见日期，先把它们收进抽屉。这次仍要确认交通和证件，只是家里提起考试时，比上次多了几次停顿。",
    "national-two":
      "最后一次国赛的出行通知到了，父母把证件和车票放到一处，请你再确认一次名字。你看过以后又去翻课程安排，才发现出发日期已经排在日历眼前。家里还有几件小事等着说清，手机却不断响起训练群的新消息。",
  };
  const checkpointScript = familyCheckpointContent[checkpoint.key]?.[profile.key];
  if (!checkpointScript) return null;
  return {
    id,
    phase: "weekly",
    label: `家庭节点 · ${checkpoint.phase}`,
    title: checkpointScript.title,
    body: [
      bodies[checkpoint.key],
      checkpointScript.voice,
      ...(lowTrust ? ["父母想起上次没有说清的安排，又问了一遍。你本来已经准备回答，听见熟悉的问法，还是先停了一下。"] : []),
    ],
    concealConsequences: true,
    visualNovel: true,
    archive: { category: "家庭与教练", group: "家庭阶段节点", clusterKey: `family-checkpoint-${checkpoint.key}`, variantKey: profile.key, variantLabel: profile.label, order: checkpointIndex + 1, timingNote: `${checkpoint.phase}附近浮动一周；与正式考试周错开` },
    trigger: { earliestWeek: targetWeek, latestWeek: targetWeek },
    choices: checkpointScript.choices.map((choice, index) => ({
      id: `family-checkpoint-${checkpoint.key}-${profile.key}-${index + 1}`,
      title: choice.title,
      preview: "",
      result: choice.result,
      effects: {
        ...choice.effects,
        familySupport: round1((choice.effects.familySupport ?? 0) * (enteredNational ? 1.08 : 1)),
        tags: [`家庭阶段:${checkpoint.key}:${profile.key}`],
      },
    })),
  };
}

// Keep the original departure id: the roster and retirement week are settled
// from it. Only the way the player learns of the departure changes.
function observedDeparture(
  scope: "school" | "province",
  boundary: NonNullable<DeepRelationship["friendshipBoundary"]>,
  rivalId: string,
  week: number,
  name: string,
): GameEvent {
  const school = scope === "school";
  const civil = boundary === "civil";
  const prefix = school ? "teammate" : "external";
  const scene = school ? (civil ? {
    title: "一趟搬不完",
    body: "你侧过身让抱着书的人先出门。书摞得太高，那人走出去两步，偏过头来，你才认出是{NPC}。你们照例点了点头。教练在里头喊，回班以后记得把借的书还了。门口还剩一摞。",
    first: "回班借本笔记",
    firstResult: "同桌把笔记推过来，问你是不是也要搬回来了。你说就抄两页。抄了半节自习，还在第一页上。",
    second: "留下来做题",
    secondResult: "你就近在门边找了张桌子坐下。走廊上又响起脚步声，剩下的书也搬走了。等你把最后一行算完，才发觉自己还用脚抵着门。",
  } : {
    title: "第几排来着",
    body: "教练把新座次贴在门背后，叫大家趁下课换好。有人指着空桌问，{NPC}坐哪儿？教练腾不出手，咬断了嘴边那截胶带才说，退了，昨天就退了。你刚才找自己的名字，来回看了三遍。",
    first: "去隔壁班补笔记",
    firstResult: "隔壁班也刚换完座。你趴在后门的玻璃上往老位置看，前排有个人回过头来，举起装订好的讲义冲你招手。还没开口，人家就知道你来借什么。",
    second: "换到靠窗那排做题",
    secondResult: "窗台刚好够放一摞卷子。你把最上面那张抽出来，翻到背面，又翻回来。以前站在过道上，老觉得这边的光线比自己那儿好。",
  }) : (civil ? {
    title: "少一份快递",
    body: "省群里在核对寄讲义的地址。一位老师撤回了刚填好的表格，再发出来，份数少了一份。底下跟着一句「{NPC}回普通班了，往后都按这个数」。隔了一会儿，那个眼熟的头像给这句点了个赞。",
    first: "收起手机",
    firstResult: "走到小卖部，手机在兜里震了好几下。你以为轮到你们了。点进去一看，三家学校都在问同一件事，少订几份能不能退钱。",
    second: "翻翻上回的成绩单",
    secondResult: "同一所学校的几个人原来排得这么近。你以前翻到那个眼熟的名字就停，今天往下多看了几行，才发现后头还有两个同分的。",
  } : {
    title: "旧名单",
    body: "省群里有两份同名的名单，你下了旧的。管理员催大家重下，说这星期退赛的人已经用灰色标出来了。你点开第二份，翻到刚才那页。手机上看不清，你用两根手指把{NPC}的名字放大。是灰的。",
    first: "删掉旧的那份",
    firstResult: "两个文件一模一样大，得挨个点开看日期。删完以后，下载目录里露出一张去年存的公交线路图。你盯着那个站名看了一会儿，想起来这车早改道了。",
    second: "对一遍新名单",
    secondResult: "你拿支铅笔，挨着学校数了一遍。两个人退了，末尾又添了两个新名字。纸上写的是原来的人数。你擦了一下，又把那个数写了回去。",
  });
  return {
    id: `${prefix}-departure-${rivalId}-${week}`,
    textAlias: `${prefix}-departure-observed`, textVariables: { NPC: name },
    phase: "weekly", label: school ? "队伍变化 · 离队" : "省内消息",
    title: scene.title, body: [scene.body.replaceAll("{NPC}", () => name)],
    concealConsequences: true, visualNovel: true,
    archive: { category: "离队与退赛", group: school ? "同学要走" : "外校退赛",
      clusterKey: school ? "teammate-leaving" : "province-departure",
      variantKey: boundary, variantLabel: civil ? "点头之交" : "不再联系" },
    trigger: { earliestWeek: week, latestWeek: week },
    choices: [
      { id: `${school ? "departure-reflect" : "external-put-away"}-${rivalId}`, textAlias: "first",
        title: scene.first, preview: "", result: scene.firstResult,
        effects: school ? { academics: 4, mindset: -1, reasoning: 0.5, tags: ["目睹队友退赛"] } : { san: -0.5, mindset: 0.5 } },
      { id: `${school ? "departure-train-harder" : "external-recalculate"}-${rivalId}`, textAlias: "second",
        title: scene.second, preview: "", result: scene.secondResult,
        effects: school ? { reasoning: 1, coachFavor: 1, san: -3, tags: ["队友退赛后加练"] } : { reasoning: 0.3, mindset: -0.2 } },
    ],
  };
}

function makeExternalDepartureEvent(
  targetWeek: number,
  seed: string,
  retiredRivalIds: string[],
  resolvedEvents: string[],
  relationships: Record<string, DeepRelationship> = {},
): GameEvent | null {
  if (targetWeek < 24 || targetWeek % 11 !== hashSeed(`${seed}-external-retire-rhythm`) % 11)
    return null;
  if (seededUnit(`${seed}-external-retire-trigger-${targetWeek}`) > 0.42)
    return null;
  const candidates = rivals.filter(
    (rival) =>
      rival.scope === "province" &&
      rival.revealWeek <= targetWeek &&
      !retiredRivalIds.includes(rival.id),
  );
  if (!candidates.length) return null;
  const rival = candidates[hashSeed(`${seed}-external-retire-rival-${targetWeek}`) % candidates.length];
  const id = `external-departure-${rival.id}-${targetWeek}`;
  if (resolvedEvents.includes(id)) return null;
  const boundary = relationships[rival.id]?.friendshipBoundary;
  if (boundary) return observedDeparture("province", boundary, rival.id, targetWeek, seededRivalIdentity(rival, seed).name);
  const scenes = [
    `省联考群里，${rival.name}把昵称后的学校与年级一起删掉，只留下一句“之后不参加排名了”。`,
    `一张新的机构模考榜发出来，你翻了两遍也没找到${rival.name}。后来才从共同认识的人那里听说TA已经回班。`,
    `${rival.name}所在学校更换了负责教练，原有训练突然中断。TA没有转学，只能先把竞赛从日程里移走。`,
    `省内交流群转发了${rival.name}的退赛说明：家里决定优先处理健康与睡眠，所有培训暂停。`,
    `你曾把${rival.name}当作稳定的省队线参照。一次政策讨论后，TA却比任何人都快地选择了另一条升学路线。`,
    `${rival.name}没有公开宣布退赛，只是不再参加任何一场联考。几周以后，旧榜单上的名字才显出一种过去时。`,
    `机构老师在课前说${rival.name}以后不来了。不同学校的人沉默几秒，随即又被下一张幻灯片推着向前。`,
    `共同朋友告诉你，${rival.name}的常规考试重新回到年级前列。这个消息既不像失败，也不像胜利。`,
    `${rival.name}转去准备另一门竞赛。省内对手少了一个，现实中的TA却并没有因此停在原地。`,
    `联赛结果之后，${rival.name}退出了几个模考群，却保留了好友。TA说不想再被排名看见，但仍愿意偶尔聊题。`,
  ];
  return {
    id,
    phase: "weekly",
    label: "省内消息",
    title: "一个熟悉的外校名字从下一张榜单上消失了。",
    body: [scenes[hashSeed(`${seed}-external-retire-copy-${targetWeek}`) % scenes.length], "这不会改变本校在队人数，却会改变你对全省竞争与个人去留的想象。过去只在榜单和联考群里出现的名字忽然有了另一条路线，也提醒你，退赛并不总等于失败，更不会让一个人停在原地。你可以重新计算竞争格局，也可以先承认这条消息带来的复杂感受，而不把别人的离开只解释成自己的机会。"],
    concealConsequences: true,
    visualNovel: true,
    trigger: { earliestWeek: targetWeek, latestWeek: targetWeek },
    choices: [
      { id: `external-wish-${rival.id}`, title: "通过共同好友转达祝福", preview: "", result: "你没有突然以熟人的口吻闯进对方的告别，而是请共同朋友转达一句简短祝福，也说明无需专门回复。消息绕了一圈才送到那里，几天后你收到一句同样克制的谢谢。你们其实并不熟，过去更多只是榜单上的两个名字；你把这句谢谢留在聊天里，没有接着问对方还会不会回来。", effects: { san: -0.5, mindset: 0.5 } },
      { id: `external-recalculate-${rival.id}`, title: "重新评估今年省内竞争", preview: "", result: "你从对手表中移走那个名字，重新估算各校强手、名额和自己的相对位置，很快发现少一个竞争者并不会让卷子少一道难题，也不能填补你的知识漏洞。名次概率确实发生了细小变化，却不值得被当作别人的退赛送来的奖励。你保留新的判断，同时在表格旁写下一句提醒：只根据仍会参赛的人调整策略，不替离开的人编造失败结局。", effects: { reasoning: 0.3, mindset: -0.2 } },
    ],
  };
}


function makeRivalStudyAction(rival: Rival, personalContact = false): WeeklyAction {
  if (personalContact) return {
    id: `rival-study-${rival.id}`, category: "relationship",
    title: `找${rival.name}聊会儿`, description: "留一点时间问问对方最近怎么样。",
    cost: 1, effects: { peerFavor: 0.8, san: 0.5 },
  };
  const moduleBooks = textbooks.filter(
    (book) => book.module === rival.specialty,
  );
  const focusBook =
    moduleBooks[hashSeed(rival.id) % Math.max(1, moduleBooks.length)];
  return {
    id: `rival-study-${rival.id}`,
    category: "study",
    title: `与${rival.name}共同学习`,
    description: `互相挑错并讨论${specialtyLabels[rival.specialty]}。竞争会暴露短板，也会迫使思路更完整。`,
    cost: 1,
    effects: {
      reasoning: 0.45,
      peerFavor: 2,
      san: -1,
    },
    bookEffect: focusBook
      ? {
          bookId: focusBook.id,
          course: 4.5,
          practice: 0.5,
          retention: 7,
          mode: "practice",
        }
      : undefined,
  };
}

// Cancel obsolete work if a render is replaced, including StrictMode replays.
// A superseded render must not grant a reward twice or write an older archive.
function afterCommit(run: () => void) {
  let active = true;
  window.queueMicrotask(() => { if (active) run(); });
  return () => { active = false; };
}

export default function Home() {
  const [selectedId, setSelectedId] = useState(origins[1].id);
  const [selectedTraits, setSelectedTraits] = useState<TraitId[]>([]);
  const [seed, setSeed] = useState("");
  const rivals = useMemo(() => rivalsForSeed(seed), [seed]);
  const storyNpcNames = useMemo(
    () =>
      Object.fromEntries(
        allPossibleRivals.map((rival) => [rival.id, seededRivalIdentity(rival, seed).name]),
      ),
    [seed],
  );
  const [name, setName] = useState("林知夏");
  const [playerGender, setPlayerGender] = useState<PlayerGender>("female");
  const [screen, setScreen] = useState<
    "origin" | "profile" | "week" | "retired" | "complete" | "postcareer"
  >("origin");
  const [firstChoice, setFirstChoice] = useState<string | null>(null);
  const [openingResolved, setOpeningResolved] = useState(false);
  const [week, setWeek] = useState(1);
  const [schedule, setSchedule] = useState<WeeklyAction[]>([]);
  const [runningPlan, setRunningPlan] = useState<RunningPlan | null>(null);
  const [planReport, setPlanReport] = useState<{ reason: string; from: number; until: number; changes: GameEffect } | null>(null);
  const planPause = planReport?.reason ?? "";
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [weekRecords, setWeekRecords] = useState<WeekRecord[]>([]);
  const [currentWeekMoments, setCurrentWeekMoments] = useState<WeekMoment[]>([]);
  const [pendingWeekReview, setPendingWeekReview] = useState<WeekRecord | null>(
    null,
  );
  const [selectedBookId, setSelectedBookId] = useState(textbooks[0].id);
  const [selectedModule, setSelectedModule] =
    useState<Textbook["module"]>("module1");
  const [careerTab, setCareerTab] = useState<
    "planner" | "rivals" | "store" | "journal"
  >("planner");
  const [mobilePlannerPanel, setMobilePlannerPanel] = useState<"books" | "activities">("books");
  const detailedStatusRef = useRef<HTMLDialogElement>(null);
  const [relationshipNotice, setRelationshipNotice] = useState<string | null>(null);
  const [mobileActionCategory, setMobileActionCategory] = useState("recovery");
  const [questionHelpOpen, setQuestionHelpOpen] = useState(false);
  const showMobilePlannerPanel = (panel: typeof mobilePlannerPanel) => {
    setMobilePlannerPanel(panel);
    document.getElementById("mobile-planner-nav")?.scrollIntoView({ block: "start" });
  };
  const [pendingEvent, setPendingEvent] = useState<GameEvent | null>(null);
  const [eventChoice, setEventChoice] = useState<string | null>(null);
  const [eventResultNotice, setEventResultNotice] =
    useState<EventResultNotice | null>(null);
  const [resolvedEvents, setResolvedEvents] = useState<string[]>([]);
  const [narrativeMemories, setNarrativeMemories] = useState<NarrativeMemory[]>([]);
  const [storyTags, setStoryTags] = useState<string[]>([]);
  const [actionCounts, setActionCounts] = useState<Record<string, number>>({});
  const [currentWeekUses, setCurrentWeekUses] = useState<Record<string, number>>({});
  const [currentWeekUseWeek, setCurrentWeekUseWeek] = useState(1);
  const [chocolateStreak, setChocolateStreak] = useState(0);
  const [lastChocolateWeek, setLastChocolateWeek] = useState(0);
  const [pendingAssessment, setPendingAssessment] =
    useState<AssessmentRecap | null>(null);
  const [deferredAssessment, setDeferredAssessment] = useState<AssessmentRecap | null>(null);
  const [pendingHealthAbsences, setPendingHealthAbsences] = useState<HealthExamAbsence[]>([]);
  const [healthExamExcuses, setHealthExamExcuses] = useState<string[]>([]);
  const [assessmentChoice, setAssessmentChoice] = useState<
    "review" | "rank" | "rest" | null
  >(null);
  const [queuedEvent, setQueuedEvent] = useState<GameEvent | null>(null);
  const [provincialAttempts, setProvincialAttempts] = useState<
    ProvincialAttempt[]
  >([]);
  const [nationalAttempts, setNationalAttempts] = useState<NationalAttempt[]>(
    [],
  );
  const [retirementFlow, setRetirementFlow] =
    useState<RetirementFlow | null>(null);
  const [retirementChoice, setRetirementChoice] = useState<string | null>(null);
  const [retirementStageCompleted, setRetirementStageCompleted] =
    useState<RetirementStage | null>(null);
  const [retirementCooldownUntil, setRetirementCooldownUntil] = useState(0);
  const [retirementAttemptCount, setRetirementAttemptCount] = useState(0);
  const [rosterSize, setActiveTeamSize] = useState(0);
  const [departures, setRetiredRivalIds] = useState<string[]>([]);
  const [retiredRivalWeeks, setRetiredRivalWeeks] = useState<Record<string, number>>({});
  // Only explicit withdrawals are saved. A season decision is reconstructed
  // from the published list, so reloading cannot subtract a teammate twice.
  const firstField = provincialAttempts.find(a => a.attemptNumber === 1);
  const schoolCareers = useMemo(() => new Map(rivals.map(rival => [rival.id,
    rivalCareer(rival, seed, week, seededRivalIdentity(rival, seed).personalityKey,
      firstField, retiredRivalWeeks[rival.id])])), [rivals, seed, week, firstField, retiredRivalWeeks]);
  const seasonDepartures = rivals.filter(r => schoolCareers.get(r.id)?.retiredWeek !== undefined && !departures.includes(r.id));
  const activeTeamSize = rosterSize && Math.max(1, rosterSize - seasonDepartures.filter(r => r.scope.startsWith("school-")).length);
  const retiredRivalIds = [...departures, ...seasonDepartures.map(r => r.id)];
  const [rivalRelationships, setRivalRelationships] = useState<
    Record<string, RivalRelationship>
  >({});
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [keepsakes, setKeepsakes] = useState<Record<string, KeepsakeRecord>>({});
  const [keepsakeOpen, setKeepsakeOpen] = useState(false);
  const [selectedKeepsakeId, setSelectedKeepsakeId] = useState<string | null>(null);
  const [keepsakeToast, setKeepsakeToast] = useState<{
    id: string;
    count: number;
  } | null>(null);
  const [weeklyBonusPoints, setWeeklyBonusPoints] = useState(0);
  const [weeklyStudyBoost, setWeeklyStudyBoost] = useState(0);
  const [storeNotice, setStoreNotice] = useState<string | null>(null);
  const [allowanceRequestOpen, setAllowanceRequestOpen] = useState(false);
  const [allowanceChoice, setAllowanceChoice] = useState<string | null>(null);
  const [allowanceRequestCount, setAllowanceRequestCount] = useState(0);
  const [allowanceWeeks, setAllowanceWeeks] = useState<number[]>([]);
  const [hasSave, setHasSave] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveManagerOpen, setSaveManagerOpen] = useState(false);
  const [saveSlots, setSaveSlots] = useState<(SaveSlotInfo | null)[]>(
    Array.from({ length: 10 }, () => null),
  );
  const [postCareerInput, setPostCareerInput] =
    useState<PostCareerInput | null>(null);
  const [postCareerState, setPostCareerState] =
    useState<PostCareerState | null>(null);
  const [lowSanHistory, setLowSanHistory] = useState(freshLowSanHistory);
  const [lowSanEffects, setLowSanEffects] = useState(true);
  const [campusArt, setCampusArt] = useState(true);
  const [unlockedAchievements, setUnlockedAchievements] = useState<
    Record<string, string>
  >({});
  const [achievementOpen, setAchievementOpen] = useState(false);
  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);
  const [achievementQueue, setAchievementQueue] = useState<AchievementDefinition[]>([]);
  const achievementToast = achievementQueue[0];
  const [achievementHydrated, setAchievementHydrated] = useState(false);
  // Only an announced result can grant medals and training-team rewards.
  const announcedNationals = useMemo(() => nationalAttempts.filter(attempt =>
    !attempt.experimentAbsent && (resolvedEvents.includes(`national-${attempt.attemptNumber}-award`) ||
      storyTags.includes(`第${attempt.attemptNumber}次国赛-${attempt.medal}`))),
    [nationalAttempts, resolvedEvents, storyTags]);
  const [endingArchive, setEndingArchive] = useState<EndingArchiveRecord[]>([]);
  const [endingArchiveOpen, setEndingArchiveOpen] = useState(false);
  const [selectedSupplementaryBookId, setSelectedSupplementaryBookId] = useState<string | null>(null);
  const [realQuestionMode, setRealQuestionMode] = useState(false);
  const [realQuestionSession, setRealQuestionSession] = useState<RealQuestionSession | null>(null);
  const [mistakeBook, setMistakeBook] = useState<Record<string, MistakeRecord>>({});
  const [mistakeBookOpen, setMistakeBookOpen] = useState(false);

  const selected = useMemo(() => {
    const template = origins.find(origin => origin.id === selectedId) ?? origins[0];
    const stats = template.stats;
    // Independent, centred draws. Family circumstances and starting resources are still the origin's.
    const spread = (key: string, width: number) => {
      const draw = (i: number) => competitionDraw(hashSeed([seed, template.id, "entry", key, i].join(":")));
      return Math.round((draw(0) + draw(1) - 1) * width);
    };
    return { ...template, bondOffset: spread("home", 6), stats: { ...stats,
      familySupport: stats.familySupport + spread("support", 8),
      resilience: stats.resilience + spread("mind", 5), san: stats.san + spread("san", 4),
      social: stats.social + spread("social", 4), academics: stats.academics + spread("academic", 3),
    } };
  }, [seed, selectedId]);

  const generated = useMemo(() => {
    const base = hashSeed(`${seed}-${selected.id}`);
    const firstYear = firstExamYearFor(base);
    const schoolIndex =
      selected.id === "county-school"
        ? 4
        : selected.id === "elite-school"
          ? 0
          : (base >>> 5) % schoolProfiles.length;
    const intake = schoolCohort(schoolIndex, hashSeed(seed + "-school-intake"));
    const supportIndex = clamp(
      Math.floor(selected.stats.familySupport / 20),
      0,
      supportLabels.length - 1,
    );

    return {
      firstYear,
      school: schoolProfiles[schoolIndex].name,
      schoolTeamSize:
        selected.id === "elite-school"
          ? 18 + ((base >>> 9) % 7)
          : selected.id === "county-school"
            ? 6 + ((base >>> 9) % 7)
            : 10 + ((base >>> 9) % 11),
      schoolParticipants: intake.participants,
      schoolCohort: intake,
      ...provinceFieldProfile(base),
      reimbursement: clamp(
        selected.stats.schoolSupport - 18 + ((base >>> 19) % 31),
        15,
        90,
      ),
      familySupport: supportLabels[supportIndex],
      familyProfile:
        familyProfiles[
          (base >>> 25) % familyProfiles.length
        ],
      paperSetter: firstYear % 2 === 1 ? "思辨倾向命题年" : "基础倾向命题年",
    };
  }, [seed, selected]);

  const campus = schoolIllustration(generated.school);
  // Keep the storage namespace fixed for the lifetime of this tab, even after a URL change.
  const saveKey = "shengjing-rensheng-save-v1";
  const autoSaveKey = "shengjing-rensheng-autosave-v1";
  // v2 discards the old draft-rank based provincial achievements that could be
  // unlocked before the official team line was published.
  const achievementKey = "shengjing-rensheng-achievements-v2";
  const endingArchiveKey = "shengjing-rensheng-ending-archive-v1";
  const manualSaveKeys = Array.from({ length: 10 }, (_, index) =>
    index === 0 ? saveKey : `${saveKey}-slot-${index + 1}`,
  );
  const makeSaveData = () => ({
    version: 1,
    savedAt: new Date().toISOString(),
    selectedId,
    seed,
    name,
    playerGender,
    screen,
    firstChoice,
    openingResolved,
    week,
    schedule,
    playerStats,
    weekRecords,
    currentWeekMoments,
    pendingWeekReview,
    selectedBookId,
    selectedModule,
    careerTab,
    pendingEvent,
    eventChoice,
    eventResultNotice,
    resolvedEvents,
    narrativeMemories,
    storyTags,
    actionCounts,
    currentWeekUses,
    currentWeekUseWeek,
    chocolateStreak,
    lastChocolateWeek,
    pendingAssessment,
    deferredAssessment,
    pendingHealthAbsences,
    healthExamExcuses,
    assessmentChoice,
    queuedEvent,
    provincialAttempts,
    nationalAttempts,
    retirementFlow,
    retirementChoice,
    retirementStageCompleted,
    retirementCooldownUntil,
    retirementAttemptCount,
    activeTeamSize: rosterSize,
    retiredRivalIds: departures,
    retiredRivalWeeks,
    rivalRelationships,
    inventory,
    keepsakes,
    weeklyBonusPoints,
    weeklyStudyBoost,
    storeNotice,
    allowanceRequestOpen,
    allowanceChoice,
    allowanceRequestCount,
    allowanceWeeks,
    postCareerInput,
    postCareerState,
    lowSanHistory,
    unlockedAchievements,
    mistakeBook,
    realQuestionMode,
    realQuestionSession: saveRealQuestionSession(realQuestionSession),
  });

  const readSaveInfo = (raw: string | null): SaveSlotInfo | null => {
    const data = playableCareerSave(raw);
    if (!data) return null;
    return {
      name: data.name ?? "未命名选手",
      week: data.week ?? 1,
      savedAt: data.savedAt ?? new Date(0).toISOString(),
      seed: data.seed ?? "未知种子",
      screen: data.screen ?? "week",
    };
  };

  const refreshSaveSlots = () => {
    try {
      const slots = manualSaveKeys.map((key) =>
        readSaveInfo(window.localStorage.getItem(key)),
      );
      setSaveSlots(slots);
      setHasSave(
        slots.some(Boolean) ||
          Boolean(readSaveInfo(window.localStorage.getItem(autoSaveKey))),
      );
    } catch {
      setSaveNotice("浏览器没有开放本地存储，这次进度无法保存。");
    }
  };

  const saveGame = (automatic = false, slotIndex = 0) => {
    if (!playerStats || screen === "origin" || screen === "profile") return;
    try {
      window.localStorage.setItem(
        automatic ? autoSaveKey : manualSaveKeys[slotIndex],
        JSON.stringify(makeSaveData()),
      );
    } catch {
      setSaveNotice(automatic ? "自动存档没能写入。先前的存档还在。" : "保存失败，可能是浏览器存储空间不足。原来的存档没有改动。");
      return;
    }
    setHasSave(true);
    if (!automatic) {
      setSaveNotice(`已保存到档位 ${slotIndex + 1}：第 ${week} 周`);
      refreshSaveSlots();
    }
  };

  const readLocalCareer = (preferLatest: boolean, slotIndex?: number) => {
    const manualRaws = manualSaveKeys.map((key) => window.localStorage.getItem(key));
    const autoRaw = window.localStorage.getItem(autoSaveKey);
    return preferLatest ? latestCareerSave([...manualRaws, autoRaw], playableCareerSave)
      : slotIndex === undefined ? (manualRaws.find((candidate) => playableCareerSave(candidate)) ?? autoRaw)
      : manualRaws[slotIndex];
  };
  const loadGame = (preferLatest = false, slotIndex?: number) => {
    try {
      const data = playableCareerSave(readLocalCareer(preferLatest, slotIndex));
      if (!data) {
        setSaveNotice("没有找到能读取的存档。");
        return;
      }
      setSelectedId(data.selectedId);
      setRunningPlan(null);
      setPlanReport(null);
      setSeed(data.seed);
      setName(data.name);
      setPlayerGender(data.playerGender ?? "female");
      setScreen(data.screen ?? "week");
      setFirstChoice(data.firstChoice);
      setOpeningResolved(data.openingResolved ?? true);
      setWeek(data.week);
      setSchedule((data.schedule ?? []).filter((action: WeeklyAction) =>
        !privateContactBlocked(action, data.rivalRelationships)).map((action: WeeklyAction) => {
        const effect = action.bookEffect;
        const book = effect && textbooks.find((item) => item.id === effect.bookId);
        return book && effect.mode && effect.mode !== "guided" && action.id === `${book.id}-${effect.mode}`
          ? makeBookAction(book, effect.mode)
          : action;
      }));
      const loadedBookStudy = Object.fromEntries(
        textbooks.map((book) => {
          const state = data.playerStats.bookStudy?.[book.id] ?? {};
          return [book.id, {
            course: clamp(state.course ?? 0),
            notes: round1(clamp(state.notes ?? 0)),
            practice: round1(Math.max(0, state.practice ?? 0)),
            retention: round1(clamp(state.retention ?? 100)),
            lectureSessions: Math.min(book.maxLectureSessions, Math.max(0, state.lectureSessions ?? 0)),
            lastStudiedWeek: Math.max(0, state.lastStudiedWeek ?? 0),
            spacedChecks: Math.max(0, Math.min(data.week, state.spacedChecks ?? 0)),
          }];
        }),
      ) as Record<string, BookStudyState>;
      const loadedSupplementaryBooks = Object.fromEntries(
        Object.entries<SupplementaryBookState>({
          ...defaultSupplementaryBookStudy(),
          ...(data.playerStats.supplementaryBookStudy ?? {}),
        }).map(([bookId, state]) => [bookId, {
          ...state,
          mastery: clamp(state.mastery ?? 0),
          retention: round1(clamp(state.retention ?? 100)),
        }]),
      ) as Record<string, SupplementaryBookState>;
      setPlayerStats({
        ...data.playerStats,
        countyMethod: data.selectedId === "county-school" ? countyMethod(data.playerStats.countyMethod, loadedBookStudy) : undefined,
        familyBond: data.playerStats.familyBond ?? 62,
        mental: normalizeMentalDevelopment(data.playerStats.mental, data.playerStats.mindset),
        examMemory: normalMemory(data.playerStats.examMemory, data.week),
        temperament: character(data.seed, data.playerStats.temperament),
        module1: weightedModuleProgress(loadedBookStudy, "module1"),
        module2: weightedModuleProgress(loadedBookStudy, "module2"),
        module3: weightedModuleProgress(loadedBookStudy, "module3"),
        module4: weightedModuleProgress(loadedBookStudy, "module4"),
        problemSpeed: data.playerStats.problemSpeed ?? 18,
        regularNeglectWeeks: data.playerStats.regularNeglectWeeks ?? 0,
        competitionNeglectWeeks: data.playerStats.competitionNeglectWeeks ?? 0,
        experiment: clamp(data.playerStats.experiment ?? 0),
        slackDependence: data.playerStats.slackDependence ?? 0,
        experimentModules: {
          module1: clamp(data.playerStats.experimentModules?.module1 ?? data.playerStats.experiment ?? 0),
          module2: clamp(data.playerStats.experimentModules?.module2 ?? data.playerStats.experiment ?? 0),
          module3: clamp(data.playerStats.experimentModules?.module3 ?? data.playerStats.experiment ?? 0),
          module4: clamp(data.playerStats.experimentModules?.module4 ?? data.playerStats.experiment ?? 0),
        },
        bookStudy: loadedBookStudy,
        supplementaryBookStudy: loadedSupplementaryBooks,
      });
      setWeekRecords(data.weekRecords ?? []);
      setCurrentWeekMoments(data.currentWeekMoments ?? []);
      setPendingWeekReview(data.pendingWeekReview ?? null);
      setSelectedBookId(data.selectedBookId ?? textbooks[0].id);
      setSelectedModule(data.selectedModule ?? "module1");
      // 读档后统一回到周计划，避免玩家被恢复在小卖部或对手页而误以为进度丢失。
      setCareerTab("planner");
      const loadedNationalAttempts: NationalAttempt[] = (data.nationalAttempts ?? []).map((attempt: NationalAttempt) => {
        const saved = { ...attempt, namedResults: attempt.namedResults ?? [] };
        return saved.experimentAbsent ? settleNationalLab(saved, data.playerStats, data.seed, true) : saved;
      });
      const loadedResolvedEvents: string[] = data.resolvedEvents ?? [];
      const loadedTags = restoreNationalTheoryTags(data.storyTags ?? [], loadedNationalAttempts, loadedResolvedEvents);
      const loadedRivals = rivalsForSeed(data.seed);
      // Legacy saves only know a personal adjustment. Limit it after scale
      // conversion, and only until this particular list has been confirmed.
      const needsLegacyReview = (a: ProvincialAttempt) => !a.appealReview && a.finalScore == null &&
        a.finalRank == null && a.enteredTeam == null && !a.finalAward &&
        !loadedResolvedEvents.includes(`provincial-${a.attemptNumber}-official-result`) &&
        !loadedTags.includes(`第${a.attemptNumber}次省赛-最终名单确认`);
      const loadLeague = (saved: ProvincialAttempt) => {
        const a = normalizeProvincialAttemptScoreScale(saved);
        if (needsLegacyReview(a)) {
          a.appealDelta = competitionDisplayPoints(Math.max(0, a.appealDelta ?? 0), PROVINCIAL_POINTS_PER_QUESTION);
        }
        return a;
      };
      const loadedProvincialAttempts: ProvincialAttempt[] = (data.provincialAttempts ?? []).map(loadLeague);
      const loadedRelationships = Object.fromEntries(
        loadedRivals
          .filter((rival) => rival.scope.startsWith("school") || data.rivalRelationships?.[rival.id])
          .map((rival) => [
            rival.id,
            restoreRelationship(
              data.rivalRelationships?.[rival.id], data.seed, rival.id,
              seededRivalIdentity(rival, data.seed).gender !== (data.playerGender ?? "female"), data.week ?? 1,
            ),
          ]),
      );
      const loadedContacts: StandingContacts = {
        relationships: loadedRelationships, storyTags: loadedTags, retiredRivalIds: data.retiredRivalIds,
        week: data.week, social: data.playerStats.social,
      };
      const loadScene = (saved?: GameEvent | null) => {
        const event = restoreNationalFlowEvent(saved ?? null, loadedNationalAttempts, loadedResolvedEvents, loadedContacts);
        if (!event) return null;
        if (event.id.startsWith("chain-school-exam-")) {
          const origin = origins.find(item => item.id === data.selectedId) ?? origins[0];
          const year = firstExamYearFor(hashSeed(`${data.seed}-${origin.id}`));
          const phase = getWeekPhase(data.week, origin.stats.schoolSupport, calendarFor(year, data.week), loadedTags);
          const recent = data.pendingAssessment?.title === "学校月考" || data.deferredAssessment?.title === "学校月考" ||
            recentlySatMonthly(data.week, data.weekRecords ?? []);
          if (!schoolStoryFits(event.id, recent, phase)) return null;
        }
        const league = event.id.match(/^provincial-([12])-(evaluation-draft|official-result)$/);
        if (league) {
          const attempt = loadedProvincialAttempts.find(a => a.attemptNumber === Number(league[1]));
          if (attempt && needsLegacyReview(attempt) && attempt.appealDelta > 0) {
            return league[2] === "evaluation-draft" ? makeEvaluationDraftEvent(attempt)
              : makeOfficialResultEvent(attempt, loadedTags);
          }
        }
        const aftermath = event.id.match(/^provincial-([12])-named-aftermath-/);
        if (aftermath) {
          const attempt = loadedProvincialAttempts.find(a => a.attemptNumber === Number(aftermath[1]));
          return attempt ? makeNamedProvincialAftermathEvent(attempt, loadedContacts) : null;
        }
        const message = event.id.match(/^rival-career-league-([12])-/);
        if (message) {
          const attempt = loadedProvincialAttempts.find(a => a.attemptNumber === Number(message[1]));
          const row = attempt?.namedResults.find(r => event.choices.some(choice => choice.id.endsWith("-" + r.rivalId)))
            ?? attempt?.namedResults.find(r => r.name === event.textVariables?.NPC);
          if (row && standingContact(row, loadedContacts) !== "private") return null;
        }
        if (event.id.startsWith("couple-")) {
          const partner = loadedRivals.find(r => event.id.endsWith("-" + r.id));
          if (!partner || !canTalk(loadedRelationships[partner.id])) return null;
        }
        const rival = loadedRivals.find(r => event.id.startsWith(`bondstory-${r.id}-`));
        const valid = rival ? restoreRelationshipEvent(event, relationshipCandidate(rival, data.seed), {
          playerGender: data.playerGender ?? "female", relationships: data.rivalRelationships ?? {},
          storyTags: loadedTags, returned: regularReturnWeek(loadedTags) !== undefined,
        }) : event;
        return valid && removeLegacyMemoryPrelude(valid);
      };
      const loadedEvent = loadScene(data.pendingEvent);
      const followUp = data.eventResultNotice?.nextAction;
      const nextScene = followUp?.type === "continue-event" ? loadScene(followUp.event) : null;
      setPendingEvent(loadedEvent);
      setEventChoice(loadedEvent && healthAwareEventChoices(loadedEvent, data.playerStats, data.week ?? 1)
        .some((choice) => choice.id === data.eventChoice) ? data.eventChoice : null);
      setEventResultNotice(
        data.eventResultNotice
          ? {
              ...data.eventResultNotice,
              choice: data.eventResultNotice.choice ?? "已记录的选择",
              nextAction: followUp?.type === "continue-event"
                ? nextScene ? { type: "continue-event", event: nextScene } : undefined
                : followUp,
            }
          : null,
      );
      setResolvedEvents(loadedResolvedEvents);
      setNarrativeMemories(data.narrativeMemories ?? []);
      setStoryTags(loadedTags);
      setActionCounts(data.actionCounts ?? {});
      setCurrentWeekUses(data.currentWeekUses ?? {});
      setCurrentWeekUseWeek(data.currentWeekUseWeek ?? data.week ?? 1);
      setChocolateStreak(data.chocolateStreak ?? 0);
      setLastChocolateWeek(data.lastChocolateWeek ?? 0);
      const loadedPendingAssessment = data.pendingAssessment?.provincialAttempt
        ? (() => {
            const migrated = loadLeague(data.pendingAssessment.provincialAttempt);
            return {
              ...data.pendingAssessment,
              provincialAttempt: migrated,
              subjects: migrated.breakdown.map((section) => ({
                name: section.name,
                score: section.score,
                maxScore: section.maxScore,
                note: leagueSectionNote(section),
              })),
            };
          })()
        : (data.pendingAssessment ?? null);
      setPendingAssessment(loadedPendingAssessment?.nationalAttempt
        ? { ...loadedPendingAssessment, nationalAttempt: { ...loadedPendingAssessment.nationalAttempt,
            namedResults: loadedPendingAssessment.nationalAttempt.namedResults ?? [] },
            rank: loadedPendingAssessment.nationalStage === "theory" ? loadedPendingAssessment.nationalAttempt.theoryRank : loadedPendingAssessment.rank }
        : loadedPendingAssessment);
      setDeferredAssessment(data.deferredAssessment ?? null);
      setPendingHealthAbsences(data.pendingHealthAbsences ?? []);
      setHealthExamExcuses(data.healthExamExcuses ?? []);
      setAssessmentChoice(data.assessmentChoice ?? null);
      setQueuedEvent(loadScene(data.queuedEvent));
      setProvincialAttempts(loadedProvincialAttempts);
      setNationalAttempts(loadedNationalAttempts);
      // The list result and the message itself are two distinct save points.
      // Neither should open the eligibility dialog before the message is answered.
      const awaitingMessage = [loadedEvent, nextScene].some(scene =>
        secondStandingsMessage(scene) || scene?.id.startsWith("why-again-miss-"));
      const savedFlow: RetirementFlow | null = data.retirementFlow ?? null;
      if (secondExitDue(loadedTags) && savedFlow?.stage !== "second-failure") {
        setRetirementFlow(awaitingMessage ? null : eligibilityExit(data.week));
      } else {
        setRetirementFlow(savedFlow);
      }
      setRetirementChoice(data.retirementChoice ?? null);
      setRetirementStageCompleted(data.retirementStageCompleted ?? null);
      setRetirementCooldownUntil(data.retirementCooldownUntil ?? 0);
      setRetirementAttemptCount(data.retirementAttemptCount ?? 0);
      setActiveTeamSize(data.activeTeamSize ?? 0);
      const restoredRetiredIds: string[] = data.retiredRivalIds ?? [];
      setRetiredRivalIds(restoredRetiredIds);
      setRetiredRivalWeeks(
        data.retiredRivalWeeks ??
          Object.fromEntries(restoredRetiredIds.map((rivalId) => [rivalId, data.week ?? 1])),
      );
      setRivalRelationships(loadedRelationships);
      setInventory(data.inventory ?? {});
      setKeepsakes(data.keepsakes ?? {});
      setKeepsakeOpen(false);
      setSelectedKeepsakeId(null);
      setKeepsakeToast(null);
      setWeeklyBonusPoints(data.weeklyBonusPoints ?? 0);
      setWeeklyStudyBoost(data.weeklyStudyBoost ?? 0);
      setStoreNotice(data.storeNotice ?? null);
      setAllowanceRequestOpen(data.allowanceRequestOpen ?? false);
      setAllowanceChoice(data.allowanceChoice ?? null);
      setAllowanceRequestCount(data.allowanceRequestCount ?? 0);
      setAllowanceWeeks(Array.isArray(data.allowanceWeeks) ? data.allowanceWeeks.filter(Number.isInteger) : []);
      setPostCareerInput(data.postCareerInput ?? null);
      setPostCareerState(normalizePostCareerSave(data.postCareerState ?? null));
      setLowSanHistory({ ...freshLowSanHistory(), ...data.lowSanHistory });
      const restoredAchievements = restoredCollection(data.unlockedAchievements);
      setAchievementQueue([]);
      const restoredTags: string[] = data.storyTags ?? [];
      if (!restoredTags.some((tag) => tag.endsWith("省赛-进入省队"))) {
        delete restoredAchievements["province-upset"];
      }
      if (!restoredTags.some((tag) => tag.endsWith("省赛-省一等奖"))) {
        delete restoredAchievements["province-one"];
      }
      setUnlockedAchievements(current => mergeBadges(current, restoredAchievements));
      setMistakeBook(data.mistakeBook ?? {});
      setRealQuestionMode(data.realQuestionMode ?? false);
      setRealQuestionSession(restoreRealQuestionSession(data.realQuestionSession, loadedPendingAssessment?.id));
      setSaveNotice(`已读取：第 ${data.week} 周`);
      setSaveManagerOpen(false);
    } catch {
      setSaveNotice("存档读取失败：这份存档可能来自不兼容的旧版本。");
    }
  };

  const hydrateLocalData = useEffectEvent(() => {
    const initialSeed = makeSeed();
    setSeed((current) => current || initialSeed);
    refreshSaveSlots();
    try {
      if (window.localStorage.getItem("bio-life-low-san-effects") === "off") setLowSanEffects(false);
      if (window.localStorage.getItem("bio-life-campus-art") === "off") setCampusArt(false);
    } catch { /* 无本地存储时保留默认设置。 */ }
    try {
      const raw = window.localStorage.getItem(achievementKey);
      const parsed = raw && JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        setUnlockedAchievements(current => mergeBadges(restoredCollection(parsed), current));
      }
    } catch {
      // 成就元数据损坏时从空记录开始，不影响主存档。
    }
    try {
      const rawArchive = window.localStorage.getItem(endingArchiveKey);
      const archive = rawArchive && JSON.parse(rawArchive);
      if (Array.isArray(archive)) setEndingArchive(restoredEndings(archive));
    } catch {
      // 档案损坏不影响当前游戏。
    }
    setAchievementHydrated(true);
  });
  useEffect(() => afterCommit(() => hydrateLocalData()), []);


  const archiveEnding = useEffectEvent(() => {
    if (screen !== "postcareer" || postCareerState?.stage !== "ending" || !postCareerState.ending)
      return;
    const archiveSchool = postCareerState.admission?.school ?? "none";
    const endingSubtitle = postCareerState.ending.subtitle;
    const id = `${seed}-${endingSubtitle}-${archiveSchool}`;
    const legacyId = `${seed}-${endingSubtitle}（强基计划）-${archiveSchool}`;
    const recordedAt = new Date().toISOString();
    setEndingArchive((current) => {
      if (current.some((record) => record.id === id || record.id === legacyId)) return current;
      const next = [
        {
          id,
          seed,
          name,
          endingTitle: postCareerState.ending!.subtitle,
          futureTitle: postCareerState.ending!.futureTitle,
          admission: postCareerState.admission?.school,
          route: postCareerState.admission?.routeLabel,
          gaokao: postCareerState.gaokao?.total,
          nationalRank: postCareerInput?.nationalRank,
          recordedAt,
        },
        ...current,
      ].slice(0, 60);
      return next;
    });
  });
  useEffect(() => afterCommit(() => archiveEnding()), [screen, postCareerState, postCareerInput, seed, name]);

  const persistCollection = useEffectEvent((key: string) => {
    const failed = () => setSaveNotice("成就或结局记录未能写入浏览器。");
    if (key === achievementKey) {
      syncCollection(key, unlockedAchievements, (raw, local) => mergeBadges(restoredCollection(raw), local),
        merged => setUnlockedAchievements(current => mergeBadges(merged, current)), failed);
    } else if (key === endingArchiveKey) {
      syncCollection(key, endingArchive, (raw, local) => mergeEndings(restoredEndings(raw), local),
        merged => setEndingArchive(current => mergeEndings(merged, current)), failed);
    }
  });
  useEffect(() => {
    if (!achievementHydrated) return;
    const receive = (event: StorageEvent) => {
      if (event.key && event.newValue !== null) persistCollection(event.key);
    };
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, [achievementHydrated]);
  useEffect(() => {
    if (achievementHydrated) return afterCommit(() => persistCollection(achievementKey));
  }, [achievementHydrated, unlockedAchievements, achievementKey]);
  useEffect(() => {
    if (achievementHydrated) return afterCommit(() => persistCollection(endingArchiveKey));
  }, [achievementHydrated, endingArchive, endingArchiveKey]);

  // Don't spend the display interval behind a modal, recap or treasure animation.
  const showAchievement = screen === "postcareer" || (screen === "week" && careerTab === "planner" &&
    !pendingEvent && !pendingWeekReview && !eventResultNotice && !pendingAssessment && !pendingHealthAbsences.length &&
    !retirementFlow && !saveManagerOpen && !achievementOpen && !runningPlan && !allowanceRequestOpen);
  useEffect(() => {
    if (!achievementToast || !showAchievement) return;
    const timer = window.setTimeout(() => setAchievementQueue(queue => queue.slice(1)), 2800);
    return () => window.clearTimeout(timer);
  }, [achievementToast, showAchievement]);

  const activeSan = screen === "postcareer" && postCareerState?.stage !== "ending" ? postCareerState?.san
    : screen === "week" ? pendingWeekReview?.sanAfter ?? playerStats?.san : undefined;
  const lowSanLevel = lowSanEffects && activeSan !== undefined ? lowSanVisualLevel(activeSan) : undefined;
  const activeFogTier = lowSanLevel && activeSan !== undefined ? lowSanFogTier(activeSan) : 0;
  useEffect(() => {
    if (!lowSanLevel) return;
    return watchLowSanVisual(document.documentElement, lowSanLevel, activeFogTier, `${seed}-${week}-${postCareerState?.stage ?? "week"}`);
  }, [lowSanLevel, activeFogTier, seed, week, postCareerState?.stage]);

  const toggleLowSanEffects = () => {
    const enabled = !lowSanEffects;
    setLowSanEffects(enabled);
    try { window.localStorage.setItem("bio-life-low-san-effects", enabled ? "on" : "off"); }
    catch { /* The current session still respects the choice. */ }
  };

  const visualSettings = <VisualSettings art={campusArt} effects={lowSanEffects}
    toggleEffects={toggleLowSanEffects} toggleArt={() => {
      setCampusArt(!campusArt);
      try { window.localStorage.setItem("bio-life-campus-art", campusArt ? "off" : "on"); }
      catch { /* Private browsing may disable storage. */ }
    }} />;

  const checkAchievements = useEffectEvent(() => {
    if (!playerStats) return;
    if (!["week", "postcareer"].includes(screen)) return;
    // Put every earned book in the cabinet immediately. A notification can wait;
    // the record cannot, especially if another story or autosave is coming.
    const found = pendingEvent?.hunt ? treasureBoard(seed + pendingEvent.id, pendingEvent.hunt).found : [];
    const lastSheetOpen = pendingWeekReview?.findStory?.effects.tags?.includes("treasure:poetry") &&
      !pendingWeekReview.findStoryRead;
    const earned: AchievementDefinition[] = treasureAchievements.filter(a => !unlockedAchievements[a.id] &&
      (found.includes(a.item) || storyTags.includes(treasureTag + a.item)));
    if (!unlockedAchievements[narcissusAchievement.id] && !lastSheetOpen && readToLastSheet(storyTags)) {
      earned.push(narcissusAchievement);
    }
    if (earned.length) {
      const acquired = new Date().toISOString();
      const awards = Object.fromEntries(earned.map(a => {
        const book = treasureAchievements.find(b => b.id === a.id);
        const prefix = book ? "tag-week:" + treasureTag + book.item + ":" : "treasure:week:";
        const original = book ? storyTags.find(t => t.startsWith(prefix))
          : weekRecords.find(record => record.findStory?.effects.tags?.includes("treasure:poetry"))?.week;
        const when = typeof original === "number" ? original : Number(original?.slice(prefix.length));
        return [a.id, acquired + "|" + (Number.isSafeInteger(when) && when > 0 && when <= week ? when : week)];
      }));
      setUnlockedAchievements(current => ({ ...awards, ...current }));
      setAchievementQueue(queue => [...earned, ...queue]);
    }
    if (pendingEvent?.hunt) return;
    const enteredTeamWithLowAverage = [1, 2].some(attempt =>
      storyTags.includes(`第${attempt}次省赛-进入省队`) &&
      (provincialAttempts.find(a => a.attemptNumber === attempt)?.masteryAtExam ?? Infinity) < 65);
    const conditions: Record<string, boolean> = {
      ...campusAchievementConditions(storyTags),
      ...traitAchievementConditions(storyTags),
      "first-week": week > 1,
      "book-half": Object.values(playerStats.bookStudy).some(
        (book) => book.course >= 40,
      ),
      "notes-complete": Object.values(playerStats.bookStudy).some(
        (book) => book.notes >= 99,
      ),
      library:
        playerStats.san < 50 &&
        Object.values(playerStats.bookStudy).every((book) => book.course >= 70),
      shawshank:
        storyTags.includes("逆势退赛完成"),
      "province-upset": enteredTeamWithLowAverage,
      "province-one":
        storyTags.includes("第1次省赛-省一等奖") ||
        storyTags.includes("第2次省赛-省一等奖"),
      "national-lab": nationalAttempts.some(
        (attempt) => attempt.qualifiedForExperiment && storyTags.includes(`第${attempt.attemptNumber}次国赛-进入实验`),
      ),
      "training-team": (bestCompletedNationalRank(announcedNationals) ?? Infinity) <= NATIONAL_TRAINING_TEAM_CUTOFF,
      "national-five": Boolean(postCareerState?.nationalSelection.selected),
      "international-medal": ["金牌", "银牌", "铜牌"].includes(
        postCareerState?.nationalSelection.internationalMedal ?? "",
      ),
      "gaokao-600": (postCareerState?.gaokao?.total ?? 0) >= 600,
      "gaokao-650": (postCareerState?.gaokao?.total ?? 0) >= 650,
      "ordinary-strong":
        postCareerState?.admission?.routeLabel === "普通强基计划",
      "exceptional-strong":
        postCareerState?.admission?.routeLabel === "竞赛破格强基",
      recommendation:
        postCareerState?.admission?.routeLabel === "国家集训队保送",
      "early-return":
        Boolean(postCareerInput?.retired) &&
        (postCareerInput?.retiredWeek ?? 999) <= 16 &&
        ["second-review", "mock2", "gaokao", "admission", "ending"].includes(
          postCareerState?.stage ?? "",
        ),
      pause:
        postCareerState?.ending?.subtitle.includes("休学结局") ?? false,
      withdrawal:
        postCareerState?.ending?.subtitle.includes("退学结局") ?? false,
      "causal-chain-complete": narrativeMemories.some(
        (memory) => (memory.chainStep ?? 0) >= 10,
      ),
      "team-photo-memory": storyTags.includes("memory:team-photo-shared"),
      "letter-to-past":
        storyTags.includes("memory:kept-promise-to-self") ||
        storyTags.includes("memory:answered-past-self"),
      "layered-evidence": storyTags.includes("memory:layered-evidence"),
      "relationship-renewed": storyTags.includes("memory:relationship-renewed"),
    };
    Object.assign(
      conditions,
      communityAchievementConditions({
        week,
        stats: playerStats,
        storyTags,
        actionCounts,
        currentWeekUses,
        chocolateStreak,
        weekRecords,
        provincialAttempts,
        nationalAttempts: announcedNationals,
        activeTeamSize,
        relationships: rivalRelationships,
        unlocked: unlockedAchievements,
        postCareer: postCareerState,
      }),
    );
    conditions.faust = achievementDefinitions
      .filter((achievement) => achievement.id !== "faust")
      .every((achievement) => Boolean(unlockedAchievements[achievement.id]));
    const unlocked = achievementDefinitions.filter(a => conditions[a.id] && !unlockedAchievements[a.id]);
    if (!unlocked.length) return;
    const acquired = new Date().toISOString();
    const awards = Object.fromEntries(unlocked.map(a => [a.id, acquired + "|" + (a.id === "baka-nine"
      ? lowMasteryEntry(provincialAttempts, storyTags)?.examWeek ?? week : week)]));
    setUnlockedAchievements(current => ({ ...awards, ...current }));
    setAchievementQueue(queue => [...queue, ...unlocked]);
  });
  useEffect(() => afterCommit(() => checkAchievements()), [
    achievementToast,
    actionCounts,
    activeTeamSize,
    announcedNationals,
    weekRecords,
    pendingWeekReview,
    currentWeekUses,
    chocolateStreak,
    nationalAttempts,
    narrativeMemories,
    playerStats,
    postCareerInput,
    postCareerState,
    provincialAttempts,
    pendingAssessment,
    pendingEvent,
    retirementFlow,
    rivalRelationships,
    screen,
    storyTags,
    unlockedAchievements,
    week,
  ]);

  const autosave = useEffectEvent(() => saveGame(true));
  useEffect(() => {
    if (!playerStats || screen === "origin" || screen === "profile") return;
    const flush = () => autosave();
    window.addEventListener("pagehide", flush);
    if (realQuestionSession) flush();
    const timer = realQuestionSession ? undefined : window.setTimeout(flush, 250);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.clearTimeout(timer);
    };
  }, [
    week,
    pendingWeekReview,
    openingResolved,
    firstChoice,
    retirementChoice,
    storyTags,
    inventory,
    rivalRelationships,
    screen,
    playerStats,
    pendingEvent,
    pendingAssessment,
    deferredAssessment,
    pendingHealthAbsences,
    healthExamExcuses,
    eventResultNotice,
    eventChoice,
    assessmentChoice,
    queuedEvent,
    retirementFlow,
    schedule,
    postCareerState,
    keepsakes,
    lowSanHistory,
    realQuestionMode,
    realQuestionSession,
    mistakeBook,
    allowanceRequestOpen,
    allowanceChoice,
  ]);

  const randomize = () => {
    setSeed(makeSeed());
    setSelectedId(origins[Math.floor(Math.random() * origins.length)].id);
  };

  const startCareer = () => {
    setRunningPlan(null);
    setPlanReport(null);
    const startingUnlocked = regularUnlockedScore(1);
    setPlayerStats({
      module1: 0,
      module2: 0,
      module3: 0,
      module4: 0,
      reasoning: 4,
      problemSpeed: 16,
      experiment: 0,
      experimentUnlocked: false,
      experimentModules: {
        module1: 0,
        module2: 0,
        module3: 0,
        module4: 0,
      },
      social: selected.stats.social,
      mindset: selected.stats.resilience,
      temperament: character(seed),
      mental: normalizeMentalDevelopment(undefined, selected.stats.resilience),
      academics: round1(startingUnlocked * (selected.stats.academics / 100)),
      schoolStudy: { foundation: selected.stats.academics, practice: [] },
      countyMethod: selected.id === "county-school" ? countyMethod() : undefined,
      san: selected.stats.san,
      pocketMoney: selected.stats.pocketMoney,
      coachFavor: 0,
      peerFavor: 10,
      familySupport: selected.stats.familySupport,
      familyBond: initialBond(generated.familyProfile.key) + selected.bondOffset,
      regularNeglectWeeks: 0,
      competitionNeglectWeeks: 0,
      slackDependence: 0,
      bookStudy: Object.fromEntries(
        textbooks.map((book) => [
          book.id,
          {
            course: 0,
            notes: 0,
            practice: 0,
            retention: 100,
            lectureSessions: 0,
            lastStudiedWeek: 0,
          },
        ]),
      ),
      supplementaryBookStudy: defaultSupplementaryBookStudy(),
    });
    setFirstChoice(null);
    setOpeningResolved(false);
    setWeek(1);
    setLowSanHistory(freshLowSanHistory());
    setSchedule([]);
    setWeekRecords([]);
    setCurrentWeekMoments([]);
    setPendingWeekReview(null);
    setCareerTab("planner");
    setSelectedModule("module1");
    setSelectedBookId(textbooks[0].id);
    setPendingEvent(null);
    setEventChoice(null);
    setEventResultNotice(null);
    setResolvedEvents([]);
    setNarrativeMemories([]);
    setStoryTags([`origin:${selected.id}`, ...traitTags(selectedTraits)]);
    setActionCounts({});
    setCurrentWeekUses({});
    setCurrentWeekUseWeek(1);
    setChocolateStreak(0);
    setLastChocolateWeek(0);
    setPendingAssessment(null);
    setPendingHealthAbsences([]);
    setHealthExamExcuses([]);
    setDeferredAssessment(null);
    setAssessmentChoice(null);
    setQueuedEvent(null);
    setProvincialAttempts([]);
    setNationalAttempts([]);
    setRetirementFlow(null);
    setRetirementChoice(null);
    setRetirementStageCompleted(null);
    setRetirementCooldownUntil(0);
    setRetirementAttemptCount(0);
    setActiveTeamSize(generated.schoolTeamSize);
    setRetiredRivalIds([]);
    setRetiredRivalWeeks({});
    setKeepsakes({});
    setKeepsakeOpen(false);
    setSelectedKeepsakeId(null);
    setKeepsakeToast(null);
    setRivalRelationships(
      Object.fromEntries(
        rivals
          .filter((rival) => rival.scope.startsWith("school"))
          .map((rival) => [
            rival.id,
            defaultRelationship(seed, rival.id),
          ]),
      ),
    );
    setInventory({});
    setWeeklyBonusPoints(0);
    setWeeklyStudyBoost(0);
    setStoreNotice(null);
    setAllowanceRequestOpen(false);
    setAllowanceChoice(null);
    setAllowanceRequestCount(0);
    setAllowanceWeeks([]);
    setPostCareerInput(null);
    setPostCareerState(null);
    setSelectedSupplementaryBookId(null);
    setRealQuestionMode(false);
    setRealQuestionSession(null);
    setMistakeBook({});
    setAchievementOpen(false);
    setAchievementQueue([]);
    setScreen("week");
  };

  const confirmOpening = () => {
    const choice = openingEvent.choices.find((item) => item.id === firstChoice);
    if (!choice || !playerStats) return;
    const nextStats = applyEffects(playerStats, choice.effects);
    const actualEffects = actualEffectChanges(playerStats, nextStats);
    setPlayerStats(nextStats);
    const choiceTags = [...(choice.effects.tags ?? [])];
    if (choiceTags.length) {
      setStoryTags((current) => [...new Set([...current, ...choiceTags])]);
    }
    setCurrentWeekMoments([
      {
        kind: "opening",
        title: openingEvent.title,
        choice: choice.title,
        result: choice.result,
        effects: actualEffects,
      },
    ]);
    setOpeningResolved(true);
    setEventResultNotice({
      title: openingEvent.title,
      illustration: campus,
      choice: choice.title,
      result: choice.result,
      motion: eventStoryMotion(openingEvent.id),
      effects: actualEffects,
    });
  };

  const calendar = calendarFor(generated.firstYear, week);
  const returnedAt = regularReturnWeek(storyTags);
  const regularSchoolOnly = returnedAt !== undefined;
  const supportFromTalk = regularSchoolOnly || !playerStats ? 0 :
    round1(clamp((90 - playerStats.familySupport) / 48, 0, 1.2));
  const withFamilyPreview = (action: WeeklyAction): WeeklyAction => action.id === "family-time"
    ? { ...action, effects: { ...action.effects, familySupport: supportFromTalk } } : action;
  const ordinaryCalendar = regularSchoolWeek(calendar.start, calendar.weekStart);
  const weekPhase = getWeekPhase(
    week,
    selected.stats.schoolSupport,
    calendar,
    storyTags,
  );
  const hideClassContacts = regularSchoolOnly && !ordinaryCalendar.inClass;
  const away = !regularSchoolOnly && weekPhase.isTraining;
  const plannerScene: Illustration = away ? "campus-evening" :
    !ordinaryCalendar.inClass || week % 4 === 0 ? seasonalScene(calendar.weekStart) :
    week % 4 === 2 ? classroom(campus) : campus;
  const activeMobileActionCategory = weekPhase.isTraining && mobileActionCategory === "regular"
    ? "recovery" : hideClassContacts && mobileActionCategory === "relationship"
      ? "regular" : regularSchoolOnly && ["study", "experiment"].includes(mobileActionCategory)
      ? "regular" : mobileActionCategory;
  const usedTime = schedule.reduce((total, action) => total + action.cost, 0);
  const activePartnerEntry = Object.entries(rivalRelationships).find(
    ([, relation]) => relation.route === "dating",
  );
  const bestFriendEntry = Object.entries(rivalRelationships)
    .filter(([, relation]) => relation.route === "friend")
    .sort(([, a], [, b]) => b.bond - a.bond)[0];
  const relationshipName = (rivalId?: string) => {
    const rival = rivals.find((item) => item.id === rivalId);
    return rival ? seededRivalIdentity(rival, seed).name : "";
  };
  // Reuse the same early checks on resume and after other scenes, without counting another week.
  useEffect(() => {
    if (screen !== "week" || !openingResolved || !playerStats || pendingWeekReview || pendingHealthAbsences.length ||
      pendingAssessment || deferredAssessment || eventResultNotice || saveManagerOpen || allowanceRequestOpen) return;
    const history = regularSchoolOnly ? regularSchoolHealthHistory(lowSanHistory) : lowSanHistory;
    const rawUrgent = lowSanCollapseScene(history, playerStats.san, weekPhase.isTraining);
    const urgent = regularSchoolOnly ? regularSchoolHealthScene(rawUrgent, ordinaryCalendar.inClass) : rawUrgent;
    if (urgent && pendingEvent?.id === `low-san-collapse-${urgent.variant}`) return;
    if (!urgent && (pendingEvent || queuedEvent || retirementFlow)) return;
    const context = {
      week, seed, san: playerStats.san, mindset: playerStats.mindset, coachFavor: playerStats.coachFavor,
      calendarBusy: false, offCampus: weekPhase.isTraining,
      inSchool: regularSchoolOnly ? ordinaryCalendar.inClass : week >= calendar.firstSchoolWeek,
      family: generated.familyProfile.key,
    };
    const ordinaryScene = earlyLowSanScene(history, context) ?? lowSanCheckIn(history, context);
    const scene = urgent ?? (regularSchoolOnly ? regularSchoolHealthScene(ordinaryScene, ordinaryCalendar.inClass) : ordinaryScene);
    const event = scene ? makeLowSanEvent(scene, week, lowSanHistory, healthContacts(rivalRelationships, seed))
      : treasureWeek(calendar.weekStart, generated.firstYear,
        ordinaryCalendar.inClass && (regularSchoolOnly || !weekPhase.isTraining) && playerStats.san > 34, resolvedEvents);
    if (!event) return;
    const timer = window.setTimeout(() => {
      if (urgent) { setQueuedEvent(null); setRetirementFlow(null); setSchedule([]); }
      setPendingEvent((current) => urgent ? event : current ?? event);
      setEventChoice(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [screen, openingResolved, playerStats, pendingWeekReview, pendingEvent, pendingAssessment, deferredAssessment,
    eventResultNotice, queuedEvent, retirementFlow, saveManagerOpen, allowanceRequestOpen, lowSanHistory, week, seed,
    weekPhase.isTraining, calendar.firstSchoolWeek, generated.familyProfile.key, rivalRelationships, pendingHealthAbsences,
    regularSchoolOnly, ordinaryCalendar.inClass, resolvedEvents, calendar.weekStart, generated.firstYear]);
  const phone = phoneProfile(seed, selected.id, generated.familyProfile.key);
  const windowsAt = (at: number, inClass: boolean, phase: WeekPhase) => contactWindow(phone, {
    week: at, inClass, leave: phase.isLeave, training: phase.isTraining,
    nationals: phase.fixed.some(item => item.assessment?.id.startsWith("national-theory-")), returned: regularSchoolOnly, tags: storyTags,
  });
  const access = windowsAt(week, ordinaryCalendar.inClass, weekPhase);
  const activeRival = activePartnerEntry && rivals.find(r => r.id === activePartnerEntry[0]);
  const partnerUnavailable = activeRival && access.channel(activeRival) === "closed";
  const relationshipTimeCost = activePartnerEntry && activeRival && canTalk(activePartnerEntry[1]) && !partnerUnavailable &&
    (week % 2 === 0 || activePartnerEntry[1].missedWindows?.last === week) &&
    weekPhase.freePoints + weeklyBonusPoints > 0 && lowSanAllowsAction(playerStats?.san ?? 100, "relationship") ? 1 : 0;
  const reservedTime = relationshipTimeCost ? activePartnerEntry : undefined;
  const chosenTime = reservedTime?.[1].plannedTime?.week === week ? reservedTime[1].plannedTime.choice : undefined;
  const beforeConsultation = Math.max(
    0,
    weekPhase.freePoints + weeklyBonusPoints - relationshipTimeCost,
  );
  const requiredConsultation = lowSanConsultationTime(lowSanHistory, week, beforeConsultation);
  const afterConsultation = beforeConsultation - (requiredConsultation?.points ?? 0);
  const watchedReplay = afterConsultation > 0 && storyTags.includes(`tag-week:comm:replay:${week}`);
  const available = afterConsultation - (watchedReplay ? 1 : 0);
  const weeklyChallenge = traitPlan(storyTags, weekPhase, available, schedule,
    regularSchoolOnly || !lowSanAllowsAction(playerStats?.san ?? 100, "regular") || Boolean(requiredConsultation), week, seed);
  const totalFreePoints = available - weeklyChallenge.cost;
  const remainingTime = totalFreePoints - usedTime;
  const exhaustionBlocks = (action: WeeklyAction) => !lowSanAllowsAction(playerStats?.san ?? 100, action.category);
  const blockedPlan = schedule.some(exhaustionBlocks);
  const seniorActive = regularSchoolOnly && ordinaryCalendar.gradeThree && screen === "week";
  const seniorDue = seniorActive && seniorStageDue(calendar.start.getFullYear(), calendar.weekStart,
    postCareerState?.stage ?? "return");
  const canSettleWeek = remainingTime === 0 && !blockedPlan && !seniorDue && !ordinaryCalendar.fastTrack && (playerStats?.san ?? 100) > 0;
  const weekExams = weekPhase.fixed.flatMap((item) => item.assessment ? [item.assessment] : []);
  const canPlayBadminton = storyTags.includes(treasureTag + "racket") && !storyTags.includes("treasure:gone:racket") &&
    ordinaryCalendar.inClass && !weekPhase.isTraining && !weekPhase.isLeave && !weekExams.length &&
    !requiredConsultation && (playerStats?.san ?? 0) > 34;
  const weekHealthAbsences = playerStats ? healthExamAbsences(weekExams, week, playerStats.san, playerStats.mindset, healthExamExcuses) : [];
  const fixedThisWeek: WeekPhase["fixed"] = weekPhase.fixed.map((item, index) => {
    if (item.assessment && weekHealthAbsences.some(({ id }) => id === item.assessment?.id)) {
      return { title: `${item.assessment.title} · 缺考`, cost: item.cost, effects: {} };
    }
    const allowed = !item.assessment && item.cost > 0;
    const usedClassTime = weekPhase.fixed.slice(0, index).reduce(
      (total, other) => total + (other.assessment ? 0 : other.cost), 0);
    const remainingClassTime = Math.max(0, (requiredConsultation?.classTime ?? 0) - usedClassTime);
    const moved = allowed ? Math.min(remainingClassTime, item.cost) : 0;
    const stopped = (playerStats?.san ?? 100) <= 8 && allowed && (item.bookEffect || (item.effects.experiment ?? 0) > 0 || item.title === "五天常规课程");
    if (stopped || moved === item.cost && moved > 0) {
      return { title: item.title === "五天常规课程" ? "常规课 · 缩短到校安排" : `${item.title} · 请假`, cost: item.cost - moved, effects: {} };
    }
    if (moved > 0) {
      const ratio = (item.cost - moved) / item.cost;
      const effects = Object.fromEntries(Object.entries(item.effects).map(([key, value]) => [key, typeof value === "number" ? round1(value * ratio) : value]));
      const bookEffect = item.bookEffect ? { ...item.bookEffect, course: (item.bookEffect.course ?? 0) * ratio,
        notes: (item.bookEffect.notes ?? 0) * ratio, practice: (item.bookEffect.practice ?? 0) * ratio,
        retention: (item.bookEffect.retention ?? 0) * ratio, lectureSession: 0 } : undefined;
      return { ...item, title: `${item.title} · 部分请假`, cost: item.cost - moved, effects, bookEffect };
    }
    return item;
  });
  fixedThisWeek.push(...weeklyChallenge.fixed);
  if (watchedReplay) fixedThisWeek.push({ title: "班赛回放", cost: 1, effects: {} });
  const mayBookConsultation = Boolean(playerStats && !requiredConsultation && !weekPhase.isTraining &&
    (playerStats.san <= 46 || lowSanHistory.diagnosisWeek !== undefined) &&
    (lowSanHistory.lastConsultation ?? -2) < week - 1);
  const consultationAction: WeeklyAction = {
    id: "psychology-consultation", category: "recovery", title: "预约心理咨询", description: "留出一个时段去面谈。",
    cost: consultationCost, effects: { san: 3, mindset: 3 },
  };

  const keepsakeContext = useMemo<KeepsakeContext>(
    () => ({
      week,
      storyTags,
      resolvedEvents,
      actionCounts,
      inventory,
      experimentUnlocked: playerStats?.experimentUnlocked ?? false,
      experiment: playerStats?.experiment ?? 0,
      experimentModules: playerStats
        ? Object.values(playerStats.experimentModules)
        : [],
      retiredRivalCount: retiredRivalIds.length,
      relationships: Object.entries(rivalRelationships).map(([id, relationship]) => ({
        studyTogether: actionCounts["study-with:" + id] ?? 0,
        route: relationship.route,
        bond: relationship.bond,
        trust: relationship.trust,
      })),
      provincialAttempts,
      nationalAttempts: announcedNationals,
      postCareer: postCareerState
        ? {
            stage: postCareerState.stage,
            admissionRoute: postCareerState.admission?.routeLabel,
            gaokaoTotal: postCareerState.gaokao?.total,
            nationalSelected: postCareerState.nationalSelection.selected,
            internationalMedal:
              postCareerState.nationalSelection.internationalMedal,
          }
        : undefined,
    }),
    [
      actionCounts,
      inventory,
      announcedNationals,
      playerStats,
      postCareerState,
      provincialAttempts,
      resolvedEvents,
      retiredRivalIds.length,
      rivalRelationships,
      storyTags,
      week,
    ],
  );

  const collectKeepsakes = useEffectEvent(() => {
    if (!playerStats || ["origin", "profile"].includes(screen)) return;
    const newlyUnlocked = newlyUnlockedKeepsakes(keepsakeContext, keepsakes);
    if (!newlyUnlocked.length) return;
    const acquiredAt = new Date().toISOString();
    setKeepsakes((current) => ({
      ...current,
      ...Object.fromEntries(
        newlyUnlocked.map((keepsake) => [
          keepsake.id,
          { acquiredWeek: keepsake.acquiredWeek?.(keepsakeContext) ?? week, acquiredAt },
        ]),
      ),
    }));
    const reward = newlyUnlocked.reduce<GameEffect>((total, keepsake) => {
      Object.entries(keepsake.reward ?? {}).forEach(([key, value]) => {
        if (typeof value !== "number") return;
        const numericEffects = total as Record<string, number | undefined>;
        numericEffects[key] = (numericEffects[key] ?? 0) + value;
      });
      return total;
    }, {});
    if (Object.keys(reward).length) {
      setPlayerStats((current) => (current ? applyEffects(current, reward) : current));
    }
    setKeepsakeToast({ id: newlyUnlocked[0].id, count: newlyUnlocked.length });
  });
  useEffect(() => afterCommit(() => collectKeepsakes()), [keepsakeContext, keepsakes, playerStats, screen, week]);

  useEffect(() => {
    if (!keepsakeToast) return;
    const timer = window.setTimeout(() => setKeepsakeToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [keepsakeToast]);

  useEffect(() => {
    if (!pendingEvent) return;
    const customized = applyStoryTextOverride(
      pendingEvent,
      loadStoryTextOverrides(),
      storyNpcNames,
    );
    if (JSON.stringify(customized) === JSON.stringify(pendingEvent)) return;
    const timer = window.setTimeout(() => setPendingEvent(customized), 0);
    return () => window.clearTimeout(timer);
  }, [pendingEvent, storyNpcNames]);

  const addAction = (action: WeeklyAction) => {
    if (privateContactBlocked(action, rivalRelationships)) return;
    if (!playerStats || exhaustionBlocks(action) || (regularSchoolOnly && !regularActionAllowed(action))) return;
    if (requiresLoan(action, weeklyChallenge.blockedModules)) return;
    if (action.id === "family-time" && schedule.some(item => item.id === action.id)) return;
    if (action.id === badmintonAction.id && (!canPlayBadminton || schedule.some(item => item.id === action.id))) return;
    if (action.id === "psychology-consultation" && (!mayBookConsultation || schedule.some((item) => item.id === action.id))) return;
    let plannedAction = withFamilyPreview(action);
    if (action.id === "slack-off") {
      const scheduledSlack = schedule.filter(
        (item) => item.id === "slack-off",
      ).length;
      const projection = slackProjection(playerStats, scheduledSlack);
      plannedAction = {
        ...action,
        cost: projection.cost,
        effects: {
          ...action.effects,
          san: projection.san,
          mindset: projection.mindset,
        },
      };
    }
    if (plannedAction.cost > remainingTime) return;
    if (plannedAction.bookEffect?.mode === "lecture") {
      const bookEffect = plannedAction.bookEffect;
      const book = textbooks.find(
        (item) => item.id === bookEffect.bookId,
      );
      const currentSessions =
        playerStats.bookStudy[bookEffect.bookId]?.lectureSessions ?? 0;
      const scheduledSessions = schedule.reduce(
        (total, item) =>
          total +
          (item.bookEffect?.bookId === bookEffect.bookId
            ? (item.bookEffect.lectureSession ?? 0)
            : 0),
        0,
      );
      if (
        !book ||
        currentSessions + scheduledSessions >= book.maxLectureSessions
      )
        return;
    }
    const scheduledMoney = schedule.reduce(
      (total, item) => total + (item.effects.pocketMoney ?? 0),
      0,
    );
    if (
      (plannedAction.effects.pocketMoney ?? 0) < 0 &&
      playerStats.pocketMoney +
        scheduledMoney +
        (plannedAction.effects.pocketMoney ?? 0) <
        0
    )
      return;
    if (plannedAction.id.startsWith("rival-study-")) {
      const rival = rivals.find(item => plannedAction.id === `rival-study-${item.id}`);
      if (!rival || access.channel(rival) === "closed") return;
      if (plannedAction.category === "study" && (!rival.scope.startsWith("school-") || retiredRivalIds.includes(rival.id))) {
        plannedAction = makeRivalStudyAction({ ...rival, name: relationshipName(rival.id) }, true);
      }
    }
    setSchedule((current) => [...current, plannedAction]);
    setCareerTab("planner");
  };

  const plannedCashIn = schedule.reduce((sum, action) => sum + Math.max(0, action.effects.pocketMoney ?? 0), 0);
  const plannedCashOut = schedule.reduce((sum, action) => sum + Math.max(0, -(action.effects.pocketMoney ?? 0)), 0);
  const spendableCash = (playerStats?.pocketMoney ?? 0) - Math.max(0, plannedCashOut - plannedCashIn);
  const shopPrice = (item: ShopItem) => selected.id === "wealthy-family" ? Math.ceil(item.price * 0.9) : item.price;
  const purchaseShopItem = (item: ShopItem) => {
    const price = shopPrice(item);
    if (!playerStats || spendableCash < price) return;
    if (!item.consumable && (inventory[item.id] ?? 0) > 0) return;
    setPlayerStats(
      applyEffects(playerStats, {
        pocketMoney: -price,
      }),
    );
    setInventory((current) => ({
      ...current,
      [item.id]: (current[item.id] ?? 0) + 1,
    }));
    if (item.purchaseTag) {
      setStoryTags((current) => [
        ...new Set([
          ...current,
          item.purchaseTag!,
          `tag-week:${item.purchaseTag!}:${week}`,
        ]),
      ]);
    }
    setActionCounts((current) => ({
      ...current,
      [`shop:${item.id}`]: (current[`shop:${item.id}`] ?? 0) + 1,
    }));
    setSelectedKeepsakeId("shop-" + item.id);
    setStoreNotice(`「${item.name}」已放进抽屉 · −¥${price}`);
  };

  const drinkReserved = currentWeekUseWeek === week && currentWeekUses["reserved-drink"] === 1 &&
    (inventory["energy-drink"] ?? 0) > 0;
  const drinkSaving = drinkReserved && playerStats ? Math.min(4, round1(schedule.reduce((sum, action) => {
    if (action.category !== "study" && action.category !== "regular") return sum;
    return sum + Math.max(0, -(action.effects.san ?? 0));
  }, 0) * mindsetSanCostMultiplier(playerStats.mindset, playerStats.mental) / 2)) : 0;
  const quietWeeks = Math.max(0, (playerStats?.earplugsUntil ?? 0) - week + 1);
  const itemUseBlockReason = (item: ShopItem) => {
    if (item.id === "earplugs" && quietWeeks) return "还剩 " + quietWeeks + " 周";
    if (drinkReserved && item.id === "energy-drink") return "本周已预留";
    const usedThisWeek =
      currentWeekUseWeek === week ? (currentWeekUses[item.id] ?? 0) : 0;
    const weeklySingleUse = [
      "coffee",
      "chocolate",
      "energy-drink",
      "hardback-notebook",
      "mint",
      "earplugs",
      "shared-snack",
    ].includes(item.id);
    if (weeklySingleUse && usedThisWeek >= 1) return "本周已用";
    if (item.bonusActionPoints && weeklyBonusPoints >= 2) return "本周行动点已加满";
    return "";
  };

  const takeFromDrawer = (item: ShopItem) => {
    setInventory((current) => {
      const next = { ...current };
      const remaining = Math.max(0, (current[item.id] ?? 0) - 1);
      if (remaining === 0) delete next[item.id];
      else next[item.id] = remaining;
      return next;
    });
  };

  const consumeShopItem = (item: ShopItem) => {
    if (!playerStats || screen !== "week" || !item.consumable || (inventory[item.id] ?? 0) <= 0 || itemUseBlockReason(item)) return;
    if (item.id === "energy-drink") {
      setCurrentWeekUses(current => ({ ...(currentWeekUseWeek === week ? current : {}), "reserved-drink": 1 }));
      setCurrentWeekUseWeek(week);
      const message = "已预留蓝罐 · 按本周最终学习安排结算";
      setStoreNotice(message);
      return message;
    }
    takeFromDrawer(item);
    const previousChocolates = lastChocolateWeek === week - 1 ? chocolateStreak : 0;
    const updated = applyEffects(playerStats, item.id === "chocolate"
      ? { san: (item.effects?.san ?? 2) - Math.min(2, previousChocolates) * .5 }
      : item.effects ?? {});
    if (item.id === "earplugs") updated.earplugsUntil = week + 3;
    setPlayerStats(updated);
    if (item.bonusActionPoints) {
      setWeeklyBonusPoints((current) =>
        Math.min(2, current + item.bonusActionPoints!),
      );
    }
    if (item.learningBoost) {
      setWeeklyStudyBoost((current) =>
        Math.round(Math.min(0.25, current + item.learningBoost!) * 100) / 100,
      );
    }
    setActionCounts((current) => ({
      ...current,
      [`use:${item.id}`]: (current[`use:${item.id}`] ?? 0) + 1,
    }));
    setCurrentWeekUses((current) => ({
      ...(currentWeekUseWeek === week ? current : {}),
      [item.id]:
        (currentWeekUseWeek === week ? (current[item.id] ?? 0) : 0) + 1,
    }));
    setCurrentWeekUseWeek(week);
    if (item.id === "chocolate" && lastChocolateWeek !== week) {
      setChocolateStreak((current) =>
        lastChocolateWeek === week - 1 ? current + 1 : 1,
      );
      setLastChocolateWeek(week);
    }
    const points = Math.min(2 - weeklyBonusPoints, item.bonusActionPoints ?? 0);
    const boost = Math.min(0.25 - weeklyStudyBoost, item.learningBoost ?? 0);
    const change = [effectPreview(actualEffectChanges(playerStats, updated)),
      item.id === "earplugs" && "持续至第 " + (week + 3) + " 周",
      points > 0 && `行动点+${points}`, boost > 0 && `学习效率+${Math.round(boost * 100)}%`,
    ].filter(Boolean).join(" · ");
    const message = `已使用「${item.name}」${change ? " · " + change : ""}`;
    setStoreNotice(message);
    return message;
  };

  const makePostInput = (
    stats: PlayerStats,
    retired: boolean,
    retirementLabel?: string,
    completedRegularSchool = false,
  ) => {
    const finishedNationalAttempts = nationalAttempts.filter((attempt) => !lowSanHistory.exit || !attempt.qualifiedForExperiment ||
      resolvedEvents.some((id) => id === `national-${attempt.attemptNumber}-experiment-day` || id === `national-${attempt.attemptNumber}-award`));
    const nationalRank = bestCompletedNationalRank(finishedNationalAttempts);
    const input: PostCareerInput = {
      seed,
      name,
      lifeMemories: narrativeMemories.map(({ eventId, week: memoryWeek, choiceId, tags }) => ({ eventId, week: memoryWeek, choiceId, tags })),
      lifeTags: [...storyTags],
      seniorThread: drawSeniorThread(seededUnit(`${seed}-senior-story`), storyTags),
      lowSanHistory: lowSanHistory.diagnosisWeek !== undefined || lowSanHistory.exit ? lowSanHistory : undefined,
      originId: selected.id,
      originAcademic: stats.schoolStudy?.foundation ?? selected.stats.academics,
      retiredWeek: returnedAt ?? week,
      retired,
      retirementLabel,
      regularSchoolCompleted: completedRegularSchool,
      schoolPractice: completedRegularSchool && regularSchoolOnly ? stats.schoolStudy?.practice : undefined,
      academics: stats.academics,
      reasoning: stats.reasoning,
      biologyMastery:
        (stats.module1 + stats.module2 + stats.module3 + stats.module4) / 4,
      experiment: stats.experiment,
      san: stats.san,
      mindset: stats.mindset,
      social: stats.social,
      familySupport: stats.familyBond, // High-school finals use the family relationship, never permission to train.
      familyProfileKey: generated.familyProfile.key,
      coachFavor: stats.coachFavor,
      peerFavor: stats.peerFavor,
      nationalRank,
      nationalMedal:
        nationalRank !== null
          ? nationalMedalForRank(nationalRank)
          : undefined,
      playerGender,
      modules: [stats.module1, stats.module2, stats.module3, stats.module4],
      fantasyJoined: storyTags.includes("幻想乡:加入"),
      fantasyChats: actionCounts["fantasy-chat"] ?? 0,
      relationships: Object.entries(rivalRelationships)
        .filter(([, relation]) =>
          ["dating", "friend", "broken-up", "strained", "crush"].includes(
            relation.route,
          ),
        )
        .map(([rivalId, relation]) => {
          const rival = rivals.find(item => item.id === rivalId);
          const identity = rival && seededRivalIdentity(rival, seed);
          return {
            personalityKey: identity?.personalityKey,
            innerConflictKey: identity?.innerConflictKey,
            friendshipBoundary: relation.friendshipBoundary,
            reunionScene: rival?.scope === "province" || rival?.scope === "national" ? rival.scope : identity?.personalityKey,
            name: relationshipName(rivalId),
            route: relation.route as
              | "dating"
              | "friend"
              | "broken-up"
              | "strained"
              | "crush",
            bond: relation.bond,
            trust: relation.trust,
            conflict: relation.conflict,
            reunionUsed: relation.reunionUsed,
            forcedBreakup: relation.forcedBreakup,
            secretContact: relation.secretContact,
            familiarity: relation.familiarity,
            security: relation.security,
            estrangement: relation.estrangement,
          };
        }),
    };
    return input;
  };
  const openPost = (input: PostCareerInput, state: PostCareerState) => {
    setPostCareerInput(input);
    setPostCareerState(state);
    setSchedule([]);
    setPendingEvent(null);
    setPendingAssessment(null);
    setPendingHealthAbsences([]);
    setScreen("postcareer");
  };

  const enterPostCareer = (...args: Parameters<typeof makePostInput>) => {
    const input = makePostInput(...args);
    openPost(input, createPostCareer(input));
  };

  const startSeniorFall = () => {
    const autumn = Math.max(week, weekOfDate(calendar.start, monthMonday(calendar.start.getFullYear() + 2, 9)));
    setStoryTags(current => [...new Set([...current, regularReturnTag(autumn), "senior:finished"])]);
    setWeek(autumn);
    setCareerTab("planner");
    setMobilePlannerPanel("activities");
    setMobileActionCategory("regular");
    setEventChoice(null);
    setQueuedEvent(null);
    setDeferredAssessment(null);
    setRealQuestionMode(false);
    setRealQuestionSession(null);
    setWeeklyBonusPoints(0);
    setWeeklyStudyBoost(0);
    setHealthExamExcuses([]);
    setSchedule([]);
    setPendingEvent(null);
    setPendingAssessment(null);
    setPendingHealthAbsences([]);
    setScreen("week");
  };

  const startRegularReturn = (stats: PlayerStats, label: string) => {
    if (ordinaryCalendar.gradeThree || lowSanHistory.exit) {
      enterPostCareer(stats, true, label, ordinaryCalendar.gradeThree);
      return;
    }
    const tags = [...new Set([...storyTags, "已退赛", regularReturnTag(week)])];
    setStoryTags(tags);
    setLowSanHistory(regularSchoolHealthHistory);
    setSchedule([]);
    setRetirementFlow(null);
    setPendingAssessment(null);
    setDeferredAssessment(null);
    setRealQuestionSession(null);
    setRealQuestionMode(false);
    setPendingHealthAbsences([]);
    setHealthExamExcuses([]);
    setQueuedEvent(null);
    setEventChoice(null);
    setPendingEvent(regularSchoolEvent({ week, inClass: ordinaryCalendar.inClass,
      returningSince: week, resolved: resolvedEvents, tags, recentSchoolExam: false, draw: 1 }));
    setCareerTab("planner");
    setMobilePlannerPanel("activities");
    setMobileActionCategory("regular");
    setOpeningResolved(true);
    setScreen("week");
  };

  const allowanceOptions = [
    {
      id: "small",
      amount: 30,
      baseSupportCost: 3,
      title: "只要三十元，买点零食和咖啡",
    },
    {
      id: "medium",
      amount: 80,
      baseSupportCost: 6,
      title: "要八十元，补充一周零花钱",
    },
    {
      id: "large",
      amount: 150,
      baseSupportCost: 10,
      title: "要一百五十元，解释最近确实需要",
    },
  ];

  const recentRequests = allowanceWeeks.filter(w => week - w < 6 && week >= w);
  const allowanceProjection = (
    option: (typeof allowanceOptions)[number],
    stats: PlayerStats,
  ) => {
    const repetitionMultiplier = Math.min(1.8, 1 + recentRequests.length * 0.1);
    const originChance =
      selected.id === "wealthy-family"
        ? 0.14
        : selected.id === "coach-family"
          ? 0.05
          : selected.id === "county-school"
            ? -0.05
            : 0;
    return {
      supportCost: round1(option.baseSupportCost * repetitionMultiplier),
      successChance: clamp(
        0.38 + stats.familyBond / 130 - option.amount / 520 -
          recentRequests.length * 0.06 + originChance +
          (1 - generated.familyProfile.moneyFactor) * 0.08,
        0.15,
        0.94,
      ),
    };
  };

  const resolveAllowanceRequest = () => {
    if (!allowanceRequestOpen || !allowanceChoice || !playerStats) return;
    if (allowanceChoice === "cancel") {
      setAllowanceRequestOpen(false);
      setAllowanceChoice(null);
      return;
    }
    const option = allowanceOptions.find((item) => item.id === allowanceChoice);
    if (!option) return;
    const { supportCost, successChance } = allowanceProjection(option, playerStats);
    const succeeded =
      seededUnit(
        `${seed}-allowance-${week}-${allowanceRequestCount}-${option.id}`,
      ) < successChance;
    setPendingEvent(allowanceReplyEvent(
      generated.familyProfile.key, succeeded, option.amount, allowanceRequestCount + 1, week, {
        familySupport: succeeded ? -supportCost : -supportCost * 0.4,
        san: succeeded ? 0.5 : -1.5,
        mindset: succeeded ? 0 : -0.5,
        tags: [succeeded ? "父母追加零花钱" : "向父母要钱被拒"],
      },
    ));
    setEventChoice(null);
    setAllowanceRequestCount((current) => current + 1);
    setAllowanceWeeks([...recentRequests, week]);
    setAllowanceRequestOpen(false);
    setAllowanceChoice(null);
  };

  const settleWeek = () => {
    if (!playerStats || !canSettleWeek) return;
    setPlanReport(null);
    const competitionLoad = schedule.filter((action) => action.category === "study").reduce((total, action) => total + action.cost, 0);
    const plannedStudyLoad = competitionLoad + schedule.filter((action) => action.category === "regular").reduce((total, action) => total + action.cost, 0);
    const restPoints = schedule.reduce((total, action) => total + (action.id === "recovery" ? action.cost : 0), 0);
    const plannedRest = restPoints > 0;
    const studyLoads = lowSanStudyLoads(plannedStudyLoad, competitionLoad, totalFreePoints);
    const schoolAssessment = fixedThisWeek.find((item) => item.assessment?.type === "school")?.assessment;
    const assessmentItem = fixedThisWeek.find((item) => item.assessment?.type === "competition")
      ?? fixedThisWeek.find((item) => item.assessment);
    const consulted = Boolean(requiredConsultation || schedule.some((item) => item.id === "psychology-consultation"));
    const adjusted = adjustedWeeklyEffects(
      schedule,
      playerStats,
      seed,
      week,
      weeklyStudyBoost + relationshipLearningBoost(rivalRelationships),
      selected.id,
      generated.schoolCohort,
    );
    const fixedEffects = fixedThisWeek.reduce<GameEffect>((total, item) => {
      effectLabels.forEach(([key]) => {
        const amount = item.effects[key];
        if (typeof amount === "number") {
          const adjustedAmount =
            amount > 0 && learningKeys.includes(key)
              ? amount *
                (key === "academics" ? adjusted.regularFactor : adjusted.learningFactor) *
                (item.coachBonus ?? 1)
              : key === "san" && amount < 0
                ? amount * mindsetSanCostMultiplier(playerStats.mindset, playerStats.mental)
              : amount;
          total[key] = round1(
            ((total[key] as number | undefined) ?? 0) + adjustedAmount,
          );
        }
      });
      return total;
    }, requiredConsultation ? { san: 3, mindset: 3 } : {});
    const scheduledEffects = adjusted.effects;
    const findStory = playerStats.san > 34 && !weekHealthAbsences.length && !requiredConsultation &&
      (regularSchoolOnly || !weekPhase.isTraining) && !assessmentItem
      ? treasureMoment({
          tags: storyTags, week, regularSchoolOnly, campus: ordinaryCalendar.inClass,
          inClass: ordinaryCalendar.inClass && (regularSchoolOnly || !weekPhase.isLeave),
          actions: schedule.map(a => a.id), study: plannedStudyLoad > 0,
          entomology: !!playerStats.supplementaryBookStudy.entomology?.unlocked &&
            schedule.some(action => action.supplementaryBookEffect?.bookId === "entomology"),
          resultsOut: calendar.weekStart.getMonth() !== 5 || calendar.weekStart.getDate() >= 24,
        }, e => applyStoryTextOverride(e, loadStoryTextOverrides())) : undefined;
    if (drinkSaving > 0) scheduledEffects.san = round1((scheduledEffects.san ?? 0) + drinkSaving);
    const talkedAtHome = schedule.some(action => action.id === "family-time");
    if (talkedAtHome) {
      scheduledEffects.familyBond = 2.5;
      scheduledEffects.familySupport = supportFromTalk;
    }
    const effects = { ...fixedEffects };
    if (findStory) for (const [key] of effectLabels) {
      const amount = findStory.effects[key];
      if (typeof amount === "number") effects[key] = (effects[key] as number ?? 0) + amount;
    }
    if (activePartnerEntry && !partnerUnavailable) {
      effects.san = round1((effects.san ?? 0) - 0.4);
    }
    effectLabels.forEach(([key]) => {
      const amount = scheduledEffects[key];
      if (typeof amount === "number") {
        effects[key] = ((effects[key] as number | undefined) ?? 0) + amount;
      }
    });
    const ordinarySchool = isOrdinarySchoolHealthWeek(week, calendar.firstSchoolWeek, weekPhase);
    if (ordinarySchool) {
      const schoolCost = ordinarySchoolSanCost(normalizeMentalDevelopment(playerStats.mental, playerStats.mindset), plannedStudyLoad, plannedRest);
      effects.san = round1((effects.san ?? 0) - schoolCost);
    }
    const monthlyPocketMoney =
      week % 4 === 0 ? selected.stats.monthlyPocketMoney : 0;
    if (monthlyPocketMoney > 0) {
      effects.pocketMoney = round1(
        (effects.pocketMoney ?? 0) + monthlyPocketMoney,
      );
    }
    if (!weekPhase.hasIndependentLeave) {
      const regularDecay =
        week < calendar.firstSchoolWeek
          ? 0.35
          : round1(
              Math.min(
                2.4,
                (weekPhase.isTraining ? 1.6 : 0.85) +
                  competitionLoad * 0.16 +
                  playerStats.regularNeglectWeeks * 0.07,
              ),
            );
      effects.academics = round1((effects.academics ?? 0) - regularDecay);
    }
    const examPressure = Math.min(0, assessmentItem?.effects.san ?? 0) * mindsetSanCostMultiplier(playerStats.mindset, playerStats.mental);
    const rotation = Math.max(0, fixedEffects.experiment ?? 0);
    const beforeExamEffects = { ...effects, experiment: (effects.experiment ?? 0) - rotation, san: (effects.san ?? 0) - examPressure };
    const nextStats = applyEffects({
      ...playerStats,
      experimentUnlocked: playerStats.experimentUnlocked || week >= calendar.springSchoolWeek - 2,
    }, beforeExamEffects, true);
    const development = settleMentalWeek({
      san: nextStats.san,
      mindset: nextStats.mindset,
      mental: playerStats.mental,
      netSanChange: beforeExamEffects.san,
      rested: plannedRest,
      studyActions: schedule.filter(action => action.category === "study" || (regularSchoolOnly && action.category === "regular")).length,
      regularPlan: regularSchoolOnly ? {
        studyPoints: plannedStudyLoad, freePoints: totalFreePoints, restPoints,
        heavy: studyLoads.heavy, senior: ordinaryCalendar.gradeThree,
      } : undefined,
      assessment: Boolean(assessmentItem),
      onLeave: weekPhase.isLeave,
      ordinarySchool,
    });
    const sanAtExam = development.san;
    nextStats.san = round1(clamp(development.san + examPressure));
    nextStats.mental = development.mental;
    nextStats.examMemory = settleExamWeek(playerStats.examMemory, plannedRest, development.mental.overloadWeeks > 0, week + 1);
    const habits = weekHabit(character(seed, playerStats.temperament), {
      practice: schedule.filter(a => a.bookEffect?.mode === "practice").length,
      notes: schedule.filter(a => a.bookEffect?.mode === "notes" || a.bookEffect?.mode === "review-notes").length,
      social: schedule.some(isCompanyAction), rest: plannedRest,
      san: nextStats.san, strain: development.mental.strain, mindset: nextStats.mindset,
      stakes: Boolean(assessmentItem), memory: nextStats.examMemory, resilience: development.mental.resilience,
    });
    nextStats.temperament = habits.temperament;
    nextStats.mindset = round1(clamp(nextStats.mindset + habits.mood));
    effects.san = round1((effects.san ?? 0) + development.passiveRecovery);
    nextStats.regularNeglectWeeks = weekPhase.isLeave || !ordinaryCalendar.inClass || weekPhase.isTraining || schedule.some(
      (action) => action.category === "regular",
    )
      ? 0
      : playerStats.regularNeglectWeeks + 1;
    const guidedTraining = fixedThisWeek.some(item => !item.assessment && item.cost > 0 &&
      (item.bookEffect || (item.effects.experiment ?? 0) > 0 || (weekPhase.isTraining && (item.effects.reasoning ?? 0) > 0)));
    // Resting in the one free slot on a national exam week is not a week
    // away from competition. Nor should one last drill erase earlier gaps.
    const officialExamWeek = /^(provincial-\d+$|national-theory-)/.test(assessmentItem?.assessment?.id ?? "");
    nextStats.competitionNeglectWeeks = officialExamWeek ? playerStats.competitionNeglectWeeks
      : guidedTraining || regularSchoolOnly || competitionLoad > 0 ? 0 : playerStats.competitionNeglectWeeks + 1;
    if (!regularSchoolOnly && ordinaryCalendar.inClass && !weekPhase.isTraining && !officialExamWeek &&
        !talkedAtHome && week >= calendar.firstSchoolWeek && week < calendar.secondExamWeek) {
      nextStats.familySupport = round1(clamp(nextStats.familySupport - costOfWaiting(generated.familyProfile.key,
        nextStats.familySupport, nextStats.competitionNeglectWeeks, weekPhase.isLeave)));
    }
    const slackCount = schedule.filter(
      (action) => action.id === "slack-off",
    ).length;
    const healthyRest = schedule.some((action) => action.id === "recovery");
    nextStats.slackDependence = round1(
      clamp(
        playerStats.slackDependence +
          slackCount * 1.1 -
          (slackCount === 0 && healthyRest ? 0.7 : 0),
        0,
        12,
      ),
    );
    if (nextStats.slackDependence >= 6 && slackCount > 0) {
      nextStats.san = round1(clamp(nextStats.san - 1.2));
      nextStats.mindset = round1(clamp(nextStats.mindset - 0.8));
    }
    if (weekPhase.hasIndependentLeave) {
      const formal =
        storyTags.includes("正式停课") || storyTags.includes("统一停课");
      nextStats.academics = round1(
        nextStats.academics * (formal ? 0.96 : 0.98),
      );
    }
    nextStats.academics = round1(
      Math.min(nextStats.academics, regularUnlockedScore(week) * 1.03),
    );
    nextStats.schoolStudy = progressSchoolStudy(playerStats.schoolStudy, selected.stats.academics,
      schedule.map(action => action.id), adjusted.regularFactor * (selected.id === "top-scorer" ? 1.15 : 1),
      fixedThisWeek.some(item => item.title === "五天常规课程"), weekPhase.isLeave);
    if (nextStats.san < 45) {
      const mindsetLoss =
        (45 - nextStats.san) / 14 + (nextStats.san < 25 ? 1.5 : 0);
      nextStats.mindset = round1(clamp(nextStats.mindset - mindsetLoss));
    }
    if (!regularSchoolOnly && nextStats.coachFavor <= -10) {
      nextStats.san = round1(clamp(nextStats.san - 1));
      nextStats.mindset = round1(clamp(nextStats.mindset - 0.5));
    }
    if (nextStats.peerFavor <= 8) {
      nextStats.san = round1(clamp(nextStats.san - 1.2));
      nextStats.mindset = round1(clamp(nextStats.mindset - 0.6));
    }
    if (
      schoolAssessment &&
      regularCoverage(nextStats, week) < 0.58
    ) {
      const gap = 0.58 - regularCoverage(nextStats, week);
      nextStats.san = round1(clamp(nextStats.san - gap * 22));
      nextStats.mindset = round1(clamp(nextStats.mindset - gap * 15));
    }
    const selfStudyFactor = competitionSelfStudyFactor(selected.id, playerStats.countyMethod);
    const selfStudyEfficiency = adjusted.learningFactor * selfStudyFactor;
    const updatedBooks = updateBookStudy(
      playerStats.bookStudy,
      schedule,
      fixedThisWeek,
      adjusted.learningFactor,
      week,
      nextStats.competitionNeglectWeeks,
      selfStudyFactor,
      weeklyChallenge,
      playerStats.countyMethod,
    );
    const nextSupplementaryBooks = Object.fromEntries(
      Object.entries(playerStats.supplementaryBookStudy).map(([bookId, state]) => {
        const nextState = { ...state };
        const idleWeeks = state.lastStudiedWeek ? week - state.lastStudiedWeek : 0;
        if (state.unlocked && idleWeeks > 2) {
          nextState.retention = round1(Math.max(18, state.retention * (state.mastery >= 70 ? 0.95 : 0.965)));
        }
        return [bookId, nextState];
      }),
    ) as Record<string, SupplementaryBookState>;
    schedule.forEach((action) => {
      const effect = action.supplementaryBookEffect;
      if (!effect) return;
      const state = nextSupplementaryBooks[effect.bookId];
      if (!state?.unlocked) return;
      state.mastery = advanceMastery(state.mastery, effect.mastery * selfStudyEfficiency, "supplement");
      state.retention = round1(clamp(state.retention + effect.retention * selfStudyEfficiency));
      state.lastStudiedWeek = week;
    });
    nextStats.supplementaryBookStudy = nextSupplementaryBooks;
    const labWeek = practiceWeek({
      week, support: selected.stats.schoolSupport, away: weekPhase.isTraining,
      rotation: nextStats.experimentUnlocked ? rotation : 0, modules: nextStats.experimentModules,
      lastPractice: playerStats.lastPractice, practiceRust: playerStats.practiceRust,
      aptitude: key => competitionDraw(hashSeed(`${seed}-hands-${key}`)),
    });
    schedule.forEach((action) => {
      if (!action.experimentModule || !nextStats.experimentUnlocked) return;
      const moduleKey = action.experimentModule;
      const related = experimentBooks[moduleKey];
      const theory = related.reduce((sum, id) => sum + effectiveBookProgress(updatedBooks.next[id]), 0) / related.length;
      const effort = (3.4 + theory * 0.032) * (0.8 + nextStats.reasoning * 0.0025) * selfStudyEfficiency +
        (moduleKey === "module3" ? supplementaryExperimentBonus(nextSupplementaryBooks, "module2") * 0.035 : 0);
      labWeek.train(moduleKey, effort * 1.4);
      textbooks
        .filter((book) => related.includes(book.id))
        .forEach((book) => {
          const state = updatedBooks.next[book.id];
          state.course = advanceTextbookCourse(state.course, 0.4 * selfStudyEfficiency);
          state.retention = round1(
            clamp(state.retention + 1.8 * selfStudyEfficiency),
          );
          state.lastStudiedWeek = week;
        });
    });
    nextStats.experimentModules = labWeek.modules;
    nextStats.lastPractice = labWeek.lastPractice;
    nextStats.practiceRust = labWeek.practiceRust;
    const experimentValues = Object.values(labWeek.modules);
    const trainedExperimentAverage =
      experimentValues.reduce((total, value) => total + value, 0) /
      experimentValues.length;
    nextStats.experiment = Math.max(nextStats.experiment, trainedExperimentAverage);
    nextStats.bookStudy = updatedBooks.next;
    nextStats.module1 = weightedModuleProgress(updatedBooks.next, "module1");
    nextStats.module2 = weightedModuleProgress(updatedBooks.next, "module2");
    nextStats.module3 = weightedModuleProgress(updatedBooks.next, "module3");
    nextStats.module4 = weightedModuleProgress(updatedBooks.next, "module4");
    const nextCounts = { ...actionCounts };
    if (drinkSaving > 0) {
      takeFromDrawer(shopItems.find(item => item.id === "energy-drink")!);
      nextCounts["use:energy-drink"] = (nextCounts["use:energy-drink"] ?? 0) + 1;
    }
    const incrementCount = (key: string, amount = 1) => {
      nextCounts[key] = round1((nextCounts[key] ?? 0) + amount);
    };
    schedule.forEach((action) => {
      incrementCount(action.id);
      if (action.category === "study" && action.id.startsWith("rival-study-")) {
        incrementCount("rival-study");
        incrementCount("study-with:" + action.id.slice("rival-study-".length));
      }
      if (action.bookEffect) {
        incrementCount("book-study");
        if (action.bookEffect.mode === "practice") incrementCount("practice");
        if (
          action.bookEffect.mode === "notes" ||
          action.bookEffect.mode === "review-notes"
        )
          incrementCount("notes");
        if (action.bookEffect.mode === "lecture") incrementCount("lecture");
      }
    });
    if (weekPhase.isTraining) incrementCount("training-week");
    if (assessmentItem?.assessment?.type === "competition")
      incrementCount("competition-assessment");
    setActionCounts(nextCounts);
    const weeklyTags: string[] = [];
    if (findStory) weeklyTags.push(...findStory.effects.tags ?? []);
    const allSlack =
      schedule.length > 0 && schedule.every((action) => action.id === "slack-off");
    const extremePractice = schedule.reduce(
      (total, action) =>
        total +
        (action.bookEffect?.mode === "practice" ||
        action.id.includes("wrong-question")
          ? action.cost
          : 0),
      0,
    );
    if (allSlack) weeklyTags.push("一周全部摸鱼");
    if (extremePractice >= 4) weeklyTags.push("一周极端刷题");
    if (
      assessmentItem?.assessment?.title === "全国中学生生物学联赛" &&
      [nextStats.module1, nextStats.module2, nextStats.module3, nextStats.module4].every(
        (value) => value <= 30,
      )
    )
      weeklyTags.push("低掌握参加省赛");
    if (
      (nextCounts["competition-assessment"] ?? 0) >= 12 &&
      Object.values(nextStats.bookStudy).filter((book) => book.retention < 48)
        .length >= 4
    )
      weeklyTags.push("长期模考却遗忘");
    weeklyTags.push(...weeklyChallenge.paid);
    if (weeklyTags.length) {
      setStoryTags((current) => [...new Set([...current, ...weeklyTags])]);
    }
    const contacts = new Map<string, WeeklyAction>();
    for (const action of schedule) {
      if (!action.id.startsWith("rival-study-")) continue;
      const id = action.id.slice("rival-study-".length);
      if (!contacts.has(id) && rivals.some(rival => rival.id === id && access.channel(rival) !== "closed")) contacts.set(id, action);
    }
    if (selected.id === "county-school" && !regularSchoolOnly) {
      nextStats.countyMethod = learnMethod(playerStats.countyMethod, week, updatedBooks.completed, playerStats.bookStudy, updatedBooks.next, {
        outside: rivals.some(r => contacts.has(r.id) && !r.scope.startsWith("school-")),
        training: weekPhase.isTraining, tags: storyTags,
      });
    }
    const nextRelationships = Object.fromEntries(
      [...new Set([...Object.keys(rivalRelationships), ...contacts.keys()])].map(id => {
        const together = reservedTime?.[0] === id;
        const time = together && chosenTime;
        const person = rivals.find(r => r.id === id);
        const settled = settleRelationshipWeek(normalizeRelationship(rivalRelationships[id], seed, id),
          contacts.has(id) || together, week + 1, !person || access.channel(person) !== "closed");
        delete settled.plannedTime;
        return [id, time ? spendTime(settled, time, week) : settled] as const;
      }),
    );
    // Only completed plans count. Resolve the first eligible conversation
    // in the player's chosen order, never in roster or save-object order.
    const reunionMoments: WeekMoment[] = [];
    if (!activePartnerEntry) {
      for (const [id, action] of contacts) {
        const rival = rivals.find(item => item.id === id);
        if (!rival) continue;
        const relation = nextRelationships[rival.id];
        if (relation?.route !== "broken-up" || relation.reunionUsed || relation.lastBreakupWeek >= week) continue;
        const { name, gender, personalityKey } = seededRivalIdentity(rival, seed);
        if (gender === playerGender) continue;
        const reunion = attemptRelationshipReunion(relation, personalityKey, seed, week);
        if (reunion.outcome === "unavailable") continue;
        nextRelationships[id] = {
          ...reunion.relation, lastInteractionWeek: week + 1, lastMeaningfulWeek: week + 1,
          meaningfulInteractions: Math.max(reunion.relation.meaningfulInteractions,
            (rivalRelationships[id]?.meaningfulInteractions ?? 0) + 1),
        };
        const remote = action.category === "relationship";
        const result = reunion.outcome === "secret-contact"
          ? remote
            ? "「明天这个点还能打吗？」你说能，听筒里有人喊吃饭，电话挂了。过了一会儿，对方发来一个句号。以前你们就拿这个当晚安。你关掉消息预览，回了一个。"
            : "走到楼梯口，你们照旧分开走。刚拐过弯，楼梯缝里落下来一小团纸。「等我五分钟，后门。」你在小卖部门口站着，把刚买的那瓶牛奶捂热了。"
          : reunion.outcome === "reunited"
            ? remote
              ? "你问还能不能重新在一起。电话里没声了。你拿下来一看，通话还在计时。「刚才我说好，你听到了吗？」你说没听到。其实第二遍已经听清了，你还想再听一遍。"
              : "本子合上了，谁也没走。你问还能不能重新在一起。对方把挎到肩上的书包又卸下来，坐回原来的位子。「好。那上回没讲完的事，咱俩今天说完吧。」"
            : remote
              ? "聊到快没电，你问起了从前。「我挺愿意接你电话的，」那头停了停，「可我不想再谈一次了。」你说知道了。挂掉以后，你把打在备忘录里的那一大段话从头读了一遍。"
              : "你问要不要重新开始。对方摇了摇头，把借去的笔扣好，放回你手边。出门时你习惯性地扶住门，等人走过去。对方说谢谢，你这才松手。";
        reunionMoments.push({ kind: "event", title: remote ? `和${name}的那通电话` : `${name}还没走`, result });
        break;
      }
    }
    const relationshipMood = relationshipWeeklyMoodEffect(
      nextRelationships,
      week + 1,
    );
    if (relationshipMood !== 0) {
      const previousMood = nextStats.mindset;
      nextStats.mindset = applyEffects(nextStats, { mindset: relationshipMood }).mindset;
      effects.mindset = round1((effects.mindset ?? 0) + nextStats.mindset - previousMood);
    }
    setRivalRelationships(nextRelationships);
    const applied = actualEffectChanges(playerStats, nextStats);
    const changes = effectLabels
      .filter(([key]) => !key.startsWith("module"))
      .map(([key, label]) => ({
        label,
        value:
          typeof applied[key] === "number"
            ? Number((applied[key] as number).toFixed(1))
            : 0,
      }))
      .filter((change) => change.value !== 0);
    const completedWeekRecord: WeekRecord = {
      week,
      findStory,
      headline: regularSchoolOnly ? (schoolAssessment?.title ?? ordinaryCalendar.label) + " · " + calendar.dateLabel : weekHeadline(week, applied),
      changes,
      efficiency: adjusted.baseEfficiency,
      fluctuation: adjusted.fluctuation,
      sanBefore: playerStats.san,
      sanAfter: nextStats.san,
      fixedActions: [
        ...fixedThisWeek.map((item) => ({
          title: item.title,
          cost: item.cost,
        })),
        ...(relationshipTimeCost && activePartnerEntry ? [{ title: "和" + relationshipName(activePartnerEntry[0]) +
          (chosenTime ? " · " + waysToSpend[chosenTime] : "相处"), cost: relationshipTimeCost }] : []),
        ...(requiredConsultation ? [{ title: "心理咨询 · 固定预约", cost: consultationCost }] : []),
        ...(monthlyPocketMoney > 0
          ? [
              {
                title: `本月零花钱到账 ¥${monthlyPocketMoney}`,
                cost: 0,
              },
            ]
          : []),
      ],
      chosenActions: summarizeChosenActions(schedule),
      ...(regularSchoolOnly ? {
        repeatIds: schedule.map(action => action.id),
        changedContact: relationshipTurn(rivalRelationships, nextRelationships, week + 1),
      } : {}),
      moments: [...currentWeekMoments, ...reunionMoments,
        ...weekHealthAbsences.map((absence): WeekMoment => ({ kind: "absence", assessmentType: absence.type, title: `${absence.title} · 缺考`, result: "本场没有成绩和名次。" })),
        ...(consulted ? [{ kind: "event" as const, title: "心理咨询", result: requiredConsultation ? "按预约去面谈，原定安排让出一段时间。" : "你留出了面谈的时间，把没说完的事留到过几天。" }] : []),
      ],
    };
    setPlayerStats(nextStats);
    if (seniorActive && postCareerState) {
      setPostCareerState(seniorWeekLearning(postCareerState, nextStats.schoolStudy?.practice ?? [], ordinaryCalendar.inClass));
    }
    setWeekRecords((current) => [...current, completedWeekRecord]);
    setPendingWeekReview(completedWeekRecord);
    setCurrentWeekMoments([]);
    const nextCalendar = calendarFor(generated.firstYear, week + 1);
    const nextSchool = regularSchoolWeek(nextCalendar.start, nextCalendar.weekStart);
    const nextWeekPhaseForEvents = getWeekPhase(week + 1, selected.stats.schoolSupport, nextCalendar, storyTags);
    const nextAccess = windowsAt(week + 1, nextSchool.inClass, nextWeekPhaseForEvents);
    const observeHealth = (calendarBusy: boolean, inSchool: boolean) => {
      const history = regularSchoolOnly ? regularSchoolHealthHistory(lowSanHistory) : lowSanHistory;
      const observed = observeLowSan(history, {
        week: week + 1, seed, san: nextStats.san, mindset: nextStats.mindset,
        sanChange: nextStats.san - playerStats.san,
        inSchool, calendarBusy, offCampus: nextWeekPhaseForEvents.isTraining,
        coachFavor: nextStats.coachFavor, family: generated.familyProfile.key,
        ...studyLoads,
        heavy: regularSchoolOnly ? development.overloaded : studyLoads.heavy,
        rested: plannedRest && !(regularSchoolOnly && development.overloaded), consulted,
        hasLabExperience: nextStats.experimentUnlocked && Object.keys(nextCounts).some((id) => id.startsWith("experiment-practice-") && nextCounts[id] > 0),
        contactAvailable: lowSanHistory.support === undefined || nextRelationships[lowSanHistory.support.id]?.route ===
          (lowSanHistory.support.role === "partner" ? "dating" : "friend"),
      });
      if (observed.history !== lowSanHistory) setLowSanHistory(observed.history);
      return observed;
    };
    const schoolLife = (inClass: boolean) => regularSchoolEvent({ week: week + 1, inClass, term: nextSchool.term,
      allowOpening: id => !settledIn || deal("school-" + id) < 0.52,
      nearSummerFinal: nextSchool.nearSummerFinal, returningSince: returnedAt,
      resolved: resolvedEvents, tags: storyTags, recentSchoolExam: Boolean(schoolAssessment),
      draw: seededUnit(`${seed}-school-life-${week + 1}`),
    });
    const onCampus = !retirementFlow && nextSchool.inClass && (regularSchoolOnly ||
      (!nextWeekPhaseForEvents.isTraining && !nextWeekPhaseForEvents.fixed.some(item => item.assessment?.type === "competition")));
    const ordinaryClass = onCampus && (regularSchoolOnly || (!nextWeekPhaseForEvents.isLeave &&
      nextWeekPhaseForEvents.fixed.some(({ title }) => title === "五天常规课程")));
    const treasure = treasureWeek(nextCalendar.weekStart, generated.firstYear, onCampus && nextStats.san > 34, resolvedEvents);
    // Draw one scene, not a queue. A missed two-week episode expires; longer
    // threads can wait for another free afternoon. Each pool has its own roll.
    const rollStory = (key: string) => competitionDraw(hashSeed(`${seed}-${selected.id}-life-${week + 1}-${key}`));
    const settledIn = week + 1 >= nextCalendar.firstSchoolWeek + 4;
    const storyWeek = {
      atHome: nextAccess.weekend,
      origin: selected.id, week: week + 1, inClass: ordinaryClass, onCampus, term: nextSchool.term,
      firstSchoolWeek: nextCalendar.firstSchoolWeek, secondSchoolWeek: nextCalendar.secondSchoolWeek,
      firstExamWeek: nextCalendar.firstExamWeek, secondExamWeek: nextCalendar.secondExamWeek,
      offCampus: !regularSchoolOnly && nextWeekPhaseForEvents.isTraining,
      leave: !regularSchoolOnly && nextWeekPhaseForEvents.isLeave, returned: regularSchoolOnly,
      actions: schedule.map(action => action.id), tags: storyTags, resolved: resolvedEvents, roll: rollStory,
    };
    const deal = (key: string) => competitionDraw(hashSeed(`${seed}-${selected.id}-deck-${key}`));
    const roomForMeeting = ordinaryClass && [2, 3, 4].filter(offset => {
      const next = calendarFor(generated.firstYear, storyWeek.week + offset);
      if (!regularSchoolWeek(next.start, next.weekStart).inClass) return false;
      if (regularSchoolOnly) return true;
      if (storyWeek.week < next.springSchoolWeek && storyWeek.week + offset >= next.springSchoolWeek - 7) return false;
      if (storyWeek.week < next.temporaryLeaveWeek && storyWeek.week + offset >= next.temporaryLeaveWeek) return false;
      const phase = getWeekPhase(storyWeek.week + offset, selected.stats.schoolSupport, next, storyTags);
      return !phase.isTraining && !phase.isLeave && phase.fixed.some(item => item.title === "五天常规课程");
    }).length >= 2;
    const homeScene = homeForWeek({ ...storyWeek, roomForMeeting,
      crisis: atRiskOfLowSanExit(lowSanHistory, nextStats.san),
      examPending: Boolean(schoolAssessment) || nextWeekPhaseForEvents.fixed.some(item => item.assessment?.type === "school"),
    }, generated.familyProfile.key, weekRecords,
      { san: nextStats.san, mindset: nextStats.mindset, familySupport: nextStats.familyBond })
      ?? portraitForWeek(storyWeek, generated.familyProfile.key);
    const familyReply = homeScene?.id.includes("-after-") ? homeScene : null;
    const phoneScene = onCampus && settledIn && !schoolAssessment && nextStats.san > 34
      ? communicationScene(phone, nextAccess, storyWeek) : null;
    const partnerScene = activeRival && nextStats.san > 34 && nextAccess.channel(activeRival) !== "closed"
      ? messageAfterBreak(storyWeek, nextAccess, relationshipCandidate(activeRival, seed), nextRelationships[activeRival.id]) ??
        partnerStory(storyWeek, relationshipCandidate(activeRival, seed), nextRelationships[activeRival.id]) : null;
    const shortSlots = 2 + Number(deal("short") < 0.45);
    const playedShort = storyTags.filter(tag => tag.startsWith("short-school:")).length;
    const shortStory = shortSchoolForWeek({ ...storyWeek,
      roll: key => key === "visit" && playedShort >= shortSlots ? 1 : rollStory("short-" + key) });
    const followUp = shortStory?.archive?.order === 2 ? shortStory : null;
    const confidant = ordinaryClass ? confidantSerialForWeek({
      ...storyWeek,
      candidates: rivals.flatMap(rival => {
        const contact = nextRelationships[rival.id];
        if (rival.scope !== "school-peer" || !contact || contact.friendshipBoundary ||
            (contact.route !== "friend" && contact.route !== "dating")) return [];
        const { name, personalityKey } = seededRivalIdentity(rival, seed);
        return [{ id: rival.id, name, personalityKey }];
      }),
    }) : null;
    const onBreak = !nextSchool.inClass && !nextSchool.fastTrack && week + 1 >= nextCalendar.firstSchoolWeek;
    const serial = !retirementFlow && !nextSchool.gradeThree && (!regularSchoolOnly || settledIn) &&
      (ordinaryClass || storyWeek.leave || onBreak)
      ? (settledIn ? inkForWeek(storyWeek) : null) ?? originSerialForWeek(storyWeek) ?? schoolSerialForWeek(storyWeek) : null;
    const awayKind = storyWeek.offCampus ? "training" : nextWeekPhaseForEvents.label.includes("军训") ? null :
      week + 1 < nextCalendar.firstSchoolWeek ? "summer" : onBreak ? "holiday" : storyWeek.leave ? "leave" : null;
    const summerSlots = 1 + Number(deal("summer") < 0.5);
    const summerUsed = resolvedEvents.filter(id => id.startsWith("away-summer-")).length;
    const awayDay = awayKind && (awayKind !== "summer" || (!regularSchoolOnly && summerUsed < summerSlots)) &&
      rollStory("away") < (regularSchoolOnly ? 0.14 : 0.48)
      ? awayRotation(awayKind, week + 1, resolvedEvents, rollStory("away-day")) : null;
    const dailyStory = shortStory ?? (ordinaryClass && settledIn && rollStory("class") < 0.16
      ? classroomRotation(week + 1, resolvedEvents, rollStory("class-day")) : null);
    const campusStory = campusStoryForWeek({
      week: week + 1, inClass: ordinaryClass, term: nextSchool.term, resolved: resolvedEvents, tags: storyTags,
      roll: key => competitionDraw(hashSeed(`${seed}-campus-story-${week + 1}-${key}`)),
    });
    const examStory = nextExamStory({ week: week + 1, secondSchoolWeek: nextCalendar.secondSchoolWeek,
      inSchool: onCampus, ordinaryClass, memory: nextStats.examMemory, resolved: resolvedEvents, tags: storyTags });
    const campusActivity = !retirementFlow ? campusActivityForWeek({
      weekStart: nextCalendar.weekStart, week: week + 1, inSchoolTerm: nextSchool.inClass,
      term: nextSchool.term, tags: storyTags,
      offCampus: storyWeek.offCampus, retired: regularSchoolOnly,
      competitionLeave: storyWeek.leave,
      competitionExamWeek: !regularSchoolOnly && nextWeekPhaseForEvents.fixed.some(({ assessment }) => assessment?.type === "competition"),
      schoolSupport: selected.stats.schoolSupport, coachFavor: nextStats.coachFavor,
      resolved: resolvedEvents, roll: (key) => seededUnit(`${seed}-campus-activity-${key}`),
    }) : null;
    const resetWeekPlan = () => {
      setEventChoice(null);
      setSchedule([]);
      setWeeklyBonusPoints(0);
      setWeeklyStudyBoost(0);
      setStoreNotice(null);
      setWeek((current) => current + 1);
    };
    const canGoOut = nextAccess.weekend && (regularSchoolOnly ? !schoolAssessment :
      !nextWeekPhaseForEvents.isLeave && !nextWeekPhaseForEvents.fixed.some(item => item.assessment));
    const afterRejection = !regularSchoolOnly && nextWeekPhaseForEvents.isTraining ? null : nextRejectionMeeting({
      week: week + 1, seed, relationships: nextRelationships, resolvedEvents, storyTags,
      candidates: rivals.filter(rival => (rival.scope === "school-peer" || externalRelationshipProfile(rival.id)) &&
          nextAccess.channel(rival) !== "closed")
        .map(rival => relationshipCandidate(rival, seed)),
      onCampus, canGoOut,
    });
    const nextStoryTags = [...new Set([...storyTags, ...weeklyTags])];
    const externalRelationship = storyWeek.offCampus ? null : nextExternalRelationshipEvent({
      week: week + 1, seed, playerGender, social: nextStats.social, canGoOut,
      candidates: rivals.filter(rival => externalRelationshipProfile(rival.id) && nextAccess.channel(rival) !== "closed" &&
          (!regularSchoolOnly || nextStoryTags.includes(externalContactTag(rival.id))))
        .map(rival => relationshipCandidate(rival, seed)),
      relationships: nextRelationships, resolvedEvents, storyTags: nextStoryTags,
      familySupport: nextStats.familyBond, pocketMoney: nextStats.pocketMoney,
      roll: key => competitionDraw(hashSeed(`${seed}-external-life-${week + 1}-${key}`)),
    });
    if (regularSchoolOnly) {
      const health = observeHealth(false, nextSchool.inClass);
      const routine = schoolLife(nextSchool.inClass);
      const context = {
        week: week + 1, returningSince: returnedAt, inClass: nextSchool.inClass, term: nextSchool.term,
        secondSchoolWeek: nextCalendar.secondSchoolWeek, tags: storyTags, resolved: resolvedEvents,
      };
      const returnStory = nextSchool.gradeThree ? null : returnStoryForWeek({
        ...context, firstExamWeek: nextCalendar.firstExamWeek, secondExamWeek: nextCalendar.secondExamWeek,
        roll: key => competitionDraw(hashSeed(`${seed}-return-${week + 1}-${key}`)),
      });
      const classmate = nextSchool.gradeThree ? null : classmateStoryForWeek({
        ...context, firstSchoolWeek: nextCalendar.firstSchoolWeek, actions: schedule.map(action => action.id),
        roll: key => competitionDraw(hashSeed(`${seed}-classmate-${week + 1}-${key}`)),
      });
      const date = ordinaryClass && canGoOut && activePartnerEntry ? nextCampusRelationshipDay(week + 1,
        rivals.filter(rival => rival.scope === "school-peer").map(rival => relationshipCandidate(rival, seed)),
        nextRelationships, resolvedEvents, id => competitionDraw(hashSeed(`${seed}-campus-date-${week + 1}-${id}`))) : null;
      const chapter = nextSchool.gradeThree && seniorStageDue(nextCalendar.start.getFullYear(), nextCalendar.weekStart,
        postCareerState?.stage ?? "return");
      const schoolContact = nextRelationshipStoryEvent({
        week: week + 1, seed, playerGender, contact: nextAccess, returned: true,
        candidates: rivals.filter(rival => rival.scope === "school-peer" && nextRelationships[rival.id]?.meaningfulInteractions)
          .map(rival => relationshipCandidate(rival, seed)),
        relationships: nextRelationships, resolvedEvents, retiredRivalIds: [], storyTags: nextStoryTags,
        san: nextStats.san, coachFavor: nextStats.coachFavor, familySupport: nextStats.familyBond,
      });
      const nextContact = schoolContact ?? externalRelationship;
      const optional = nextSchool.fastTrack || chapter ? null : nextSchool.gradeThree
        ? afterRejection ?? followUp ?? nextContact ?? phoneScene ?? (homeScene?.id.startsWith("school-rank-") ? homeScene : null) ??
          partnerScene ?? confidant ?? date ?? dailyStory ?? awayDay
        : routine?.id === "school-life-return-desk" ? routine :
        treasure ?? campusActivity ?? examStory ?? afterRejection ?? followUp ?? nextContact ?? phoneScene ?? homeScene ?? partnerScene ?? returnStory ?? confidant ?? date ?? serial ??
        (classmate && (classmate.trigger.requiredTags?.length || deal(classmate.id) < 0.62) ? classmate : null) ??
        (settledIn ? dailyStory : null) ?? campusStory ?? routine ?? awayDay;
      const healthScene = regularSchoolHealthScene(health.scene, nextSchool.inClass);
      const nextEvent = healthScene ? makeLowSanEvent(healthScene, week + 1, health.history, healthContacts(nextRelationships, seed)) :
        filterLowSanOptionalEvent(optional ? { ...optional, lowSanOptional: true } : null, health.history, nextStats.san);
      setPendingHealthAbsences(weekHealthAbsences);
      setHealthExamExcuses([]);
      setDeferredAssessment(null);
      setAssessmentChoice(null);
      setPendingAssessment(schoolAssessment ? generateAssessmentRecap(
        schoolAssessment, { ...nextStats, san: sanAtExam }, seed, week,
        undefined, undefined, undefined, generated.schoolCohort, generated.schoolParticipants, activeTeamSize,
      ) : null);
      setQueuedEvent(schoolAssessment ? nextEvent : null);
      setPendingEvent(schoolAssessment ? null : nextEvent);
      resetWeekPlan();
      return;
    }
    const weekContacts = { relationships: nextRelationships, storyTags: nextStoryTags, retiredRivalIds,
      week: week + 1, social: nextStats.social };
    const namedExamRivals: NamedExamRivalContext[] = [
      ...rivals.map((rival) => ({
        rival,
        name: seededRivalIdentity(rival, seed).name,
        retiredWeek: retiredRivalWeeks[rival.id],
        knownAtExam: personallyKnownRival(rival, weekContacts) ||
          (week >= rival.revealWeek && nextStats.social >= rival.revealSocial),
      })),
      ...generatedCoreRivalContexts(seed, week, nextStats.social, {
        同届: generated.coreSameGrade,
        上届: generated.coreUpperGrade,
        下届: generated.coreLowerGrade,
      }),
    ].map(context => {
      const { rival } = context;
      const career = schoolCareers.get(rival.id) ?? rivalCareer(rival, seed, week,
        seededRivalIdentity(rival, seed).personalityKey, firstField, context.retiredWeek);
      return { ...context, career, retiredWeek: career?.retiredWeek ?? context.retiredWeek };
    });
    let provincialAttempt: ProvincialAttempt | undefined;
    const examStats = { ...nextStats, san: sanAtExam };
    let nextAttempts = provincialAttempts;
    if (assessmentItem?.assessment?.title === "全国中学生生物学联赛") {
      const attemptNumber: 1 | 2 =
        week === calendar.firstExamWeek ? 1 : 2;
      provincialAttempt = simulateProvincialExam(
        examStats,
        seed,
        week,
        attemptNumber,
        generated,
        keepsakes["fantasy-archive-badge"] ? 1 : 0,
        namedExamRivals,
      );
      nextAttempts = [
        ...provincialAttempts.filter(
          (attempt) => attempt.attemptNumber !== attemptNumber,
        ),
        provincialAttempt,
      ];
      setProvincialAttempts(nextAttempts);
    }
    let nationalAttempt: NationalAttempt | undefined;
    let nationalStage: "theory" | "experiment" | undefined;
    let nextNationalAttempts = nationalAttempts;
    if (
      assessmentItem?.assessment?.title.includes("全国中学生生物学竞赛") &&
      assessmentItem.assessment.title.includes("理论考试")
    ) {
      const attemptNumber: 1 | 2 =
        week === calendar.firstNationalWeek ? 1 : 2;
      nationalAttempt = simulateNationalExam(
        examStats,
        seed,
        week,
        attemptNumber,
        keepsakes["fantasy-archive-badge"] ? 1 : 0,
        namedExamRivals,
        nextAttempts.find(
          (attempt) => attempt.attemptNumber === attemptNumber,
        ),
      );
      nationalStage = "theory";
      nextNationalAttempts = [
        ...nationalAttempts.filter(
          (attempt) => attempt.attemptNumber !== attemptNumber,
        ),
        nationalAttempt,
      ];
      setNationalAttempts(nextNationalAttempts);
    } else if (
      assessmentItem?.assessment?.title.includes("全国中学生生物学竞赛") &&
      assessmentItem.assessment.title.includes("实验考试")
    ) {
      const attemptNumber: 1 | 2 =
        week === calendar.firstNationalWeek + 1 ? 1 : 2;
      nationalAttempt = nationalAttempts.find(
        (attempt) => attempt.attemptNumber === attemptNumber,
      );
      nationalStage = "experiment";
    }
    let milestone = findMilestoneEvent(
      week + 1,
      nextCalendar,
      resolvedEvents,
      nextAttempts,
      nextNationalAttempts,
      nextStoryTags,
      seed,
      weekContacts,
    );
    // 正式联赛的赛后选择，以及国赛理论出分后的实验/休息/颁奖，
    // 都在本次考试所在周连续处理，不再人为隔成后续数周。
    if (provincialAttempt) {
      milestone = makePostExamRouteEvent(provincialAttempt.attemptNumber);
    } else if (nationalAttempt && nationalStage === "theory") {
      milestone = makeTheoryNightEvent(nationalAttempt);
    }
    const randomEvent = findWeeklyEvent(
      week + 1,
      nextStats,
      seed,
      resolvedEvents,
      storyTags,
      nextCounts,
      nextWeekPhaseForEvents.isTraining,
      retiredRivalIds,
      narrativeMemories,
      generated.familyProfile.key,
      schoolAssessment?.title === "学校月考" || recentlySatMonthly(week + 1, weekRecords),
      nextWeekPhaseForEvents.label.includes("军训"),
      nextWeekPhaseForEvents.trainingName,
      nextWeekPhaseForEvents,
      nextAccess,
    );
    const teammateDeparture = nextWeekPhaseForEvents.isTraining
      ? null
      : makeTeammateDepartureEvent(
          week + 1,
          seed,
          activeTeamSize,
          generated.schoolTeamSize,
          retiredRivalIds,
          nextCalendar,
          nextRelationships,
          nextStoryTags,
        );
    const familyEvent = nextWeekPhaseForEvents.isTraining || !nextAccess.weekend
      ? null
      : makeFamilyWeeklyEvent(
          week + 1,
          seed,
          generated.familyProfile,
          nextStats,
          nextStoryTags,
          resolvedEvents,
          undefined,
          Boolean(assessmentItem) || weekRecords.slice(-2).some((record) => record.moments?.some((moment) => moment.kind === "assessment")),
          nextAccess.online,
        );
    const familyCheckpoint = nextWeekPhaseForEvents.isTraining
      ? null
      : makeFamilyCheckpointEvent(
          week + 1,
          seed,
          generated.familyProfile,
          nextStats,
          nextStoryTags,
          resolvedEvents,
          nextCalendar,
        );
    const externalDeparture = nextWeekPhaseForEvents.isTraining
      ? null
      : makeExternalDepartureEvent(
          week + 1,
          seed,
          retiredRivalIds,
          resolvedEvents,
          nextRelationships,
        );
    const nextWeeksToProvincial = [
      nextCalendar.firstExamWeek,
      nextCalendar.secondExamWeek,
    ]
      .filter((examWeek) => examWeek >= week + 1)
      .map((examWeek) => examWeek - (week + 1))
      .sort((a, b) => a - b)[0];
    const latestResolvedProvincial = [...provincialAttempts].reverse().find((attempt) =>
      typeof attempt.enteredTeam === "boolean" &&
      nextStoryTags.includes(`第${attempt.attemptNumber}次省赛-最终名单确认`));
    const coachTemper = seededUnit(`${seed}-coach-intervention`);
    const network = networkFor(coachTemper, key => seededUnit(seed + "-access-" + key),
      selected.id, selected.stats.schoolSupport);
    const relationshipStory = nextWeekPhaseForEvents.isTraining ? null : nextRelationshipStoryEvent({
      contact: nextAccess,
      memories: narrativeMemories,
      provincialOutcome: latestResolvedProvincial ? {
        attemptNumber: latestResolvedProvincial.attemptNumber,
        playerEnteredTeam: latestResolvedProvincial.enteredTeam!,
        partnerEnteredTeam: Object.fromEntries(rankedNamedProvincialResults(latestResolvedProvincial)
          .map((result) => [result.rivalId, result.enteredTeam])),
      } : undefined,
      week: week + 1,
      seed,
      playerGender,
      candidates: rivals
        .filter((rival) => rival.scope === "school-peer")
        .map((rival) => {
          const identity = seededRivalIdentity(rival, seed);
          return {
            rival: {
              ...rival,
              name: identity.name,
              personality: identity.personality,
              studyStyle: identity.studyStyle,
            },
            gender: identity.gender,
            personalityKey: identity.personalityKey,
            innerConflictKey: identity.innerConflictKey,
          };
        }),
      relationships: nextRelationships,
      resolvedEvents,
      retiredRivalIds,
      storyTags: nextStoryTags,
      san: nextStats.san,
      coachFavor: nextStats.coachFavor,
      familySupport: nextStats.familyBond,
      regularPerformance: regularCoverage(nextStats, week + 1) * 100,
      competitionPerformance: (nextStats.module1 + nextStats.module2 + nextStats.module3 + nextStats.module4) / 4,
      coachStrictness: network.coach,
    });
    const relationshipDaily = relationshipStory
      ? null
      : nextRelationshipDailyEvent({
          contact: nextAccess,
          week: week + 1,
          seed,
          playerGender,
          candidates: rivals
            .filter((rival) => rival.scope === "school-peer")
            .map((rival) => {
              const identity = seededRivalIdentity(rival, seed);
              return {
                rival: {
                  ...rival,
                  name: identity.name,
                  personality: identity.personality,
                  studyStyle: identity.studyStyle,
                },
                gender: identity.gender,
                personalityKey: identity.personalityKey,
                innerConflictKey: identity.innerConflictKey,
              };
            }),
          relationships: nextRelationships,
          resolvedEvents,
          retiredRivalIds,
          storyTags: nextStoryTags,
          san: nextStats.san,
          coachFavor: nextStats.coachFavor,
          familySupport: nextStats.familyBond,
          isTraining: nextWeekPhaseForEvents.isTraining,
          pocketMoney: nextStats.pocketMoney,
          weeksToProvincial: nextWeeksToProvincial,
          hasNationalAttempt: nextNationalAttempts.length > 0,
        });
    const personalityDaily = relationshipStory || nextWeekPhaseForEvents.isTraining
      ? null
      : nextPersonalityDailyEvent({
          contact: nextAccess,
          week: week + 1,
          seed,
          playerGender,
          candidates: rivals
            .filter((rival) => rival.scope === "school-peer")
            .map((rival) => {
              const identity = seededRivalIdentity(rival, seed);
              return {
                rival: {
                  ...rival,
                  name: identity.name,
                  personality: identity.personality,
                  studyStyle: identity.studyStyle,
                },
                gender: identity.gender,
                personalityKey: identity.personalityKey,
                innerConflictKey: identity.innerConflictKey,
              };
            }),
          relationships: nextRelationships,
          resolvedEvents,
          retiredRivalIds,
          storyTags: nextStoryTags,
          san: nextStats.san,
          coachFavor: nextStats.coachFavor,
          familySupport: nextStats.familyBond,
          isTraining: nextWeekPhaseForEvents.isTraining,
          pocketMoney: nextStats.pocketMoney,
          weeksToProvincial: nextWeeksToProvincial,
          hasNationalAttempt: nextNationalAttempts.length > 0,
        });
    const fantasyStory = nextFantasyStoryEvent({
      week: week + 1,
      seed,
      social: nextStats.social,
      peerFavor: nextStats.peerFavor,
      san: nextStats.san,
      slackActions: nextCounts["slack-off"] ?? 0,
      slackedThisWeek: slackCount > 0,
      slackDependence: nextStats.slackDependence,
      resolvedEvents,
      storyTags: nextStoryTags,
      activeTeamSize,
      inTraining: nextWeekPhaseForEvents.isTraining,
      recentMock: Boolean(assessmentItem?.assessment?.type === "competition" && /模考|真题测试/.test(assessmentItem.assessment.title)),
      weeksToProvincial: nextWeeksToProvincial,
      provincialResultWeek: narrativeMemories.reduce<number | undefined>((latest, entry) =>
        entry.tags?.some((tag) => /^第[12]次省赛-最终名单确认$/.test(tag))
          ? Math.max(latest ?? 0, entry.week) : latest, undefined),
      nationalTheoryWeek: nextNationalAttempts.find((attempt) => attempt.theoryWeek === week - 1 || attempt.theoryWeek === week - 2)?.theoryWeek,
    });
    const achievementStory = nextWeekPhaseForEvents.isTraining ? null : nextAchievementStoryEvent({
      week: week + 1,
      seed,
      san: nextStats.san,
      mindset: nextStats.mindset,
      experiment: nextStats.experiment,
      modules: [
        nextStats.module1,
        nextStats.module2,
        nextStats.module3,
        nextStats.module4,
      ],
      resolvedEvents,
      storyTags: nextStoryTags,
      inventory,
      actionCounts: nextCounts,
      weeksToProvincial: nextWeeksToProvincial,
    });
    const campusDay = !ordinaryClass || !canGoOut ? null : nextCampusRelationshipDay(
      week + 1, rivals.filter((rival) => rival.scope === "school-peer").map((rival) => relationshipCandidate(rival, seed)),
      nextRelationships, resolvedEvents, (id) => competitionDraw(hashSeed(`${seed}-campus-date-${week + 1}-${id}`)));
    const relationshipEvent =
      relationshipStory ?? campusDay ??
      ((week + 1) % 2 === 0
        ? personalityDaily ?? relationshipDaily
        : relationshipDaily ?? personalityDaily);
    // 不再按“周数除以三”的固定轮班表决定剧情类型。每类事件先由自己的
    // 状态前置筛选，再以人生种子在当周候选中排序；重大人物节点仍优先。
    const storylineCandidates = [
      relationshipStory,
      familyEvent,
      externalRelationship,
      externalDeparture,
      achievementStory,
      fantasyStory,
      relationshipEvent,
    ].filter((event): event is GameEvent => Boolean(event));
    const storylineEvent = relationshipStory ??
      [...storylineCandidates].sort(
        (left, right) =>
          seededUnit(`${seed}-storyline-${week + 1}-${right.id}`) -
          seededUnit(`${seed}-storyline-${week + 1}-${left.id}`),
      )[0];
    const supplementaryUnlockEvent = nextWeekPhaseForEvents.isTraining
      ? null
      : makeSupplementaryUnlockEvent(
          week + 1, seed, nextStats, onCampus, nextAccess.weekend && !nextAccess.camp,
        );
    const lowSanWeek = observeHealth(Boolean(milestone || retirementFlow), week + 1 >= nextCalendar.firstSchoolWeek);
    const healthEvent = lowSanWeek.scene ? makeLowSanEvent(lowSanWeek.scene, week + 1, lowSanWeek.history, healthContacts(nextRelationships, seed)) : null;
    const careerStory = onCampus
      ? nextRivalCareerEvent({ seed, week: week + 1, resolvedEvents,
          storyTags: nextStoryTags, relationships: nextRelationships, nationalAttempts: nextNationalAttempts,
          personalityOf: r => seededRivalIdentity(r, seed).personalityKey, springSchoolWeek: nextCalendar.springSchoolWeek,
          // A delayed message must respect the same contacts as publication day.
          // Keep the full career pool for unrelated stories such as leaving school.
          officialAttempt: latestResolvedProvincial && {
            ...latestResolvedProvincial,
            namedResults: latestResolvedProvincial.namedResults.filter(row => standingContact(row, weekContacts) === "private"),
          },
          candidates: namedExamRivals.filter(c => c.knownAtExam) }) : null;
    const challengeStory = traitEncounter(storyTags, resolvedEvents, week + 1, ordinaryClass,
      key => seededUnit(`${seed}-trait-${week + 1}-${key}`));
    const personalStory = ordinaryClass ? habitStory({
      week: week + 1, resolved: resolvedEvents, t: nextStats.temperament, drills: nextCounts.practice ?? 0,
      san: nextStats.san, recentMiss: nextStats.examMemory.streak ? nextStats.examMemory.lastMiss : 0,
      roll: competitionDraw(hashSeed(`${seed}-habit-${week + 1}`)),
    }) : null;
    const filler = /^(training-)?routine-/.test(randomEvent.id);
    const seenRoutine = filler && resolvedEvents.some(id =>
      id.replace(/-\d+$/, "") === randomEvent.id.replace(/-\d+$/, ""));
    const backgroundStory = !filler ? randomEvent : awayDay ??
      (!seenRoutine && (ordinaryClass || storyWeek.offCampus) ? randomEvent : null);
    const visit = onCampus ? dueVisit(generated.familyProfile.key, storyTags, resolvedEvents, weekRecords,
      week + 1, nextWeekPhaseForEvents.isLeave) : null;
    const familyContinuation = randomEvent.causality?.chainId === "family" && (randomEvent.causality.step ?? 0) > 1
      ? randomEvent : null;
    const canAsk = ({ rival, retiredWeek }: NamedExamRivalContext) =>
      rival.gradeRelation === "同届" && (!retiredWeek || retiredWeek > storyWeek.week) &&
      !nextRelationships[rival.id]?.friendshipBoundary &&
      !["broken-up", "strained", "rival"].includes(nextRelationships[rival.id]?.route) &&
      standingContact({ rivalId: rival.id }, weekContacts) === "private";
    const schoolMate = namedExamRivals.filter(row => row.rival.scope === "school-peer" && canAsk(row))
      .map(({ rival, name }) => ({
        name, close: ["dating", "friend", "crush"].includes(nextRelationships[rival.id]?.route) ||
          (nextRelationships[rival.id]?.meaningfulInteractions ?? 0) >= 2,
        informed: seededUnit(seed + "-access-peer-" + rival.id) < .22 + selected.stats.schoolSupport * .004,
        order: rollStory("access-seat-" + rival.id),
      })).sort((a,b) => Number(b.close) - Number(a.close) || a.order - b.order)[0];
    const studyWeek = Math.max(0, ...Object.values(nextStats.bookStudy).map(s => s.lastStudiedWeek));
    const countyPeer = selected.id === "county-school" && storyWeek.week >= storyWeek.secondSchoolWeek
      ? namedExamRivals.find(({ rival, retiredWeek }) => rival.scope === "province" && rival.gradeRelation === "同届" &&
          (!retiredWeek || retiredWeek > storyWeek.week) && nextAccess.channel(rival) === "online" &&
          !["broken-up", "strained"].includes(nextRelationships[rival.id]?.route) &&
          standingContact({ rivalId: rival.id }, weekContacts) === "private" &&
          nextStoryTags.some(tag => tag.startsWith("tag-week:" + externalContactTag(rival.id) + ":") &&
            Number(tag.split(":").at(-1)) < storyWeek.secondSchoolWeek))
      : undefined;
    const countyStory = countySceneForWeek(storyWeek, {
      records: weekRecords, studyWeeks: nextStats.countyMethod?.studyWeeks ?? 0, schedule: updatedBooks.completed,
      blocked: Boolean(assessmentItem || weekHealthAbsences.length || requiredConsultation ||
        nextWeekPhaseForEvents.fixed.some(item => item.assessment) ||
        nextStats.san <= 34 || atRiskOfLowSanExit(lowSanWeek.history, nextStats.san)),
      classmate: countyPeer && { name: countyPeer.name, school: countyPeer.rival.school },
    });
    const other = selected.id === "county-school" && storyWeek.week < storyWeek.secondSchoolWeek
      ? namedExamRivals.find(row => row.rival.scope === "province" && canAsk(row) &&
          ["栖川实验中学", "临江第一中学"].includes(row.rival.school) &&
          nextAccess.channel(row.rival) === "online") : undefined;
    // A timed drill occupies part of a school day, not the whole campus week.
    const continuingAtSchool = storyTags.includes("access:enter") || storyWeek.week > storyWeek.firstExamWeek;
    const occupied = nextWeekPhaseForEvents.fixed.some(({ assessment }) => assessment &&
      !(continuingAtSchool && /^(competition-quiz|provincial-sprint)-/.test(assessment.id)));
    const accessStory = accessForWeek({
      ...storyWeek, onCampus: !retirementFlow && nextSchool.inClass && !storyWeek.offCampus && !occupied,
      inClass: ordinaryClass || (continuingAtSchool && nextSchool.inClass && !occupied),
    }, {
      network, family: generated.familyProfile.key, studyWeek, hasStudied: studyWeek > 0,
      peer: schoolMate, other: other && { name: other.name, school: other.rival.school },
      month: nextCalendar.weekStart.getMonth()+1, day: nextCalendar.weekStart.getDate(),
      blocked: Boolean(weekHealthAbsences.length || requiredConsultation || nextStats.san <= 34 ||
        atRiskOfLowSanExit(lowSanWeek.history, nextStats.san)),
    });
    const scheduledReply = accessStory && (accessStory.id.startsWith("access-count") ||
      storyTags.includes("access:enter")) ? accessStory : null;
    const routine = treasure ?? campusActivity ?? familyCheckpoint ?? visit ?? familyReply ?? teammateDeparture ?? scheduledReply ?? challengeStory ?? examStory ?? careerStory ??
        afterRejection ?? followUp ?? familyContinuation ?? countyStory ?? accessStory ?? phoneScene ?? homeScene ?? partnerScene ?? personalStory ?? relationshipStory ?? confidant ?? serial ?? campusStory ??
      supplementaryUnlockEvent ?? dailyStory ?? storylineEvent ?? schoolLife(ordinaryClass) ??
      backgroundStory;
    const nextEvent = (lowSanWeek.scene?.stage === "collapse" ? healthEvent : null) ?? milestone ?? healthEvent ?? filterLowSanOptionalEvent<GameEvent>(
      routine ? { ...routine, lowSanOptional: true } : null, lowSanWeek.history, nextStats.san);
    if (
      !retirementFlow && !milestone && !visit && !familyCheckpoint && !healthEvent && !routine?.id.startsWith("chain-family-") &&
      week >= calendar.firstSchoolWeek && !nextWeekPhaseForEvents.isTraining &&
      !nextWeekPhaseForEvents.fixed.some(item => item.assessment) &&
      !weekHealthAbsences.length &&
      !atRiskOfLowSanExit(lowSanWeek.history, nextStats.san) &&
      week + 1 >= retirementCooldownUntil &&
      !storyTags.includes("已退赛")
    ) {
      const moduleAverage =
        (nextStats.module1 +
          nextStats.module2 +
          nextStats.module3 +
          nextStats.module4) /
        4;
      const regularRate = regularCoverage(nextStats, week + 1);
      const firstProvincialFailed = !storyTags.includes("第1次省赛-进入省队") && [
        "省一等奖",
        "省二等奖",
        "省三等奖",
        "未获奖",
      ].some((award) => storyTags.includes(`第1次省赛-${award}`));
      const preparingForNational =
        (storyTags.includes("第1次省赛-进入省队") &&
          week + 1 <= nextCalendar.firstNationalWeek) ||
        (storyTags.includes("第2次省赛-进入省队") &&
          week + 1 <= nextCalendar.secondNationalWeek);
      const coachPressureChance =
        nextStats.coachFavor <= -18 && moduleAverage < 58
          ? 0.58
          : nextStats.coachFavor <= -10 &&
              (moduleAverage < 46 ||
                nextStats.competitionNeglectWeeks >= 4)
            ? 0.34
            : week > 16 &&
                nextStats.coachFavor <= -4 &&
                moduleAverage < 32
              ? 0.16
              : 0;
      const familyPressureChance = preparingForNational || nextWeekPhaseForEvents.isLeave || !nextSchool.inClass
        ? 0
        : nextStats.familySupport <= 24
          ? 0.64
          : nextStats.familySupport < 42 && regularRate < 0.5 && nextStats.regularNeglectWeeks >= 4
            ? 0.4
            : firstProvincialFailed &&
                nextStats.familySupport < 58 &&
                regularRate < 0.62
              ? 0.24
              : 0;
      // Coach temperament is not the school's equipment or the coach's current opinion of the player.
      const interventionStyle = 0.8 + coachTemper * 0.4;
      const householdBoundary = { anxious: 1.12, results: 1.05, longterm: 0.86, open: 0.78 }[generated.familyProfile.key];
      const coachPressure =
        coachPressureChance > 0 && !hasIntervened(storyTags, "coach") &&
        seededUnit(`${seed}-coach-forced-retire-${week}`) <
          coachPressureChance * interventionStyle;
      const familyPressure =
        familyPressureChance > 0 && !hasIntervened(storyTags, "family") &&
        seededUnit(`${seed}-family-forced-retire-${week}`) <
          familyPressureChance * householdBoundary;
      if (coachPressure || familyPressure) {
        setStoryTags((current) => [
          ...new Set([
            ...current,
            "曾被家长或教练劝退",
            interventionTag(coachPressure ? "coach" : "family"),
            ...(coachPressure && nextStats.san < 40
              ? ["低SAN时被教练劝退"]
              : []),
          ]),
        ]);
        setRetirementFlow({
          stage: retirementStageFor(week, storyTags, announcedNationals),
          step: 0,
          resumeWeek: week + 1,
          initiatedBy: coachPressure ? "coach" : "family",
          familyKey: generated.familyProfile.key,
        });
        setRetirementChoice(null);
      }
    }
    setPendingHealthAbsences(weekHealthAbsences);
    setHealthExamExcuses([]);
    if (assessmentItem?.assessment) {
      const recap = generateAssessmentRecap(
          assessmentItem.assessment,
          examStats,
          seed,
          week,
          provincialAttempt,
          nationalAttempt,
          nationalStage,
          generated.schoolCohort,
          generated.schoolParticipants,
          activeTeamSize,
          namedExamRivals,
          week > calendar.firstNationalWeek ? 2 : 1,
          new Set(latestResolvedProvincial ? rankedNamedProvincialResults(latestResolvedProvincial)
            .filter(row => row.enteredTeam).map(row => row.rivalId) : []),
          week > calendar.firstNationalWeek ? calendar.secondNationalWeek : calendar.firstNationalWeek,
        );
      setPendingAssessment(recap);
      setDeferredAssessment(schoolAssessment && assessmentItem.assessment !== schoolAssessment
        ? generateAssessmentRecap(schoolAssessment, examStats, seed, week,
          undefined, undefined, undefined, generated.schoolCohort, generated.schoolParticipants, activeTeamSize)
        : null);
      if (
        realQuestionMode &&
        assessmentItem.assessment.type === "competition" &&
        (/全国中学生生物学联赛|省赛冲刺机构模考|历年联赛真题测试|全国中学生生物学竞赛.*理论考试/.test(assessmentItem.assessment.title))
      ) {
        const questions = drawRealQuestions(`${seed}-${week}-${assessmentItem.assessment.id}`);
        setRealQuestionSession({ assessmentId: recap.id, context: assessmentItem.assessment.title, questions, index: 0, responses: Array(questions.length).fill(null), finished: false });
      }
      setAssessmentChoice(null);
      setQueuedEvent(nextEvent);
      setPendingEvent(null);
    } else {
      setPendingEvent(nextEvent);
      setQueuedEvent(null);
    }
    resetWeekPlan();
  };

  const resolveAssessment = () => {
    if (!pendingAssessment || !assessmentChoice || !playerStats) return;
    let effects: GameEffect = {};
    if (assessmentChoice === "review") {
      effects =
        pendingAssessment.type === "competition"
          ? { reasoning: 0.7, problemSpeed: 1.4, coachFavor: 1, san: -2 }
          : { academics: 6, mindset: 0.5, san: -2.5 };
    } else if (assessmentChoice === "rank") {
      effects = { san: 1, mindset: -0.5 };
    } else {
      effects = { san: 5 };
    }
    let familyResult = 0;
    // School grades and preliminary estimates don't decide support for the competition.
    // Provincial results are counted once when the final list is confirmed.
    if (pendingAssessment.nationalAttempt && pendingAssessment.nationalStage === "theory") {
      familyResult = pendingAssessment.nationalAttempt.qualifiedForExperiment
        ? 3
        : -0.8;
    } else if (
      pendingAssessment.nationalAttempt &&
      pendingAssessment.nationalStage === "experiment"
    ) {
      familyResult =
        pendingAssessment.nationalAttempt.medal === "金牌"
          ? 4
          : pendingAssessment.nationalAttempt.medal === "银牌"
            ? 2
            : 0.5;
    } else if (
      !pendingAssessment.provincialAttempt &&
      pendingAssessment.type === "competition" && pendingAssessment.participants > 1
    ) {
      const percentile = fractionAhead(pendingAssessment);
      familyResult =
        percentile <= 0.15
          ? 1.2
          : percentile <= 0.35
            ? 0.4
            : percentile <= 0.55
              ? 0
              : percentile <= 0.75
                ? -0.5
                : -1.2;
    }
    const familyAdjustedResult =
      familyResult < 0
        ? familyResult * generated.familyProfile.volatility
        : familyResult *
          (generated.familyProfile.key === "results" ? 1.15 : 1);
    effects.familySupport = round1(
      (effects.familySupport ?? 0) + familyAdjustedResult,
    );
    if (pendingAssessment.type === "competition" && pendingAssessment.participants > 1) {
      const percentile = fractionAhead(pendingAssessment);
      const coachResponse =
        percentile <= 0.15
          ? 1.5
          : percentile <= 0.35
            ? 0.3
            : percentile <= 0.6
              ? -1.5
              : -3.5;
      effects.coachFavor = round1(
        (effects.coachFavor ?? 0) + coachResponse,
      );
      if (percentile > 0.6) {
        effects.san = round1((effects.san ?? 0) - 1.5);
        effects.mindset = round1((effects.mindset ?? 0) - 0.8);
      }
    }
    if (
      selected.id === "top-scorer" &&
      pendingAssessment.participants > 1 && fractionAhead(pendingAssessment) > 0.55
    ) {
      effects.san = round1((effects.san ?? 0) - 2);
      effects.mindset = round1((effects.mindset ?? 0) - 1);
    }
    if (
      selected.id === "coach-family" &&
      pendingAssessment.type === "competition" &&
      pendingAssessment.participants > 1 && fractionAhead(pendingAssessment) > 0.35
    ) {
      if (!pendingAssessment.provincialAttempt) effects.familySupport = round1((effects.familySupport ?? 0) - 1.5);
      effects.san = round1((effects.san ?? 0) - 1);
    }
    if (
      selected.id === "elite-school" &&
      pendingAssessment.type === "competition" &&
      pendingAssessment.participants > 1 && fractionAhead(pendingAssessment) <= 0.2
    ) {
      effects.coachFavor = round1((effects.coachFavor ?? 0) + 1.5);
    }
    if (
      selected.id === "county-school" &&
      pendingAssessment.type === "competition" &&
      pendingAssessment.participants > 1 && fractionAhead(pendingAssessment) <= 0.25
    ) {
      if (!pendingAssessment.provincialAttempt) effects.familySupport = round1((effects.familySupport ?? 0) + 1.5);
      effects.mindset = round1((effects.mindset ?? 0) + 1);
    }
    if (
      selected.id === "wealthy-family" &&
      pendingAssessment.type === "competition" &&
      pendingAssessment.participants > 1 && fractionAhead(pendingAssessment) <= 0.25
    ) {
      if (!pendingAssessment.provincialAttempt) effects.familySupport = round1((effects.familySupport ?? 0) + 2);
    }
    // A three-week quiz shouldn't outweigh the whole season. Scale the total,
    // including the family-of-origin response, not just the common component.
    if (effects.familySupport) {
      const practice = pendingAssessment.type === "competition" && !pendingAssessment.provincialAttempt &&
        !pendingAssessment.nationalAttempt;
      const headroom = effects.familySupport > 0 ? clamp((100 - playerStats.familySupport) / 36, 0, 1) : 1;
      const weight = !practice ? 1 : pendingAssessment.mockField ? .52 : .32;
      effects.familySupport = round1(effects.familySupport * weight * headroom);
    }
    // Estimates and appeals do not count as three separate life events.
    const memory = normalMemory(playerStats.examMemory);
    if (pendingAssessment.type === "competition" && !pendingAssessment.provincialAttempt && (effects.mindset ?? 0) < 0) {
      effects.mindset = round1(effects.mindset! * (1 - memory.numb * 0.65));
    }
    const reviewedStats = applyEffects(playerStats, effects);
    if (selected.id === "county-school" && pendingAssessment.type === "competition" && assessmentChoice === "review") {
      const method = countyMethod(playerStats.countyMethod, playerStats.bookStudy);
      method.review += pendingAssessment.participants > 1 && fractionAhead(pendingAssessment) > .5 ? 1.5 : 1;
      reviewedStats.countyMethod = method;
    }
    const schoolStanding = pendingAssessment.type === "school" ? schoolStandingFor(pendingAssessment, weekRecords) : undefined;
    if (!pendingAssessment.provincialAttempt && pendingAssessment.participants > 1 && pendingAssessment.nationalStage !== "experiment") {
      const national = pendingAssessment.nationalAttempt;
      const school = pendingAssessment.type === "school";
      const relative = 1 - 2 * fractionAhead(pendingAssessment);
      const outcome = national ? (national.qualifiedForExperiment ? 1 : -0.86) :
        school ? relative : relative - 0.32 * memory.mockForm;
      reviewedStats.examMemory = rememberExam(memory, {
        week, assessment: national ? "national" : school ? "school" : "mock", outcome, choice: assessmentChoice,
        topStanding: selected.id === "top-scorer" ? schoolStanding : undefined,
      });
    }
    setPlayerStats(reviewedStats);
    const assessmentChoiceLabel =
      assessmentChoice === "review"
        ? "完成复盘"
        : assessmentChoice === "rank"
          ? "只看排名"
          : "先休息";
    setWeekRecords((current) =>
      current.map((record, index) =>
        index === current.length - 1
          ? {
              ...record,
              moments: [
                ...(record.moments ?? []),
                {
                  kind: "assessment",
                  assessmentType: pendingAssessment.type,
                  ...(pendingAssessment.type === "school" ? {
                    schoolScores: Object.fromEntries(pendingAssessment.subjects.map(s => [s.name, s.score])),
                    schoolStanding,
                  } : {}),
                  title: pendingAssessment.title,
                  choice: assessmentChoiceLabel,
                  result:
                    assessmentChoice === "review"
                      ? "你在错题旁边添了几笔，有一道仍旧没看懂，折了个角留着明天问。"
                      : assessmentChoice === "rank"
                        ? "你找到自己的名字，顺着那行看到最右边，关了成绩单。"
                        : "你把卷子反扣在桌上，出去透了会儿气。",
                  effects: actualEffectChanges(playerStats, reviewedStats),
                },
              ],
            }
          : record,
      ),
    );
    // The following week's ordinary story waits until both exams are reviewed.
    const queuedStillFits = queuedEvent?.id === "habit-call"
      ? Boolean(reviewedStats.examMemory?.streak)
      : !queuedEvent?.id.startsWith("breath-") || queuedEvent.id === nextExamStory({
      week, secondSchoolWeek: calendar.secondSchoolWeek, inSchool: ordinaryCalendar.inClass && !weekPhase.isTraining,
      ordinaryClass: regularSchoolOnly || !weekPhase.isLeave && weekPhase.fixed.some(item => item.title === "五天常规课程"),
      memory: reviewedStats.examMemory, resolved: resolvedEvents, tags: storyTags,
    })?.id;
    const eligibleQueued = queuedStillFits ? filterLowSanOptionalEvent(queuedEvent, lowSanHistory, reviewedStats.san) : null;
    const keepForSecondExam = Boolean(deferredAssessment && eligibleQueued && eligibleQueued.phase !== "exam");
    let followUp = assessmentFollowUpEvent(pendingAssessment, keepForSecondExam ? null : eligibleQueued);
    if (assessmentChoice === "review" && pendingAssessment.provincialAttempt) {
      const attempt = pendingAssessment.provincialAttempt;
      // Checking the recalled answers reduces uncertainty; it never rewrites
      // the paper, including any real-question adjustment already committed.
      const estimateLow = leaguePoints(Math.min(attempt.rawScore, (attempt.estimateLow + attempt.rawScore) / 2));
      const estimateHigh = leaguePoints(Math.max(attempt.rawScore, (attempt.estimateHigh + attempt.rawScore) / 2));
      const estimateRankLow = rankAgainst(attempt.competitorScores, estimateHigh);
      const estimateRankHigh = rankAgainst(attempt.competitorScores, estimateLow);
      const revised = { ...attempt, estimateLow, estimateHigh, estimateRankLow, estimateRankHigh };
      setProvincialAttempts(current => current.map(a => a.attemptNumber === revised.attemptNumber ? revised : a));
      if (followUp?.id === `provincial-${attempt.attemptNumber}-post-route`) {
        const note = `又核了一遍，估分范围缩到 ${formatCompetitionPoints(estimateLow)}—${formatCompetitionPoints(estimateHigh)} 分，约全省第 ${estimateRankLow}—${estimateRankHigh} 名。`;
        followUp = { ...followUp, body: [note, ...followUp.body] };
      }
    }
    const transition = afterAssessmentReview(pendingAssessment.type, pendingAssessment.id, week,
      assessmentChoice, playerStats.mindset, competitionDraw(hashSeed(`${seed}-review-stress-${pendingAssessment.id}`)),
      followUp, deferredAssessment);
    setPendingAssessment(transition.nextAssessment);
    if (transition.nextAssessment) {
      setDeferredAssessment(null);
    }
    setAssessmentChoice(null);
    setPendingEvent(transition.event);
    setQueuedEvent(keepForSecondExam ? eligibleQueued : transition.queued);
  };

  const finishRealQuestionSession = () => {
    if (!realQuestionSession || !pendingAssessment || realQuestionSession.assessmentId !== pendingAssessment.id || !readyToSubmitRealQuestions(realQuestionSession)) return;
    const scored = realQuestionSession.questions.map((question, index) => {
      const response = realQuestionSession.responses[index];
      return response === "abandoned" || !response ? null : scoreRealQuestion(question, response);
    });
    const counted = scored.filter((item): item is NonNullable<typeof item> => Boolean(item));
    const fraction = counted.length ? counted.reduce((sum, item) => sum + item.fraction, 0) / counted.length : 0;
    const answeredQuestions = counted.length;
    const totalQuestions = realQuestionSession.questions.length;
    const nextRecap = { ...pendingAssessment };
    if (!answeredQuestions) {
      setRealQuestionSession({ ...realQuestionSession, finished: true });
      return;
    }
    if (nextRecap.provincialAttempt) {
      const attempt = { ...nextRecap.provincialAttempt };
      const originalRawScore = attempt.rawScore;
      attempt.rawScore = leaguePoints(blendRealQuestionScore(originalRawScore, PROVINCIAL_MAX_SCORE, fraction, answeredQuestions, totalQuestions));
      const provincialDelta = attempt.rawScore - originalRawScore;
      attempt.estimateLow = leaguePoints(attempt.estimateLow + provincialDelta, PROVINCIAL_MAX_SCORE);
      attempt.estimateHigh = leaguePoints(attempt.estimateHigh + provincialDelta, PROVINCIAL_MAX_SCORE);
      attempt.draftScore = leaguePoints(attempt.draftScore + provincialDelta, PROVINCIAL_MAX_SCORE);
      attempt.estimateRankLow = rankAgainst(attempt.competitorScores, attempt.estimateHigh);
      attempt.estimateRankHigh = rankAgainst(attempt.competitorScores, attempt.estimateLow);
      attempt.draftRank = rankAgainst(attempt.competitorScores, attempt.draftScore);
      attempt.namedResults = attempt.namedResults.map((result) => ({
        ...result,
        rank: rankAgainst(attempt.competitorScores, result.score) + Number(attempt.rawScore > result.score),
      }));
      nextRecap.rank = Math.round((attempt.estimateRankLow + attempt.estimateRankHigh) / 2);
      nextRecap.provincialAttempt = attempt;
      setProvincialAttempts((current) => current.map((item) => item.attemptNumber === attempt.attemptNumber ? attempt : item));
    } else if (nextRecap.nationalAttempt && nextRecap.nationalStage === "theory") {
      const original = nextRecap.nationalAttempt;
      const theoryRaw = blendRealQuestionScore(original.theoryRaw, 100, fraction, answeredQuestions, totalQuestions);
      const attempt = reweightNationalAttempt(original, theoryRaw);
      nextRecap.nationalAttempt = attempt;
      nextRecap.rank = attempt.theoryRank;
      if (attempt.rankingApproximate) {
        nextRecap.conditionNote = `${nextRecap.conditionNote ? `${nextRecap.conditionNote} ` : ""}这份旧存档未保存完整实验赛场，真题调整后的综合排名为估算。新生成的考试会保存完整赛场并精确重排。`;
      }
      setNationalAttempts((current) => current.map((item) => item.attemptNumber === attempt.attemptNumber ? attempt : item));
    } else if (typeof nextRecap.totalScore === "number" && nextRecap.maxScore === PROVINCIAL_MAX_SCORE) {
      const before = nextRecap.totalScore;
      nextRecap.totalScore = competitionDisplayPoints(blendRealQuestionScore(before, PROVINCIAL_MAX_SCORE, fraction, answeredQuestions, totalQuestions));
      if (nextRecap.mockField) {
        const score = nextRecap.totalScore;
        nextRecap.rank = 1 + nextRecap.mockField.filter(row => row.score > score).length;
      }
    }
    setPendingAssessment(nextRecap);
    setMistakeBook((current) => {
      const next = { ...current };
      scored.forEach((result, index) => {
        if (!result || result.matches === 4) return;
        const question = realQuestionSession.questions[index];
        const previous = next[question.id];
        next[question.id] = { questionId: question.id, recordedAt: new Date().toISOString(), attempts: (previous?.attempts ?? 0) + 1, bestMatches: Math.max(previous?.bestMatches ?? 0, result.matches) };
      });
      return next;
    });
    setRealQuestionSession({ ...realQuestionSession, finished: true });
  };

  const resolvePendingEvent = () => {
    if (!pendingEvent || !eventChoice || !playerStats) return;
    const selectedChoice = healthAwareEventChoices(pendingEvent, playerStats, week).find((item) =>
      item.id === (pendingEvent.hunt?.arrival ?? eventChoice));
    if (!selectedChoice) return;
    if (pendingEvent.id.startsWith("treasure-room-") && !pendingEvent.hunt && !eventChoice.endsWith("-skip")) {
      let legacy;
      try { legacy = readGift(window.localStorage.getItem(giftKey)); } catch { /* private browsing */ }
      setPendingEvent({ ...pendingEvent, hunt: enterRoom(seed + pendingEvent.id, eventChoice, storyTags, legacy) });
      return;
    }
    const choice = pendingEvent.hunt
      ? carryHome(selectedChoice, seed + pendingEvent.id, pendingEvent.hunt) : selectedChoice;
    const resolvedEffects = familyResponse(pendingEvent.id, adaptRivalChoiceEffects(
      pendingEvent,
      choice.effects,
      seed,
      playerStats,
      rivalRelationships,
    ), regularSchoolOnly);
    if (
      pendingEvent.id.startsWith("provincial-") &&
      pendingEvent.id.endsWith("-official-result") &&
      typeof resolvedEffects.familySupport === "number"
    ) {
      const team = resolvedEffects.tags?.some(t => t.endsWith("-进入省队")) ?? false;
      resolvedEffects.familySupport = confirmedSupport(generated.familyProfile.key, resolvedEffects.familySupport,
        team, playerStats.familySupport, storyTags.includes("第1次省赛-进入省队"));
    }
    const nextStats = applyEffects(playerStats, resolvedEffects);
    if (pendingEvent.id.startsWith("breath-")) nextStats.examMemory = rememberDecision(nextStats.examMemory, choice.id);
    nextStats.temperament = habitChoice(character(seed, playerStats.temperament), choice.id);
    const healthScene = readLowSanScene(pendingEvent.id);
    const healthSupport = healthScene && choice.id.startsWith("share-")
      ? healthContacts(rivalRelationships, seed).find(({ role, remote }) => choice.id === `share-${role}${remote ? "-remote" : ""}`)
      : undefined;
    const nextHealth = healthScene ? recordLowSanChoice(lowSanHistory, healthScene, choice.id, week, healthSupport) : undefined;
    if (nextHealth) setLowSanHistory(regularSchoolOnly ? regularSchoolHealthHistory(nextHealth) : nextHealth);
    if (healthSupport) {
      setRivalRelationships((current) => {
        const relation = current[healthSupport.id];
        if (!relation) return current;
        return { ...current, [healthSupport.id]: { ...relation, trust: round1(clamp(relation.trust + 2)),
          lastInteractionWeek: week, lastMeaningfulWeek: week,
          meaningfulInteractions: relation.meaningfulInteractions + 1,
          sharedMemories: [...new Set([...relation.sharedMemories, `health:陪你走一段`])] } };
      });
    }
    nextStats.bookStudy = Object.fromEntries(
      Object.entries(nextStats.bookStudy).map(([bookId, state]) => [
        bookId,
        { ...state },
      ]),
    );
    (["module1", "module2", "module3", "module4"] as const).forEach(
      (module) => {
        const gain = resolvedEffects[module];
        if (typeof gain !== "number" || gain <= 0) return;
        textbooks
          .filter((book) => book.module === module)
          .forEach((book) => {
            const state = nextStats.bookStudy[book.id];
            state.course = advanceTextbookCourse(state.course, gain);
            state.retention = round1(clamp(state.retention + gain * 0.8));
            state.lastStudiedWeek = week;
          });
      },
    );
    nextStats.module1 = weightedModuleProgress(nextStats.bookStudy, "module1");
    nextStats.module2 = weightedModuleProgress(nextStats.bookStudy, "module2");
    nextStats.module3 = weightedModuleProgress(nextStats.bookStudy, "module3");
    nextStats.module4 = weightedModuleProgress(nextStats.bookStudy, "module4");
    const unlockedSupplementaryId = choice.effects.tags
      ?.map((tag) => tag.match(/^扩充书目:(.+):已解锁$/)?.[1])
      .find(Boolean);
    if (unlockedSupplementaryId) {
      nextStats.supplementaryBookStudy = {
        ...nextStats.supplementaryBookStudy,
        [unlockedSupplementaryId]: {
          ...(nextStats.supplementaryBookStudy[unlockedSupplementaryId] ?? { mastery: 0, retention: 100, lastStudiedWeek: 0 }),
          unlocked: true,
        },
      };
    }
    if (choice.effects.tags) {
      setStoryTags((current) => [
        ...new Set([
          ...current,
          ...choice.effects.tags!,
          ...choice.effects.tags!.map((tag) => `tag-week:${tag}:${week}`),
        ]),
      ]);
    }
    const resolvedChain = pendingEvent.id.match(/^chain-(.+)-(\d{2})$/);
    if (resolvedChain) {
      setStoryTags((current) => [
        ...new Set([...current, `chain:${resolvedChain[1]}:${Number(resolvedChain[2])}:week:${week}`]),
      ]);
    }
    const examContacts = { relationships: rivalRelationships, storyTags, retiredRivalIds, week, social: nextStats.social };
    const standingsSnapshot = { coachFavor: nextStats.coachFavor, peerFavor: nextStats.peerFavor,
      familySupport: nextStats.familySupport, activeTeamSize };
    const award = pendingEvent.id.match(/^national-([12])-award$/);
    if (award) {
      setNationalAttempts(current => current.map(a =>
        a.attemptNumber === Number(award[1]) && !a.experimentAbsent && !a.atAward
          ? { ...a, atAward: { ...standingsSnapshot, commandGodUnlocked: Boolean(unlockedAchievements["command-god"]) } } : a));
    }
    let standingsMessage: GameEvent | null = null;
    if (
      pendingEvent.id.startsWith("provincial-") &&
      pendingEvent.id.endsWith("-official-result")
    ) {
      const attemptNumber = Number(pendingEvent.id.split("-")[1]) as 1 | 2;
      const attempt = provincialAttempts.find(item => item.attemptNumber === attemptNumber);
      if (attempt) {
        const official = { ...officialProvincialResult(attempt, storyTags), atList: attempt.atList ?? standingsSnapshot };
        // A message can arrive before camp or handover, even if the player
        // will never again be on the ordinary school-week event path.
        const contacts = official.namedResults.flatMap(row => {
          const rival = rivals.find(item => item.id === row.rivalId);
          if (!rival || standingContact(row, examContacts) !== "private") return [];
          const career = schoolCareers.get(rival.id);
          return [{ rival, name: row.name, career, retiredWeek: career?.retiredWeek ?? retiredRivalWeeks[rival.id] }];
        });
        const message = nextRivalCareerEvent({ seed, week, resolvedEvents, officialAttempt: official, candidates: contacts,
          storyTags, relationships: rivalRelationships, nationalAttempts, personalityOf: r => seededRivalIdentity(r, seed).personalityKey });
        if (message?.id.startsWith(`rival-career-league-${attemptNumber}-`)) {
          standingsMessage = filterLowSanOptionalEvent(message, lowSanHistory, nextStats.san);
        }
        const narrow = attemptNumber === 1 && official.enteredTeam && official.finalRank > official.teamPlaces * 0.72;
        nextStats.examMemory = rememberExam(nextStats.examMemory, {
          week, assessment: "league", narrow,
          outcome: official.enteredTeam ? 1 : official.finalRank <= official.firstPrizeEnd ? -0.52 : -1,
        });
        if (official.response === "quiet") nextStats.examMemory.quietWeek = week;
        if (official.response === "freeze" && !official.enteredTeam) nextStats.examMemory.freezeWeek = week;
        setProvincialAttempts(current => current.map(item => item.attemptNumber === attemptNumber ? official : item));
        if (official.enteredTeam && official.namedResults.some(row =>
          row.enteredTeam && rivalRelationships[row.rivalId]?.route === "friend")) {
          setStoryTags(current => [...new Set([...current, "挚友一同进入省队"])]);
        }
      }
    }
    setPlayerStats(nextStats);
    const lastList = pendingEvent.id === "provincial-2-official-result"
      ? !standingsMessage && !choice.effects.tags?.includes("第2次省赛-进入省队")
      : secondStandingsMessage(pendingEvent) && secondExitDue(storyTags);
    // Read the old reply only after the official result and any private message.
    // The follow-up owns the handover, including when saved on either result page.
    const reflection = selected.id === "top-scorer" && !lowSanHistory.exit && nextStats.san > 34
      ? lastList ? revisitWhy(storyTags, "miss")
        : pendingEvent.id === "national-2-award" ? revisitWhy(storyTags, "national") : null
      : null;
    const forcedSecondFailure = (lastList && !reflection) || pendingEvent.id.startsWith("why-again-miss-");
    const involvedRival =
      rivals.find(
        (rival) =>
          pendingEvent.id.includes(rival.id) || choice.id.includes(rival.id),
      ) ?? rivalMentionedBy(pendingEvent);
    if (involvedRival && !healthScene && !pendingEvent.id.startsWith(forcedBreakupFarewellPrefix)) {
      setRivalRelationships((current) => {
        const previous = normalizeRelationship(
          current[involvedRival.id],
          seed,
          involvedRival.id,
        );
        if (previous.friendshipBoundary) return current;
        if (pendingEvent.id.startsWith("couple-")) {
          return { ...current, [involvedRival.id]: partnerReply(previous, choice.id, week) };
        }
        const peerChange = resolvedEffects.peerFavor ?? 0;
        const isDedicatedStory = pendingEvent.id.startsWith("bondstory-");
        const directReply = pendingEvent.id.startsWith("rival-career-") && choice.id.endsWith("-" + involvedRival.id);
        const storyUpdated = isDedicatedStory || directReply ? applyRelationshipChoice(previous, choice.id, week) : previous;
        const privateTalk = pendingEvent.id.startsWith("confidant-");
        const isCompetitiveEncounter = /竞争|模考|排名|榜/.test(
          `${pendingEvent.label}${pendingEvent.title}`,
        );
        const competitionTension = isCompetitiveEncounter
          ? peerChange >= 0
            ? 0.7
            : 1.8
          : 0;
        return {
          ...current,
          [involvedRival.id]: {
            ...storyUpdated,
            ...(privateTalk ? {
              trust: round1(clamp(previous.trust + peerChange * 1.8)),
              lastInteractionWeek: week, lastMeaningfulWeek: week,
              meaningfulInteractions: previous.meaningfulInteractions + 1,
              sharedMemories: [...previous.sharedMemories, choice.id].slice(-12),
            } : {}),
            bond: round1(
              clamp(
                storyUpdated.bond +
                  (isDedicatedStory ? 0 : Math.max(0, peerChange) * 1.6),
              ),
            ),
            tension: round1(
              clamp(
                storyUpdated.tension +
                  (isDedicatedStory ? 0 : Math.max(0, -peerChange) * 2) +
                  competitionTension,
              ),
            ),
            romance: round1(clamp(storyUpdated.romance)),
          },
        };
      });
    }
    if (pendingEvent.id.startsWith("fantasy-")) {
      setActionCounts((current) => ({
        ...current,
        "fantasy-chat": (current["fantasy-chat"] ?? 0) + 1,
      }));
    }
    if (pendingEvent.id.startsWith("bondstory-")) {
      setActionCounts((current) => ({
        ...current,
        "relationship-story": (current["relationship-story"] ?? 0) + 1,
        ...(pendingEvent.id.includes("-daily-")
          ? {
              "relationship-daily":
                (current["relationship-daily"] ?? 0) + 1,
            }
          : {}),
      }));
    }
    if (pendingEvent.id.startsWith("teammate-departure-")) {
      const rivalId = pendingEvent.id
        .replace("teammate-departure-", "")
        .replace(/-\d+$/, "");
      const persuadedBack = choice.id.startsWith("departure-persuade-success-");
      if (!persuadedBack) {
        setActiveTeamSize((current) => Math.max(0, current - 1));
        setRetiredRivalIds((current) => [...new Set([...current, rivalId])]);
        setRetiredRivalWeeks((current) => ({ ...current, [rivalId]: week }));
      }
    }
    if (pendingEvent.id.startsWith("teammate-wave-")) {
      const leaving = Number(pendingEvent.id.split("-")[2]) || 2;
      setActiveTeamSize((current) => Math.max(1, current - leaving));
      const available = rivals
        .filter((rival) => {
          if (!rival.scope.startsWith("school") || retiredRivalIds.includes(rival.id) ||
            !gradeEligibleForProvincial(rival, week > calendar.firstExamWeek ? 2 : 1) || week < rival.revealWeek)
            return false;
          const relation = normalizeRelationship(
            rivalRelationships[rival.id],
            seed,
            rival.id,
          );
          return !["dating", "crush"].includes(relation.route);
        })
        .sort(
          (a, b) =>
            hashSeed(`${seed}-${pendingEvent.id}-${a.id}`) -
            hashSeed(`${seed}-${pendingEvent.id}-${b.id}`),
        )
        .slice(0, leaving)
        .map((rival) => rival.id);
      setRetiredRivalWeeks((weeks) => ({
        ...weeks,
        ...Object.fromEntries(available.map((rivalId) => [rivalId, week])),
      }));
      setRetiredRivalIds(current => [...new Set([...current, ...available])]);
    }
    if (pendingEvent.id.startsWith("external-departure-")) {
      const rivalId = pendingEvent.id
        .replace("external-departure-", "")
        .replace(/-\d+$/, "");
      setRetiredRivalIds((current) => [...new Set([...current, rivalId])]);
      setRetiredRivalWeeks((current) => ({ ...current, [rivalId]: week }));
    }
    setResolvedEvents((current) => [...current, pendingEvent.id]);
    setNarrativeMemories((current) => [
      ...current,
      recordNarrativeMemory({
        eventId: pendingEvent.id,
        week,
        choiceId: choice.id,
        choiceTitle: choice.title,
        result: choice.result,
        tags: choice.effects.tags ?? [],
        chainId: pendingEvent.causality?.chainId,
        chainStep: pendingEvent.causality?.step,
      }),
    ]);
    setStoryTags((current) => [
      ...new Set([...current, `event-week:${pendingEvent.id}:${week}`]),
    ]);
    setCurrentWeekMoments((current) => [
      ...current,
      {
        kind: "event",
        title: seedRivalText(pendingEvent.title, seed),
        choice: seedRivalText(choice.title, seed),
        result: seedRivalText(choice.result, seed),
        effects: actualEffectChanges(playerStats, nextStats),
      },
    ]);
    if (forcedSecondFailure) {
      setRetirementFlow(eligibilityExit(week));
      setRetirementChoice(null);
    }
    const farewellVariant = involvedRival && forcedBreakupFarewellVariant(pendingEvent.id, choice.id, involvedRival.id);
    const farewell = involvedRival && farewellVariant
      ? makeForcedBreakupFarewell({ id: involvedRival.id, name: seededRivalIdentity(involvedRival, seed).name }, farewellVariant, week)
      : undefined;
    const isReviewStress = pendingEvent.id.startsWith(reviewStressEventPrefix);
    const eligibleQueued = isReviewStress ? filterLowSanOptionalEvent(queuedEvent, lowSanHistory, nextStats.san) : null;
    const keepForSecondExam = Boolean(deferredAssessment && eligibleQueued && eligibleQueued.phase !== "exam");
    const nationalLab = pendingEvent.id.match(/^national-([12])-list-revision$/);
    const labExam = nationalLab && { id: `national-experiment-${nationalLab[1]}-${week}`, title: "全国中学生生物学竞赛 · 实验考试", type: "competition" as const };
    const labUnable = labExam && healthExamAttendance(nextStats.san, nextStats.mindset, labExam) === "unable";
    const labAbsence: HealthExamAbsence | null = labExam && (choice.id === "health-skip-national-lab" || labUnable)
      ? { ...labExam, week, reason: labUnable ? "unable" : "excused" } : null;
    // Commit the actual lab result before constructing the next scene. React's
    // state snapshot here still contains the projections made on theory day.
    const labAttempts = nationalLab ? nationalAttempts.map(attempt =>
      attempt.attemptNumber === Number(nationalLab[1])
        ? settleNationalLab(attempt, nextStats, seed, Boolean(labAbsence))
        : attempt) : nationalAttempts;
    if (nationalLab) setNationalAttempts(labAttempts);
    if (labAbsence && nationalLab) {
      setPendingHealthAbsences((current) => [...current, labAbsence]);
      setCurrentWeekMoments((current) => [...current, { kind: "absence", assessmentType: "competition",
        title: `${labAbsence.title} · 缺考`, result: "未取得实验成绩或综合名次。" }]);
    }
    const chainedEvent = labAbsence ? null : isReviewStress
      ? keepForSecondExam ? null : eligibleQueued
      : farewell ?? standingsMessage ?? reflection ?? nextNationalFlowEvent(pendingEvent.id, labAttempts, seed, examContacts);
    if (isReviewStress && !keepForSecondExam) setQueuedEvent(null);
    setEventResultNotice({
      title: pendingEvent.title,
      illustration: romanceSceneForEvent(pendingEvent, playerGender) ?? illustrationFor(pendingEvent.id, pendingEvent.title, calendar.weekStart, campus),
      choice: choice.title,
      result: choice.result,
      motion: eventStoryMotion(pendingEvent.id),
      effects: actualEffectChanges(playerStats, nextStats),
      ...(nextHealth?.exit
        ? { nextAction: { type: "health-retirement" } as const }
        : chainedEvent
        ? { nextAction: { type: "continue-event", event: chainedEvent } as const }
        : pendingEvent.id === "national-2-award" || pendingEvent.id.startsWith("why-again-national-")
        ? { nextAction: { type: "national-finish" } as const }
        : {}),
    });
    setPendingEvent(null);
    setEventChoice(null);
  };

  const resolveRetirementChoice = () => {
    if (!retirementFlow || !retirementChoice || !playerStats) return;
    const scene = retirementScene(retirementFlow, playerStats, storyNpcNames);
    const choice = scene.choices.find((item) => item.id === retirementChoice);
    if (!choice) return;
    const motion = retirementStoryMotion(retirementFlow.step);
    const nextStats = applyEffects(playerStats, choice.effects);
    setPlayerStats(nextStats);
    if (choice.effects.tags) {
      setStoryTags((current) => [
        ...new Set([...current, ...choice.effects.tags!]),
      ]);
    }
    if (choice.action === "advance") {
      setEventResultNotice({
        title: scene.title,
        choice: choice.title,
        result: choice.result,
        motion,
        effects: actualEffectChanges(playerStats, nextStats),
      });
      if (retirementFlow.step === 1) {
        const oppositionTags = [
          ...(playerStats.familySupport >= 62 ? ["家长反对退赛"] : []),
          ...(playerStats.coachFavor >= 15 || playerStats.coachFavor <= 5
            ? ["教练反对退赛"]
            : []),
        ];
        if (oppositionTags.length) {
          setStoryTags((current) => [...new Set([...current, ...oppositionTags])]);
        }
      }
      setRetirementFlow({
        ...retirementFlow,
        step: Math.min(2, retirementFlow.step + 1) as 0 | 1 | 2,
        resumeWeek:
          retirementFlow.stage === "second-failure" ? week : week + 1,
      });
      setRetirementChoice(null);
      setRetirementAttemptCount((current) => current + 1);
      return;
    }
    if (choice.action === "retire") {
      const nextProvinceWeek = [calendar.firstExamWeek, calendar.secondExamWeek]
        .filter((examWeek) => examWeek >= week)
        .sort((a, b) => a - b)[0];
      if (
        nextProvinceWeek !== undefined &&
        nextProvinceWeek - week <= 1 &&
        retirementFlow.stage !== "second-failure"
      ) {
        setStoryTags((current) => [
          ...new Set([...current, "省赛前一周正式退赛"]),
        ]);
      }
      if (
        storyTags.includes("家长反对退赛") &&
        storyTags.includes("教练反对退赛")
      ) {
        setStoryTags((current) => [...new Set([...current, "逆势退赛完成"])]);
      }
      setRetirementStageCompleted(retirementFlow.stage);
      setRetirementFlow(null);
      setRetirementChoice(null);
      setSchedule([]);
      setEventResultNotice({
        title: scene.title,
        choice: choice.title,
        result: choice.result,
        motion,
        effects: actualEffectChanges(playerStats, nextStats),
        nextAction: {
          type: "retirement-finish",
          stage: retirementFlow.stage,
        },
      });
      return;
    }
    setEventResultNotice({
      title: scene.title,
      choice: choice.title,
      result: choice.result,
      motion,
      effects: actualEffectChanges(playerStats, nextStats),
    });
    const speaker = retirementFlow.initiatedBy;
    if (choice.id === "forced-retire-refuse" && (speaker === "family" || speaker === "coach")) {
      setStoryTags(current => [...new Set([...current, interventionTag(speaker), promiseTag(speaker, week)])]);
    }
    setRetirementCooldownUntil(week + 4);
    setRetirementAttemptCount((current) => current + 1);
    setRetirementFlow(null);
    setRetirementChoice(null);
  };

  const continueAfterEventResult = () => {
    if (!eventResultNotice) return;
    const nextAction = eventResultNotice.nextAction;
    setEventResultNotice(null);
    if (!nextAction) {
      if (deferredAssessment) {
        setPendingAssessment(deferredAssessment);
        setDeferredAssessment(null);
        setAssessmentChoice(null);
      }
      return;
    }
    if (!playerStats) return;
    if (nextAction.type === "continue-event") {
      setPendingEvent(nextAction.event);
      setEventChoice(null);
      return;
    }
    if (nextAction.type === "national-finish") {
      startSeniorFall();
      return;
    }
    if (nextAction.type === "health-retirement") {
      enterPostCareer(playerStats, true, "身心状态与离队谈话");
      return;
    }
    startRegularReturn(
      playerStats,
      retirementStageCopy[nextAction.stage].label.replace("退赛事件 · ", ""),
    );
  };

  const lastWeek = weekRecords.at(-1);
  const returnActions = ordinaryCalendar.inClass ? regularSchoolActions : [];
  const availableActions = canPlayBadminton ? [...weeklyActions, badmintonAction] : weeklyActions;
  const repeatOptions = [...availableActions, ...returnActions, ...subjectActions];
  const previousPlan = regularSchoolOnly && lastWeek?.week === week - 1
    ? repeatPlan(lastWeek.repeatIds, repeatOptions, totalFreePoints, exhaustionBlocks) : null;
  const maintaining = runningPlan?.mode === "maintain";
  const needsRefill = Boolean(runningPlan && schedule.length === 0);
  const replay = repeatPlan(runningPlan?.ids ?? schedule.map(a => a.id), repeatOptions, totalFreePoints, exhaustionBlocks);
  // An ordinary story suspends the clock. It never owns the next choice, including
  // the result screen or a second scene chained onto the first.
  const storyOpen = Boolean(pendingEvent || eventResultNotice);
  const healthAlert = Boolean(pendingEvent && readLowSanScene(pendingEvent.id)) ||
    eventResultNotice?.nextAction?.type === "health-retirement";
  const planBlock = healthAlert ? "先处理身体状况" : pauseReason({
    exam: weekExams[0]?.title, appointment: Boolean(requiredConsultation),
    busy: Boolean(!regularSchoolOnly || seniorDue || !playerStats || !openingResolved || screen !== "week" ||
      (!maintaining && storyOpen) || queuedEvent || pendingAssessment || deferredAssessment ||
      pendingHealthAbsences.length || retirementFlow || saveManagerOpen || allowanceRequestOpen || realQuestionSession),
    gradeThree: ordinaryCalendar.fastTrack, calendarChange: Boolean(runningPlan && runningPlan.label !== ordinaryCalendar.label),
    san: playerStats?.san ?? 0, mindset: playerStats?.mindset ?? 0,
    sanChange: Math.min(pendingWeekReview?.changes.find(change => change.label === "SAN")?.value ?? 0,
      eventResultNotice?.effects?.san ?? 0),
    hasNews: Boolean(!maintaining && pendingWeekReview?.moments?.length && runningPlan && pendingWeekReview.week > runningPlan.start),
    replayable: Boolean(replay && (needsRefill || (canSettleWeek && replay.length === schedule.length &&
      replay.every((a, i) => a.id === schedule[i].id)))),
    contact: pendingWeekReview?.changedContact && relationshipName(pendingWeekReview.changedContact),
    elapsed: runningPlan ? week - runningPlan.start : 0,
  });
  const unreadFind = pendingWeekReview?.findStory && !pendingWeekReview.findStoryRead;
  const waitingForStory = unreadFind || (maintaining && storyOpen && !pendingWeekReview && !planBlock);
  const startPlan = (mode: RunningPlan["mode"] = "once") => {
    if (planBlock || runningPlan || pendingWeekReview || !playerStats) return;
    setPlanReport(null);
    setRunningPlan({ mode, start: week, label: ordinaryCalendar.label, ids: schedule.map(a => a.id), before: playerStats });
  };
  const stopPlan = (reason = "已改为手动安排") => {
    if (runningPlan && playerStats && week > runningPlan.start) {
      setPlanReport({
        reason, from: runningPlan.start, until: week - 1,
        changes: actualEffectChanges(runningPlan.before, playerStats),
      });
    }
    setRunningPlan(null);
  };
  const advancePlan = useEffectEvent(() => {
    if (!runningPlan || waitingForStory) return;
    if (planBlock || !replay) {
      stopPlan(planBlock || "这周得重新安排");
      return;
    }
    if (pendingWeekReview) {
      // Do not book the next week before the choice has taken effect.
      if (!storyOpen) setSchedule(replay);
      setPendingWeekReview(null);
    } else if (needsRefill) {
      setSchedule(replay);
    } else settleWeek();
  });
  useEffect(() => {
    if (!runningPlan || waitingForStory) return;
    const delay = planBlock ? 0 : pendingWeekReview || maintaining ? 380 : 180;
    const timer = window.setTimeout(() => advancePlan(), delay);
    return () => window.clearTimeout(timer);
  }, [runningPlan, planBlock, pendingWeekReview, week, waitingForStory, needsRefill, maintaining]);

  const senior = (() => {
    if (!playerStats || !seniorActive || !(seniorDue || ordinaryCalendar.fastTrack)) return null;
    const retired = !storyTags.includes("senior:finished");
    const input = makePostInput(playerStats, retired, retired ? "退赛回班" : undefined, true);
    if (postCareerInput) input.seniorThread = postCareerInput.seniorThread;
    const state = postCareerState ? {
      ...postCareerState, san: playerStats.san, mindset: playerStats.mindset, social: playerStats.social,
      reasoning: playerStats.reasoning, familySupport: playerStats.familyBond, experiment: playerStats.experiment,
      lastResult: undefined, lastResultMotion: undefined,
    } : createPostCareer(input);
    const midterm = weekOfDate(calendar.start, monthMonday(calendar.start.getFullYear() + 2, 11));
    input.seniorMidtermAbsent = weekRecords.find(record => record.week === midterm)?.moments?.some(
      moment => moment.kind === "absence" && moment.assessmentType === "school");
    input.selectionAbsent = state.stage.startsWith("selection-") && healthExamAttendance(state.san, state.mindset,
      { id: state.stage, title: "国家队选拔", type: "competition" }) === "unable";
    return { input, state };
  })();
  const advanceSenior = (choiceId: string) => {
    if (!senior || !seniorDue || !playerStats || eventResultNotice) return;
    const { state, input } = senior;
    const overrides = loadStoryTextOverrides();
    const customize = (event: GameEvent) => applyStoryTextOverride(event, overrides);
    const scene = getPostScene(state, input, customize);
    const choice = scene.choices.find(c => c.id === choiceId);
    if (!choice) return;
    const next = termChoice(state, advancePostCareer(state, choiceId, input, customize));
    if (next === state) return;
    if (next.stage === "ending" || next.stage === "dropout-receipt") {
      openPost(input, next);
      return;
    }
    const stats = { ...playerStats, san: next.san, mindset: next.mindset, social: next.social,
      familyBond: next.familySupport, reasoning: next.reasoning, experiment: next.experiment };
    setPlayerStats(stats);
    setPostCareerInput(input);
    setPostCareerState(next);
    const rank = state.stage.startsWith("selection-") && !input.selectionAbsent ? next.history.slice(state.history.length) : [];
    const result = [next.lastResult, ...rank].filter(Boolean).join("\n\n");
    if (result) setEventResultNotice({
      title: scene.title, choice: choice.title, result, effects: actualEffectChanges(playerStats, stats),
      motion: next.lastResultMotion ?? "fade",
    });
  };
  const startFastTerm = () => {
    if (senior && ordinaryCalendar.fastTrack && !seniorDue) openPost(senior.input, senior.state);
  };

  const saveDialog = saveManagerOpen ? (
    <div className="save-modal-backdrop" role="presentation">
      <section
        className="save-modal"
        role="dialog"
        aria-modal="true"
        aria-label="存档柜"
      >
        <header>
          <div>
            <p className="kicker">SAVE ARCHIVE</p>
            <h2>存档柜</h2>
            <p>10 个手动档位。自动续玩档会在每次操作后单独更新。</p>
          </div>
          <button
            className="save-modal-close"
            onClick={() => setSaveManagerOpen(false)}
            aria-label="关闭存档柜"
          >
            ×
          </button>
        </header>
        <div className="save-slot-list">
          {saveSlots.map((slot, index) => (
            <article
              className={`save-slot ${slot ? "occupied" : ""}`}
              key={index}
            >
              <strong>档位 {String(index + 1).padStart(2, "0")}</strong>
              {slot ? (
                <div className="save-slot-meta">
                  <span>
                    {slot.name} · 第 {slot.week} 周
                  </span>
                  <small>{slot.seed}</small>
                  <small>
                    {new Date(slot.savedAt).toLocaleString("zh-CN", {
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </small>
                </div>
              ) : (
                <div className="save-slot-meta empty">
                  <span>空档位</span>
                  <small>尚未写入进度</small>
                </div>
              )}
              <div className="save-slot-actions">
                {playerStats && screen !== "origin" && screen !== "profile" && (
                  <button onClick={() => saveGame(false, index)}>
                    {slot ? "覆盖保存" : "保存到这里"}
                  </button>
                )}
                <button
                  onClick={() => loadGame(false, index)}
                  disabled={!slot}
                >
                  读取
                </button>
              </div>
            </article>
          ))}
        </div>
        {saveNotice && <p className="save-modal-notice">{saveNotice}</p>}
      </section>
    </div>
  ) : null;

  const gift = postCareerState?.classGift;
  const drawerEntries = deskContents(shopItems, keepsakeContext, keepsakes)
    .filter(item => !gift?.result || !(
      (gift.id === passOnId && item.id === treasureTag + "dictionary") ||
      (gift.id === passFaustId && item.id === treasureTag + "faust")
    ));
  const keepsakeLauncher = (className?: string) => (
    <button className={className} onClick={() => setKeepsakeOpen(true)} aria-label="打开书桌抽屉">
      抽屉 <span>{drawerEntries.length}</span>
    </button>
  );
  const rewardNotices = (includeAchievement = true) => (
    <div className="reward-notices">
      {includeAchievement && showAchievement && achievementToast && (
        <aside className="achievement-toast" role="status">
          <span>ACHIEVEMENT UNLOCKED</span>
          <strong>◇ {achievementToast.title}</strong>
          <p>{achievementToast.description}</p>
          {achievementToast.creditedBy && (
            <small>来自 @{achievementToast.creditedBy}</small>
          )}
        </aside>
      )}
      {playerStats && keepsakeToast && keepsakeById[keepsakeToast.id] && (
        <aside className="keepsake-toast" role="status">
          <span
            className={`item-sprite rarity-${displayKeepsake(keepsakeById[keepsakeToast.id], keepsakeContext).rarity}`}
            style={itemSpriteStyle(keepsakeById[keepsakeToast.id].atlasIndex)}
            aria-hidden="true"
          />
          <div>
            <strong>
              {displayKeepsake(keepsakeById[keepsakeToast.id], keepsakeContext).name}
            </strong>
            <p>
              {keepsakeToast.count > 1
                ? `同时收进抽屉 ${keepsakeToast.count} 件物品`
                : "已收进抽屉"}
            </p>
          </div>
        </aside>
      )}
    </div>
  );
  const keepsakeUi = (showLauncher = true) => playerStats ? (
    <>
      {showLauncher && keepsakeLauncher("keepsake-fab")}
      {keepsakeOpen && (
        <DeskDrawer entries={drawerEntries} initialId={selectedKeepsakeId} onClose={() => setKeepsakeOpen(false)}
          onUse={screen === "week" ? consumeShopItem : undefined} itemUseBlockReason={itemUseBlockReason} />
      )}
    </>
  ) : null;

  const sortedAchievements = [...achievementDefinitions].sort((a, b) => {
    const unlockedDifference = Number(Boolean(unlockedAchievements[b.id])) - Number(Boolean(unlockedAchievements[a.id]));
    if (unlockedDifference) return unlockedDifference;
    const recent = (id: string) => Date.parse(unlockedAchievements[id]?.split("|")[0]) || 0;
    return recent(b.id) - recent(a.id) || a.title.localeCompare(b.title, "zh-CN");
  });
  const selectedAchievement = achievementDefinitions.find(
    (item) => item.id === selectedAchievementId,
  );
  const archiveLauncher = (className?: string) => (
    <button className={className} onClick={() => setEndingArchiveOpen(true)} aria-label="打开结局档案库">
      档案 <span>{endingArchive.length}</span>
    </button>
  );
  const achievementLauncher = (className?: string) => (
    <button className={className} onClick={() => setAchievementOpen(true)} aria-label="打开成就柜">
      成就 <span>{Object.keys(unlockedAchievements).length}/{achievementDefinitions.length}</span>
    </button>
  );
  const achievementUi = (showLaunchers = true) => (
    <>
      {showLaunchers && archiveLauncher("ending-archive-fab")}
      {endingArchiveOpen && (
        <div className="achievement-backdrop" role="presentation">
          <section className="achievement-modal ending-archive-modal" role="dialog" aria-modal="true" aria-label="结局档案库">
            <header>
              <div><p className="kicker">ENDING ARCHIVE</p><h2>结局档案库</h2><p>已经通关的种子与未来会永久保存在这台设备上。</p></div>
              <button onClick={() => setEndingArchiveOpen(false)} aria-label="关闭结局档案库">×</button>
            </header>
            <div className="ending-archive-list">
              {endingArchive.map((record) => (
                <article key={record.id}>
                  <span>{new Date(record.recordedAt).toLocaleDateString("zh-CN")}</span>
                  <h3>{["普通高考志愿", "普通本科志愿", "国家集训队保送"].includes(record.route ?? "")
                    ? record.endingTitle.replace(/（强基计划）$/, "")
                    : record.endingTitle}</h3>
                  <p>{record.futureTitle ?? "未来仍在展开"}</p>
                  <small>{record.name} · {record.seed}</small>
                  <dl>
                    {record.admission && <div><dt>录取</dt><dd>{record.admission} · {record.route}</dd></div>}
                    {record.gaokao !== undefined && <div><dt>高考</dt><dd>{formatNumber(schoolDisplayPoints(record.gaokao))} / 750</dd></div>}
                    {record.nationalRank && <div><dt>国赛</dt><dd>全国第 {record.nationalRank}</dd></div>}
                  </dl>
                </article>
              ))}
              {!endingArchive.length && <div className="archive-empty"><strong>档案库还是空的</strong><p>完成一次录取与后日谈后，结局会自动归档。</p></div>}
            </div>
          </section>
        </div>
      )}
      {showLaunchers && achievementLauncher("achievement-fab")}
      {achievementOpen && (
        <div className="achievement-backdrop" role="presentation">
          <section
            className="achievement-modal"
            role="dialog"
            aria-modal="true"
            aria-label="成就柜"
          >
            <header>
              <div>
                <p className="kicker">ACHIEVEMENT ARCHIVE</p>
                <h2>成就柜</h2>
                <p>
                  已解锁 {Object.keys(unlockedAchievements).length} /{" "}
                  {achievementDefinitions.length}
                </p>
              </div>
              <button
                onClick={() => setAchievementOpen(false)}
                aria-label="关闭成就柜"
              >
                ×
              </button>
            </header>
            <div className="achievement-grid">
              {sortedAchievements.map((achievement) => {
                const unlockedAt = unlockedAchievements[achievement.id];
                return (
                  <article
                    className={unlockedAt ? "unlocked" : "locked"}
                    key={achievement.id}
                    role={unlockedAt ? "button" : undefined}
                    tabIndex={unlockedAt ? 0 : undefined}
                    onClick={() => unlockedAt && setSelectedAchievementId(achievement.id)}
                  >
                    <span className="achievement-icon">
                      {unlockedAt ? "◇" : "?"}
                    </span>
                    <div>
                      <strong>{unlockedAt ? achievement.title : "???"}</strong>
                      <p>
                        {unlockedAt
                          ? achievement.description
                          : "达成方式尚未揭晓"}
                      </p>
                      {unlockedAt && (
                        <small>
                          {achievement.creditedBy
                            ? `来自 @${achievement.creditedBy} · `
                            : ""}
                          {new Date(unlockedAt.split("|")[0]).toLocaleDateString("zh-CN")}
                        </small>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            {selectedAchievement && unlockedAchievements[selectedAchievement.id] && (
              <aside className="achievement-detail">
                <button aria-label="关闭成就详情" onClick={() => setSelectedAchievementId(null)}>×</button>
                <span className="achievement-icon">◇</span>
                <div>
                  <p className="kicker">UNLOCKED ACHIEVEMENT</p>
                  <h3>{selectedAchievement.title}</h3>
                  <p>{selectedAchievement.description}</p>
                  <dl>
                    <div><dt>达成方式</dt><dd>{achievementMethod(selectedAchievement)}</dd></div>
                    <div><dt>获得时间</dt><dd>{new Date(unlockedAchievements[selectedAchievement.id].split("|")[0]).toLocaleString("zh-CN")}</dd></div>
                    {unlockedAchievements[selectedAchievement.id].split("|")[1] && (
                      <div><dt>游戏进度</dt><dd>第 {unlockedAchievements[selectedAchievement.id].split("|")[1]} 周</dd></div>
                    )}
                    {selectedAchievement.creditedBy && <div><dt>共创者</dt><dd>@{selectedAchievement.creditedBy}</dd></div>}
                  </dl>
                </div>
              </aside>
            )}
          </section>
        </div>
      )}
    </>
  );

  if (
    screen === "postcareer" &&
    playerStats &&
    postCareerInput &&
    postCareerState
  ) {
    const draft = postCareerState.classGift;
    if (postCareerState.stage === "gaokao" && draft) {
      return <LeavingDesk storageKey={giftKey} event={applyStoryTextOverride(deskGifts, loadStoryTextOverrides())} draft={draft}
        dictionary={storyTags.includes(treasureTag + "dictionary")}
        faust={storyTags.includes(treasureTag + "faust") && !storyTags.includes("treasure:gone:faust")}
        edit={classGift => setPostCareerState({ ...postCareerState, classGift })}
        finish={() => setPostCareerState(advancePostCareer({
          ...postCareerState, history: [...postCareerState.history, draft.result ?? "", draft.words].filter(Boolean),
        }, "gaokao-enter", postCareerInput))} />;
    }
    return (
      <>
        <PostCareerScreen
          campusArt={campusArt}
          visualSettings={visualSettings}
          collectionTools={<>{achievementLauncher()}{keepsakeLauncher()}{archiveLauncher()}</>}
          notices={rewardNotices()}
          name={name}
          seed={seed}
          state={postCareerState}
          input={postCareerInput}
          onAdvance={(choiceId) =>
            setPostCareerState((current) =>
              current?.stage === "gaokao" && choiceId === "gaokao-enter"
                ? { ...current, classGift: { id: "", words: "" } }
                : current
                ? advancePostCareer(current, choiceId, postCareerInput,
                    (event) => applyStoryTextOverride(event, loadStoryTextOverrides()))
                : current,
            )
          }
          onOpenSaves={() => {
            refreshSaveSlots();
            setSaveManagerOpen(true);
          }}
          onRestart={() => setScreen("origin")}
        />
        {saveDialog}
        {achievementUi(false)}
        {keepsakeUi(false)}
      </>
    );
  }

  if (screen === "complete" && playerStats) {
    const finalNational = nationalAttempts.find(
      (attempt) => attempt.attemptNumber === 2,
    );
    const moduleAverage =
      (playerStats.module1 +
        playerStats.module2 +
        playerStats.module3 +
        playerStats.module4) /
      4;
    return (
      <main className="shell retired-ending">
        <header className="topbar">
          <button className="brand-button" onClick={() => setScreen("origin")}>
            生竞人生
          </button>
          <div className="steps" aria-label="试玩版完成">
            <span className="step done">两年竞赛路线完成</span>
            <span className="step active">高三、招考与录取</span>
          </div>
          <span className="seed-chip">{seed}</span>
        </header>
        {keepsakeUi()}
        {rewardNotices(false)}
        <section className="retired-ending-card">
          <p className="kicker">COMPETITION CHAPTER COMPLETE · THANK YOU</p>
          <span className="ending-week">第二次国赛结束</span>
          <h1>感谢游玩。</h1>
          <p className="retired-lead">
            {name}的两年生物竞赛主线已经结束。接下来将进入完整的高三、强基或高考、
            录取通知书与成年后日谈流程；竞赛经历不会消失，而会继续改变此后的人生选择。
          </p>
          <div className="retired-stats">
            <div>
              <span>四模块平均掌握</span>
              <strong>{formatNumber(moduleAverage)}</strong>
            </div>
            <div>
              <span>第二次国赛</span>
              <strong>
                {finalNational?.finalRank
                  ? `全国第 ${finalNational.finalRank}`
                  : finalNational?.qualifiedForExperiment
                    ? "等待最终名次"
                    : finalNational ? "止步理论" : "未参加"}
              </strong>
            </div>
            <div>
              <span>最终状态</span>
              <strong>
                SAN {formatNumber(playerStats.san)} · 心态{" "}
                {formatNumber(playerStats.mindset)}
              </strong>
            </div>
          </div>
          <button
            className="primary-button"
            onClick={startSeniorFall}
          >
            进入高三与大学录取 <span>→</span>
          </button>
        </section>
      </main>
    );
  }

  if (screen === "retired" && playerStats) {
    const completedCopy = retirementStageCompleted
      ? retirementStageCopy[retirementStageCompleted]
      : retirementStageCopy["mid-course"];
    return (
      <main className="shell retired-ending">
        <header className="topbar">
          <button className="brand-button" onClick={() => setScreen("origin")}>
            生竞人生
          </button>
          <div className="steps" aria-label="退赛结局">
            <span className="step done">竞赛路线结束</span>
            <span className="step active">回班、高考与录取</span>
          </div>
          <span className="seed-chip">{seed}</span>
        </header>
        {keepsakeUi()}
        {rewardNotices(false)}
        <section className="retired-ending-card">
          <p className="kicker">ENDING · RETURN TO CLASS</p>
          <span className="ending-week">第 {week} 周</span>
          <h1>您已退赛。</h1>
          <p className="retired-lead">
            {completedCopy.label.replace("退赛事件 · ", "")}，你结束了生物竞赛路线。
            竞赛书还在桌上。班主任发来新的课表，你得看看下节课要带哪本书。
          </p>
          <div className="retired-stats">
            <div>
              <span>当前常规积累</span>
              <strong>
                {formatNumber(playerStats.academics)} /{" "}
                {formatNumber(regularUnlockedScore(week))}
              </strong>
            </div>
            <div>
              <span>高考趋势</span>
              <strong>
                {formatNumber(projectedGaokaoScore(playerStats, week))} / 750
              </strong>
            </div>
            <div>
              <span>离队时SAN</span>
              <strong>{formatNumber(playerStats.san)}</strong>
            </div>
          </div>
          <div className="retired-placeholder">
            <strong>竞赛路线结束，回班与高考路线从这里接续</strong>
            <p>
              接下来会处理回班适应、补课、旧队友关系、强基或普通高考选择，
              直至录取通知书与成年后日谈。
            </p>
          </div>
          <button
            className="primary-button"
            onClick={() =>
              startRegularReturn(
                playerStats,
                completedCopy.label.replace("退赛事件 · ", ""),
              )
            }
          >
            回班继续上学 <span>→</span>
          </button>
        </section>
      </main>
    );
  }

  if (screen === "profile") {
    return (
      <main className="shell">
        <header className="topbar">
          <button className="brand-button" onClick={() => setScreen("origin")}>
            生竞人生
          </button>
          <div className="steps" aria-label="开局进度">
            <span className="step done">01 起点</span>
            <span className="step active">02 档案</span>
            <span className="step">03 第一周</span>
          </div>
          <span className="seed-chip">{seed}</span>
        </header>

        <section className="profile-screen">
          <div className="profile-heading">
            <p className="kicker">新建生涯档案</p>
            <h1>{name}，你的竞赛人生即将开始。</h1>
            <p>
              初三毕业后的暑假，学校竞赛队开始选拔。你拥有两次省赛机会，但世界不会为任何一名选手停下。
            </p>
          </div>

          <div className="dossier-grid">
            <article className="paper dossier-main">
              <div className="dossier-stamp">已生成</div>
              <p className="folio">PERSONAL FILE / 001</p>
              <h2>{originTitle(selected, playerGender)}</h2>
              <p className="dossier-quote">{selected.subtitle}</p>
              {campusArt && <OriginPortrait id={selected.id} gender={playerGender} />}

              <div className="gender-selector" aria-label="主角性别">
                <span>主角性别</span>
                <div>
                  <button
                    type="button"
                    aria-pressed={playerGender === "female"}
                    className={playerGender === "female" ? "selected" : ""}
                    onClick={() => setPlayerGender("female")}
                  >
                    女生
                  </button>
                  <button
                    type="button"
                    aria-pressed={playerGender === "male"}
                    className={playerGender === "male" ? "selected" : ""}
                    onClick={() => setPlayerGender("male")}
                  >
                    男生
                  </button>
                </div>
                <small>影响可发展的朦胧好感与恋爱人物；挚友线不受限制。</small>
              </div>

              <dl className="facts">
                <div>
                  <dt>学校</dt>
                  <dd>{generated.school}</dd>
                </div>
                <div>
                  <dt>第一年命题</dt>
                  <dd>{generated.paperSetter}</dd>
                </div>
                <div>
                  <dt>对竞赛的态度</dt>
                  <dd>{generated.familySupport}</dd>
                </div>
                <div>
                  <dt>家庭沟通倾向</dt>
                  <dd>{generated.familyProfile.label}</dd>
                </div>
                <div>
                  <dt>校外培训报销</dt>
                  <dd>约 {generated.reimbursement}%</dd>
                </div>
              </dl>

              <div className="tags">
                {selected.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>

            <aside className="paper world-card">
              <p className="folio">THIS YEAR / ENVIRONMENT</p>
              <h2>{generated.firstYear} 届行情</h2>
              <div className="world-stat">
                <span>本校竞赛队</span>
                <strong>{generated.schoolTeamSize} 人</strong>
              </div>
              <div className="world-stat">
                <span>全省同届核心选手</span>
                <strong>{generated.coreSameGrade} 人</strong>
              </div>
              <div className="world-stat">
                <span>上届核心选手</span>
                <strong>{generated.coreUpperGrade} 人</strong>
              </div>
              <div className="world-stat">
                <span>去年本省金牌</span>
                <strong>{generated.previousGolds} 枚</strong>
              </div>
              <div className="world-stat emphasis">
                <span>今年省队名额</span>
                <strong>{generated.teamPlaces} 人</strong>
              </div>
              <p className="formula">12 个基础名额 + 去年金牌数</p>
            </aside>

            <article className="paper stat-sheet">
              <p className="folio">INITIAL STATUS</p>
              <h2>初始状态</h2>
              <div className="stat-grid">
                <Stat name="中考基础指数" value={selected.stats.academics} />
                <Stat name="社交水平" value={selected.stats.social} />
                <Stat name="心理韧性" value={selected.stats.resilience} />
                <Stat name="SAN" value={selected.stats.san} />
                <Stat name="家庭经济" value={selected.stats.familyWealth} />
                <Stat name="竞赛支持" value={selected.stats.familySupport} />
                <Stat name="亲子关系" value={initialBond(generated.familyProfile.key) + selected.bondOffset} />
              </div>
              <div className="money-line">
                <span>个人零花钱</span>
                <strong>
                  ¥{formatNumber(selected.stats.pocketMoney)} · 每四周 +¥
                  {formatNumber(selected.stats.monthlyPocketMoney)}
                </strong>
              </div>
            </article>
          </div>

          <div className="profile-actions">
            <button className="secondary-button" onClick={() => setScreen("origin")}>
              返回重选
            </button>
            <button className="primary-button" onClick={startCareer}>
              进入第一周 <span>→</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (screen === "week") {
    if (pendingWeekReview?.findStory && unreadFind && playerStats) {
      const close = () => setPendingWeekReview({ ...pendingWeekReview, findStoryRead: true });
      return <main className="shell week-review-shell">
        {campusArt && <CampusArt playerGender={playerGender} scene={seasonalScene(calendarFor(generated.firstYear, pendingWeekReview.week).weekStart)} />}
        <div className="desk-fiction-shade">
          <section className="desk-fiction" role="dialog" aria-modal="true" aria-label={pendingWeekReview.findStory.title}
            onKeyDown={e => { if (e.key === "Escape") close(); }}>
            <div className="desk-fiction-label">第 {pendingWeekReview.week} 周　·　高三楼的旧物</div>
            <DeskStory entry={pendingWeekReview.findStory} />
            <button type="button" className="desk-fiction-close" ref={node => { node?.focus({ preventScroll: true }); }} onClick={close}>收起来</button>
          </section>
        </div>
      </main>;
    }
    if (runningPlan && playerStats && !planBlock && !waitingForStory) {
      return <main className="shell regular-passage">
        {campusArt && <CampusArt playerGender={playerGender} scene={seasonalScene(calendar.weekStart)} />}
        <section>
          <span>{ordinaryCalendar.label} · 第 {week} 周</span>
          <h1 aria-live="polite">{calendar.dateLabel}</h1>
          <p>已过 {week - runningPlan.start} 周　SAN {formatNumber(playerStats.san)}　心态 {formatNumber(playerStats.mindset)}</p>
          <button className="primary-button" onClick={() => stopPlan()}>停下来</button>
        </section>
      </main>;
    }
    const selectedOpeningChoice = openingEvent.choices.find(
      (choice) => choice.id === firstChoice,
    );
    const selectedBook =
      textbooks.find((book) => book.id === selectedBookId) ?? textbooks[0];
    const selectedEventChoice = pendingEvent?.choices.find(
      (choice) => choice.id === eventChoice,
    );

    if (!openingResolved) {
      return (
        <main className="shell week-shell">
          <header className="topbar">
            <button className="brand-button" onClick={() => setScreen("origin")}>
              生竞人生
            </button>
            <div className="steps" aria-label="开局进度">
              <span className="step done">01 起点</span>
              <span className="step done">02 档案</span>
              <span className="step active">03 入坑</span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>

          <section className={campusArt ? "week-layout illustrated-story" : "week-layout"}>
            <aside className="week-meta">
              {campusArt && <CampusArt scene={campus} />}
              <p className="kicker">初三毕业后的暑假</p>
              <h1>第 1 周</h1>
              <p>{generated.school}</p>
              <div className="mini-status">
                <span>
                  SAN{" "}
                  <strong>
                    {formatNumber(playerStats?.san ?? selected.stats.san)}
                  </strong>
                </span>
                <span>
                  常规积累{" "}
                  <strong>
                    {formatNumber(playerStats?.academics ?? 0)} /{" "}
                    {formatNumber(regularUnlockedScore(1))}
                  </strong>
                </span>
                <span>
                  零花钱{" "}
                  <strong>
                    ¥{formatNumber(playerStats?.pocketMoney ?? selected.stats.pocketMoney)}
                  </strong>
                </span>
              </div>
            </aside>

            <article className="event-card">
              <StoryPassage
                motion={eventStoryMotion(openingEvent.id)}
                lines={[
                  { text: openingEvent.title, as: "h2" },
                  ...openingEvent.body.map((text) => ({ text, className: "event-copy" })),
                  ...(openingEvent.quote ? [{ text: openingEvent.quote, as: "blockquote" as const }] : []),
                ]}
              />

              <div className="choice-list">
                {openingEvent.choices.map((choice, index) => (
                  <button
                    key={choice.id}
                    className={`choice-button ${firstChoice === choice.id ? "selected" : ""}`}
                    onClick={() => setFirstChoice(choice.id)}
                  >
                    <span className="choice-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>
                      <strong>{choice.title}</strong>
                    </span>
                  </button>
                ))}
              </div>

              <button
                className="primary-button event-confirm"
                onClick={confirmOpening}
                disabled={!selectedOpeningChoice}
              >
                记录选择，查看结果 <span>→</span>
              </button>
            </article>
          </section>
        </main>
      );
    }

    if (eventResultNotice) {
      return (
        <main className="shell week-shell visual-novel-result-shell">
          <header className="topbar">
            <button className="brand-button" onClick={() => setScreen("origin")}>
              生竞人生
            </button>
            <div className="steps" aria-label="事件后续">
              <span className="step done">选择已经作出</span>
              <span className="step active">结果揭晓</span>
              <span className="step">继续本周</span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>
          <div className={campusArt ? "illustrated-result" : undefined}>
            {campusArt && <CampusArt playerGender={playerGender} scene={eventResultNotice.illustration ?? illustrationFor("", eventResultNotice.title, calendar.weekStart)} />}
          <section className="visual-novel-result">
            <h1>{seedRivalText(eventResultNotice.title, seed)}</h1>
            <p className="event-result-choice">
              你选择了：{seedRivalText(eventResultNotice.choice, seed)}
            </p>
            <StoryPassage
              motion={eventResultNotice.motion ?? (eventResultNotice.fadeIn ? "fade" : "none")}
              lines={[{ text: seedRivalText(eventResultNotice.result, seed) }]}
            />
            {eventResultNotice.effects && effectPreview(eventResultNotice.effects) && (
              <div className="event-result-effects" aria-label="本次选择的即时数值变化">
                <span>数值变化</span>
                <strong>{effectPreview(eventResultNotice.effects)}</strong>
              </div>
            )}
            {waitingForStory ? <div className="plan-result-actions">
              <button className="plan-edit" onClick={() => {
                stopPlan();
                continueAfterEventResult();
              }}>重新排这周</button>
              <button className="primary-button" onClick={continueAfterEventResult}>
                按原计划继续 <span>→</span>
              </button>
            </div> : <button className="primary-button" onClick={continueAfterEventResult}>
              把结果记下来 <span>→</span>
            </button>}
          </section>
          </div>
        </main>
      );
    }

    if (allowanceRequestOpen && playerStats) {
      return (
        <main className="shell week-shell allowance-shell">
          <header className="topbar">
            <button className="brand-button">生竞人生</button>
            <div className="steps" aria-label="向父母申请零花钱">
              <span className="step active">说明用途</span>
              <span className="step">等待回应</span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>
          <section className={campusArt ? "week-layout illustrated-story" : "week-layout"}>
            <aside className="week-meta">
              {campusArt && <CampusArt scene="home-desk" />}
              <p className="kicker">FAMILY & ALLOWANCE</p>
              <h1>问父母要点钱</h1>
              <div className="mini-status">
                <span>
                  零花钱 <strong>¥{formatNumber(playerStats.pocketMoney)}</strong>
                </span>
                <span>
                  亲子关系 <strong>{formatNumber(playerStats.familyBond)}</strong>
                </span>
                <span>
              近六周申请 <strong>{recentRequests.length} 次</strong>
                </span>
              </div>
            </aside>
            <article className="event-card allowance-card">
              <h2>这次想问家里多拿多少？</h2>
              <div className="choice-list">
                {allowanceOptions.map((option, index) => (
                  <button
                    key={option.id}
                    className={`choice-button ${
                      allowanceChoice === option.id ? "selected" : ""
                    }`}
                    onClick={() => setAllowanceChoice(option.id)}
                  >
                    <span className="choice-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>
                      <strong>{option.title}</strong>
                    </span>
                  </button>
                ))}
                <button
                  className={`choice-button ${
                    allowanceChoice === "cancel" ? "selected" : ""
                  }`}
                  onClick={() => setAllowanceChoice("cancel")}
                >
                  <span className="choice-letter">D</span>
                  <span>
                    <strong>算了，暂时不问</strong>
                  </span>
                </button>
              </div>
              <button
                className="primary-button event-confirm"
                disabled={!allowanceChoice}
                onClick={resolveAllowanceRequest}
              >
                确认开口 <span>→</span>
              </button>
            </article>
          </section>
        </main>
      );
    }

    if (pendingWeekReview && playerStats) {
      const batch = planReport && planReport.from < planReport.until && pendingWeekReview.week === planReport.until
        ? planReport : null;
      const reviewed = calendarFor(generated.firstYear, pendingWeekReview.week);
      const shownTags = pendingWeekReview.moments?.flatMap(m => m.effects?.tags ?? []) ?? [];
      const reviewScene = shownTags.some(t => t.startsWith("access:count-")) ? "campus-office" :
        shownTags.some(t => t.startsWith("access:")) ? "exam-recap" :
        pendingWeekReview.moments?.some(m => m.kind === "assessment") ? "exam-recap" :
        seasonalScene(reviewed.weekStart);
      const bundle = batch ? weekRecords.filter(r => r.week >= batch.from && r.week <= batch.until) : [pendingWeekReview];
      const changes = batch ? effectLabels.flatMap(([key, label]) => {
        const value = batch.changes[key];
        return typeof value === "number" && value ? [{ label, value }] : [];
      }) : pendingWeekReview.changes;
      return (
        <main className="shell week-review-shell">
          {campusArt && <CampusArt playerGender={playerGender} scene={reviewScene} />}
          <header className="topbar">
            <button className="brand-button" onClick={() => setScreen("origin")}>
              生竞人生
            </button>
            <div className="steps" aria-label="每周结算">
              <span className="step done">第 {pendingWeekReview.week} 周完成</span>
              <span className="step active">{batch ? "计划回顾" : "本周回顾"}</span>
              <span className="step">第 {week} 周</span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>

          <section className="week-review-page">
            <WeekReviewTitle pendingWeekReview={batch ? {
              week: batch.until, headline: `第 ${batch.from} 至 ${batch.until} 周 · 共 ${bundle.length} 周`,
            } : pendingWeekReview} san={batch ? playerStats.san : pendingWeekReview.sanAfter ?? playerStats.san} />

            <div className="week-review-content">
              <section aria-label="时间安排">
                <div className="week-review-actions">
                  {combineActions(bundle.flatMap(r => r.fixedActions ?? [])).map((item) => (
                    <div key={`fixed-${item.title}`}>
                      <span>固定</span>
                      <strong>{item.title}</strong>
                      <small>{item.count > 1 ? `${item.count} 次 · ` : ""}{item.cost} 点</small>
                    </div>
                  ))}
                  {combineActions(bundle.flatMap(r => r.chosenActions ?? [])).map((item) => (
                    <div key={`chosen-${item.title}`}>
                      <span>自主</span>
                      <strong>{item.title}</strong>
                      <small>
                        {item.count > 1 ? `${item.count} 次 · ` : ""}{item.cost} 点
                      </small>
                    </div>
                  ))}
                </div>
              </section>

              <section aria-label="发生过的事" hidden={!!batch || ((regularSchoolOnly || !!pendingWeekReview.findStory) && !pendingWeekReview.moments?.length)}>
                {(pendingWeekReview.moments ?? []).length > 0 ? (
                  <div className="week-review-moments">
                    {(pendingWeekReview.moments ?? []).map((moment, index) => (
                      <article key={`${moment.kind}-${index}-${moment.title}`}>
                        <span>
                          {moment.kind === "assessment"
                            ? "考试复盘"
                            : moment.kind === "opening"
                              ? "开局事件"
                              : "本周事件"}
                        </span>
                        <h3>{moment.title}</h3>
                        {moment.schoolStanding && <p>{schoolResultLine(moment.schoolStanding)}</p>}
                        {moment.choice && <strong>你的选择：{moment.choice}</strong>}
                        {moment.result && <p>{moment.result}</p>}
                        {moment.effects && effectPreview(moment.effects) && (
                          <div className="moment-effects">
                            <span>数值变化</span>
                            <strong>{effectPreview(moment.effects)}</strong>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="week-review-empty">这一周没有额外事件。安静本身也是竞赛生活的一部分。</p>
                )}
              </section>

              <section>
                <h2>{batch ? "这段时间的净变化" : "属性变化"}</h2>
                <div className="week-review-changes">
                  {changes.length > 0 ? (
                    changes.map((change) => (
                      <span className={change.value > 0 ? "positive" : "negative"} key={change.label}>
                        {change.label} {change.value > 0 ? "+" : ""}
                        {formatNumber(change.value)}
                      </span>
                    ))
                  ) : (
                    <span>没有可见属性变化</span>
                  )}
                </div>
              </section>

              {planPause && <p role="status">{planPause}</p>}
              <button
                className="primary-button week-review-continue"
                onClick={() => { setRunningPlan(null); setPlanReport(null); setPendingWeekReview(null); }}
              >
                继续处理第 {week} 周 <span>→</span>
              </button>
            </div>
          </section>
        </main>
      );
    }

    if (
      retirementFlow &&
      playerStats &&
      week >= (retirementFlow.resumeWeek ?? week)
    ) {
      const scene = retirementScene(retirementFlow, playerStats, storyNpcNames);
      const selectedRetirementChoice = scene.choices.find(
        (choice) => choice.id === retirementChoice,
      );
      const retirementRelationshipLine =
        retirementFlow.step >= 1 && activePartnerEntry
          ? `${relationshipName(activePartnerEntry[0])}没有替你决定。TA先问你现在最难承受的是什么，又提醒你：留下不该只因为害怕失去这段关系，离开也不必独自面对后面的日子。`
          : retirementFlow.step >= 1 && bestFriendEntry
            ? `${relationshipName(bestFriendEntry[0])}把你叫到走廊尽头。TA没有使用“坚持就是胜利”，只答应无论你是否退赛，都不会把你从共同经历里删掉。`
            : null;
      return (
        <main className="shell week-shell retirement-shell">
          <header className="topbar">
            <button className="brand-button">生竞人生</button>
            <div className="steps" aria-label="退赛协商进度">
              <span className={retirementFlow.step >= 0 ? "step done" : "step"}>
                提出想法
              </span>
              <span
                className={
                  retirementFlow.step === 1
                    ? "step active"
                    : retirementFlow.step > 1
                      ? "step done"
                      : "step"
                }
              >
                协商
              </span>
              <span
                className={
                  retirementFlow.step === 2 ? "step active" : "step"
                }
              >
                最终决定
              </span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>

          <section className={campusArt ? "week-layout illustrated-story" : "week-layout"}>
            <aside className="week-meta retirement-meta">
              {campusArt && <CampusArt scene="rainy-hall" />}
              <p className="kicker">RETIREMENT DECISION</p>
              <h1>第 {week} 周</h1>
              <p>{generated.school}</p>
              <div className="mini-status">
                <span>
                  SAN <strong>{formatNumber(playerStats.san)}</strong>
                </span>
                <span>
                  常规{" "}
                  <strong>
                    {formatNumber(playerStats.academics)} /{" "}
                    {formatNumber(regularUnlockedScore(week))}
                  </strong>
                </span>
                <span>
                  在队 <strong>{activeTeamSize} 人</strong>
                </span>
              </div>
            </aside>

            <article className="event-card retirement-card">
              <h2>{scene.title}</h2>
              <StoryPassage
                key={`retirement-${retirementFlow.stage}-${retirementFlow.step}`}
                motion={retirementStoryMotion(retirementFlow.step)}
                lines={scene.body.map((text) => ({ text, className: "event-copy" }))}
              />
              {retirementRelationshipLine && (
                <p className="event-copy relationship-intervention">
                  {retirementRelationshipLine}
                </p>
              )}
              <div className="choice-list">
                {scene.choices.map((choice, index) => (
                  <button
                    key={choice.id}
                    className={`choice-button ${
                      retirementChoice === choice.id ? "selected" : ""
                    }`}
                    onClick={() => setRetirementChoice(choice.id)}
                  >
                    <span className="choice-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>
                      <strong>{choice.title}</strong>
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="primary-button event-confirm"
                onClick={resolveRetirementChoice}
                disabled={!selectedRetirementChoice}
              >
                记录选择，查看结果
                <span>→</span>
              </button>
            </article>
          </section>
        </main>
      );
    }

    if (realQuestionSession && pendingAssessment) {
      const question = realQuestionSession.questions[realQuestionSession.index];
      const response = realQuestionSession.responses[realQuestionSession.index];
      const answered = Array.isArray(response) && response.every(Boolean);
      const paperScene = pendingAssessment?.provincialAttempt ? "league-exam"
        : pendingAssessment?.nationalAttempt ? "national-theory" : undefined;
      return (
        <main className="shell real-question-shell">
          {campusArt && paperScene && <CampusArt scene={paperScene} />}
          <header className="topbar"><button className="brand-button">生竞人生</button><div className="steps"><span className="step active">真实题目 {Math.min(realQuestionSession.index + 1, 4)} / 4</span><span className="step">考试结算</span></div><div className="story-tools">{paperScene && visualSettings}<span className="seed-chip">{realQuestionSession.context}</span></div></header>
          <section className="real-question-card">
            {!realQuestionSession.finished && question ? <>
              <p className="kicker">{question.year} 年联赛 · 第 {question.number} 题 · {specialtyLabels[question.module]}</p>
              <h1>{question.prompt}</h1>
              <p className="section-note">分别判断 A-D 为 T（正确）或 F（错误）。4 项重合得满权重，3 项得一半，2 项得 10%，其余为 0；四题合计最多影响卷面成绩的 2.5%，放弃不计入加权。</p>
              <div className="truth-statement-list">{question.statements.map((statement, index) => <article key={statement}><span>{String.fromCharCode(65 + index)}. {statement}</span><div><button className={Array.isArray(response) && response[index] === "T" ? "selected" : ""} onClick={() => setRealQuestionSession((current) => { if (!current) return current; const responses = [...current.responses]; const values = Array.isArray(responses[current.index]) ? [...responses[current.index] as Array<TruthValue | null>] : [null, null, null, null]; values[index] = "T"; responses[current.index] = values; return { ...current, responses }; })}>T</button><button className={Array.isArray(response) && response[index] === "F" ? "selected" : ""} onClick={() => setRealQuestionSession((current) => { if (!current) return current; const responses = [...current.responses]; const values = Array.isArray(responses[current.index]) ? [...responses[current.index] as Array<TruthValue | null>] : [null, null, null, null]; values[index] = "F"; responses[current.index] = values; return { ...current, responses }; })}>F</button></div></article>)}</div>
              <div className="real-question-actions"><button className="secondary-button" onClick={() => setRealQuestionSession((current) => { if (!current) return current; const responses = [...current.responses]; responses[current.index] = "abandoned"; return current.index === current.questions.length - 1 ? { ...current, responses } : { ...current, responses, index: current.index + 1 }; })}>放弃本题</button>{realQuestionSession.index < realQuestionSession.questions.length - 1 ? <button className="primary-button" disabled={!answered} onClick={() => setRealQuestionSession((current) => current ? { ...current, index: current.index + 1 } : current)}>下一题 →</button> : <button className="primary-button" disabled={!answered && response !== "abandoned"} onClick={finishRealQuestionSession}>提交全部答案</button>}</div>
            </> : <>
              <p className="kicker">ANSWER REVIEW</p><h1>真实题目作答结果</h1>
              <div className="real-answer-review">{realQuestionSession.questions.map((item, index) => { const user = realQuestionSession.responses[index]; const result = Array.isArray(user) ? scoreRealQuestion(item, user) : null; return <article key={item.id}><strong>{item.year} 年第 {item.number} 题 · {result ? `重合 ${result.matches}/4` : "已放弃"}</strong><p>标准答案：{item.answers.map((value, option) => `${String.fromCharCode(65 + option)}${value}`).join(" · ")}</p>{Array.isArray(user) && <small>你的答案：{user.map((value, option) => `${String.fromCharCode(65 + option)}${value}`).join(" · ")}</small>}</article>; })}</div>
              <button className="primary-button" onClick={() => setRealQuestionSession(null)}>查看考试结算 →</button>
            </>}
          </section>
        </main>
      );
    }

    if (pendingAssessment) {
      const provincialEstimate = pendingAssessment.provincialAttempt;
      const schoolStanding = pendingAssessment.type === "school" ? schoolStandingFor(pendingAssessment, weekRecords) : undefined;
      const nationalResult = pendingAssessment.nationalAttempt;
      const isNationalTheory = pendingAssessment.nationalStage === "theory";
      const isNationalExperiment =
        pendingAssessment.nationalStage === "experiment";
      const isProvincialMock =
        !provincialEstimate && pendingAssessment.maxScore === PROVINCIAL_MAX_SCORE;
      // Older saves can reveal the final rank directly in an experiment recap.
      const RecapReveal = isNationalExperiment && nationalResult && !nationalResult.experimentAbsent
        && !announcedNationals.some(item => item.attemptNumber === nationalResult.attemptNumber)
        ? NationalRanking : Fragment;
      return (
        <main
          className={`shell assessment-shell ${
            pendingAssessment.title.includes("南辰") ||
            pendingAssessment.title.includes("圆阶")
              ? "training-shell"
              : nationalResult
                ? "exam-shell"
                : ""
          }`}
        >
          {campusArt && <CampusArt scene={provincialEstimate ? "league-exam" :
            isNationalExperiment ? "national-hall" : isNationalTheory ? "national-theory" : "exam-recap"} />}
          <header className="topbar">
            <button className="brand-button" onClick={() => setScreen("origin")}>
              生竞人生
            </button>
            <div className="steps" aria-label="考试复盘">
              <span className="step done">考试完成</span>
              <span className="step active">分科总结</span>
              <span className="step">本周事件待处理</span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>

          <RecapReveal key={pendingAssessment.id}>
          <section className="assessment-layout">
            <aside className="assessment-summary">
              <p className="kicker">
                {provincialEstimate
                  ? "省赛 · 答题回忆估分"
                  : isNationalTheory
                    ? "国赛 · 理论成绩"
                    : isNationalExperiment
                      ? "国赛 · 实验与综合成绩"
                  : pendingAssessment.type === "competition"
                    ? "竞赛测试"
                    : "常规考试"}
              </p>
              <h1>{pendingAssessment.title}</h1>
              {pendingAssessment.conditionNote && <p>{pendingAssessment.conditionNote}</p>}
              {provincialEstimate?.paper && <p>{provincialEstimate.paper.note}</p>}
              {pendingAssessment.mockPaper && <p>{pendingAssessment.mockPaper.note}</p>}
              {isNationalTheory && nationalResult?.paper && <p>{nationalResult.paper.note}</p>}
              <p>
                {provincialEstimate
                  ? "正式评议稿预计约三周后公布"
                  : isNationalTheory
                    ? "当晚公布理论排名，前240名取得实验考试资格"
                    : isNationalExperiment
                      ? "理论占30%，实验占70%；颁奖典礼将倒序公布名次"
                  : `${calendarFor(generated.firstYear, weekRecords.at(-1)?.week ?? Math.max(1, week - 1)).dateLabel}所在周`}
              </p>
              <div className="rank-block">
                <span>
                  {provincialEstimate
                    ? "回忆估分区间"
                    : isNationalTheory
                      ? "理论 T 分"
                      : isNationalExperiment
                        ? "综合分"
                        : pendingAssessment.type === "school"
                          ? "本次总分"
                          : isProvincialMock
                            ? "模拟成绩"
                        : "模拟排名"}
                </span>
                <strong>
                  {provincialEstimate
                    ? `${formatCompetitionPoints(provincialEstimate.estimateLow)}—${formatCompetitionPoints(provincialEstimate.estimateHigh)} / ${PROVINCIAL_MAX_SCORE}`
                    : isNationalTheory && nationalResult
                      ? formatCompetitionPoints(nationalResult.theoryT)
                    : isNationalExperiment && nationalResult
                        ? formatCompetitionPoints(nationalResult.finalScore)
                        : pendingAssessment.type === "school" &&
                            typeof pendingAssessment.totalScore === "number"
                          ? `${formatNumber(schoolDisplayPoints(pendingAssessment.totalScore))} / 750`
                          : isProvincialMock &&
                              typeof pendingAssessment.totalScore === "number"
                            ? `${formatCompetitionPoints(pendingAssessment.totalScore)} / ${PROVINCIAL_MAX_SCORE}`
                    : pendingAssessment.rank}
                </strong>
                <small>
                  {provincialEstimate
                    ? `得分率 ${formatNumber(provincialScoreRate(provincialEstimate.estimateLow))}%—${formatNumber(provincialScoreRate(provincialEstimate.estimateHigh))}% · 预计全省第 ${provincialEstimate.estimateRankLow}—${provincialEstimate.estimateRankHigh} 名`
                    : isNationalTheory && nationalResult
                      ? `理论第 ${nationalResult.theoryRank} / ${nationalResult.participants} · ${
                          nationalResult.qualifiedForExperiment
                            ? "进入实验"
                            : "止步理论"
                        }`
                      : isNationalExperiment && nationalResult
                        ? `最终第 ${nationalResult.finalRank ?? "—"} / ${nationalResult.participants} · ${nationalResult.medal}${
                            isTrueSilverRank(nationalResult.finalRank)
                              ? "（真银牌）"
                              : ""
                          }`
                        : pendingAssessment.type === "school"
                          ? `${schoolStanding ? schoolRankText(schoolStanding) : "暂无校内排名"} · 当前阶段掌握 ${formatNumber(pendingAssessment.regularCoverage ?? 0)}%`
                          : isProvincialMock &&
                              typeof pendingAssessment.totalScore === "number"
                            ? `得分率 ${formatNumber(provincialScoreRate(pendingAssessment.totalScore))}% · ${pendingAssessment.mockField ? "" : "预估"}第 ${pendingAssessment.rank} / ${pendingAssessment.participants}`
                    : `/ ${pendingAssessment.participants}`}
                </small>
              </div>
              {provincialEstimate && (
                <div className="assessment-warning estimate">
                  这只是根据答题回忆和非正式答案计算的区间，不是正式成绩。
                </div>
              )}
              {pendingAssessment.lowRegularPenalty && (
                <div className="assessment-warning">
                  当前阶段掌握率低于58%，本次考试已额外降低SAN与心态。
                </div>
              )}
              {pendingAssessment.type === "school" &&
                pendingAssessment.projectedGaokao && (
                  <div className="assessment-warning estimate gaokao-projection">
                    <span>按当前积累推算，高考总分潜力约 {Math.round(pendingAssessment.projectedGaokao)} / 750。</span>
                    <progress aria-label="高考总分潜力" max={750} value={pendingAssessment.projectedGaokao} />
                  </div>
                )}
            </aside>

            <article className="assessment-card">
              <div className="assessment-card-heading">
                <div>
                  <p className="kicker">SUBJECT BREAKDOWN</p>
                  <h2>
                    {provincialEstimate
                      ? "分模块答题回忆"
                      : nationalResult
                        ? "国赛分项结果"
                        : "分科结果与失分信号"}
                  </h2>
                </div>
              </div>

              <div className="subject-results">
                {pendingAssessment.subjects.map((subject) => (
                  <div key={subject.name}>
                    <span>{subject.name}</span>
                    <strong>
                      {pendingAssessment.type === "school"
                        ? formatNumber(schoolDisplayPoints(subject.score))
                        : formatCompetitionPoints(subject.score, isNationalTheory || isNationalExperiment ? EXAM_SCORE_CEILING_PERCENT : undefined)}
                      {subject.maxScore ? ` / ${subject.maxScore}` : ""}
                    </strong>
                    <i
                      style={{
                        width: `${
                          (subject.score / (subject.maxScore ?? 100)) * 100
                        }%`,
                      }}
                    />
                    <small>{subject.note}</small>
                  </div>
                ))}
              </div>

              <div className="assessment-choices">
                <button
                  className={assessmentChoice === "review" ? "selected" : ""}
                  onClick={() => setAssessmentChoice("review")}
                >
                  <strong>
                    {provincialEstimate ? "立刻对答案并记录争议题" : "完整复盘"}
                  </strong>
                  <small>
                    {provincialEstimate
                      ? "估分更精确，提前整理争议题，额外消耗SAN"
                      : pendingAssessment.type === "competition"
                      ? "思辨与教练好感提升，额外消耗SAN"
                      : "常规分数回升，额外消耗SAN"}
                  </small>
                </button>
                <button
                  className={assessmentChoice === "rank" ? "selected" : ""}
                  onClick={() => setAssessmentChoice("rank")}
                >
                  <strong>{provincialEstimate ? "只做粗略估分" : "只看排名"}</strong>
                  <small>
                    {provincialEstimate
                      ? "保留较宽估分区间，不反复回忆每一道题"
                      : "眼前压力较小，但心态会受到轻微影响"}
                  </small>
                </button>
                <button
                  className={assessmentChoice === "rest" ? "selected" : ""}
                  onClick={() => setAssessmentChoice("rest")}
                >
                  <strong>先休息</strong>
                  <small>SAN明显恢复，本次不获得复盘收益</small>
                </button>
              </div>

              <button
                className="primary-button assessment-confirm"
                disabled={!assessmentChoice}
                onClick={resolveAssessment}
              >
                完成复盘，继续 <span>→</span>
              </button>
            </article>
          </section>
          </RecapReveal>
        </main>
      );
    }

    if (pendingHealthAbsences.length) {
      return (
        <main className="shell week-shell exam-shell health-absence-shell">
          <header className="topbar"><button className="brand-button" onClick={() => setScreen("origin")}>生竞人生</button>
            <span>第 {pendingHealthAbsences[0].week} 周 · 考勤记录</span><span className="seed-chip">{seed}</span></header>
          <section className="health-absence-list" aria-label="缺考通知">
            <h1>本次缺考</h1>
            {pendingHealthAbsences.map((absence) => {
              const copy = applyStoryTextOverride(healthExamAbsenceEvent(absence), loadStoryTextOverrides());
              return <article className="event-card" key={absence.id}>
                <p className="kicker">{absence.title} · {absence.reason === "unable" ? "状态不适合到场" : "已请假"}</p>
                <h2>{copy.title}</h2><StoryPassage motion="fade" lines={copy.body.map((line) => ({ text: line, className: "event-copy" }))} />
                <p className="section-note">本场不记分数和名次。</p>
              </article>;
            })}
            <button className="primary-button" onClick={() => {
              const final = pendingHealthAbsences.some((absence) => absence.id === `provincial-${calendar.secondExamWeek}` ||
                /^national-(theory|experiment)-2-/.test(absence.id));
              setPendingHealthAbsences([]);
              if (final && playerStats && playerStats.san > 0 && !lowSanCollapseScene(lowSanHistory, playerStats.san)) {
                startRegularReturn(playerStats, "最后一次竞赛因状态缺席");
              }
            }}>继续</button>
          </section>
        </main>
      );
    }

    if (pendingEvent) {
      const hunt = pendingEvent.hunt;
      const board = hunt && treasureBoard(seed + pendingEvent.id, hunt);
      const EventReveal = /^national-[12]-award$/.test(pendingEvent.id) ? NationalRanking : Fragment;
      return (
        <main
          className={`shell week-shell social-event-shell ${
            pendingEvent.visualNovel ? "visual-novel-shell" : ""
          } ${
            weekPhase.isTraining || pendingEvent.phase === "training"
              ? "training-shell"
              : pendingEvent.phase === "exam"
                ? "exam-shell"
                : ""
          }`}
        >
          <header className="topbar">
            <button className="brand-button" onClick={() => setScreen("origin")}>
              生竞人生
            </button>
            <div className="steps" aria-label="本周插曲">
              <span className="step done">第 {week - 1} 周已结算</span>
              <span className="step active">本周插曲</span>
              <span className="step">第 {week} 周待安排</span>
            </div>
            <div className="story-tools">{visualSettings}<span className="seed-chip">{seed}</span></div>
          </header>

          {board && hunt ? <TreasureRoom key={seed + pendingEvent.id} {...board} motion={campusArt} onFinish={resolvePendingEvent}
            onSearch={index => setPendingEvent(event => {
              if (!event?.hunt || event.hunt.searched.length !== hunt.searched.length ||
                  board.remaining <= 0 || board.desks[index]?.status !== "covered") return event;
              return { ...event, hunt: { ...event.hunt, searched: [...event.hunt.searched, index] } };
            })} /> : <section className={campusArt ? "week-layout illustrated-story" : "week-layout"}>
            <aside className="week-meta">
              {campusArt && <CampusArt playerGender={playerGender} scene={romanceSceneForEvent(pendingEvent, playerGender) ??
            illustrationFor(pendingEvent.id, pendingEvent.title, calendar.weekStart, campus)} />}
              <p className="kicker">AN UNPLANNED MOMENT</p>
              <h1>第 {week} 周</h1>

              <div className="mini-status">
                <span>
                  社交 <strong>{formatNumber(playerStats?.social ?? 0)}</strong>
                </span>
                <span>
                  同学好感{" "}
                  <strong>{formatNumber(playerStats?.peerFavor ?? 0)}</strong>
                </span>
                <span>
                  SAN <strong>{formatNumber(playerStats?.san ?? 0)}</strong>
                </span>
              </div>
            </aside>

            <EventReveal key={pendingEvent.id}>
              <article className="event-card">
                <h2>{seedRivalText(pendingEvent.title, seed)}</h2>
                {waitingForStory && <button className="plan-edit" onClick={() => stopPlan()}>暂停原计划</button>}
                <StoryPassage
                  key={`${pendingEvent.id}-${week}`}
                  motion={eventStoryMotion(pendingEvent.id)}
                  lines={pendingEvent.body.map((paragraph) => ({
                    text: seedRivalText(paragraph, seed),
                    className: "event-copy",
                  }))}
                />
                <div className="choice-list">
                  {healthAwareEventChoices(pendingEvent, playerStats!, week).map((choice, index) => (
                    <button
                      key={choice.id}
                      className={`choice-button ${eventChoice === choice.id ? "selected" : ""}`}
                      onClick={() => setEventChoice(choice.id)}
                    >
                      <span className="choice-letter">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>
                        <strong>{seedRivalText(choice.title, seed)}</strong>
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  className="primary-button event-confirm"
                  onClick={resolvePendingEvent}
                  disabled={!selectedEventChoice}
                >
                  记录选择，查看结果{" "}
                  <span>→</span>
                </button>
              </article>
            </EventReveal>
          </section>}
        </main>
      );
    }

    const careerHeader = (
      <header className="topbar career-topbar">
        <button className="brand-button" onClick={() => setScreen("origin")}>生竞人生</button>
        <nav className="career-tabs" aria-label="生涯页面">
          {([["planner", "本周计划"], ["rivals", "竞争对手"], ["store", "小卖部"], ["journal", "周回顾"]] as const)
            .map(([id, label]) => (
              <button key={id} className={careerTab === id ? "active" : undefined}
                aria-current={careerTab === id ? "page" : undefined}
                onClick={() => setCareerTab(id)}>{label}</button>
            ))}
        </nav>
        <div className="planner-tools">
          {(careerTab === "rivals" || careerTab === "journal") && keepsakeLauncher("career-drawer")}
          {visualSettings}
          <span className="seed-chip">{seed}</span>
        </div>
      </header>
    );

    if (careerTab === "journal" && playerStats) {
      return (
        <main className="shell planner-shell journal-shell planner-overview-shell">
          {campusArt && <CampusArt scene="journal-desk" />}
          {careerHeader}
          {keepsakeUi(false)}
          {rewardNotices(false)}
          <section className="journal-page">
            <div className="journal-heading">
              <h1>时间过去以后，选择才显出形状。</h1>
            </div>
            {weekRecords.length === 0 ? (
              <div className="journal-empty">过完第一周，这里就有记录了。</div>
            ) : (
              <div className="journal-list">
                {[...weekRecords].reverse().map((record, index) => (
                  <details key={record.week} open={index === 0}>
                    <summary>
                      <span>第 {record.week} 周</span>
                      <strong>{journalHeadline(record)}</strong>
                      <small>SAN {formatNumber(record.sanAfter ?? 0)}</small>
                    </summary>
                    <div className="journal-record-grid">
                      <section>
                        <h2>时间安排</h2>
                        {[...(record.fixedActions ?? []).map((item) => ({
                          ...item,
                          type: "固定",
                          count: 1,
                        })), ...(record.chosenActions ?? []).map((item) => ({
                          ...item,
                          type: "自主",
                        }))].map((item) => (
                          <p key={`${item.type}-${item.title}`}>
                            <span>{item.type}</span>
                            <strong>{item.title}</strong>
                            <small>{item.count > 1 ? `${item.count}次 · ` : ""}{item.cost}点</small>
                          </p>
                        ))}
                      </section>
                      <section>
                        <h2>事件与选择</h2>
                        {record.findStory && <DeskStory entry={record.findStory} />}
                        {(record.moments ?? []).length > 0 ? (
                          (record.moments ?? []).map((moment, momentIndex) => (
                            <article key={`${momentIndex}-${moment.title}`}>
                              <strong>{moment.title}</strong>
                              {moment.schoolScores && <span>{Object.entries(moment.schoolScores)
                                .map(([subject, score]) => `${subject} ${formatNumber(schoolDisplayPoints(score))}`).join("　")}</span>}
                              {moment.choice && <span>{moment.choice}</span>}
                              {moment.result && <small>{moment.result}</small>}
                              {moment.effects && effectPreview(moment.effects) && (
                                <small className="journal-moment-effects">
                                  数值变化：{effectPreview(moment.effects)}
                                </small>
                              )}
                            </article>
                          ))
                        ) : (
                          !record.findStory && <p className="journal-none">没有记录到额外事件。</p>
                        )}
                      </section>
                      <section>
                        <h2>可见变化</h2>
                        <div className="week-review-changes">
                          {record.changes.map((change) => (
                            <span className={change.value > 0 ? "positive" : "negative"} key={change.label}>
                              {change.label} {change.value > 0 ? "+" : ""}{formatNumber(change.value)}
                            </span>
                          ))}
                        </div>
                        <p className="journal-efficiency">
                          SAN学习效率 {Math.round(record.efficiency * 100)}% · 随机发挥{" "}
                          {record.fluctuation >= 1 ? "+" : ""}{Math.round((record.fluctuation - 1) * 100)}%
                        </p>
                      </section>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </section>
        </main>
      );
    }

    if (careerTab === "store" && playerStats) {
      return (
        <main className="shell planner-shell store-shell planner-overview-shell">
          {campusArt && <CampusArt playerGender={playerGender} scene={away ? "campus-evening" : "school-canteen"} />}
          {careerHeader}

          {keepsakeUi(false)}
          <section className="store-page">
            <div className="store-heading">
              <div className="shopfront">
                {campusArt && <Shopfront />}
                <h1>校园小卖部</h1>
              </div>
              <aside className="store-wallet" aria-label="零花钱收支">
                <span>当前零花钱</span>
                <strong>¥{formatNumber(playerStats.pocketMoney)}</strong>
                <dl>
                  <div><dt>每四周固定到账</dt><dd>+¥{formatNumber(selected.stats.monthlyPocketMoney)}</dd></div>
                  {plannedCashIn > 0 && <div><dt>已排收入</dt><dd>+¥{formatNumber(plannedCashIn)}</dd></div>}
                  <div><dt>已排支出</dt><dd>¥{formatNumber(plannedCashOut)}</dd></div>
                </dl>
                {keepsakeLauncher("shop-drawer-button")}
              </aside>
            </div>

            {storeNotice && <div className="store-notice" role="status">{storeNotice}</div>}

            <div className="store-grid">
              {shopItems.map((item) => {
                const owned = inventory[item.id] ?? 0;
                const soldOut = !item.consumable && owned > 0;
                const salePrice = shopPrice(item);
                const cannotAfford = spendableCash < salePrice;
                const limit = itemUseBlockReason(item);
                return (
                  <article
                    className={`store-item rarity-${item.rarity}`}
                    key={item.id}
                  >
                    <span
                      className="item-sprite store-sprite"
                      style={shopItemSpriteStyle(item.atlasIndex, item.customSpriteIndex)}
                      aria-hidden="true"
                    />
                    <div className="store-item-name-price">
                      <h2>{item.name}</h2>
                      <div className="store-item-price">
                        <strong>¥{salePrice}</strong>
                        {salePrice !== item.price && <del>¥{item.price}</del>}
                      </div>
                    </div>
                    {item.effectVisible && <p>{item.description}</p>}
                    <small>{item.flavor}</small>
                    <div className="store-item-actions">
                      <button
                        disabled={soldOut || cannotAfford}
                        onClick={() => purchaseShopItem(item)}
                      >
                        {soldOut
                          ? "已经拥有"
                          : cannotAfford
                            ? playerStats.pocketMoney >= salePrice ? "已留给周计划" : "零花钱不足"
                            : "购买"}
                      </button>
                      {item.consumable && owned > 0 && (
                        <button
                          className="use-item"
                          disabled={Boolean(limit)}
                          onClick={() => consumeShopItem(item)}
                        >
                          {limit || "使用"} · {owned}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>
      );
    }

    if (senior && seniorDue) {
      return <>
        <PostCareerScreen campusArt={campusArt} visualSettings={visualSettings}
          collectionTools={<>{achievementLauncher()}{keepsakeLauncher()}{archiveLauncher()}</>}
          notices={rewardNotices()} name={name} seed={seed} state={senior.state} input={senior.input}
          onAdvance={advanceSenior} onOpenSaves={() => { refreshSaveSlots(); setSaveManagerOpen(true); }}
          onRestart={() => setScreen("origin")} />
        {saveDialog}
        {achievementUi(false)}
        {keepsakeUi(false)}
      </>;
    }
    if (senior && ordinaryCalendar.fastTrack) {
      return (
        <main className="shell retired-ending">
          {campusArt && <CampusArt playerGender={playerGender} scene={seasonalScene(calendar.weekStart)} />}
          <section className="retired-ending-card">
            <span className="ending-week">{calendar.dateLabel}</span>
            <h1>高三下学期</h1>
            <p className="retired-lead">进教室才知道，寒假前排好的座位只坐半天。午饭后要把桌子拉开，门上已经贴好了一模考场号。</p>
            <button className="primary-button" onClick={startFastTerm}>去看座位表</button>
          </section>
        </main>
      );
    }

    if (careerTab === "rivals" && playerStats) {
      return (
        <main
          className={`shell planner-shell rivals-shell planner-overview-shell ${weekPhase.isTraining ? "training-shell" : ""}`}
        >
          {campusArt && <CampusArt scene={away || !ordinaryCalendar.inClass || week % 2 ? "rivals-board" : classroom(campus)} />}
          {careerHeader}
          {keepsakeUi(false)}
          {rewardNotices(false)}
          <RivalsPage
            contact={access}
            stats={playerStats}
            week={week}
            seed={seed}
            remainingTime={remainingTime}
            storyTags={storyTags}
            schoolName={generated.school}
            relationships={rivalRelationships}
            memories={narrativeMemories}
            retiredRivalIds={retiredRivalIds}
            retiredRivalWeeks={retiredRivalWeeks}
            provincialAttempts={provincialAttempts}
            nationalAttempts={announcedNationals}
            onStudy={(rival, personalContact) => addAction(makeRivalStudyAction(rival, regularSchoolOnly || personalContact))}
            onBack={() => setCareerTab("planner")}
          />
        </main>
      );
    }

    const abilityValues = playerStats ? competitionAbilities(playerStats) : [];
    const lastSchoolScores = regularSchoolOnly ? weekRecords.findLast(record =>
      record.moments?.some(moment => moment.schoolScores))?.moments?.find(moment => moment.schoolScores)?.schoolScores : undefined;
    const nextLeagueWeek = regularSchoolOnly ? undefined : [calendar.firstExamWeek, calendar.secondExamWeek].find((examWeek) => examWeek >= week);
    const visibleSupplementaryBooks = supplementaryBooks.filter((book) => book.module === selectedModule);
    const unlockedSupplementaryBooks = visibleSupplementaryBooks.filter((book) => playerStats?.supplementaryBookStudy[book.id]?.unlocked);
    const lockedSupplementaryCount = visibleSupplementaryBooks.length - unlockedSupplementaryBooks.length;
    const selectedSupplementaryBook = unlockedSupplementaryBooks.find((book) => book.id === selectedSupplementaryBookId);
    const typicalAllowance = allowanceOptions[1];
    const allowanceLevel = playerStats
      ? allowanceChanceLevel(allowanceProjection(typicalAllowance, playerStats).successChance)
      : null;
    return (
      <main
        className={`shell planner-shell planner-overview-shell ${weekPhase.isTraining ? "training-shell" : ""}`}
      >
        {campusArt && <CampusArt playerGender={playerGender} scene={plannerScene} />}
        {careerHeader}

        <section className="planner-overview" aria-label="本周概况">
          <div className="planner-toolbar" aria-label="存读档与收藏">
            <button onClick={() => { refreshSaveSlots(); setSaveManagerOpen(true); }}>存读档</button>
            {achievementLauncher()}
            {keepsakeLauncher()}
            {archiveLauncher()}
          </div>
          {saveNotice && <p className="planner-save-notice" role="status">{saveNotice}</p>}
            {regularSchoolOnly && planReport && <div className="plan-report" role="status">
              <strong>{planPause} · 已执行 {planReport.until - planReport.from + 1} 周</strong>
              <span>截至现在　{effectPreview(planReport.changes) || "没有数值变化"}</span>
              <button onClick={() => setPlanReport(null)}>收起</button>
            </div>}
          <div className="planner-overview-grid">
            <section className="planner-calendar" aria-label="日历">
              {campusArt && <CampusScene place="calendar" date={calendar.weekStart} />}
              <p className="planner-overview-label">日历</p>
              <h2>第 {week} 周</h2>
              <p className="planner-calendar-date">{calendar.dateLabel}</p>
              <p className="planner-calendar-phase">{weekPhase.label}</p>
              {nextLeagueWeek !== undefined && (
                <p className="planner-calendar-countdown">
                  {nextLeagueWeek === week ? "本周联赛" : `距五月联赛 ${nextLeagueWeek - week} 周`}
                </p>
              )}
              {playerStats && weekExams.map((exam) => {
                const attendance = healthExamAttendance(playerStats.san, playerStats.mindset, exam);
                const key = `${week}:${exam.id}`;
                if (attendance === "attend") return null;
                const excused = healthExamExcuses.includes(key);
                return <div className="health-exam-plan" key={exam.id}><span>{exam.title}</span>
                  {attendance === "unable" ? <small>本场无法到场</small> : <button type="button" aria-pressed={excused}
                    onClick={() => setHealthExamExcuses((current) => excused ? current.filter((entry) => entry !== key) : [...current, key])}>
                    {excused ? "已请假 · 改为参加" : "为本场请假"}</button>}
                </div>;
              })}
              {!regularSchoolOnly && <section className="calendar-question-mode" aria-label="真实题目模式">
                <h3>真实题目模式</h3>
                <div>
                  <button aria-label="真实题目" aria-pressed={realQuestionMode} onClick={() => setRealQuestionMode((current) => !current)}>{realQuestionMode ? "已开启" : "未开启"}</button>
                  <button onClick={() => setMistakeBookOpen(true)}>错题本 {Object.keys(mistakeBook).length}</button>
                  <button aria-expanded={questionHelpOpen} aria-controls="real-question-help" onClick={() => setQuestionHelpOpen((open) => !open)}>说明</button>
                </div>
                <p id="real-question-help" hidden={!questionHelpOpen}>联赛全真模拟、正式联赛和国赛理论会从四个模块各抽一题。合计权重最高 2.5%，放弃不参与加权。</p>
              </section>}
            </section>
            <section className="schedule-panel planner-week-plan" id="weekly-plan-overview" aria-labelledby="weekly-plan-title" tabIndex={-1}>
              <div className="schedule-heading">
                <h2 id="weekly-plan-title">周计划</h2>
                {schedule.length > 0 && <button className="clear-button" onClick={() => setSchedule([])}>清空</button>}
              </div>
              <div className="planner-plan-progress">
                <div><strong>{usedTime} / {totalFreePoints} 点</strong><span>{remainingTime === 0 ? "已排满" : "自主时间"}</span></div>
                <progress value={totalFreePoints === 0 ? 1 : usedTime} max={totalFreePoints || 1} aria-label="本周自主时间已安排"
                  aria-valuetext={`已安排 ${usedTime} 点，共 ${totalFreePoints} 点`} />
              </div>
              {regularSchoolOnly && (schedule.length === 0 && previousPlan
                ? <button className="regular-repeat" onClick={() => setSchedule(previousPlan)}>沿用上周安排</button>
                : schedule.length > 0 && !planBlock &&
                  <div className="regular-run-actions">
                    <button className="regular-repeat" onClick={() => startPlan("maintain")}>维持当前计划</button>
                    <button className="regular-repeat" aria-label="按计划推进至下一事件" onClick={() => startPlan()}>到下一事件停</button>
                  </div>)}
              {weeklyChallenge.tide !== 1 && <small>{weeklyChallenge.tide > 1 ? "涨潮 · 顺风" : "落潮 · 逆风"}</small>}
              {weeklyChallenge.focus > 0 && <small>本周专攻 · 模块 {weeklyChallenge.focus}</small>}
              {reservedTime && (
                <details className="subject-practice">
                  <summary>和{relationshipName(reservedTime[0])} · {chosenTime ? waysToSpend[chosenTime] : "聊一会儿"}（已留 1 点）</summary>
                  <div>
                    {(Object.keys(waysToSpend) as TimeTogether[]).filter(key =>
                      key !== "sorry" || reservedTime[1].conflict >= 1 || chosenTime === key).map(key => (
                      <button type="button" key={key} aria-pressed={chosenTime === key} onClick={() => {
                        const id = reservedTime[0];
                        setRivalRelationships(current => ({ ...current, [id]: { ...current[id],
                          plannedTime: key === chosenTime ? undefined : { week, choice: key } } }));
                      }}>{chosenTime === key ? "✓ " : ""}{waysToSpend[key]}</button>
                    ))}
                  </div>
                </details>
              )}
              <details className="planner-plan-details">
                <summary>安排明细</summary>
                <div className="fixed-actions">
                  <p>固定安排</p>
                  {fixedThisWeek.map((item) => (
                    <details key={item.title}>
                      <summary><span>{item.title}</span><strong>{item.cost} 点</strong></summary>
                      <small>
                        {effectPreview(item.effects)}
                        {item.bookEffect?.course
                          ? ` · ${
                              textbooks.find(
                                (book) => book.id === item.bookEffect?.bookId,
                              )?.shortTitle ?? "指定教材"
                            }课程进度+${formatNumber(item.bookEffect.course)}%`
                          : ""}
                        {item.bookEffect?.practice
                          ? ` · 刷题+${formatNumber(item.bookEffect.practice)}轮`
                          : ""}
                        {item.coachBonus
                          ? ` · 跟随教练效率×${formatNumber(item.coachBonus)}`
                          : ""}
                      </small>
                    </details>
                  ))}
                  {!reservedTime && relationshipTimeCost > 0 && activePartnerEntry && (
                    <div><span>与{relationshipName(activePartnerEntry[0])}相处</span><strong>{relationshipTimeCost} 点</strong></div>
                  )}
                  {requiredConsultation && <div><span>心理咨询 · {requiredConsultation.by === "family" ? "家长安排" : requiredConsultation.by === "school" ? "学校安排" : "已预约"}</span>
                    <strong>{requiredConsultation.points} 点自主时间{requiredConsultation.classTime > 0 ? ` · 请假 ${requiredConsultation.classTime} 点` : ""}</strong></div>}
                  {fixedThisWeek.length === 0 && !requiredConsultation && relationshipTimeCost === 0 && <small>本周无固定安排</small>}
                </div>
                <div className="schedule-list">
                  <p className="planner-overview-label">自主安排</p>
                  {schedule.length === 0 ? <p className="empty-schedule">尚未添加行动</p> : (
                    schedule.map((action, index) => (
                      <div className="schedule-item" key={`${action.id}-${index}`}>
                        <strong>{action.title}</strong>
                        <small>{action.cost} 点</small>
                      </div>
                    ))
                  )}
                </div>
              </details>
              {(weeklyBonusPoints > 0 || weeklyStudyBoost > 0 || drinkReserved || quietWeeks > 0) && (
                <small className="weekly-item-bonus">
                  {[weeklyBonusPoints > 0 && "额外行动 +" + weeklyBonusPoints,
                    quietWeeks > 0 && "耳塞余 " + quietWeeks + " 周",
                    weeklyStudyBoost > 0 && "学习效率 +" + (weeklyStudyBoost * 100).toFixed(0) + "%",
                    drinkReserved && (drinkSaving ? "蓝罐 · 预计省 " + formatNumber(drinkSaving) + " SAN" : "蓝罐 · 暂不消耗")]
                    .filter(Boolean).join(" · ")}
                </small>
              )}
              <div className="schedule-total">
                <button className="primary-button" onClick={settleWeek} disabled={!canSettleWeek}>结算本周</button>
              </div>
            </section>
          </div>
          {playerStats && (
            <section className="planner-status-summary" aria-label="常用状态">
              <dl>
                <div><dt>SAN</dt><dd>{formatNumber(playerStats.san)}<small>效率 {(sanEfficiency(playerStats.san, playerStats.mental) * 100).toFixed(0)}%</small></dd></div>
                <div><dt>心态</dt><dd>{formatNumber(playerStats.mindset)}</dd></div>
                <div><dt>零花钱</dt><dd>¥{formatNumber(playerStats.pocketMoney)}</dd></div>
              </dl>
              <button type="button" aria-haspopup="dialog" aria-controls="detailed-status" onClick={() => {
                setRelationshipNotice(null);
                detailedStatusRef.current?.showModal();
              }}>展开详细状态</button>
            </section>
          )}
        </section>

        {saveDialog}
        {achievementUi(false)}
        {keepsakeUi(false)}
        {rewardNotices()}
        {playerStats && (
          <dialog id="detailed-status" className="detailed-status-dialog" ref={detailedStatusRef} aria-labelledby="detailed-status-title">
            <header className="detailed-status-header">
              <h2 id="detailed-status-title">详细状态</h2>
              <button type="button" onClick={() => detailedStatusRef.current?.close()} aria-label="关闭详细状态">×</button>
            </header>
            <div className="detailed-status-content">
              {storyImpressions(storyTags).length > 0 && <p className="story-impressions">
                {storyImpressions(storyTags).map(label => <span key={label}>{label}</span>)}
              </p>}
              <div
                className={`efficiency-meter ${playerStats.san < 45 ? "danger" : ""}`}
              >
                <span>当前SAN学习效率</span>
                <strong>{(sanEfficiency(playerStats.san, playerStats.mental) * 100).toFixed(0)}%</strong>
                <small>
                  {playerStats.san < 45
                    ? "注意力容易中断，减少连续加练有助于恢复"
                    : "日常作息也会恢复状态，冲刺后留出缓冲时间"}
                </small>
                <small>
                  当前压力消耗倍率 ×
                  {formatNumber(mindsetSanCostMultiplier(playerStats.mindset, playerStats.mental))}
                </small>
              </div>
                <div className="status-section">
                  <p>竞赛能力 · 各模块教材掌握度加权</p>
                  <div className="status-abilities">
                    <CompetitionRadar abilities={abilityValues} />
                    <div className="status-ability-values">
                      {abilityValues.map(({ label, value }) => (
                        <PlannerStat key={label} label={label} value={value ?? 0} locked={value === null} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="status-section compact">
                  <p>个人状态</p>
                  <div className="inner-voice">{innerVoice(character(seed, playerStats.temperament), playerStats.examMemory)}</div>
                  <StatusNumber label="SAN" value={playerStats.san} />
                  <StatusNumber label="心态" value={playerStats.mindset} />
                  <StatusNumber label="心理韧性" value={normalizeMentalDevelopment(playerStats.mental, playerStats.mindset).resilience} />
                  <StatusNumber label="社交" value={playerStats.social} />
                  <div className="regular-unlock-card">
                    <span>常规积累</span>
                    <strong>
                      {formatNumber(playerStats.academics)} /{" "}
                      {formatNumber(regularUnlockedScore(week))}
                    </strong>
                    <i>
                      <b
                        style={{
                          width: `${Math.min(
                            100,
                            regularCoverage(playerStats, week) * 100,
                          )}%`,
                        }}
                      />
                    </i>
                    <small>
                      高考趋势 {formatNumber(projectedGaokaoScore(playerStats, week))} /
                      750 · 当前阶段掌握{" "}
                      {formatNumber(regularCoverage(playerStats, week) * 100)}%
                    </small>
                  </div>
                  <StatusNumber label="教练好感" value={playerStats.coachFavor} />
                  <StatusNumber label="同学好感" value={playerStats.peerFavor} />
                  {!regularSchoolOnly && <StatusNumber label="竞赛支持" value={playerStats.familySupport} />}
                  <StatusNumber label="亲子关系" value={playerStats.familyBond} />
                  {activePartnerEntry && (
                    <div className="close-relationship-status partner">
                      <span>恋人 · {relationshipName(activePartnerEntry[0])}</span>
                      <strong>好感 {formatNumber(activePartnerEntry[1].bond)}</strong>
                      <small>
                        信任 {formatNumber(activePartnerEntry[1].trust)} · {partnerUnavailable ? "这周没能碰上" : "约好相处时留1点"} ·
                        当前学习效率影响{" "}
                        {formatNumber(relationshipLearningBoost(rivalRelationships) * 100)}%
                      </small>
                      <button className="relationship-breakup-button" onClick={() => {
                        const result = breakupRelationship(activePartnerEntry[1], "painful", week);
                        setRivalRelationships((current) => ({ ...current, [activePartnerEntry[0]]: result.relation }));
                        setPlayerStats((current) => current ? applyEffects(current, { san: result.san, mindset: result.mindset }) : current);
                        setStoryTags((current) => [...new Set([...current, "关系:分手", `关系:${activePartnerEntry[0]}:${result.peaceful ? "和平分手" : "主动分手"}`])]);
                        setRelationshipNotice(result.peaceful ? "你们聊过最近没怎么联系的事，最后平静地说了分手。" : "你说出了分手。那句话说完，谈话停了一阵。" );
                      }}>提出分手<small>立即结束关系；无冷静期</small></button>
                    </div>
                  )}
                  {!activePartnerEntry && bestFriendEntry && (
                    <div className="close-relationship-status friend">
                      <span>挚友 · {relationshipName(bestFriendEntry[0])}</span>
                      <strong>亲近 {formatNumber(bestFriendEntry[1].bond)}</strong>
                      <small>信任 {formatNumber(bestFriendEntry[1].trust)} · 会参与退赛、考试与后日谈</small>
                    </div>
                  )}
                  <StatusNumber label="零花钱" value={playerStats.pocketMoney} money />
                  <StatusNumber label="在队人数" value={activeTeamSize} />
                  {relationshipNotice && (
                    <div className="allowance-feedback" role="status">
                      {relationshipNotice}
                    </div>
                  )}
                </div>
            </div>
          </dialog>
        )}

        <section className="planner-layout" data-mobile-panel={regularSchoolOnly ? "activities" : mobilePlannerPanel} data-mobile-category={activeMobileActionCategory}>
          {!regularSchoolOnly && <nav id="mobile-planner-nav" className="mobile-planner-nav" aria-label="本周安排分区">
            {([ ["books", "教材"], ["activities", "其他行动"] ] as const).map(([panel, label]) => (
              <button key={panel} aria-pressed={mobilePlannerPanel === panel} onClick={() => showMobilePlannerPanel(panel)}>{label}</button>
            ))}
          </nav>}

          <section className="planner-main">
            <div className="planner-heading"><h1>安排这一周</h1></div>
            {playerStats && playerStats.san > 0 && playerStats.san <= 8 && <p className="section-note" role="status">{blockedPlan ? "这周不能继续加练。清空原计划，再安排休息。" : "这周的课外学习先停下来，可以排休息或见朋友。"}</p>}

            <nav className="mobile-action-categories" aria-label="其他行动分类">
              {[ ["study", "专项"], ["regular", "常规"], ["relationship", "人际"], ["recovery", "恢复"], ...(playerStats?.experimentUnlocked ? [["experiment", "实验"]] : []) ]
                .filter(([category]) => !regularSchoolOnly || !["study", "experiment"].includes(category))
                .filter(([category]) => !hideClassContacts || category !== "relationship")
                .filter(([category]) => !(weekPhase.isTraining && category === "regular"))
                .map(([category, label]) => <button key={category} aria-pressed={activeMobileActionCategory === category} onClick={() => setMobileActionCategory(category)}>{label}</button>)}
            </nav>

            {mistakeBookOpen && <div className="mistake-book-backdrop"><section className="mistake-book-modal" role="dialog" aria-modal="true"><header><div><p className="kicker">MISTAKE BOOK</p><h2>真实题目错题本</h2></div><button onClick={() => setMistakeBookOpen(false)}>×</button></header><div>{Object.values(mistakeBook).map((record) => { const question = reviewedQuestionBank.find((item) => item.id === record.questionId); return question ? <article key={record.questionId}><strong>{question.year} 年第 {question.number} 题 · {specialtyLabels[question.module]}</strong><p>{question.prompt}</p><small>累计错误 {record.attempts} 次 · 最佳重合 {record.bestMatches}/4</small></article> : null; })}{!Object.keys(mistakeBook).length && <p>还没有记录错题。</p>}</div></section></div>}

            {!regularSchoolOnly && <section className="book-section">
              <div className="module-selector">
                {(
                  [
                    ["module1", "第一模块", "生化 · 分子 · 细胞 · 生信"],
                    ["module2", "第二模块", "植物 · 动物 · 生理"],
                    ["module3", "第三模块", "行为 · 生态"],
                    ["module4", "第四模块", "遗传 · 进化"],
                  ] as Array<[Textbook["module"], string, string]>
                ).map(([moduleKey, moduleLabel, disciplines]) => {
                  const moduleBooks = textbooks.filter(
                    (book) => book.module === moduleKey,
                  );
                  return (
                    <button
                      key={moduleKey}
                      className={selectedModule === moduleKey ? "selected" : ""}
                      aria-pressed={selectedModule === moduleKey}
                      onClick={() => {
                        setSelectedModule(moduleKey);
                        setSelectedBookId(moduleBooks[0].id);
                      }}
                    >
                      <span>{moduleLabel}</span>
                      <small>{disciplines}</small>
                    </button>
                  );
                })}
              </div>
              <div className="book-grid" key={selectedModule}>
                {textbooks
                  .filter((book) => book.module === selectedModule)
                  .map((book) => {
                  const state = playerStats?.bookStudy[book.id];
                  const progress = state ? effectiveBookProgress(state) : 0;
                  return (
                    <button
                      key={book.id}
                      className={`book-card ${book.id === selectedBook.id ? "selected" : ""}`}
                      aria-pressed={book.id === selectedBook.id}
                      onClick={() => setSelectedBookId(book.id)}
                    >
                      <strong>{book.title}</strong>
                      <small>
                        难度 {"●".repeat(book.difficulty)}
                        {"○".repeat(5 - book.difficulty)}
                      </small>
                      <div>
                        <i style={{ width: `${progress}%` }} />
                      </div>
                      <em>
                        有效 {formatNumber(progress)}%
                      </em>
                    </button>
                  );
                })}
              </div>

              <div className="selected-book">
                <div>
                  <h2>学习方式</h2>
                  <p>{selectedBook.description}</p>
                  {playerStats && (
                    <div className="book-progress-detail">
                      <span>
                        课程进度{" "}
                        <strong>
                          {formatNumber(playerStats.bookStudy[selectedBook.id].course)}%
                        </strong>
                      </span>
                      <span>
                        笔记{" "}
                        <strong>
                          {formatNumber(playerStats.bookStudy[selectedBook.id].notes)}%
                        </strong>
                      </span>
                      <span>
                        刷题{" "}
                        <strong>
                          {formatNumber(playerStats.bookStudy[selectedBook.id].practice)} 轮
                        </strong>
                      </span>
                      <span>
                        保持率{" "}
                        <strong>
                          {formatNumber(playerStats.bookStudy[selectedBook.id].retention)}%
                        </strong>
                      </span>
                    </div>
                  )}
                </div>
                <div className="book-methods">
                  {(["lecture", "notes", "review-notes", "practice"] as const).map((mode) => {
                    const action = makeBookAction(selectedBook, mode);
                    const state = playerStats?.bookStudy[selectedBook.id];
                    const scheduledLectureSessions = schedule.reduce(
                      (total, scheduledAction) =>
                        total +
                        (scheduledAction.bookEffect?.bookId === selectedBook.id
                          ? (scheduledAction.bookEffect.lectureSession ?? 0)
                          : 0),
                      0,
                    );
                    const lectureExhausted =
                      !state ||
                      state.lectureSessions + scheduledLectureSessions >=
                        selectedBook.maxLectureSessions;
                    const notesComplete = !state || state.notes >= 100;
                    const reviewLocked = !state || state.notes < 25;
                    const practiceLocked =
                      !state ||
                      (state.course < 30 &&
                        state.notes < 30 &&
                        effectiveBookProgress(state) < 18);
                    const loanRequired = requiresLoan(action, weeklyChallenge.blockedModules);
                    const locked = loanRequired ||
                      (mode === "lecture" && lectureExhausted) ||
                      (mode === "notes" && notesComplete) ||
                      (mode === "review-notes" && reviewLocked) ||
                      (mode === "practice" && practiceLocked);
                    const methodLabel =
                      mode === "lecture"
                        ? "看课"
                        : mode === "notes"
                          ? "抄笔记"
                          : mode === "review-notes"
                            ? "看笔记"
                            : "刷题";
                    const methodNote = mode === "lecture"
                      ? `次数 ${Math.trunc(state?.lectureSessions ?? 0) + scheduledLectureSessions}/${selectedBook.maxLectureSessions}`
                      : mode === "notes" && state && notesComplete
                        ? "笔记已记满"
                        : mode === "review-notes" && reviewLocked
                          ? "笔记 25% 后解锁"
                          : mode === "practice" && practiceLocked
                            ? "看课或笔记达到门槛后解锁"
                            : undefined;
                    return (
                      <StudyMethodCard
                        key={mode}
                        action={action}
                        label={methodLabel}
                        note={loanRequired ? "这本书下周归还" : methodNote}
                        onSelect={() => addAction(action)}
                        disabled={remainingTime < action.cost || locked || exhaustionBlocks(action)}
                      />
                    );
                  })}
                </div>
              </div>
            </section>}

            {!regularSchoolOnly && <section className="action-group supplementary-library">
              <h2>扩充书目<small>（不计入总掌握，只对部分考试模块加权）</small></h2>
              {lockedSupplementaryCount > 0 && <p className="supplementary-locked-count">本模块有 {lockedSupplementaryCount} 本尚未解锁</p>}
              {unlockedSupplementaryBooks.length > 0 && (
                <div className="book-grid" key={selectedModule}>
                  {unlockedSupplementaryBooks.map((book) => {
                    const state = playerStats?.supplementaryBookStudy[book.id];
                    const progress = effectiveSupplementaryMastery(state);
                    const selected = selectedSupplementaryBook?.id === book.id;
                    return (
                      <button key={book.id} className={`book-card supplementary ${selected ? "selected" : ""}`}
                        aria-pressed={selected} onClick={() => setSelectedSupplementaryBookId(book.id)}>
                        <strong>{book.title}</strong>
                        <div><i style={{ width: `${progress}%` }} /></div>
                        <em>有效 {formatNumber(progress)}%</em>
                      </button>
                    );
                  })}
                </div>
              )}
              {selectedSupplementaryBook && (
                <div className="selected-book supplementary-selected">
                  <div><h2>扩充书学习方式</h2><p>{selectedSupplementaryBook.description}</p></div>
                  <div className="book-methods">
                    {(["browse", "research"] as const).map((mode) => {
                      const action = makeSupplementaryBookAction(selectedSupplementaryBook.id, mode);
                      return <StudyMethodCard key={mode} action={action}
                        label={mode === "browse" ? "简单浏览" : "深入研究"}
                        onSelect={() => addAction(action)} disabled={remainingTime < action.cost || exhaustionBlocks(action)} />;
                    })}
                  </div>
                </div>
              )}
            </section>}

            {!regularSchoolOnly && playerStats?.experimentUnlocked && (
              <section className="action-group experiment-actions" data-mobile-category="experiment">
                <h2>分模块实验训练</h2>
                <p className="section-note">
                  对应模块的理论越扎实，实验提升越快。练实验也能巩固教材内容。
                </p>
                <div className="action-grid">
                  {(
                    [
                      "module1",
                      "module2",
                      "module3",
                      "module4",
                    ] as const
                  ).map((module) => {
                    const action = makeExperimentAction(module);
                    return (
                      <StudyMethodCard
                        key={action.id}
                        action={action}
                        note={`当前专项 ${formatNumber(playerStats.experimentModules[module] ?? 0)}`}
                        onSelect={() => addAction(action)}
                        disabled={action.cost > remainingTime || exhaustionBlocks(action)}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            <div className="action-groups secondary-actions">
              {[
                ["study", "专项练习"],
                ["regular", "额外常规学习"],
                ["relationship", "人际关系"],
                ["recovery", "恢复与摸鱼"],
              ].filter(([category]) => (!regularSchoolOnly || category !== "study") &&
                (!hideClassContacts || category !== "relationship")).map(([category, label]) => (
                <section className="action-group" key={category} data-mobile-category={category}>
                  <h2>{label}</h2>
                  {regularSchoolOnly && category === "regular" && (
                    <details className="subject-practice">
                      <summary>分科补弱 · 1 点行动　SAN −1</summary>
                      <div>
                        {subjectActions.map(action => {
                          const subject = action.title.slice(0, 2);
                          const last = lastSchoolScores?.[subject];
                          return <button key={action.id} disabled={action.cost > remainingTime || exhaustionBlocks(action)}
                            onClick={() => addAction(action)}>
                            <strong>{action.title}</strong>
                            {last !== undefined && <small>上次 {last} / {["语文", "数学", "英语"].includes(subject) ? 150 : 100}</small>}
                          </button>;
                        })}
                      </div>
                    </details>
                  )}
                  <div className="action-grid">
                    {(mayBookConsultation ? [...availableActions, consultationAction] : availableActions)
                      .filter((action) => !regularSchoolOnly || regularActionAllowed(action))
                      .concat(regularSchoolOnly ? returnActions : [])
                      .filter(
                        (action) =>
                          action.category === category &&
                          !(weekPhase.isTraining && action.category === "regular"),
                      )
                      .map((action) => {
                        const slack = action.id === "slack-off"
                          ? slackProjection(playerStats, schedule.filter((item) => item.id === "slack-off").length)
                          : undefined;
                        const displayedAction = slack
                          ? { ...action, cost: slack.cost, effects: { san: slack.san, mindset: slack.mindset } }
                          : withFamilyPreview(action);
                        const cannotAfford =
                          (action.effects.pocketMoney ?? 0) < 0 &&
                          (playerStats?.pocketMoney ?? 0) +
                            (action.effects.pocketMoney ?? 0) <
                            0;
                        return (
                          <StudyMethodCard
                            key={action.id}
                            action={displayedAction}
                            note={slack ? "刷视频、闲聊或发呆。" : action.description}
                            onSelect={() => addAction(action)}
                            disabled={displayedAction.cost > remainingTime || cannotAfford || exhaustionBlocks(displayedAction) ||
                              ["family-time", "psychology-consultation", badmintonAction.id].includes(displayedAction.id) && schedule.some((item) => item.id === displayedAction.id)}
                          />
                        );
                      })}
                  </div>
                </section>
              ))}
            </div>
          </section>

        </section>
        {playerStats && (
          <footer className="planner-footer" aria-label="其他生涯操作">
            <div className="planner-footer-actions">
              <button
                className="allowance-button"
                onClick={() => {
                  setAllowanceRequestOpen(true);
                  setAllowanceChoice(null);
                }}
              >
                <span>问父母要点钱</span>
                {allowanceLevel && (
                  <small className="allowance-outlook">
                    当前亲子关系 {formatNumber(playerStats.familyBond)}
                    <strong data-tone={allowanceLevel.tone}>成功率{allowanceLevel.label}</strong>
                    <span>（¥{typicalAllowance.amount} 档）</span>
                  </small>
                )}
              </button>
              {!regularSchoolOnly && <button
                className="retirement-button"
                disabled={week < retirementCooldownUntil}
                onClick={() => {
                  setRetirementFlow({
                    stage: retirementStageFor(
                      week,
                      storyTags,
                      announcedNationals,
                    ),
                    step: 0,
                    initiatedBy: "self",
                  });
                  setRetirementChoice(null);
                }}
              >
                {week < retirementCooldownUntil
                  ? `退赛冷静期（第${retirementCooldownUntil}周后）`
                  : "提出退赛"}
              </button>}
            </div>
          </footer>
        )}
        <div className="mobile-planner-dock" aria-label="本周计划快捷操作">
          <button className="mobile-plan-open" onClick={() => {
            const plan = document.getElementById("weekly-plan-overview");
            plan?.focus({ preventScroll: true });
            plan?.scrollIntoView({ block: "start" });
          }}>查看计划</button>
          <button className="primary-button" onClick={settleWeek} disabled={!canSettleWeek}>进入下一周</button>
        </div>
      </main>
    );
  }

  return (
    <main className={campusArt ? "shell school-cover" : "shell"}>
      <header className="topbar">
        {campusArt && <CampusArt scene={campus} />}
        <div className="origin-brand-credit">
          <button className="brand-button">生竞人生</button>
          <span className="origin-byline" lang="en">by Faustian</span>
          <span>感谢生竞幻想乡群友共创</span>
        </div>
        <div className="steps" aria-label="开局进度">
          <span className="step active">01 起点</span>
          <span className="step">02 档案</span>
          <span className="step">03 第一周</span>
        </div>
        <div className="save-controls origin-save">
          {visualSettings}
          <button onClick={() => loadGame(true)} disabled={!hasSave}>
            {hasSave ? "继续最近进度" : "暂无存档"}
          </button>
          <button
            onClick={() => {
              refreshSaveSlots();
              setSaveManagerOpen(true);
            }}
            disabled={!hasSave}
          >
            存档柜
          </button>
          {archiveLauncher()}
          {achievementLauncher()}
          <a
            className="origin-feedback-link"
            href="https://github.com/f45656193-cmyk/Faust-Huang/issues/new"
            target="_blank"
            rel="noopener noreferrer"
          >
            Bug 反馈与建议
          </a>
          {saveNotice && <small>{saveNotice}</small>}
        </div>
        <span className="version">HUMANITY BUILD · {currentGameVersion}</span>
      </header>
      {saveDialog}
      {achievementUi(false)}
      {keepsakeUi(false)}
      {rewardNotices()}

      <section className="origin-layout">
        <div className="origin-intro">
          <p className="kicker">高一 · 暑假</p>
          <h1>选择你的起点</h1>

          <div className="identity-form">
            <label htmlFor="player-name">你的名字</label>
            <input
              id="player-name"
              value={name}
              maxLength={12}
              onChange={(event) => setName(event.target.value)}
              placeholder="输入姓名"
            />
          </div>

          <div className="gender-selector origin-gender-selector" aria-label="选择主角性别">
            <span>主角性别</span>
            <div>
              <button
                type="button"
                aria-pressed={playerGender === "female"}
                className={playerGender === "female" ? "selected" : ""}
                onClick={() => setPlayerGender("female")}
              >
                女生
              </button>
              <button
                type="button"
                aria-pressed={playerGender === "male"}
                className={playerGender === "male" ? "selected" : ""}
                onClick={() => setPlayerGender("male")}
              >
                男生
              </button>
            </div>
            <small>影响可以发展朦胧好感与恋爱的人物；挚友线不受限制。</small>
          </div>
        </div>

        <div className="origin-list" role="listbox" aria-label="选择人物出身">
          {origins.map((origin) => {
            const active = origin.id === selected.id;
            return (
              <button
                key={origin.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`origin-row ${active ? "active" : ""}`}
                onClick={() => setSelectedId(origin.id)}
              >
                <span className="origin-number">{origin.number}</span>
                <span className="origin-name">
                  <strong>{originTitle(origin, playerGender)}</strong>
                  <small>{origin.subtitle}</small>
                </span>
                <span className="origin-arrow">{active ? "●" : "○"}</span>
              </button>
            );
          })}
        </div>

        <aside className="origin-detail">
          <div className="detail-topline">
            <span>当前选择</span>
            <span>{selected.number} / 05</span>
          </div>
          <h2>{originTitle(selected, playerGender)}</h2>
          <p className="detail-subtitle">{selected.subtitle}</p>
          {campusArt && <OriginPortrait id={selected.id} gender={playerGender} />}
          <p className="detail-story">{selected.story}</p>

          <div className="tradeoff good">
            <span>优势</span>
            <p>{selected.upside}</p>
          </div>
          <div className="tradeoff risk">
            <span>代价</span>
            <p>{selected.cost}</p>
          </div>

          <div className="compact-stats">
            <CompactStat name="竞赛支持" value={selected.stats.familySupport} />
            <CompactStat name="学校支持" value={selected.stats.schoolSupport} />
            <CompactStat name="中考基础指数" value={selected.stats.academics} />
            <CompactStat name="SAN" value={selected.stats.san} />
          </div>

          <details className="trait-draft">
            <summary>开局词条 <span>{selectedTraits.length ? `已选 ${selectedTraits.length} 条` : "未选择"}</span></summary>
            <div className="trait-pool">
              {traitOptions.map(t => (
                <button key={t.id} type="button" aria-pressed={selectedTraits.includes(t.id)}
                  title={t.description} onClick={() => setSelectedTraits(current => current.includes(t.id)
                    ? current.filter(id => id !== t.id) : [...current, t.id])}>{t.title}</button>
              ))}
            </div>
            {traitOptions.filter(t => selectedTraits.includes(t.id)).map(t =>
              <p key={t.id}><b>{t.title}</b>　{t.id === "focus" && selectedTraits.includes("tide")
                ? "先学的模块进度更快。顺风时专攻更快，逆风时换科更慢。" : t.description}</p>)}
            <div className="trait-draw">
              <button type="button" onClick={() => setSelectedTraits(drawTraits(makeSeed()))}>抽一组</button>
              <button type="button" disabled={!selectedTraits.length} onClick={() => setSelectedTraits([])}>清空</button>
            </div>
          </details>
          <div className="seed-box">
            <div>
              <label htmlFor="seed">世界种子</label>
              <p>决定学校细节、对手行情和省队名额</p>
            </div>
            <input
              id="seed"
              value={seed}
              onChange={(event) => setSeed(event.target.value.toUpperCase())}
              placeholder="输入或随机生成"
              maxLength={24}
            />
          </div>

          <div className="detail-actions">
            <button className="dice-button" onClick={randomize} aria-label="随机起点与种子">
              ↻ 随机人生
            </button>
            <button
              className="primary-button"
              onClick={() => setScreen("profile")}
              disabled={!name.trim() || !seed.trim()}
            >
              生成档案 <span>→</span>
            </button>
          </div>
        </aside>
      </section>

      <section className="developer-home-tools">
        <div className="developer-changelog-panel">
          <div className="section-heading"><div><p className="kicker">DEVELOPER CHANGELOG</p><h2>开发者更新日志</h2></div></div>
          <div className="changelog-list">{developerChangelog.map((entry) => <article key={entry.version}><header><strong>v{entry.version} · {entry.title}</strong><time>{entry.date}</time></header><ul>{entry.items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}</div>
        </div>
      </section>

      <footer className="site-note">
        <span>所有公开机构、学校与人物均为虚构组合</span>
        <span>一周共 10 点；固定安排会占用其中一部分</span>
      </footer>
    </main>
  );
}

function DeskStory({ entry }: { entry: TreasureMemory }) {
  const impressions = storyImpressions(entry.effects.tags ?? []);
  return <div className="desk-story">
    <TreasureIcon item={entry.item} size={68} />
    <h3>{entry.title}</h3>
    <p>{entry.result}</p>
    {impressions.length > 0 && <p className="story-impressions">{impressions.map(label => <span key={label}>{label}</span>)}</p>}
    {effectPreview(entry.effects) && <small>{effectPreview(entry.effects)}</small>}
  </div>;
}

function RivalsPage({
  contact,
  stats,
  week,
  seed,
  remainingTime,
  storyTags,
  schoolName,
  relationships,
  memories,
  retiredRivalIds,
  retiredRivalWeeks,
  provincialAttempts,
  nationalAttempts,
  onStudy,
  onBack,
}: {
  stats: PlayerStats;
  week: number;
  seed: string;
  remainingTime: number;
  storyTags: string[];
  schoolName: string;
  relationships: Record<string, RivalRelationship>;
  memories: readonly NarrativeMemory[];
  retiredRivalIds: string[];
  retiredRivalWeeks: Record<string, number>;
  provincialAttempts: ProvincialAttempt[];
  nationalAttempts: NationalAttempt[];
  onStudy: (rival: Rival, personalContact: boolean) => void;
  contact?: ContactWindow;
  onBack: () => void;
}) {
  const rivals = rivalsForSeed(seed);
  const regularSchoolOnly = regularReturnWeek(storyTags) !== undefined;
  const hasPersonalContact = (rival: Rival) => personallyKnownRival(rival, { relationships, storyTags });
  const officialFields = [...provincialAttempts]
    .filter(attempt => typeof attempt.finalRank === "number")
    .sort((a, b) => b.attemptNumber - a.attemptNumber)
    .map(attempt => ({ attempt, byId: new Map(rankedNamedProvincialResults(attempt).map(row => [row.rivalId, row])) }));
  const scopeAvailable = (scope: Rival["scope"]) => {
    if (rivals.some((rival) => rival.scope === scope && hasPersonalContact(rival))) return true;
    if (scope === "school-peer") return true;
    if (scope === "school-other") return week >= 12;
    if (scope === "province")
      return week >= 18 && (stats.social >= 50 || storyTags.includes("进入省内选手群"));
    return week >= 82;
  };
  const knownCount = rivals.filter(
    (rival) =>
      hasPersonalContact(rival) ||
      (scopeAvailable(rival.scope) && week >= rival.revealWeek && stats.social >= rival.revealSocial),
  ).length;
  const groups: Array<{
    scope: Rival["scope"];
    title: string;
    lockedText: string;
  }> = [
    {
      scope: "school-peer",
      title: "本校 · 同届",
      lockedText: "",
    },
    {
      scope: "school-other",
      title: "本校 · 学长学姐与学弟学妹",
      lockedText: "进入高一竞赛队日常后解锁",
    },
    {
      scope: "province",
      title: "本省 · 外校选手",
      lockedText: "第18周后，且社交达到50或进入省内选手群",
    },
    {
      scope: "national",
      title: "全国 · 外省选手",
      lockedText: "可以先在线上认识，也可能在赛场见到",
    },
  ];

  return (
    <section className="rivals-page">
      <div className="rivals-heading">
        <h1>竞争对手</h1>
        <div className="rival-summary">
          <span>已了解 <strong>{knownCount} / {rivals.length}</strong></span>
          <small>社交 {formatNumber(stats.social)} · 同学好感 {formatNumber(stats.peerFavor)}</small>
        </div>
        <p className="social-unlock-note">社交越高，越了解对手。</p>
      </div>

      {groups.map((group) => {
        const available = scopeAvailable(group.scope);
        const groupRivals = rivals.filter((rival) => rival.scope === group.scope);
        return (
          <section className="rival-tier" key={group.scope}>
            <div className="rival-tier-heading">
              <h2>{group.title}</h2>
            </div>
            {!available ? (
              <div className="rival-tier-locked">
                <strong>名单尚未进入你的视野</strong>
                <span>{group.lockedText}</span>
              </div>
            ) : (
              <div className="rival-grid">
                {groupRivals.map((rival) => {
                  const identity = seededRivalIdentity(rival, seed);
                  const personalContact = hasPersonalContact(rival);
                  const career = rivalCareer(rival, seed, week, identity.personalityKey,
                    provincialAttempts.find(a => a.attemptNumber === 1), retiredRivalWeeks[rival.id]);
                  const hasRetired = career?.retiredWeek !== undefined || retiredRivalIds.includes(rival.id);
                  const channel = contact?.channel(rival) ?? (rival.scope.startsWith("school-") ? "face" : "online");
                  const chatOnly = regularSchoolOnly || hasRetired || channel !== "face";
                  const needsContact = !personalContact && Boolean(externalRelationshipProfile(rival.id));
                  const appeared = personalContact || week >= rival.revealWeek;
                  const unlocked = personalContact || (appeared && stats.social >= rival.revealSocial);
                  const impressions = unlocked
                    ? revealedRivalImpressions(rival.id, identity.personalityKey, memories)
                    : [];
                  const strengthKnown = stats.social >= rival.revealSocial + 8;
                  const boundary = relationships[rival.id]?.friendshipBoundary;
                  const canStudy =
                    !boundary && channel !== "closed" && unlocked && !needsContact && (chatOnly ? lowSanAllowsAction(stats.san, "relationship") :
                      stats.peerFavor >= 18 && lowSanAllowsAction(stats.san, "study")) && remainingTime >= 1;
                  const snapshot = rivalSnapshot(
                    rival,
                    seed,
                    week,
                    career?.retiredWeek ?? retiredRivalWeeks[rival.id], career,
                  );
                  const relationship = normalizeRelationship(
                    relationships[rival.id],
                    seed,
                    rival.id,
                  );
                  const relationshipRoute = relationshipRouteLabel(relationship);
                  const latestNationalAttempt = [...nationalAttempts]
                    .sort((a, b) => b.attemptNumber - a.attemptNumber)
                    .find((attempt) => (attempt.namedResults ?? []).some((result) => result.rivalId === rival.id));
                  const latestNationalResult = latestNationalAttempt?.namedResults.find((result) => result.rivalId === rival.id);
                  const latestField = officialFields.find(field => field.byId.has(rival.id));
                  const latestProvincialAttempt = latestField?.attempt;
                  const latestProvincialResult = latestField?.byId.get(rival.id);
                  const showNationalResult = Boolean(latestNationalResult && latestNationalAttempt &&
                    (!latestProvincialAttempt || latestNationalAttempt.attemptNumber >= latestProvincialAttempt.attemptNumber));
                  return (
                    <article
                      className={`rival-card ${unlocked ? "" : "locked"} ${
                        hasRetired ? "retired-rival" : ""
                      }`}
                      key={rival.id}
                    >
                      <div className="rival-card-top">
                        <span>
                          {rival.gradeRelation} · {identity.gender === "female" ? "女" : "男"}
                        </span>
                        <em>
                          {hasRetired
                            ? "已退赛"
                            : specialtyLabels[rival.specialty]}
                        </em>
                      </div>
                      <h2>{appeared ? identity.name : "尚未入队"}</h2>
                      <p className="rival-school">
                        {rival.school === "本校" ? schoolName : rival.school}
                      </p>
                      {unlocked ? (
                        <>
                          <dl>
                            <div>
                              <dt>印象</dt>
                              <dd>
                                {identity.personality}
                                {impressions.slice(0, 2).map((impression) => (
                                  <p className="rival-impression" key={impression}>{impression}</p>
                                ))}
                                {impressions.length > 2 && (
                                  <details className="rival-impressions-more">
                                    <summary>更多印象</summary>
                                    {impressions.slice(2).map((impression) => (
                                      <p className="rival-impression" key={impression}>{impression}</p>
                                    ))}
                                  </details>
                                )}
                              </dd>
                            </div>
                            <div>
                              <dt>学习方式</dt>
                              <dd>{career?.summary ?? identity.studyStyle}</dd>
                            </div>
                            <div>
                              <dt>你们的关系</dt>
                              <dd>
                                {relationshipRoute}
                                {!boundary && relationship.meaningfulInteractions >= 2 &&
                                  availableSilence(relationship, week) >= 5 && " · 最近少联系"}
                              </dd>
                            </div>
                            <div>
                              <dt>能力情报</dt>
                              <dd>
                                {strengthKnown
                                  ? `${rival.hiddenStrength} · 综合实力估值 ${formatNumber(snapshot.level)} / 100（${rivalStrengthBand(snapshot.level)}）· ${snapshot.trendLabel}`
                                  : `还需 ${formatNumber(Math.max(0, rival.revealSocial + 8 - stats.social))} 点社交以确认`}
                              </dd>
                            </div>
                            {(latestNationalResult || latestProvincialResult) && (
                              <div>
                                <dt>最近正式成绩</dt>
                                <dd>
                                  {showNationalResult && latestNationalResult
                                    ? `第 ${latestNationalAttempt?.attemptNumber} 次国赛 · 理论第 ${latestNationalResult.theoryRank} · 最终第 ${latestNationalResult.finalRank} · ${latestNationalResult.medal}`
                                    : latestProvincialResult
                                      ? `第 ${latestProvincialAttempt?.attemptNumber} 次联赛 · ${formatCompetitionPoints(latestProvincialResult.score)}/${PROVINCIAL_MAX_SCORE} · 全省${latestProvincialResult.tied ? "并列" : ""}第 ${latestProvincialResult.rank} 名`
                                      : "—"}
                                </dd>
                              </div>
                            )}
                          </dl>
                          {!boundary && <button
                            className="rival-study-button"
                            disabled={!canStudy}
                            onClick={() =>
                              onStudy({
                                ...rival,
                                name: identity.name,
                                personality: identity.personality,
                                studyStyle: identity.studyStyle,
                              }, chatOnly)
                            }
                          >
                            {needsContact ? "还没留下联系方式" : channel === "closed"
                              ? contact?.online ? "这周作息错开了" : "这周没法联系" : chatOnly
                              ? remainingTime < 1 ? "本周已无时间" : `找${identity.name}聊会儿 · 1点`
                              : stats.san <= 0
                              ? "先休息，再约学习"
                              : stats.peerFavor < 18
                              ? "同学好感不足"
                              : remainingTime < 1
                                ? "本周已无时间"
                                : `约${identity.name}共同学习 · 1点`}
                          </button>}
                        </>
                      ) : (
                        <div className="rival-locked">
                          <strong>{appeared ? "情报不足" : "尚未出现"}</strong>
                          <span>
                            {appeared
                              ? `社交达到 ${formatNumber(rival.revealSocial)} 后解锁`
                              : `第 ${rival.revealWeek} 周后进入名单`}
                          </span>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      <button className="secondary-button rival-back" onClick={onBack}>
        ← 返回本周计划
      </button>
    </section>
  );
}

function effectPreview(effects: GameEffect) {
  const parts = effectLabels.map(([key, label]) => {
      const value = effects[key];
      if (typeof value !== "number" || value === 0) return null;
      return `${label}${value > 0 ? "+" : ""}${formatNumber(value)}`;
    })
    .filter(Boolean);
  return parts.join(" · ");
}

function StudyMethodCard({
  action, label = action.title, note, onSelect, disabled,
}: {
  action: WeeklyAction;
  label?: string;
  note?: string;
  onSelect: () => void;
  disabled: boolean;
}) {
  const san = action.effects.san ?? 0;
  const book = action.bookEffect;
  const extra = action.supplementaryBookEffect;
  const rewards: Array<[string, number | undefined, string]> = [
    ["课程进度", book?.course, "%"],
    ["笔记", book?.notes, "%"],
    ["刷题", book?.practice, "轮"],
    ["掌握", extra?.mastery, "%"],
    ["记忆", book?.retention ?? extra?.retention, "%"],
  ];
  for (const [key, name] of effectLabels) {
    const value = action.effects[key];
    if (typeof value === "number" && value !== 0 && (key !== "san" || value > 0)) {
      rewards.push([name, value, ""]);
    }
  }
  return (
    <button type="button" className="study-method-card" onClick={onSelect} disabled={disabled}>
      <span className="study-method-main">
        <span className="study-method-title">
          <strong>{label}</strong>
          {san < 0 && <span className="study-method-san">SAN {formatNumber(san)}</span>}
        </span>
        <span className="study-method-cost">{action.cost} 点行动</span>
        {note && <small>{note}</small>}
      </span>
      <span className="study-method-rewards">
        {rewards.map(([name, value, unit]) => value ? (
          <span key={name}><span>{name}</span> <strong data-change={value < 0 ? "loss" : "gain"}>{value > 0 ? "+" : ""}{formatNumber(value)}{unit}</strong></span>
        ) : null)}
      </span>
    </button>
  );
}

function PostCareerScreen({
  campusArt,
  visualSettings,
  collectionTools,
  notices,
  name,
  seed,
  state,
  input,
  onAdvance,
  onOpenSaves,
  onRestart,
}: {
  campusArt: boolean;
  visualSettings: ReactNode;
  collectionTools: ReactNode;
  notices: ReactNode;
  name: string;
  seed: string;
  state: PostCareerState;
  input: PostCareerInput;
  onAdvance: (choiceId: string) => void;
  onOpenSaves: () => void;
  onRestart: () => void;
}) {
  const [postOverrides] = useState(() => loadStoryTextOverrides());
  const scene = getPostScene(state, input, (event) => applyStoryTextOverride(event, postOverrides));
  const form = scene.form;
  // The next chapter reuses this screen. On a phone the old button can be
  // a full viewport below the new title, especially after entering the exam.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [state.stage, scene.title]);
  const subjects = Object.entries(state.subjects) as Array<
    [PostSubject, number]
  >;
  const isEnding = state.stage === "ending";
  const examScene = scene.illustration;
  const routeLabel =
    state.applicationRoute === "recommendation"
      ? "保送"
      : state.applicationRoute === "exceptional"
        ? "竞赛破格"
        : state.applicationRoute === "ordinary-strong"
          ? "普通强基"
          : state.applicationRoute === "regular"
            ? "普通高考"
            : "尚未选择";
  const chapterStage = ["crisis", "withdrawal"].includes(state.stage)
    ? state.interventionResumeStage ?? state.resumeStage ?? "first-review"
    : state.stage;
  const chapter = chapterStage === "low-san-aftercare" ? "暂停后的安排" :
    chapterStage === "bridge"
      ? "回班过渡"
      : [
            "return",
            "first-review",
            "selection-theory",
            "midterm",
            "family-midterm",
            "selection-experiment",
            "horizon-draft",
          ].includes(chapterStage)
        ? "高三上"
        : [
              "mock1",
              "application",
              "recommendation-choice",
              "second-review",
              "mock2",
              "gaokao-eve",
            ].includes(chapterStage)
          ? "高三下"
          : ["gaokao", "score-release", "strong-written", "strong-setback", "strong-interview"].includes(
                chapterStage,
              )
            ? "招考"
            : "录取";

  return (
    <main className={`shell post-career-shell ${isEnding ? "post-ending" : ""}`}>
      {campusArt && examScene && <CampusArt scene={examScene} />}
      <header className="topbar">
        <button className="brand-button" onClick={onRestart}>
          生竞人生
        </button>
        <div className="steps" aria-label="高中与录取进度">
          {["回班过渡", "高三上", "高三下", "招考", "录取"].map((item) => (
            <span
              className={`step ${
                item === chapter ? "active" : item === "录取" && isEnding ? "done" : ""
              }`}
              key={item}
            >
              {item}
            </span>
          ))}
        </div>
        {examScene && <div className="story-tools">{visualSettings}</div>}
        <div className="save-controls post-tools">
          <button onClick={onOpenSaves}>存读档</button>
          {collectionTools}
        </div>
        <span className="seed-chip">{seed}</span>
      </header>

      {notices}
      <section className="post-career-layout">
        <aside className="post-status">
          <p className="folio">FINAL SCHOOL YEARS</p>
          <h2>{name}</h2>
          <div className="post-route-chip">{state.admission?.routeLabel ?? routeLabel}</div>
          <div className="post-vitals">
            <div>
              <span>六科知识基准</span>
              <strong>{formatNumber(postKnowledgeTotal(state))} / 750</strong>
            </div>
            <div>
              <span>SAN</span>
              <strong>{formatNumber(state.san)}</strong>
            </div>
            <div>
              <span>心态</span>
              <strong>{formatNumber(state.mindset)}</strong>
            </div>
            <div>
              <span>强基专项</span>
              <strong>{formatNumber(state.strongPrep)}</strong>
            </div>
          </div>

          <div className="post-subjects">
            {subjects.map(([subject, value]) => (
              <div key={subject}>
                <span>{subject}</span>
                <div>
                  <i
                    style={{
                      width: `${(value / postSubjectMaxima[subject]) * 100}%`,
                    }}
                  />
                </div>
                <strong>
                  {formatNumber(value)} / {postSubjectMaxima[subject]}
                </strong>
              </div>
            ))}
          </div>

          {state.nationalSelection.eligible && (
            <div className="selection-summary">
              <span>国家队选拔</span>
              <strong>
                {state.nationalSelection.finalRank != null
                  ? `最终第 ${state.nationalSelection.finalRank} / ${NATIONAL_TRAINING_TEAM_CUTOFF}${
                      state.nationalSelection.selected === true ? " · 入选"
                        : state.nationalSelection.selected === false ? " · 未入选" : ""
                    }`
                  : state.nationalSelection.selected === true
                    ? "已入选国家队"
                    : state.nationalSelection.theoryRank != null
                      ? `理论第 ${state.nationalSelection.theoryRank} / ${NATIONAL_TRAINING_TEAM_CUTOFF}`
                      : "等待理论与实验选拔"}
              </strong>
              {state.nationalSelection.finalRank != null && state.nationalSelection.experimentScore != null
                ? <span>实验 {formatCompetitionPoints(state.nationalSelection.experimentScore)} 分</span>
                : state.nationalSelection.theoryRank != null && state.nationalSelection.theoryScore != null
                  ? <span>理论 {formatCompetitionPoints(state.nationalSelection.theoryScore)} 分</span>
                  : null}
            </div>
          )}
        </aside>

        <section className="post-scene">
          <p className="kicker">{scene.kicker}</p>
          <h1>{scene.title}</h1>
          <StoryPassage
              key={state.stage + ":" + scene.title}
            motion={postCareerStoryMotion(state, input)}
            lines={[
              { text: scene.lead, className: "post-scene-lead" },
              ...(isEnding && state.ending?.closingScene
                ? [{ text: state.ending.closingScene, className: "post-scene-detail" }]
                : []),
              ...(scene.detail && (!isEnding || !state.ending?.futureTitle)
                ? [{ text: scene.detail, className: "post-scene-detail" }]
                : []),
            ]}
          />

          {isEnding && state.nationalSelection.internationalRank != null && state.nationalSelection.internationalMedal && (
            <div className="strong-result">
              <span>国际生物学竞赛</span>
              <strong>{state.nationalSelection.internationalMedal}</strong>
              <small>第 {state.nationalSelection.internationalRank} / {INTERNATIONAL_PARTICIPANTS} 名</small>
            </div>
          )}

          {isEnding && state.ending?.futureTitle && (
            <section className="future-epilogue story-fade-in">
              <span>多年以后 · {state.ending.futureTitle}</span>
              {(state.ending.epilogueParagraphs ?? [scene.detail]).map(
                (paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 12)}`}>{paragraph}</p>
                ),
              )}
            </section>
          )}

          {state.lastResult && !isEnding && state.stage !== "dropout-receipt" && state.stage !== "score-release" && (
            <div className="post-result">
              <span>上一阶段</span>
              <StoryPassage
                key={state.lastResult}
                motion={state.lastResultMotion ?? "none"}
                lines={[{ text: state.lastResult }]}
              />
            </div>
          )}

          {state.gaokao && (
            <div className="gaokao-result">
              <div>
                <span>高考总分</span>
                <strong>{formatNumber(schoolDisplayPoints(state.gaokao.total))} / 750</strong>
              </div>
              <div>
                <span>全省位次</span>
                <strong>
                  第 {state.gaokao.provinceRank} /{" "}
                  {state.gaokao.participants}
                </strong>
              </div>
            </div>
          )}

          {state.strongResult?.written !== undefined && (
            <div className="strong-result">
              <span>强基笔试</span>
              <strong>{formatNumber(state.strongResult.written)}</strong>
              <small>
                {state.strongResult.enteredInterview
                  ? "已进入面试"
                  : "未进入面试"}
              </small>
            </div>
          )}

          {isEnding && state.admission && (
            <article className={state.lastResultMotion === "fade" ? "admission-letter story-fade-in" : "admission-letter"}>
              <span>录取通知书</span>
              <h2>{state.admission.school}</h2>
              <p>{state.admission.major}</p>
              <small>{[state.admission.city, state.admission.routeLabel].filter(Boolean).join(" · ")}</small>
              {state.admission.admitted && state.admission.school === "之江大学" && (
                <div className="zhijiang-greeting">欢迎报考浙江大学</div>
              )}
            </article>
          )}

          {form && (
            <fieldset className="university-form">
              <legend>{state.stage === "application" ? "保送与强基意向" : "普通批志愿"}</legend>
              {([
                ["city", "城市", "不限城市", form.cities],
                ["school", "学校", "按志愿推荐", form.schools],
                ["major", "专业", "按所长推荐", form.majors],
              ] as const).map(([key, label, auto, options]) => (
                <label key={key}>
                  {label}
                  <select value={form.wish[key] ?? ""} onChange={e => onAdvance("wish-" + key + ":" + e.target.value)}>
                    <option value="">{auto}</option>
                    {options.map(value => <option key={value} value={value}>{value}</option>)}
                  </select>
                </label>
              ))}
            </fieldset>
          )}
          <div className="post-choices">
            {scene.choices.map((choice, index) => (
              <button key={choice.id} onClick={() => onAdvance(choice.id)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{choice.title}</strong>
                {choice.hint && <small>{choice.hint}</small>}
              </button>
            ))}
          </div>

          {isEnding && (
            <button className="primary-button post-restart" onClick={onRestart}>
              返回开局，尝试另一种人生 <span>→</span>
            </button>
          )}
        </section>
      </section>
    </main>
  );
}

function PlannerStat({
  label,
  value,
  locked = false,
}: {
  label: string;
  value: number;
  locked?: boolean;
}) {
  return (
    <div className={`planner-stat ${locked ? "locked" : ""}`}>
      <span>{label}</span>
      <div>
        <i style={{ width: `${locked ? 0 : value}%` }} />
      </div>
      <strong>{locked ? "未解锁" : formatNumber(value)}</strong>
    </div>
  );
}

function StatusNumber({
  label,
  value,
  money = false,
}: {
  label: string;
  value: number;
  money?: boolean;
}) {
  return (
    <div className="status-number">
      <span>{label}</span>
      <strong>
        {money ? "¥" : ""}
        {formatNumber(value)}
      </strong>
    </div>
  );
}

function CompactStat({ name, value }: { name: string; value: number }) {
  return (
    <div className="compact-stat">
      <span>{name}</span>
      <div className="bar" aria-label={`${name} ${value}`}>
        <i style={{ width: `${value}%` }} />
      </div>
      <strong>{formatNumber(value)}</strong>
    </div>
  );
}

function Stat({ name, value }: { name: string; value: number }) {
  return (
    <div className="stat">
      <span>{name}</span>
      <strong>{formatNumber(value)}</strong>
      <small>{statLabel(value)}</small>
    </div>
  );
}
