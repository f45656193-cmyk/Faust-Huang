import { advanceMastery } from "./textbook-learning.ts";

// Gameplay coefficients: access sensitivity, same-week fatigue and effort
// needed to regain fluency. These are practice slots, not theory modules.
const stations = {
  module1: { access: 1.35, repeat: .17, recall: 18 }, // 生物化学
  module2: { access: .55, repeat: .12, recall: 14 },  // 植物
  module3: { access: .95, repeat: .09, recall: 22 },  // 动物
  module4: { access: 1.15, repeat: .20, recall: 16 }, // 分子与遗传
};
type Station = keyof typeof stations;
type History = Partial<Record<Station, number>>;
const keys = Object.keys(stations) as Station[];
const maxRust = .135;

// Old saves did not track residual rust. Do not infer missing practice.
export function familiarity(last: number | undefined, week: number, rust = 0) {
  if (!last || !Number.isFinite(last) || last > week) return 1;
  const remaining = Number.isFinite(rust) ? Math.max(0, Math.min(maxRust, rust)) : 0;
  const idle = Math.max(0, week - last - 5);
  return 1 - (maxRust - (maxRust - remaining) * Math.exp(-idle / 15));
}

export function stationPractice(aptitude: number, support: number, away: boolean, gap: number) {
  const access = away ? 1.04 : 1 + (support - 60) / 360;
  return (0.84 + aptitude * 0.32) * access * (1 + 0.08 * (1 - Math.exp(-Math.max(0, gap - 5) / 12)));
}

type PracticeWeek = {
  week: number;
  modules: Record<Station, number>;
  lastPractice?: History;
  practiceRust?: History;
  support: number;
  away: boolean;
  aptitude: (key: Station) => number;
  rotation: number;
};

export function practiceWeek(input: PracticeWeek) {
  const { week, support, away, aptitude, rotation } = input;
  const modules = { ...input.modules };
  const lastPractice = { ...input.lastPractice };
  const practiceRust = { ...input.practiceRust };
  const repeats: History = {};
  const resources = (key: Station) => 60 + (support - 60) * stations[key].access;

  function apply(key: Station, effort: number, focused: boolean) {
    const rust = 1 - familiarity(lastPractice[key], week, practiceRust[key]);
    // A short rotation helps every station, but cannot erase an entire
    // season off. A focused slot restores that station's fluency faster.
    practiceRust[key] = rust * Math.exp(-effort * (focused ? 2 : 1) / stations[key].recall);
    lastPractice[key] = week;
    modules[key] = advanceMastery(modules[key], effort, "lab");
  }

  if (rotation > 0) {
    // Keep the old total budget of four station grants. Relative aptitude
    // redistributes it rather than awarding a second copy of the class.
    const shares = keys.map(key => stationPractice(aptitude(key), resources(key), away, 0));
    const mean = shares.reduce((sum, value) => sum + value, 0) / keys.length;
    keys.forEach((key, index) => apply(key, rotation * shares[index] / mean, false));
  }

  function train(key: Station, effort: number) {
    if (!(effort > 0)) return;
    const previous = repeats[key] ?? 0;
    const gap = week - (lastPractice[key] ?? week);
    const factor = stationPractice(aptitude(key), resources(key), away, gap);
    apply(key, effort * factor / (1 + previous * stations[key].repeat), true);
    repeats[key] = previous + 1;
  }

  return { modules, lastPractice, practiceRust, train };
}

// A rare mistake on one station. High fluency reduces both risk and damage.
export function stationSlip(roll: number, skill: number) {
  const chance = 0.025 + Math.max(0, 90 - skill) * 0.0011;
  return roll >= chance ? 0 : (1 - roll / chance) * (11 - skill * 0.055);
}
