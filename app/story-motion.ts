export type StoryMotion = "none" | "typewriter" | "fade";

export function eventStoryMotion(id: string): StoryMotion {
  if (id === "origin-why-biology") return "typewriter";
  if (id.startsWith("why-again-") || id.startsWith("couple-answer-")) return "fade";
  if (id === "opening-selection-notice" ||
      /^(provincial-[12]-hotel|national-[12]-eve)$/.test(id) ||
      /^forced-breakup-farewell-.+-(meeting|exposed)$/.test(id) ||
      /^bondstory-.+-(confession|after-exam-answer|reunion-after|friend-vow)$/.test(id)) {
    return "typewriter";
  }
  if (/^(provincial-[12]-official-result|national-[12]-(list-revision|award)|keepsake-letter-open-future)$/.test(id)) {
    return "fade";
  }
  if (/^low-san-(clinic|conference|recovery|collapse)-/.test(id)) return "fade";
  return "none";
}

export function postStoryMotion(stage: string): StoryMotion {
  if (stage === "gaokao-eve") return "typewriter";
  if (stage === "dropout-receipt") return "fade";
  if (stage === "score-release" || stage === "admission" || stage === "ending") return "fade";
  return "none";
}

export function retirementStoryMotion(step: number): StoryMotion {
  return step === 1 ? "fade" : "typewriter";
}

// Each item is a UTF-16 offset at the end of a displayed character.
export function storyCharacterEnds(text: string): number[] {
  if (typeof Intl.Segmenter === "function") {
    const segments = new Intl.Segmenter("zh", { granularity: "grapheme" }).segment(text);
    return Array.from(segments, ({ index, segment }) => index + segment.length);
  }
  // Older browsers may lack Segmenter. Preserve surrogate pairs there too.
  let end = 0;
  return Array.from(text, (character) => (end += character.length));
}

export function storyTypingDuration(characters: number): number {
  return Math.min(2400, Math.max(480, characters * 15));
}

export function storyVisibleCharacters(total: number, heading: number, progress: number): number {
  if (total === 0 || progress >= 1) return total;
  // Keep a short opening question readable before moving on to the longer paragraphs.
  const headingShare = heading / total;
  if (heading === 0 || headingShare >= 0.2) return Math.max(1, Math.floor(progress * total));
  const visible = progress <= 0.2
    ? progress / 0.2 * heading
    : heading + (progress - 0.2) / 0.8 * (total - heading);
  return Math.max(1, Math.floor(visible));
}
