/* dev-expert · anti-slop: P5 H4 E4 S5 R5 V4 */
import type { ReactElement } from "react";

type CampusPlace = "cover" | "calendar" | "event" | "result";
type CampusSceneProps = { place?: CampusPlace; date?: Date };
const views = {
  cover: "-34 0 288 78",
  calendar: "32 0 170 78",
  event: "0 0 226 78",
  result: "-78 0 376 78",
};

function seasonOf(month: number) {
  if (month < 2 || month === 11) return "winter";
  if (month < 5) return "spring";
  if (month < 8) return "summer";
  return "autumn";
}

// The same courtyard, seen from the covered walkway. Keep the full panorama
// behind the narrow calendar crop so the tower stays in frame on small screens.
export function CampusScene({ place = "cover", date }: CampusSceneProps): ReactElement {
  const season = seasonOf(date?.getMonth() ?? 6);
  const evening = place === "result";
  const winter = season === "winter";
  return (
    <svg
      className={`campus-scene campus-${place}`}
      data-season={season}
      aria-hidden="true"
      focusable="false"
      viewBox={views[place]}
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
    >
      <path fill="var(--sky)" d="M-78 0H298V78H-78Z" />
      <path fill="var(--haze)" d="M-78 12H298V78H-78Z" />
      <path fill="var(--horizon)" d="M-78 27H298V78H-78Z" />
      {evening ? (
        <g fill="var(--light)">
          <path d="M64 7h3v1h-2v3h1v1h4v-1h1v2h-2v1h-5v-1h-1v-1h-1V9h1V8h1Z" />
          <path d="M-52 6h1v1h-1ZM-27 19h1v1h-1ZM28 9h1v1h-1ZM49 14h1v1h-1ZM82 5h1v1h-1ZM117 10h1v1h-1ZM159 6h1v1h-1ZM179 12h1v1h-1ZM241 7h1v1h-1ZM267 16h1v1h-1ZM277 10h1v1h-1Z" />
        </g>
      ) : (
        <path fill="var(--light)" d="M56 12h8v1h2v2h2v2h1v8h-1v2h-2v2h-2v1h-8v-1h-2v-2h-2v-2h-1v-8h1v-2h2v-2h2Z" />
      )}
      <path fill="var(--cloud)" d="M-78 19h31v-3h18v-2h5v-4h14v3h19v2h5v2h11v1h12v2H-8v1h-70ZM34 23h41v1H49v1H29v-1h5ZM78 18h12v-2h9v-4h11V9h8v2h6v2h12v2h8v2h18v1ZM163 20h26v-4h9v-3h14v-2h17v4h13v4h9v1h22v1H163Z" />
      <path fill="var(--distant)" d="M-78 33h6v-3h12v6h9v-9h25v3h6v4h15v-4h9v-4h12v8h7v4h5v-7h5v3h5v-5h9v10h7v-5h11v-3h8v-5h14v4h9v6h23v-7h16v3h29v6h20v-9h23v3h8v5h12v-8h12v-5h8v7h9v3h7v-8h19v6h8v2h21v32H-78Z" />
      <path fill="var(--distant-trees)" d="M-78 45h14v-4h4v-2h6v3h6v2h17v-2h3v-4h14v3h4v4H4v-3h9v-2h12v3h6v2h9v-3h7v-3h7v3h8v-2h3v-3h11v4h4v-2h6v3h67v4h43v-4h9v-4h13v4h14v3h21v-4h6v-3h8v3h13v2h18v21H-78Z" />
      {!evening && <path fill="var(--roof)" d="M77 11h2v1h2v1h1v-1h2v-1h2v1h-2v1h-1v1h-3v-1h-1v-1h-2ZM88 6h2v1h2V6h2v1h-2v1h-2V7h-2Z" />}
      <TeachingBlock evening={evening} winter={winter} />
      <path fill="var(--track)" d="M-78 62H298V78H-78Z" />
      <path fill="var(--court)" d="M-78 64H298V66H-78ZM27 69h84v-1h26v1h93v1H27ZM164 73h60v1h-60ZM-70 75h149v1H-70Z" />
      <path fill="var(--chalk)" d="M-78 66h168v1H-78ZM172 65h126v1H172ZM43 73h55v1H43ZM142 70h4v1h7v1h5v1h-6v-1h-7v-1h-3ZM145 74h101v1H145Z" />
      <path fill="var(--roof)" d="M41 47h2v20h-2ZM39 65h2v2h-2ZM38 42h8v8h-8Z" />
      <path fill="var(--chalk)" d="M39 43h6v6h-6Z" />
      <path fill="var(--brick)" d="M40 46h4v1h-4ZM38 48h8v1h-8Z" />
      <path fill="var(--chalk)" d="M40 49h1v3h-1ZM43 49h1v3h-1ZM41 52h2v1h-2Z" />
      {evening ? (
        <path fill="var(--light)" opacity=".42" d="M106 62h8v2h-9v1h-4v-1h5ZM170 62h8v1h-4v1h-7v-1h3Z" />
      ) : (
        <>
          <Student x={77} />
          <Student x={86} bag />
        </>
      )}
      <path fill="none" stroke="var(--trunk)" d="M-78 4Q-49 18 -9 6Q23 15 46 7M204 7Q243 23 298 6M204 11Q255 28 298 9" />
      <PlaneTree x={1} winter={winter} />
      <PlaneTree x={222} winter={winter} mirror />
      {season === "spring" && (
        <path fill="var(--blossom)" d="M15 12h3v2h-3ZM32 18h2v2h-2ZM35 15h2v2h-2ZM30 7h2v2h-2ZM8 28h2v2H8ZM193 16h3v2h-3ZM185 19h2v2h-2ZM199 11h2v2h-2ZM204 23h3v2h-3ZM207 17h2v2h-2Z" />
      )}
      {season === "autumn" && (
        <path fill="var(--leaf-light)" d="M19 45h2v1h-2ZM26 54h1v2h-1ZM33 68h3v1h-3ZM46 70h2v1h-2ZM52 72h4v1h-4ZM193 43h2v1h-2ZM197 68h3v1h-3ZM187 71h2v1h-2ZM207 65h3v1h-3Z" />
      )}
      {/* A bike propped against the tree, even after the court empties. */}
      <g fill="none" stroke="var(--trunk)" transform="translate(195 67)">
        <circle r="4" />
        <circle cx="13" r="4" />
        <path d="M0 0l4-5h7L6 0H0ZM6 0 3-7M13 0l-3-9h4" />
        <path strokeWidth="2" d="M1-7h5" />
      </g>
      <path fill="var(--trunk)" d="M-78 71h69v1h33v2h12v1h8v2h19v1H-78ZM185 78v-2h8v-1h15v-2h28v-2h62v7Z" />
    </svg>
  );
}

function TeachingBlock({ evening, winter }: { evening: boolean; winter: boolean }): ReactElement {
  return (
    <g>
      <path fill="var(--brick)" d="M82 30h109v32H82ZM189 38h18v24h-18Z" />
      <path fill="var(--wall)" d="M82 30h91v32H82ZM175 30h6v32h-6ZM191 39h16v23h-16Z" />
      <path fill="var(--roof)" d="M80 29h113v2H80ZM186 37h23v2h-23ZM90 26h10v3H90ZM168 25h3v4h-3Z" />
      <path fill="var(--brick)" d="M83 31h99v2H83ZM83 41h99v2H83ZM83 51h99v2H83Z" />
      {winter && <path fill="var(--chalk)" d="M80 28h113v1H80ZM190 36h19v1h-19Z" />}
      {[0, 1, 2].map((floor) => (
        <g key={floor} transform={`translate(0 ${floor * 10})`}>
          <path fill="var(--glass)" d="M86 34h84v5H86ZM176 34h3v5h-3ZM183 34h5v5h-5Z" />
          <path fill="var(--sunlit)" d="M90 34h13v5H90ZM119 34h6v5h-6ZM149 34h11v5h-11Z" />
          <path fill="var(--roof)" d="M86 34h84v1H86ZM86 36h84v1H86ZM93 34h1v5h-1ZM109 34h1v5h-1ZM120 34h1v5h-1ZM145 34h1v5h-1ZM161 34h1v5h-1Z" />
          <path fill="var(--wall)" d="M100 33h3v7h-3ZM115 33h3v7h-3ZM152 33h3v7h-3Z" />
        </g>
      ))}
      <path fill="var(--glass)" d="M194 43h11v5h-11ZM194 53h11v5h-11Z" />
      {evening && (
        <g fill="var(--light)">
          <path d="M86 35h7v1h-7ZM94 35h6v1h-6ZM86 37h7v2h-7ZM94 37h6v2h-6ZM140 45h5v1h-5ZM146 45h6v1h-6ZM140 47h5v2h-5ZM146 47h6v2h-6Z" />
          <path fill="var(--roof)" d="M143 48h1v1h-1ZM148 47h1v2h-1ZM149 48h1v1h-1Z" />
          <path d="M103 57h6v2h-6ZM110 57h5v2h-5ZM166 55h4v4h-4Z" />
        </g>
      )}
      <path fill="var(--roof)" d="M130 6h1v18h-1Z" />
      <path fill="var(--flag)" d="M131 7h6v1h6V7h2v6h-2v1h-6v-1h-6Z" />
      <path fill="var(--brick)" d="M123 21h17v41h-17Z" />
      <path fill="var(--roof)" d="M122 21h19v2h-19ZM124 39h14v2h-14ZM125 43h3v9h-3ZM130 43h3v9h-3ZM135 43h3v9h-3Z" />
      <path fill="var(--chalk)" d="M123 20h17v1h-17ZM129 25h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1v-5h1v-2h2Z" />
      <path fill="var(--roof)" d={evening ? "M131 26h1v5h-4v-1h3Z" : "M131 30h1v4h-1v-3h-4v-1h4Z"} />
      <path fill="var(--roof)" d="M121 54h20v2h-20ZM123 56h16v6h-16Z" />
      <path fill="var(--wall)" d="M121 53h20v1h-20ZM130 56h2v6h-2ZM124 56h1v6h-1ZM137 56h1v6h-1Z" />
      <path fill="var(--leaf)" d="M69 62v-5h5v-2h3v-2h8v3h5v3h6v-2h5v3h9v-2h6v2h4v2ZM142 62v-2h3v-2h3v1h11v-3h5v2h12v-4h4v-2h6v1h4v3h2v1h8v5Z" />
      <path fill="var(--leaf-light)" d="M74 56h3v-2h5v2h-4v1h-4ZM90 59h5v1h-5ZM176 54h5v-1h5v1h-3v1h-7Z" />
    </g>
  );
}

function Student({ x, bag }: { x: number; bag?: boolean }): ReactElement {
  return (
    <g transform={`translate(${x} 54)`}>
      <path fill="var(--trunk)" d="M1 0h4v4H1ZM0 4h5v6H0ZM1 10h2v4H1ZM4 10h1v3h1v1H4Z" />
      <path fill="var(--light)" d="M3 2h2v2H3ZM1 4h4v5H1Z" />
      <path fill="var(--uniform)" d="M1 5h4v1H1ZM1 6h1v3H1Z" />
      <path fill={bag ? "var(--flag)" : "var(--uniform)"} d="M-1 5h3v5h-3Z" />
      <path fill="var(--roof)" d="M-4 14h10v1H-4Z" />
    </g>
  );
}

function PlaneTree({ x, mirror, winter }: { x: number; mirror?: boolean; winter: boolean }): ReactElement {
  return (
    <g transform={`translate(${x} 0) scale(${mirror ? -1 : 1} 1)`}>
      <path fill="var(--trunk)" d="M-6 74v-5h2V57h1V33h-2v-5h-5v-4h-5v-3h-5v-4h-8v-2h-6v-2h-5v-1h7v2h6V5h1v6h2v6h5v3h6v2h6v2h3v-9h-2V9h-1V0h2v6h1v7h2v7h2v9h3v-4h4v-3h4V12h2v8h4v-3h6v-4h3V4h1v7h3V8h3V5h2v2h-1v3h-3v3h-3v3h-4v3h-4v2h-3v2h-5v2H9v4H6v4H4v7H3v7h1v15h1v8h3v3h10v2Z" />
      <path fill="var(--leaf)" d="M-3 50h1v9h-1ZM2 32h2v3H2ZM-2 39h1v4h-1ZM2 54h1v3H2Z" />
      <path fill="var(--chalk)" d="M-4 63h9v2h-9ZM-4 67h9v1h-9Z" />
      <path fill="var(--trunk)" d="M21 18h7v-1h9v1h7v1h-8v-1h-6v1h-9ZM34 18v-4h-1v-2h1v1h1v5Z" />
      {!winter && (
        <>
          <path fill="var(--leaf)" d="M-49 0h94v4h-4v3h-6v3h-4v4h-5v-2h-7v4h-4v-1H9v4H5v-4H0v3h-7v-5h-4v4h-4v-2h-9v-4h-6v3h-5v-4h-7V7h-7ZM-37 17h9v2h8v2h6v3h-4v3h-8v-3h-8v-3h-3ZM21 18h4v-3h5v-1h8v2h5v3h-3v2h-5v3h-4v-3H21ZM5 28h4v-4h5v-2h4v4h-2v3h-5v3H5Z" />
          <path fill="var(--trunk)" d="M-28 0h55v3h-7v3h-9v3H1v3h-8v-2h-7V7h-6V5h-8Z" />
          <path fill="var(--leaf-light)" d="M40 2h5v3h-5ZM34 7h3v2h-3ZM28 8h3v3h-3ZM31 16h4v-2h3v3h-7ZM35 20h4v1h-4ZM15 10h4v2h-4ZM12 12h2v3h-2ZM9 25h5v2H9ZM18 29h2v2h-2ZM5 23h2v1H5ZM-18 21h4v2h-4ZM-25 18h4v2h-4ZM-30 11h4v2h-4Z" />
        </>
      )}
      <path fill="var(--leaf)" d="M-60 73v-7h9v-4h13v4h7v-6h10v5h4v2h6v5h2v3ZM8 74v-4h4v-3h5v2h6v3h8v2Z" />
      <path fill="var(--leaf-light)" d="M-48 63h4v2h-4ZM-31 61h6v1h-6ZM14 67h3v2h-3ZM8 70h4v1H8ZM29 70h3v1h-3Z" />
    </g>
  );
}
