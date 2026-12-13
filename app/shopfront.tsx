/* dev-expert · anti-slop: P5 H4 E4 S5 R5 V4 */
import type { ReactElement } from "react";

// One design pixel per SVG unit at the narrowest size.
const paint = {
  ink: "#132e2c", pine: "#184f3c", shade: "#246049", jade: "#359065", mint: "#8dc69a",
  leaf: "#83ab4b", sunLeaf: "#cbd96c", water: "#30736f", glass: "#70c5bd", ice: "#c5efe0",
  plum: "#553738", bark: "#794437", wood: "#aa603b", honey: "#e49a4c", amber: "#ffbf50",
  sand: "#e6bc7a", cream: "#ffe09a", light: "#fff7ce", red: "#bd4540", coral: "#f9754e",
};

function ColdCase(): ReactElement {
  return (
    <g>
      <path fill={paint.water} d="M12 11h36v29H12z" />
      <path fill={paint.ice} d="M14 12h32v1H14zm0 13h32v1H14z" />
      <path fill={paint.ink} d="M13 24h34v1H13zm0 2h34v2H13z" />
      <path fill={paint.mint} d="M15 14h1v10h-1zm0 14h1v11h-1z" />
      {[paint.coral, paint.coral, paint.amber, paint.glass, paint.glass].map((tint, index) => (
        <g key={index} transform={`translate(${17 + index * 6} 14)`}>
          <path fill={paint.ink} d="M1 0h3v3h1v7H0V3h1z" />
          <path fill={tint} d="M1 0h3v1H1zM2 2h1v1h1v6H0V4h1V3h1z" />
          <path fill={paint.light} d="M1 3h1v2H1zM0 6h4v2H0z" />
        </g>
      ))}
      {[paint.glass, paint.amber, paint.red, paint.red].map((tint, index) => (
        <g key={index} transform={`translate(${17 + index * 7} 29)`}>
          <path fill={tint} d="M0 1h6v8H0z" />
          <path fill={paint.ink} opacity=".32" d="M4 1h2v8H4z" />
          <path fill={paint.ice} d="M0 0h6v1H0zM0 9h6v1H0zM1 1h1v2H1zM0 5h2V4h2V3h2v2H4v1H2v1H0z" />
        </g>
      ))}
      <path fill={paint.ice} opacity=".18" d="M12 11h12L12 23zM29 11h4L12 32v-4zM36 11h7L15 39h-3v-4zM48 20v4L33 39h-4z" />
      <path fill={paint.mint} d="M11 10h1v29h-1zM47 10h2v29h-2z" />
      <path fill={paint.light} d="M46 20h2v10h-2z" />
    </g>
  );
}

function Stationery(): ReactElement {
  return (
    <g>
      <path fill={paint.shade} d="M97 10h34v29H97z" />
      <path fill={paint.ink} d="M98 23h32v4H98zm12-12h2v12h-2zm10 0h2v12h-2z" />
      <path fill={paint.honey} d="M97 23h34v1H97z" />
      <path fill={paint.sand} d="M100 13h8v10h-8zm14 4h4v6h-4zm9-2h6v8h-6z" />
      <path fill={paint.coral} d="M103 13h2v10h-2zm9 6h8v3h-8zm11-3h6v4h-6z" />
      <path fill={paint.cream} d="M99 15h10v2H99zm15-1h4v3h-4zm10 7h4v1h-4z" />
      <path fill={paint.plum} d="M99 27h11v12H99zm12-1h10v13h-10z" />
      <path fill={paint.jade} d="M99 27h10v11H99z" />
      <path fill={paint.amber} d="M111 26h9v12h-9z" />
      <path fill={paint.light} d="M102 29h6v3h-6zm11-1h6v3h-6zM99 27h1v11h-1zm12-1h1v12h-1z" />
      <path fill={paint.ink} d="M98 28h3v1h-3zm0 3h3v1h-3zm0 3h3v1h-3zm0 3h3v1h-3z" />
      <path fill={paint.wood} d="M118 26h1v10h-1z" />
      <path fill={paint.ice} opacity=".18" d="M97 10h17L97 27zM119 10h3L97 35v-3zM131 27v5l-7 7h-5z" />
      <path fill={paint.coral} d="M121 24h2v4h1v5h-2v-5h-1z" />
      <path fill={paint.light} d="M125 22h1v12h-1zm4 3h2v4h-1v4h-2v-4h1z" />
      <path fill={paint.ink} d="M120 31h12v3h-1v6h-10v-6h-1z" />
      <path fill={paint.red} d="M121 32h10v1h-1v6h-8v-6h-1z" />
      <path fill={paint.coral} d="M122 33h5v6h-5z" />
      <path fill={paint.cream} d="M122 32h8v1h-8zm1 2h1v3h-1z" />
    </g>
  );
}

function Awning(): ReactElement {
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const green = i % 2 === 0;
        const lean = 6 - i;
        return (
          <g key={i} transform={`translate(${i * 12} 0)`}>
            <path fill={paint.ink} d="M0 5h12v5h-2v2H2v-2H0z" />
            <path fill={green ? paint.jade : paint.light} d={`M${lean} 0h11L12 6H0z`} />
            <path fill={green ? paint.shade : paint.sand} d="M0 6h12v2h-1v1h-1v1H2V9H1V8H0z" />
            <path fill={green ? paint.mint : paint.cream} d="M0 5h12v1H0zm2 3h8v1H2z" />
          </g>
        );
      })}
    </g>
  );
}

export function Shopfront(): ReactElement {
  return (
    <svg
      className="shopfront-art"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 144 48"
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="crispEdges"
    >
      <path fill={paint.ink} d="M0 0h144v48H0z" />
      <path fill={paint.wood} d="M0 7h8v33H0zm134 0h10v33h-10zM51 8h43v32H51z" />
      <path fill={paint.bark} d="M52 8h40v9H52zm1 9h2v22h-2zm36 0h2v22h-2z" />
      <path fill={paint.honey} d="M6 12h2v26H6zm128-1h2v27h-2zM52 23h41v2H52z" />
      <path fill={paint.plum} d="M52 25h41v3H52zm5-11h3v9h-3zm4 2h6v7h-6zm19-1h4v8h-4zm5 0h3v8h-3z" />
      <ColdCase />
      <Stationery />

      {/* Light from the pendant falls over the bags on the sill. */}
      <path fill={paint.amber} opacity=".32" d="M67 16h10l13 23H54z" />
      <path fill={paint.amber} opacity=".24" d="M69 18h6l7 21H61z" />
      <path fill={paint.ink} d="M71 6h2v7h2v1h2v2h2v3H65v-3h2v-2h2v-1h2z" />
      <path fill={paint.jade} d="M69 14h5v1h2v2h-9v-1h2z" />
      <path fill={paint.amber} d="M65 18h14v1h-3v2h-2v1h-4v-1h-2v-2h-3z" />
      <path fill={paint.light} d="M66 17h12v1H66zm3 1h6v2h-2v1h-2v-1h-2z" />
      {[paint.jade, paint.red, paint.amber].map((tint, i) => (
        <g key={i} transform={`translate(${54 + i * 13} ${i === 1 ? 25 : 27})`}>
          <path fill={paint.plum} d="M0 0h12v3h-1v8h1v4H0v-4h1V3H0z" />
          <path fill={tint} d="M0 1h11v1h-1v9h1v3H0v-2h1v-1h1V3H0z" />
          <path fill={paint.cream} d="M0 1h11v1H0zm2 2h1v4H2z" />
          <path fill={paint.wood} d="M2 12h8v1H2z" />
        </g>
      ))}
      <path fill={paint.cream} d="M58 32h5v2h-1v2h-4zm12 0h1v-2h2v1h1v3h-1v1h-3zm14-1h4v1h1v4h-1v1h-4v-1h-1v-4h1z" />
      <path fill={paint.amber} d="M73 32h3v2h-1v2h-3v-3h1z" />
      <path fill={paint.bark} d="M84 32h1v1h-1zm3 1h1v1h-1zm-2 2h1v1h-1z" />
      <path fill={paint.sunLeaf} d="M56 30h2v1h1v1h-2v-1h-1zm5 5h3v2h-2v-1h-1z" />

      {/* Sliding window rails and a sunlit wooden counter. */}
      <path fill={paint.pine} d="M8 9h3v30H8zm41 0h2v30h-2zm45 0h3v30h-3zm37 0h3v30h-3z" />
      <path fill={paint.mint} d="M9 12h1v27H9zm40 0h1v27h-1zm45 0h1v27h-1zm37 0h1v27h-1z" />
      <path fill={paint.wood} d="M0 40h144v8H0z" />
      <path fill={paint.honey} d="M0 39h144v3H0zM6 45h33v1H6zm46-1h21v1H52zm23 2h12v1H75zm29-2h29v1h-29z" />
      <path fill={paint.cream} d="M14 39h30v1H14zm40 0h62v1H54zM64 41h21v1H64z" />
      <path fill={paint.bark} d="M0 42h144v2H0zm0 5h144v1H0zm17-2h7v1h-7zm77 0h20v1H94z" />
      <path fill={paint.plum} opacity=".38" d="M7 39h8v1h5v2h10v3h-7v3H6zm113 0h7v1h12v8h-29v-2h6v-2h10v-2h-6z" />
      <path fill={paint.light} d="M22 40h5v1h-5zm9 1h3v1h-3zm57 0h5v1h-5zm16-1h4v1h-4zm13 0h2v1h-2z" />
      <path fill={paint.sand} d="M37 44h6v1h-6zm-4 2h3v1h-3zm68-1h4v1h-4zm10-1h2v1h-2z" />
      <Awning />

      {/* Plane trees along the school wall, with gaps of late sun. */}
      <path fill={paint.pine} d="M0 0h33v2h-8v3h-6v4h-5v6h-4v7H6v3H0zm144 0h-30v3h10v5h6v7h5v6h4v9h5zM0 48V29h4v5h5v5h6v4h9v5zm144 0h-24v-3h8v-3h6v-6h3v-5h7z" />
      <path fill={paint.jade} d="M0 4h5V2h7v3h-2v6H7v3H0zm14-4h10v2h-5v3h-5zm130 3h-7v4h-4v5h5v6h6zm-20-3h7v5h-4V3h-3zM0 36h5v4h7v5H7v-2H0zm144-1h-5v5h-3v2h-4v4h6v-2h6z" />
      <path fill={paint.leaf} d="M0 6h6v3H3v3H0zm10-3h4v3h-4zm4 7h4v2h-4zm6-10h7v2h-7zm122 7h-4v4h-4v3h5v-2h3zm-12-6h5v3h-5zM2 38h5v3H2zm8 5h6v2h-6zm134-5h-4v3h-4v3h5v-2h3z" />
      <path fill={paint.sunLeaf} d="M4 5h3v2H4zm6 3h2v2h-2zm9-6h3v1h-3zm11-1h4v2h-4zm98 4h2v2h-2zm11 4h3v2h-3zm-3 7h2v2h-2zM6 39h3v2H6zm8 3h4v1h-4zm117 2h3v2h-3z" />
    </svg>
  );
}
