import type { AdmissionTarget, ApplicationRoute, PostCareerInput } from "./post-career.ts";

const tiers: AdmissionTarget[] = ["qingbei", "east-c9", "other-c9", "upper-985", "regular"];
type University = {
  tier: AdmissionTarget;
  name: string;
  city: string;
  strong: string[];
  regular: string[];
};
export type Wish = { city?: string; school?: string; major?: string };
export type Placement = { city: string; school: string; major: string; tier: AdmissionTarget };

function campus(tier: AdmissionTarget, name: string, city: string, strong: string[], extra: string[] = []): University {
  return { tier, name, city, strong, regular: [...strong, ...extra] };
}

// Fictional campuses. Separate program lists keep ordinary majors out of special applications.
const schools = [
  campus("qingbei", "北辰大学", "北京", ["生物科学", "基础医学"], ["生态学"]),
  campus("qingbei", "清岚大学", "北京", ["生物科学"], ["生物医学工程", "生物技术"]),
  campus("east-c9", "沪江大学", "上海", ["生物科学", "基础医学"], ["生态学"]),
  campus("east-c9", "海城交通大学", "上海", ["生物科学", "生物医学科学", "生物医学工程"], ["生物工程"]),
  campus("east-c9", "之江大学", "杭州", ["生物科学", "生态学", "生物育种科学", "生物工程", "基础医学"]),
  campus("other-c9", "金陵大学", "南京", ["生物科学"], ["生态学", "生物技术"]),
  campus("other-c9", "长安理工大学", "西安", ["生物技术"], ["生物医学工程"]),
  campus("other-c9", "瀚海科技大学", "合肥", ["生物科学", "生物技术"]),
  campus("other-c9", "冰城工业大学", "哈尔滨", [], ["生物工程", "生物技术"]),
  campus("upper-985", "岭南大学", "广州", ["生物科学"], ["生态学", "海洋科学"]),
  campus("upper-985", "华中生命科技大学", "武汉", ["生物科学"], ["生物工程", "生物信息学"]),
  campus("upper-985", "西川大学", "成都", ["生物科学"], ["基础医学", "生物技术"]),
  campus("upper-985", "齐鲁大学", "济南", ["生物科学"], ["生物技术", "药学"]),
  campus("upper-985", "鹭岛大学", "厦门", ["生物科学", "生物技术", "生态学", "药学"], ["海洋科学"]),
  campus("upper-985", "陇原大学", "兰州", ["生物科学", "生态学", "草业科学"]),
  campus("upper-985", "京华农业大学", "北京", ["生物科学", "生物育种科学"], ["植物保护"]),
  campus("upper-985", "黄海海洋大学", "青岛", ["海洋科学", "海洋技术", "生物科学"]),
  campus("upper-985", "津门大学", "天津", ["生物科学"], ["生物技术"]),
  campus("regular", "临江师范大学", "武汉", [], ["生物科学（师范）", "生态学"]),
  campus("regular", "青岚理工大学", "南京", [], ["生物工程", "生物技术"]),
  campus("regular", "云泽医科大学", "昆明", [], ["基础医学", "药学"]),
];

export function isHigherTier(tier: AdmissionTarget, target: AdmissionTarget) {
  return tiers.indexOf(tier) < tiers.indexOf(target);
}

export function regularTier(rank: number, participants: number): AdmissionTarget {
  const share = rank >= 1 && participants >= rank ? rank / participants : 1;
  // Ordinary applications only. These are simulated options by provincial
  // rank, not regional enrolment rates or promises of admission by school rank.
  return share <= .00035 ? "qingbei" : share <= .010 ? "east-c9" :
    share <= .022 ? "other-c9" : share <= .046 ? "upper-985" : "regular";
}

export function programList(route: ApplicationRoute, target: AdmissionTarget): Placement[] {
  const ordinary = route === "regular";
  return schools.flatMap(s => {
    if (ordinary ? isHigherTier(s.tier, target) : s.tier !== target) return [];
    const majors = ordinary ? s.regular : route === "recommendation"
      ? s.strong.filter(m => m === "生物科学" || m === "生态学") : s.strong;
    return majors.map(major => ({ city: s.city, school: s.name, major, tier: s.tier }));
  });
}

export function matches(p: Placement, w: Wish = {}) {
  return (!w.city || w.city === p.city) && (!w.school || w.school === p.school) && (!w.major || w.major === p.major);
}

function distinct(list: Placement[], field: keyof Wish) {
  return [...new Set(list.map(p => p[field]))];
}

// A city change clears older campus and major selections. Each list contains
// only choices that can actually be submitted, even after loading a stale save.
export function volunteerForm(list: Placement[], saved?: Wish) {
  const wish = saved && list.some(p => matches(p, saved)) ? saved : {};
  const byCity = list.filter(p => !wish.city || p.city === wish.city);
  const bySchool = byCity.filter(p => !wish.school || p.school === wish.school);
  return { wish, cities: distinct(list, "city"), schools: distinct(byCity, "school"), majors: distinct(bySchool, "major") };
}

export function editWish(form: ReturnType<typeof volunteerForm>, action: string): Wish | undefined {
  const field = action.slice(5, action.indexOf(":"));
  const value = action.slice(action.indexOf(":") + 1) || undefined;
  if (field === "city" && (!value || form.cities.includes(value))) return { city: value };
  if (field === "school" && (!value || form.schools.includes(value))) return { city: form.wish.city, school: value };
  if (field === "major" && (!value || form.majors.includes(value))) return { ...form.wish, major: value };
}

function affinity(major: string, input: PostCareerInput) {
  const [cell, animals, ecology, genetics] = input.modules ?? Array(4).fill(input.biologyMastery);
  if (major === "生态学" || major === "草业科学") return ecology;
  if (major === "生物育种科学" || major === "生物信息学") return genetics;
  if (major.startsWith("海洋") || major === "植物保护") return animals;
  if (major === "生物工程" || major === "生物技术" || major === "生物医学工程") return input.experiment;
  if (major.includes("医学") || major === "药学") return cell;
  return input.biologyMastery;
}

// Four tickets per school, five for 之江. Draw exactly once per school, never
// once per program. Training history affects the suggested major only.
export function place(list: Placement[], wish: Wish | undefined, draw: number, input: PostCareerInput) {
  const eligible = list.filter(p => matches(p, wish));
  if (!eligible.length) return undefined;
  const best = eligible.filter(p => p.tier === eligible[0].tier);
  const campuses = distinct(best, "school");
  const tickets = campuses.flatMap(name => Array<string>(name === "之江大学" ? 5 : 4).fill(name));
  const selected = tickets[draw % tickets.length];
  return best.filter(p => p.school === selected).sort((a, b) =>
    affinity(b.major, input) - affinity(a.major, input))[0];
}

