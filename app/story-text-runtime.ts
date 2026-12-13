import { optionalSchoolPeers, rivals, weeklySocialEvents, type GameEvent } from "./game-data";
import bundledStoryTextOverrides from "./default-story-overrides.json";
export type StoryTextOverride = {
  title?: string;
  body?: string[];
  quote?: string;
  choices?: Record<string, { title?: string; preview?: string; result?: string }>;
};

const BUNDLED_STORY_TEXT_OVERRIDES = bundledStoryTextOverrides as Record<string, StoryTextOverride>;
const roster = [...rivals, ...optionalSchoolPeers];
const canonicalNames = new Map(roster.map(({ id, name }) => [id, name]));
const roleKeys = ["NPC", "NPC2", "亲近的人", "恋人", "挚友", "赛场对手"] as const;
const genericRoles = new Set(["对方", "同队选手", ...roleKeys]);

// The oldest weekly scenes mention people in prose, not in their ids. Keep
// their roles in first-appearance order, even if an edit reverses the names.
const weeklyCast = new Map(weeklySocialEvents.map(event => {
  const copy = [event.title, ...event.body, ...event.choices.flatMap(c => [c.title, c.result])].join(" ");
  const cast = roster.filter(r => copy.includes(r.name))
    .sort((a, b) => copy.indexOf(a.name) - copy.indexOf(b.name));
  return [event.id, cast];
}));

function eventNpcId(event: GameEvent, npcNames: Record<string, string>) {
  // Optional fifth/sixth teammates only exist in the current roster. The
  // event id is stronger evidence than another person mentioned in the prose.
  const ids = [...new Set([...Object.keys(npcNames), ...canonicalNames.keys()])].sort((a, b) => b.length - a.length);
  const primary = ids.find(id => event.id.includes(id)) ?? weeklyCast.get(event.id)?.[0]?.id;
  if (primary) return primary;
  if (event.textVariables && roleKeys.some(key => event.textVariables?.[key])) return;
  const source = [event.title, ...(event.body ?? []), event.quote,
    ...event.choices.flatMap(c => [c.title, c.preview, c.result])].join(" ");
  return ids.find(id => {
    const name = canonicalNames.get(id);
    return (name && source.includes(name)) || (npcNames[id] && source.includes(npcNames[id]));
  });
}

function eventTextKey(event: GameEvent) {
  const id = event.textAlias ?? event.id;
  return event.archive?.variantKey ? `${id}::${event.archive.variantKey}` : id;
}

function replaceEventText(event: GameEvent, replacer: (text: string) => string): GameEvent {
  return {
    ...event,
    label: replacer(event.label ?? ""),
    title: replacer(event.title ?? ""),
    body: Array.isArray(event.body) ? event.body.map(replacer) : [],
    quote: event.quote ? replacer(event.quote) : event.quote,
    choices: event.choices.map((choice) => ({ ...choice, title: replacer(choice.title), preview: replacer(choice.preview ?? ""), result: replacer(choice.result ?? "") })),
  };
}

export function resolveEventTextVariables(event: GameEvent): GameEvent {
  const values = event.textVariables;
  if (!values) return event;
  return replaceEventText(event, (text) => fillTokens(text, values));
}

function fillTokens(text: string, values: Record<string, string>) {
  // Normalize only the token's spelling. Leave punctuation and the author's
  // original prose untouched, including unknown placeholders for later passes.
  return text.replace(/[{｛]([^{}｛｝]+)[}｝]/gu, (token, raw: string) => {
    const key = raw.normalize("NFKC").trim();
    const lookup = /^npc2?$/i.test(key) ? key.toUpperCase() : key;
    return Object.hasOwn(values, lookup) ? values[lookup] : token;
  });
}

function eventNameBindings(event: GameEvent, npcNames: Record<string, string>) {
  const npcId = eventNpcId(event, npcNames);
  const aliases = new Map<string, string>();
  if (npcId) {
    const canonical = canonicalNames.get(npcId);
    if (canonical) aliases.set(canonical, "{NPC}");
    if (npcNames[npcId]) aliases.set(npcNames[npcId], "{NPC}");
  }
  const other = weeklyCast.get(event.id)?.[1];
  if (other) {
    aliases.set(other.name, "{NPC2}");
    if (npcNames[other.id]) aliases.set(npcNames[other.id], "{NPC2}");
  }
  // Captured stories can come from an older seed. Only invert known *name*
  // fields, never a number, a common word such as “对方”, or arbitrary prose.
  for (const key of roleKeys) {
    const value = event.textVariables?.[key];
    if (value && !genericRoles.has(value) && !aliases.has(value)) aliases.set(value, "{" + key + "}");
  }
  return aliases;
}

function nameReplacer(aliases: Map<string, string>) {
  const names = [...aliases.keys()].sort((a, b) => b.length - a.length);
  return (value: string) => names.reduce((line, name) => line.replaceAll(name, aliases.get(name)!), value);
}

function restoreNames(event: GameEvent, aliases: Map<string, string>) {
  return aliases.size ? replaceEventText(event, nameReplacer(aliases)) : event;
}

// A pre-fix export may have copied a rendered paragraph back into the file.
// Recover a missing alias only if the *entire* surrounding sentence still
// matches the source and the placeholder is unambiguous. Never search for
// plausible surnames in unrelated author prose.
function recoverCopiedName(template: GameEvent, edited: StoryTextOverride, names: Map<string, string>) {
  const inspect = (source?: string, text?: string) => {
    if (!source || !text || text === source) return;
    const parts = source.split("{NPC}");
    if (parts.length !== 2 || parts[0].length + parts[1].length < 10 ||
        !text.startsWith(parts[0]) || !text.endsWith(parts[1])) return;
    const old = text.slice(parts[0].length, text.length - parts[1].length);
    if (/^\p{Script=Han}{2,4}$/u.test(old) && !genericRoles.has(old) && !/(老师|同学|队友|教练)$/.test(old))
      names.set(old, "{NPC}");
  };
  inspect(template.title, edited.title);
  inspect(template.quote, edited.quote);
  template.body?.forEach((line, i) => inspect(line, edited.body?.[i]));
  template.choices.forEach(choice => {
    const copy = edited.choices?.[choice.id] ?? edited.choices?.[choice.textAlias ?? choice.id];
    inspect(choice.title, copy?.title);
    inspect(choice.result, copy?.result);
  });
}

function portableCopy(event: GameEvent, override: StoryTextOverride, npcNames: Record<string, string>) {
  const names = eventNameBindings(event, npcNames);
  recoverCopiedName(restoreNames(event, names), override, names);
  if (!names.size) return override;
  const replace = nameReplacer(names);
  const copy = { ...override };
  if (override.title) copy.title = replace(override.title);
  if (override.body) copy.body = override.body.map(replace);
  if (override.quote) copy.quote = replace(override.quote);
  if (override.choices) copy.choices = Object.fromEntries(Object.entries(override.choices).map(([id, choice]) =>
    [id, Object.fromEntries(Object.entries(choice).map(([key, line]) => [key, replace(line)]))]));
  return copy;
}

function overlayCopy(base: StoryTextOverride | undefined, extra: StoryTextOverride) {
  if (!base) return extra;
  const choices = { ...base.choices };
  for (const [id, patch] of Object.entries(extra.choices ?? {}))
    choices[id] = { ...choices[id], ...patch };
  return { ...base, ...extra, choices: base.choices || extra.choices ? choices : undefined };
}

function overrideFor(event: GameEvent, overrides: Record<string, StoryTextOverride>) {
  // Least to most specific. Older per-rival edits still win over a shared
  // daily template, but only for the fields that the author actually edited.
  const keys = new Set([event.textAlias ?? event.id, event.id]);
  if (event.id === "keepsake-letter-open-family" && event.archive?.variantKey?.startsWith("family-"))
    keys.add(`${event.id}::family`);
  keys.add(eventTextKey(event));
  if (event.textAlias && event.archive?.variantKey === "common") {
    keys.delete(event.id);
    keys.add(event.id);
  }
  let copy: StoryTextOverride | undefined;
  for (const key of keys) if (overrides[key]) copy = overlayCopy(copy, overrides[key]);
  return copy;
}

function mergeStoryCopy(event: GameEvent, overrides: Record<string, StoryTextOverride>, npcNames: Record<string, string>) {
  const source = overrideFor(event, overrides);
  if (!source) return event;
  const override = portableCopy(event, source, npcNames);
  return {
    ...event,
    title: override.title ?? event.title,
    body: override.body ?? event.body,
    quote: override.quote ?? event.quote,
    choices: event.choices.map((choice) => ({
      ...choice, ...(override.choices?.[choice.textAlias ?? choice.id] ?? {}), ...(override.choices?.[choice.id] ?? {}),
    })),
  };
}

export function applyStoryTextOverride(event: GameEvent, overrides: Record<string, StoryTextOverride>, npcNames: Record<string, string> = {}) {
  const customized = mergeStoryCopy(event, overrides, npcNames);
  const npcId = eventNpcId(event, npcNames);
  const values = event.textVariables ?? {};
  const npc = (npcId && npcNames[npcId]) ?? values.NPC ?? values.亲近的人 ?? values.赛场对手 ??
    (npcId && canonicalNames.get(npcId)) ?? "对方";
  const other = weeklyCast.get(event.id)?.[1];
  const variables = { 亲近的人: "对方", 恋人: "恋人", 挚友: "挚友", 赛场对手: "赛场对手", ...values,
    NPC: npc, NPC2: other ? npcNames[other.id] ?? other.name : values.NPC2 ?? "另一位同学" };
  return replaceEventText(customized, text => fillTokens(text, variables));
}

export function loadStoryTextOverrides(): Record<string, StoryTextOverride> {
  return BUNDLED_STORY_TEXT_OVERRIDES;
}
