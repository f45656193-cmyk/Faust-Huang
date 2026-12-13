import type { ReactElement } from "react";
import type { PlayerGender } from "./relationship-content";

export function originTitle(origin: { id: string; title: string }, gender: PlayerGender): string {
  return origin.id === "coach-family" && gender === "female" ? "竞赛教练之女" : origin.title;
}

export function OriginPortrait({ id, gender }: { id: string; gender: PlayerGender }): ReactElement {
  return (
    <div
      className="origin-portrait"
      aria-hidden="true"
      style={{ backgroundImage: `url(./origin-${id}-${gender}.webp)` }}
    />
  );
}
