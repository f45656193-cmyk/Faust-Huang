import type { CSSProperties } from "react";

// Each drawing has its own 40 px canvas. Keep the transparent edge even in
// the small drawer slots; the atlas's background scale would crop these.
export function icon(paths: string): CSSProperties {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" shape-rendering="crispEdges">'
    + paths.trim().replace(/\s+/g, " ") + "</svg>";
  return {
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    backgroundPosition: "center",
    backgroundSize: "contain",
    backgroundRepeat: "no-repeat",
    imageRendering: "pixelated",
  };
}

const icons = new Map<string, CSSProperties>([
  // Vented observation box, a leaf under the lens.
  ["field-kit", icon(`
    <path fill="#302320" d="M3 13 9 7 26 5 33 9V28L26 33 6 35 4 33Z"/>
    <path fill="#8a9c81" d="M5 17 26 14V31L6 33Z"/>
    <path fill="#e2edd0" d="M6 18 24 16V28L7 30Z"/>
    <path fill="#668776" d="M26 15 32 11V27L26 31Z"/>
    <path fill="#afd2b5" d="M27 17 31 14V23L27 26Z"/>
    <path fill="#534332" d="M6 30 12 28 16 29 21 26 26 28V31L6 33Z"/>
    <path fill="#aa7446" d="M8 31 11 29H13V30H17L22 28H24V30L8 32Z"/>
    <path fill="#485f3a" d="M14 29V26H10V25H8V21H13V22H15V25H16V19H18V17H23V22H22V24H19V25H17V27H16V29Z"/>
    <path fill="#8daa45" d="M9 22H12V23H14V25H12V24H10V23H9ZM17 22V19H19V18H22V19H21V20H19V22Z"/>
    <path fill="#fffcde" d="M7 19H9V21H7ZM7 24H8V28H7Z"/>
    <path fill="#302320" d="M3 13 9 7 26 5 33 9V14L26 18 4 20Z"/>
    <path fill="#547052" d="M4 14 25 12 32 9V13L25 17 5 19Z"/>
    <path fill="#a4b869" d="M4 13 10 8 25 6 32 9 24 13 4 15Z"/>
    <path fill="#e6de96" d="M5 14 11 8 24 7 12 9 9 13 23 12 24 13Z"/>
    <path fill="#3b4b35" d="m12 12 3-3h2l-3 3zm4 0 3-3h2l-3 3zm5-1 3-3h2l-3 3zM25 14 32 10V13L25 17Z"/>
    <path fill="#302320" d="M19 20H21V17H24V15H30V17H33V20H35V26H33V28L38 33V36H36V38H33L28 32H24V31H21V28H19Z"/>
    <path fill="#bf7840" d="M20 20H22V18H24V16H30V18H32V20H34V26H32V28H30V30H24V29H22V27H20Z"/>
    <path fill="#ffe19c" d="M20 20H22V18H24V16H30V18H25V19H23V21H22V25H20Z"/>
    <path fill="#403530" d="M22 21H23V19H25V18H29V19H31V21H32V26H30V28H24V27H22Z"/>
    <path fill="#7caaa6" d="M23 21H24V20H26V19H29V20H30V21H31V25H29V27H25V26H23Z"/>
    <path fill="#d6eee1" d="M23 21H25V20H29V21H27V23H25V25H23ZM28 25H30V26H28Z"/>
    <path fill="#fffced" d="M24 21H26V23H24ZM30 22H31V23H30Z"/>
    <path fill="#89543a" d="m30 31 2-2 5 5-2 3Zm1 0 1-1 3 3-1 1Z"/>
    <path fill="#e1ac63" d="m30 31 2-2 1 1-2 2z"/>
  `)],
  // A small fan of species cards. The butterfly is printed on the top card.
  ["card-game", icon(`
    <path fill="#342422" d="M2 11 17 4 29 26 13 34ZM8 6 27 3 31 30 13 33Z"/>
    <path fill="#bc5435" d="M4 12 15 7 27 25 13 32Z"/>
    <path fill="#fccc84" d="M4 12 10 9 10 11 6 13 12 25 12 28Z"/>
    <path fill="#493428" d="M8 6 27 3 31 30 13 33Z"/>
    <path fill="#fae3b3" d="M10 7 26 5 29 29 14 31Z"/>
    <path fill="#35596b" d="M12 9 25 6 28 26 15 28Z"/>
    <path fill="#a8ced1" d="M13 10H15V13H13ZM14 15H17V16H14Z"/>
    <path fill="#332423" d="M18 6 38 11 31 37 11 33Z"/>
    <path fill="#b89163" d="M19 8 36 12 30 36 13 32Z"/>
    <path fill="#fff0c9" d="M19 8 36 12 30 34 13 30Z"/>
    <path fill="#405941" d="M20 10 34 13 30 28 16 25Z"/>
    <path fill="#708e5f" d="M21 11 33 14 30 25 17 23Z"/>
    <path fill="#243635" d="M19 13H23V14H25V16H26V14H27V16H28V15H33V18H32V20H30V21H31V24H30V25H27V24H25V22H23V23H20V22H19V19H21V18H20V16H19Z"/>
    <path fill="#e58235" d="M20 14H23V15H24V16H25V19H22V18H21V16H20ZM26 20V18H28V17H29V16H32V18H31V19H29V20ZM26 21H29V22H30V24H28V23H26ZM21 19H24V21H23V22H21Z"/>
    <path fill="#ffd061" d="M21 14H23V16H21ZM22 17H24V18H22ZM29 17H31V18H29ZM27 21H29V22H27ZM21 20H22V21H21Z"/>
    <path fill="#704633" d="M17 27 29 30 28 31 16 28ZM16 29 23 31 22 32 16 30Z"/>
    <path fill="#ba5133" d="M28 32H30V34H28Z"/>
  `)],
  // An empty slide case: numbered dividers, a brass latch and the lid's index.
  ["slide-box", icon(`
    <path fill="#27212a" d="M3 8 29 3 32 5 34 18 38 24V30L12 37 5 29V23L3 10Z"/>
    <path fill="#4e7289" d="M4 9 29 4 31 6 33 18 7 23Z"/>
    <path fill="#95b7be" d="M4 9 29 4 30 5 6 10 8 21 7 22Z"/>
    <path fill="#314454" d="M7 10 29 6 31 17 9 22Z"/>
    <path fill="#dfbc8d" d="M9 11 28 7 30 16 10 20Z"/>
    <path fill="#fff0cb" d="M9 11 28 7 29 14 11 19Z"/>
    <path fill="#a65a48" d="M11 12 27 8V9L11 13Z"/>
    <path fill="#937965" d="M12 14 27 10V11L12 15ZM12 16 28 12V13L12 17ZM17 11H18L19 17H18ZM22 10H23L24 16H23Z"/>
    <path fill="#d09e52" d="M9 21H13V23H9ZM26 17H30V19H26Z"/>
    <path fill="#27212a" d="M5 23 32 17 38 24 12 31Z"/>
    <path fill="#90b6b7" d="M6 24 32 18 36 24 12 30Z"/>
    <path fill="#233446" d="M9 24 31 19 35 23 13 29Z"/>
    <path fill="#648da5" d="M10 24 12 23 16 28 14 29ZM14 23 16 22 20 27 18 28ZM18 22 20 21 24 26 22 27ZM22 21 24 20 28 25 26 26ZM26 20 28 19 32 24 30 25Z"/>
    <path fill="#f5e9c3" d="M11 24H13V25H11ZM15 23H17V24H15ZM19 22H21V23H19ZM23 21H25V22H23ZM27 20H29V21H27Z"/>
    <path fill="#30495d" d="M6 25 12 30V35L6 29Z"/>
    <path fill="#486883" d="M12 30 37 24V29L12 35Z"/>
    <path fill="#8eb4c3" d="M12 30 36 24V25L12 31ZM14 32H15V34H14Z"/>
    <path fill="#35272a" d="M21 27 28 25V31L21 33Z"/>
    <path fill="#dc9645" d="M22 28 27 26V30L22 31Z"/>
    <path fill="#ffdf8f" d="M22 28 27 26V28L22 29Z"/>
  `)],
  // A ceramic beaker with a spout, graduated markings and a loop handle.
  ["strange-mug", icon(`
    <path fill="#ceac7f" d="M13 7V5H14V3H16V6H15V8H16V10H14V8H13ZM20 9V7H22V5H21V2H23V4H24V7H23V9Z"/>
    <path fill="#312326" fill-rule="evenodd" d="M25 13H34V14H36V16H38V24H37V26H35V28H32V30H25ZM29 18V25H32V24H33V22H34V18Z"/>
    <path fill="#b5794d" fill-rule="evenodd" d="M28 14H34V15H35V17H37V23H36V25H34V27H31V29H28ZM29 17V26H32V25H34V23H35V18H34V17Z"/>
    <path fill="#ffdf9f" d="M29 14H34V15H35V17H33V16H29ZM34 24H35V25H34Z"/>
    <path fill="#302327" d="M3 11H8V10H12V9H23V10H27V11H30V13H31V16H30V31H29V33H26V35H22V36H13V35H9V34H7V32H6V17H5V15H3Z"/>
    <path fill="#97603d" d="M7 15H29V31H28V32H25V34H21V35H13V34H10V33H8V31H7Z"/>
    <path fill="#e7b66f" d="M7 15H26V31H24V33H20V34H13V33H10V32H8V30H7Z"/>
    <path fill="#ffe4a3" d="M8 16H19V32H12V31H9V29H8Z"/>
    <path fill="#fff4d4" d="M9 18H11V26H9ZM9 27H11V29H9Z"/>
    <path fill="#864731" d="M7 15H29V17H26V18H22V19H12V18H9V17H7Z"/>
    <path fill="#fff3d1" d="M4 12H9V11H13V10H23V11H27V12H29V13H30V15H27V16H23V17H12V16H8V15H6V14H4Z"/>
    <path fill="#6e3828" d="M8 13H11V12H14V11H22V12H26V13H28V14H26V15H22V16H13V15H10V14H8Z"/>
    <path fill="#3e2522" d="M10 14H13V13H23V14H26V15H22V16H13V15H10Z"/>
    <path fill="#c07b47" d="M12 13H16V14H12ZM18 14H20V15H18Z"/>
    <path fill="#4d5655" d="M17 20H23V22H17ZM17 23H20V24H17ZM17 25H21V26H17ZM17 27H20V28H17ZM17 29H23V31H17ZM24 20H25V22H24ZM24 29H25V30H24Z"/>
    <path fill="#bd8557" d="M26 19H27V28H26ZM14 32H16V33H14Z"/>
  `)],
]);

export function extraShopSpriteStyle(id: string): CSSProperties | undefined {
  return icons.get(id);
}
