"use client";

import { useRef } from "react";
import type { RomanceScene } from "./romance-art";

type SeasonArt = "review-spring" | "review-summer" | "review-autumn" | "review-winter";
type ExamArt = "league-exam" | "exam-hotel" | "national-hall" | "national-practical" | "national-theory"
  | "gaokao-eve" | "gaokao-gate" | "gaokao-release" | "biology-class";
type SchoolPrint = "campus-private" | "campus-county" | "campus-public" | "campus-commons";
export type Illustration = SchoolPrint | "campus-class" | "campus-studio" | "campus-atrium"
  | "campus-stream" | "campus-screen" | "campus-office" | "campus-evening"
  | "summer-corridor" | "late-study" | "rainy-hall" | "home-desk" | "exam-recap"
  | "rivals-board" | "journal-desk" | SeasonArt | ExamArt | RomanceScene
  | "last-bus" | "school-canteen" | "broadcast-room" | "borrowed-pages"
  | "lost-sunday" | "paper-moth" | "waterline" | "pillow-words";

export function seasonalScene(date: Date): SeasonArt {
  const month = date.getMonth() + 1;
  return month >= 3 && month <= 5 ? "review-spring" : month >= 6 && month <= 8 ? "review-summer"
    : month >= 9 && month <= 11 ? "review-autumn" : "review-winter";
}

export function classroom(school: SchoolPrint) {
  if (school === "campus-private") return "campus-atrium";
  if (school === "campus-county") return "campus-class";
  return "campus-studio";
}

export function illustrationFor(id: string, title: string, date?: Date, school?: SchoolPrint): Illustration {
  if (school && id.startsWith("access-")) {
    if (id.startsWith("access-home-") || id === "access-wealth") return "home-desk";
    if (id.startsWith("access-coach-") && !id.endsWith("-paper"))
      return school === "campus-private" ? "campus-stream" : "campus-screen";
    if (id === "access-count" || id === "access-count-peer" || id === "access-count-list" ||
        id === "access-county" || id === "access-end-coach-family") return "campus-office";
    if (id === "access-end-wealthy-family") return "home-desk";
    return /^access-(peer-|coach-|top|end-top)/.test(id) ? classroom(school) : school;
  }
  if (/^(provincial-[12]-hotel|national-[12]-(eve|rest-day|theory-night|list-revision))$/.test(id)) return "exam-hotel";
  if (/^provincial-[12]-(post-route|evaluation-draft|official-result)$/.test(id)) return "league-exam";
  if (/^national-[12]-(opening|award)$/.test(id)) return "national-hall";
  if (/^national-[12]-experiment-day$/.test(id)) return "national-practical";
  if (/^(origin-county-missing-resource|item-slide-box-discovery|keepsake-labels-field-note|achievement-zero-plus-five)$/.test(id)) return "biology-class";
  if (/^challenge-(duty-(bell|tape|dish)|bus-duty-(roll|borrow-lost)|stray-duty)$/.test(id)) return "broadcast-room";
  if (/^challenge-(bus($|-after-|-terminal)|stray-bus$)/.test(id)) return "last-bus";
  if (/^challenge-borrow-(slow|reply|clean)$/.test(id)) return "borrowed-pages";
  if (id === "challenge-stray-sunday") return "lost-sunday";
  if (id === "challenge-stray-rush") return "pillow-words";
  if (id === "challenge-stray-focus") return "paper-moth";
  if (id === "challenge-stray-tide") return "waterline";
  if (id === "challenge-stray-ninth") return "late-study";
  if (/^campus-story-(ink|queue)$/.test(id) || /食堂|小炒窗口/.test(title)) return "school-canteen";
  if (/allowance|family|parent|零花钱|父母|家里|爸爸|妈妈|客厅|餐桌/.test(id + title)) return "home-desk";
  if (/low-san|health-|retirement|breakup|teammate-|下雨|雨天|雨伞|离开|分手|告别|退赛|退学/.test(id + title)) return "rainy-hall";
  if (/晚自习|晚饭|傍晚|熄灯|前夜|深夜|夜里|晚霞|放学后|凌晨/.test(title))
    return school ? "campus-evening" : "late-study";
  if (/^habit-|^breath-/.test(id)) return "exam-recap";
  if (date && /操场|车棚|球场|远足|运动会|校门|放学路上/.test(title)) return seasonalScene(date);
  if (school && /教室|早读|同桌|课间|课桌|讲台|黑板|座位/.test(title)) return classroom(school);
  if (school && /^(origin-serial-|county-|campus-story-)|走廊|连廊|教学楼|图书馆/.test(id + title)) return school;
  if (/白天|清早|早读|早上|早餐|上午|中午|午饭|太阳|运动会|升旗/.test(title)) return "summer-corridor";
  return /exam|national|training|breath-|assessment|review|study|mock|考场|模考|自习|成绩单/.test(id + title)
    ? school ? "campus-evening" : "late-study" : date && date.getMonth() !== 6 && date.getMonth() !== 7 ? seasonalScene(date) : school ?? "summer-corridor";
}

// Keep scene ids stable for saves, selectors and the four seasonal calendars.
export function CampusArt({ scene, playerGender }: { scene: Illustration; playerGender?: "male" | "female" }) {
  const file = scene === "league-exam" ? "campus-exam" : scene === "exam-recap" ? "campus-recap"
    : playerGender === "male" && scene.startsWith("review-") ? scene + "-male"
    : playerGender === "female" && scene === "late-study" ? "late-study-female" : scene;
  return <div className="school-print" data-print={scene} aria-hidden="true">
    <span style={{ backgroundImage: `url(./${file}.webp)` }} />
  </div>;
}

export function VisualSettings({ art, effects, toggleArt, toggleEffects }: {
  art: boolean;
  effects: boolean;
  toggleArt: () => void;
  toggleEffects: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="open-visuals" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>画面设置</button>
    <dialog ref={dialog} className="visual-settings" aria-label="画面设置">
      <h2>画面设置</h2>
      <label>场景插画<input type="checkbox" checked={art} onChange={toggleArt} /></label>
      <label>低 SAN 视觉<input type="checkbox" checked={effects} onChange={toggleEffects} /></label>
      <form method="dialog"><button type="submit">完成</button></form>
    </dialog>
  </>;
}
