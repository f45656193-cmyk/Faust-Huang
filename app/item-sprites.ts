import type { CSSProperties } from "react";
import { keepsakeAtlasDataUrl } from "./keepsake-atlas-data.ts";
import { extraShopSpriteStyle } from "./shop-icons.ts";
import { campusIconStyle } from "./campus-icons.ts";
import { traitIconStyle } from "./trait-icons.ts";

const atlasSize = 1254;
const frameSize = 156;
// Measured on the source art: the icons don't occupy evenly spaced cells.
const columnStarts = [0, 146, 301, 457, 608, 762, 918, 1074];
const rowStarts = [0, 153, 304, 457, 604, 757, 913, 1070];

export function itemSpriteStyle(atlasIndex: number): CSSProperties {
  const standalone = campusIconStyle(atlasIndex) ?? traitIconStyle(atlasIndex);
  if (standalone) return standalone;
  const left = columnStarts[atlasIndex % 8];
  const top = rowStarts[Math.floor(atlasIndex / 8)];
  const scale = (atlasSize / frameSize) * 100;
  const position = (offset: number) => (offset / (atlasSize - frameSize)) * 100;
  return {
    backgroundImage: `url(${keepsakeAtlasDataUrl})`,
    backgroundPosition: `${position(left)}% ${position(top)}%`,
    backgroundSize: `${scale}% ${scale}%`,
  };
}

export function shopItemSpriteStyle(atlasIndex: number, customSpriteIndex?: number | string): CSSProperties {
  if (typeof customSpriteIndex === "string") return extraShopSpriteStyle(customSpriteIndex) ?? itemSpriteStyle(atlasIndex);
  if (customSpriteIndex === undefined) return itemSpriteStyle(atlasIndex);
  const column = customSpriteIndex % 2;
  const row = Math.floor(customSpriteIndex / 2);
  return {
    // The game is served both at / and under a GitHub Pages repository path.
    backgroundImage: "url(./items/causal-keepsakes.png)",
    backgroundPosition: `${column * 100}% ${row * 100}%`,
    backgroundSize: "200% 200%",
    imageRendering: "pixelated",
  };
}
