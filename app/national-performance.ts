import { readingStyle, topicFit, type ExamPaper } from "./exam-paper.ts";
import { stationSlip } from "./practice-season.ts";
import { calibrateNationalRawScore, EXAM_SCORE_CEILING_PERCENT } from "./exam-scoring.ts";
import { examCondition, examFormOffset, type MentalDevelopment } from "./mental-state.ts";

type Draw = (label: string) => number;
type Entrant = {
  knowledge: number;
  subjects?: number[];
  composure?: number;
  habits?: number;
  reasoning: number;
  speed: number;
  san: number;
  mindset: number;
  mental?: Partial<MentalDevelopment>;
  neglectWeeks?: number;
  luck: number;
  practical: number[];
  labKnowledge: number[];
};

function limit(n: number, low = 0, high = EXAM_SCORE_CEILING_PERCENT) {
  return Math.max(low, Math.min(high, n));
}

// A paper rewards fluency up to the point where the reading load is manageable.
// Beyond that, more training still helps, with diminishing returns.
function readingPotential(score: number) {
  return score <= 70 ? score : 70 + 16 * (1 - Math.exp(-(score - 70) / 16));
}

export function scoreNationalEntrant(person: Entrant, questionLoad: number, draw: Draw, paper?: ExamPaper) {
  return {
    ...scoreNationalTheory(person, questionLoad, draw, paper),
    ...scoreNationalLabs(person, draw),
  };
}

export function scoreNationalTheory(person: Omit<Entrant, "practical" | "labKnowledge">, questionLoad: number, draw: Draw, paper?: ExamPaper) {
  const { knowledge, reasoning, speed, san, mindset, mental, luck } = person;
  const condition = (0.9675 * examCondition(san, mindset, mental) / examCondition(65, mindset)) *
    (0.95 + mindset * 0.0007) * Math.max(0.55, 1 - (person.neglectWeeks ?? 0) * 0.05);
  const pace = limit(0.73 + speed * 0.0037 - (questionLoad - 88) * 0.0025, 0.7, 1.02);
  const day = (draw("theory-day-a") + draw("theory-day-b") - 1) * 16 + (person.composure ?? 0);
  const alignment = paper && person.subjects ? topicFit(paper, person.subjects) : 0;
  const fit = (draw("reading-fit") - 0.5) * 19 + alignment * 0.62 +
    (paper ? readingStyle(paper, speed, reasoning, person.habits ?? draw("reading-habits")) : 0);
  const reading = limit(readingPotential((24 + reasoning * 0.5 + knowledge * 0.18) * pace) *
    condition + examFormOffset(day + fit, san, mental) + luck * 0.45);
  const foundation = limit((12 + (knowledge + alignment) * 0.65 + reasoning * 0.06) * condition +
    examFormOffset(day * 0.65 + (draw("foundation-fit") - 0.5) * 9, san, mental) + luck * 0.35);

  return {
    theoryRaw: calibrateNationalRawScore(reading * 0.9 + foundation * 0.1),
    literatureRaw: calibrateNationalRawScore(reading),
    foundationRaw: calibrateNationalRawScore(foundation),
  };
}

type LabEntrant = Pick<Entrant, "practical" | "labKnowledge" | "mental" | "san" | "mindset" | "luck">;

export function scoreNationalLabs(person: LabEntrant, draw: Draw) {
  const { san, mindset, mental, luck } = person;
  const labCondition = examCondition(san, mindset, mental) / examCondition(72, mindset);
  const labDay = (draw("lab-day-a") + draw("lab-day-b") - 1) * 11;
  const slips = person.practical.map((skill, i) => stationSlip(draw("slip-" + i), skill));
  const labs = person.practical.map((skill, i) => calibrateNationalRawScore(limit(
    8 + (skill * 0.62 + person.labKnowledge[i] * 0.12) * labCondition + mindset * 0.04 +
      examFormOffset(labDay + (draw("station-" + i) - 0.5) * 19, san, mental) - slips[i] + luck * 0.25,
  )));
  return {
    slips,
    labs,
    experimentRaw: labs.reduce((sum, value) => sum + value, 0) / labs.length,
  };
}

// Province qualifiers have already been selected on theory. Their practical
// training varies independently, with a smaller contribution from prior level.
export function nationalOpponent(draw: Draw, level?: number, firstSeason = draw("first-season") < 0.25): Entrant {
  const aptitude = level === undefined
    ? draw("academic-a") + draw("academic-b") - 1
    : limit((level - 80) / 22, -1.5, 1);
  // A first season can mean anything from a short summer camp to extensive
  // prior training. Named rivals already have a week-by-week academic level.
  const runway = firstSeason ? 0.4 + draw("prior-training") * 0.6 : 0;
  const catchUp = level === undefined ? runway : 0;
  const knowledge = limit(83 - catchUp * 15 + aptitude * 16 + (draw("knowledge") - 0.5) * 10, 52, 96);
  const reasoning = limit(67 - catchUp * 9 + aptitude * 13 + (draw("reason") - 0.5) * 14, 46, 94);
  const speed = limit(78 + aptitude * 17 + (draw("speed") - 0.5) * 14, 45, 98);
  const san = 65 + draw("san") * 20;
  const mindset = 62 + draw("mindset") * 28;
  const training = 82 - runway * 19 + aptitude * 4 + (draw("practice") + draw("access") - 1) * 15;
  const practical = [0, 1, 2, 3].map(i => limit(training + (draw("practice-" + i) - 0.5) * 14, 28, 84));
  const labKnowledge = [0, 1, 1, 3].map(i => limit(knowledge + (draw("subject-" + i) - 0.5) * 10));
  const subjects = [0, 1, 2, 3].map(i => limit(knowledge + (draw("specialty-" + i) - 0.5) * 24, 0, 100));
  return { knowledge, subjects, reasoning, speed, san, mindset, luck: 0, practical, labKnowledge };
}
