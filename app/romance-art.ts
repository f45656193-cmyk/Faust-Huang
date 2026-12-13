import { optionalSchoolPeers, rivals, type GameEvent } from "./game-data.ts";

type Gender = "male" | "female";
type Setting = "date" | "message" | "kiosk";
export type RomanceScene = `${Setting}-${Gender}`;

// Match the whole playable ID, never a word in the title or a choice. In
// particular, the art must not give away which answer a confession will get.
const scenes = new Map<string, Setting>([
  ["bondstory-rival-gu-external-talk", "message"],
  ["bondstory-rival-gu-external-answer", "message"],
]);
const nightChapters = [
  "confession", "daily-late-message", "daily-voice-message-breath", "daily-exam-voice",
  "daily-homework-call", "daily-sleep-pact", "daily-family-call", "personality-reserved-need-alone",
];
for (const rival of [...rivals, ...optionalSchoolPeers]) {
  if (rival.scope !== "school-peer") continue;
  const prefix = `bondstory-${rival.id}-`;
  for (const chapter of nightChapters) scenes.set(prefix + chapter, "message");
  scenes.set(prefix + "ordinary-date", "kiosk");
  // campus-day also covers a mall, a board game and a record stall. For
  // ID-only saves, only these two schoolmates have the walk-home variants.
  scenes.set(prefix + "campus-day:reserved", "date");
  scenes.set(prefix + "campus-day:warm", "date");
  if (rival.id === "rival-qiao" || rival.id === "rival-team-reserve-a") {
    scenes.set(prefix + "campus-day", "date");
  }
}

export function romanceScene(id: string, playerGender: Gender): RomanceScene | undefined {
  const setting = scenes.get(id);
  return setting ? `${setting}-${playerGender}` : undefined;
}

export function romanceSceneForEvent(event: Pick<GameEvent, "id" | "archive">, playerGender: Gender) {
  const variant = event.id.endsWith("-campus-day") && event.archive?.variantKey;
  return romanceScene(variant ? event.id + ":" + variant : event.id, playerGender);
}
