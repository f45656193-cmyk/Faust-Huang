"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { storyCharacterEnds, storyTypingDuration, storyVisibleCharacters, type StoryMotion } from "./story-motion";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(notify: () => void): () => void {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

const readReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const readServerMotion = () => true;

type PassageLine = { text: string; className?: string; as?: "p" | "h2" | "blockquote" };

export function StoryPassage({ lines, motion }: { lines: PassageLine[]; motion: StoryMotion }) {
  if (motion === "typewriter") return <TypewriterPassage lines={lines} />;
  return lines.map(({ text, className, as: Element = "p" }, index) => (
    <Element key={index} className={[className, motion === "fade" && "story-fade-in"].filter(Boolean).join(" ")}>
      {text}
    </Element>
  ));
}

function TypewriterPassage({ lines }: { lines: PassageLine[] }) {
  const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, readReducedMotion, readServerMotion);
  const [progress, setProgress] = useState(0);
  const endsByLine = useMemo(() => lines.map(({ text }) => storyCharacterEnds(text)), [lines]);
  const characters = endsByLine.reduce((sum, ends) => sum + ends.length, 0);
  const running = !reducedMotion && progress < 1 && characters > 0;
  const duration = storyTypingDuration(characters);

  useEffect(() => {
    if (!running) return;
    const started = performance.now();
    const timer = window.setInterval(() => {
      const fraction = Math.min(1, (performance.now() - started) / duration);
      setProgress(fraction);
      if (fraction === 1) window.clearInterval(timer);
    }, 32);
    return () => window.clearInterval(timer);
  }, [running, duration]);

  const heading = lines[0]?.as === "h2" ? endsByLine[0].length : 0;
  const visible = running ? storyVisibleCharacters(characters, heading, progress) : characters;
  return lines.map(({ text, className, as: Element = "p" }, index) => {
    const ends = endsByLine[index];
    const offset = endsByLine.slice(0, index).reduce((sum, line) => sum + line.length, 0);
    const count = Math.min(Math.max(0, visible - offset), ends.length);
    const visibleEnd = count === 0 ? 0 : ends[count - 1];
    return (
      <Element key={index} className={className}>
        {running ? (
          <span className="story-typing-layer" data-story-typing="">
            <span className="story-typing-original">{text}</span>
            <span className="story-typing-preview" aria-hidden="true">{text.slice(0, visibleEnd)}</span>
          </span>
        ) : text}
      </Element>
    );
  });
}
