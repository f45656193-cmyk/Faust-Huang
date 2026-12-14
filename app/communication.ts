import type { FamilyProfileKey } from "./family-weekly-content.ts";
import type { Rival } from "./game-data.ts";

// These are game weights, not survey results. School policy, tutor policy and household
// access have separate draws. Neither a private handset nor a study tablet implies free chat.
const startingPoints: Record<string, { boarding: number; own: number; study: number; strict: number }> = {
  "county-school":  { boarding: .73, own: .61, study: .42, strict: .38 },
  "elite-school":   { boarding: .58, own: .79, study: .80, strict: .62 },
  "coach-family":   { boarding: .32, own: .74, study: .69, strict: .55 },
  "top-scorer":     { boarding: .48, own: .73, study: .65, strict: .44 },
  "wealthy-family": { boarding: .39, own: .92, study: .60, strict: .40 },
};
const draw = (key: string) => {
  let x = 2166136261;
  for (let i = 0; i < key.length; i++) x = Math.imul(x ^ key.charCodeAt(i), 16777619);
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
};

export function phoneProfile(seed: string, origin: string, family: FamilyProfileKey) {
  const settings = startingPoints[origin] ?? startingPoints["top-scorer"];
  const roll = (key: string) => draw(seed + ":phone:" + origin + ":" + key);
  const school = roll("school");
  const boarding = roll("room") < settings.boarding;
  const access = { open: .92, longterm: .78, results: .65, anxious: .56 }[family];
  return {
    seed, boarding, own: roll("own") < settings.own,
    school: school < .28 ? "strict" : school < .68 ? "standard" : "loose",
    coachStrict: roll("coach") < settings.strict, studyDevice: roll("pad") < settings.study,
    homeAccess: access, breaks: boarding ? roll("break") < .62 ? 2 : 1 : 1,
    offset: roll("rotation") < .5 ? 1 : 0,
  };
}

type Profile = ReturnType<typeof phoneProfile>;
export type SchoolTime = {
  week: number; inClass: boolean; leave: boolean; training: boolean; nationals: boolean;
  returned: boolean; tags: readonly string[];
};

export function contactWindow(profile: Profile, time: SchoolTime) {
  const { seed, breaks, boarding, school, coachStrict, own } = profile;
  const { week, tags } = time;
  const roll = (key: string) => draw(seed + ":contact:" + week + ":" + key);
  const camp = !time.returned && (time.training || time.nationals);
  const campus = !camp && time.inClass;
  const study = campus && !time.returned && time.leave;
  const weekend = !campus || !boarding || (week + profile.offset) % breaks === 0;
  const collected = tags.includes("comm:confiscated") && !tags.includes("comm:weekend") && !tags.includes("comm:parents");
  const homeOnly = tags.includes("comm:parents");
  const restricted = collected || homeOnly || tags.includes("comm:weekend");
  const holiday = !camp && !time.inClass;
  const home = profile.homeAccess + (own ? .06 : -.13) + (holiday ? .17 : 0) - (homeOnly ? .23 : 0);
  const offDuty = camp && !collected && !homeOnly &&
    roll("camp") < (coachStrict ? .52 : .88) - (time.nationals ? .12 : 0);
  const informal = campus && own && !restricted && school === "loose" && !(study && coachStrict)
    && roll("after-class") < .58;
  const online = offDuty || informal || (!camp && weekend && !collected &&
    (tags.includes("comm:weekend") || roll("family") < home));
  const device = study && profile.studyDevice;
  const canSneak = campus && own && !restricted;
  const channel = (rival: Pick<Rival, "scope" | "id">) => {
    if (campus && rival.scope.startsWith("school-")) return "face";
    if (!online) return "closed";
    // Other schools shift weekends around exams. A missed fortnight need not last forever.
    if (!rival.scope.startsWith("school-") && !holiday) {
      const offset = Math.floor(draw(seed + ":" + rival.id + ":break") * 2);
      const returns = (week + offset + Math.floor(week / 5)) % 2 === 0;
      if (!returns && roll("other:" + rival.id) < (rival.scope === "national" ? .63 : .43)) return "closed";
    }
    return "online";
  };
  return { campus, camp, study, weekend, online, device, canSneak, collected, channel, informal, holiday };
}
export type ContactWindow = ReturnType<typeof contactWindow>;
