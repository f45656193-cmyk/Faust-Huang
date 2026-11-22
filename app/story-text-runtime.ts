import { rivals, type GameEvent } from "./game-data";
import bundledStoryTextOverrides from "./default-story-overrides.json";

export type StoryTextOverride = {
  title?: string;
  body?: string[];
  quote?: string;
  choices?: Record<string, { title?: string; preview?: string; result?: string }>;
};

const overrides = bundledStoryTextOverrides as Record<string, StoryTextOverride>;

function eventNpcId(event: GameEvent) {
  const source = `${event.id ?? ""} ${event.title ?? ""} ${Array.isArray(event.body) ? event.body.join(" ") : ""}`;
  return [...rivals].sort((a, b) => b.id.length - a.id.length)
    .find((rival) => event.id.includes(rival.id) || source.includes(rival.name))?.id;
}

function eventTextKey(event: GameEvent) {
  const id = event.textAlias ?? event.id;
  return event.archive?.variantKey ? `${id}::${event.archive.variantKey}` : id;
}

function replaceEventText(event: GameEvent, replacer: (text: string) => string): GameEvent {
  return {
    ...event,
    title: replacer(event.title ?? ""),
    body: Array.isArray(event.body) ? event.body.map(replacer) : [],
    quote: event.quote ? replacer(event.quote) : event.quote,
    choices: event.choices.map((choice) => ({ ...choice, title: replacer(choice.title), preview: replacer(choice.preview ?? ""), result: replacer(choice.result ?? "") })),
  };
}

export function resolveEventTextVariables(event: GameEvent): GameEvent {
  const values = event.textVariables;
  if (!values) return event;
  return replaceEventText(event, (text) => text.replace(/\{([^{}]+)\}/g, (token, key) =>
    Object.hasOwn(values, key) ? values[key] : token));
}

export function applyStoryTextOverride(event: GameEvent, entries: Record<string, StoryTextOverride>, npcNames: Record<string, string> = {}) {
  const legacyFamilyLetter = event.id === "keepsake-letter-open-family" && event.archive?.variantKey?.startsWith("family-")
    ? entries[`${event.id}::family`] : undefined;
  const override = entries[eventTextKey(event)] ?? legacyFamilyLetter ?? entries[event.id];
  if (!override) return event;
  const customized = {
    ...event,
    title: override.title ?? event.title,
    body: override.body ?? event.body,
    quote: override.quote ?? event.quote,
    choices: event.choices.map((choice) => ({
      ...choice, ...(override.choices?.[choice.textAlias ?? choice.id] ?? {}), ...(override.choices?.[choice.id] ?? {}),
    })),
  };
  const npcId = eventNpcId(event);
  const npcName = npcId ? npcNames[npcId] : undefined;
  const named = npcName ? replaceEventText(customized, (text) => text.replaceAll("{NPC}", npcName)) : customized;
  return resolveEventTextVariables(named);
}

export function loadStoryTextOverrides(): Record<string, StoryTextOverride> {
  return overrides;
}
