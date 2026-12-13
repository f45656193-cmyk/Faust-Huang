"use client";

import { useEffect, useState, type ReactNode } from "react";

export const rankingWaitMs = 5000;

// Keep the interlude out of the simulation and its saves. In particular, the
// award title and choice should not even be in the accessibility tree yet.
export function NationalRanking({ children }: { children: ReactNode }) {
  const [announced, setAnnounced] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(true), rankingWaitMs);
    return () => window.clearTimeout(timer);
  }, []);
  if (announced) return children;
  return (
    <section className="national-ranking-wait" role="status" aria-live="polite">
      <p>全国决赛 · 颁奖典礼</p>
      <h2>正在统计排名</h2>
      <div className="ranking-track" aria-hidden="true">
        <span style={{ animationDuration: rankingWaitMs + "ms" }} />
      </div>
    </section>
  );
}
