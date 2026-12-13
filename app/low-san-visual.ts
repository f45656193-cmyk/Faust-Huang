import { lowSanFogIndices } from "./low-san.ts";

type TextField = HTMLElement | SVGElement;

function visibleTextFields(root: HTMLElement) {
  const groups = new Map<string, TextField[]>();
  for (const field of root.querySelectorAll("body *")) {
    if (!(field instanceof HTMLElement || field instanceof SVGElement) ||
        field.closest("script,style,template,noscript,[hidden],.visual-settings,.open-visuals")) continue;
    const hasText = [...field.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
    const textInput = field.matches("input:not([type=hidden],[type=checkbox],[type=radio],[type=range]),textarea,select");
    if (!hasText && !textInput) continue;
    const box = field.getBoundingClientRect();
    if (box.width <= 1 || box.height <= 1 || box.bottom <= 0 || box.right <= 0 ||
        box.left >= window.innerWidth || box.top >= window.innerHeight) continue;
    const style = window.getComputedStyle(field);
    if (style.visibility !== "visible" || style.opacity === "0") continue;
    const group = field.closest("button,a,input,textarea,select") ? "controls"
      : field.closest(".week-review-san,.week-review-changes,.moment-effects,.assessment-summary,.assessment-card") ? "recap"
      : field.closest(".event-result-effects,.journal-moment-effects") ? "recap"
        : field.closest("article,.event-card,.visual-novel-result,.future-epilogue") ? "story"
        : field.closest("header,aside,nav") ? "edge" : "screen";
    const list = groups.get(group);
    if (list) list.push(field);
    else groups.set(group, [field]);
  }
  return groups;
}

export function watchLowSanVisual(root: HTMLElement, level: "low" | "critical", tier: number, key: string) {
  root.dataset.sanAtmosphere = level;
  root.dataset.sanFogTier = String(tier);
  const marked = new Set<TextField>();
  const accessibility = ["(prefers-reduced-motion: reduce)", "(prefers-contrast: more)", "(forced-colors: active)"].map((query) => window.matchMedia(query));
  let frame = 0;
  let focusFrame = 0;
  let timer = 0;
  let handoverTimer = 0;
  let pulseKey = "";
  let firstPulse = true;
  let crossfadingToWash = false;
  let focusX = window.innerWidth / 2;
  let focusY = window.innerHeight / 2;
  const saveFocus = () => {
    focusFrame = 0;
    root.style.setProperty("--san-focus-x", `${focusX}px`);
    root.style.setProperty("--san-focus-y", `${focusY}px`);
  };
  const moveFocus = (event: PointerEvent) => {
    focusX = event.clientX;
    focusY = event.clientY;
    if (!focusFrame && root.dataset.sanPulse === "wash") focusFrame = requestAnimationFrame(saveFocus);
  };
  const focusControl = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
    const box = event.target.getBoundingClientRect();
    focusX = box.x + box.width / 2;
    focusY = box.y + box.height / 2;
    if (!focusFrame && root.dataset.sanPulse === "wash") focusFrame = requestAnimationFrame(saveFocus);
  };
  const update = () => {
    frame = 0;
    if (crossfadingToWash) return;
    const page = root.querySelector("main.shell");
    const next = new Set<TextField>();
    if (page && pulseKey && root.dataset.sanPulse !== "wash") {
      for (const [group, fields] of visibleTextFields(root)) {
        const sceneKey = `${pulseKey}-${page.className}-${group}`;
        lowSanFogIndices(fields.length, sceneKey, tier).forEach((index) => next.add(fields[index]));
      }
    }
    for (const field of next) if ([...next].some((other) => other !== field && other.contains(field))) next.delete(field);
    for (const field of marked) if (!next.has(field)) {
      delete field.dataset.sanFog;
      marked.delete(field);
    }
    for (const field of next) if (!marked.has(field)) {
      field.dataset.sanFog = "";
      marked.add(field);
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  const observer = new MutationObserver(schedule);
  observer.observe(root, { subtree: true, childList: true });
  const endPulse = () => {
    pulseKey = "";
    crossfadingToWash = false;
    delete root.dataset.sanPulse;
    schedule();
  };
  const runPulse = () => {
    if (document.hidden || accessibility.some((query) => query.matches)) return;
    const entropy = Math.random();
    pulseKey = `${key}-${entropy}`;
    const wash = tier >= 5 && (firstPulse || (root.dataset.sanPulse !== "wash" && entropy < 0.62));
    root.dataset.sanPulse = wash ? "wash" : "fields";
    firstPulse = false;
    if (wash) {
      saveFocus();
      // Keep the old field blur until the whole-screen layer has faded in.
      crossfadingToWash = marked.size > 0;
      if (crossfadingToWash) handoverTimer = window.setTimeout(() => {
        crossfadingToWash = false;
        schedule();
      }, 190);
    }
    schedule();
    timer = window.setTimeout(runPulse, wash ? 820 + tier * 180 : 2250 + Math.random() * 1200);
  };
  const resetPulse = () => {
    window.clearTimeout(timer);
    window.clearTimeout(handoverTimer);
    endPulse();
    runPulse();
  };
  runPulse();
  for (const query of accessibility) query.addEventListener("change", resetPulse);
  document.addEventListener("visibilitychange", resetPulse);
  if (tier >= 5) {
    window.addEventListener("pointermove", moveFocus, { passive: true });
    window.addEventListener("pointerdown", moveFocus, { passive: true });
    document.addEventListener("focusin", focusControl);
  }
  window.addEventListener("resize", schedule);
  window.addEventListener("scroll", schedule, { passive: true, capture: true });
  return () => {
    observer.disconnect();
    for (const query of accessibility) query.removeEventListener("change", resetPulse);
    document.removeEventListener("visibilitychange", resetPulse);
    window.removeEventListener("pointermove", moveFocus);
    window.removeEventListener("pointerdown", moveFocus);
    document.removeEventListener("focusin", focusControl);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("scroll", schedule, true);
    window.clearTimeout(timer);
    window.clearTimeout(handoverTimer);
    if (frame) cancelAnimationFrame(frame);
    if (focusFrame) cancelAnimationFrame(focusFrame);
    for (const field of marked) delete field.dataset.sanFog;
    delete root.dataset.sanAtmosphere;
    delete root.dataset.sanFogTier;
    delete root.dataset.sanPulse;
    root.style.removeProperty("--san-focus-x");
    root.style.removeProperty("--san-focus-y");
  };
}
