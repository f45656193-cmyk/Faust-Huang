import test from "node:test";
import assert from "node:assert/strict";
import { extraShopSpriteStyle } from "../app/shop-icons.ts";

test("观察盒、物种卡牌、装片盒和烧杯马克杯各有独立图标，整幅居中显示", () => {
  const images = new Set();
  for (const id of ["field-kit", "card-game", "slide-box", "strange-mug"]) {
    const style = extraShopSpriteStyle(id);
    assert.ok(style, id);
    assert.equal(style.backgroundSize, "contain");
    assert.equal(style.backgroundRepeat, "no-repeat");
    assert.equal(style.backgroundPosition, "center");
    assert.equal(style.imageRendering, "pixelated");
    const match = /^url\("data:image\/svg\+xml,([^"]+)"\)$/.exec(style.backgroundImage);
    assert.ok(match, id);
    const svg = decodeURIComponent(match[1]);
    assert.match(svg, /^<svg[^>]*shape-rendering="crispEdges"[^>]*>.*<path .*<\/svg>$/s);
    assert.doesNotMatch(svg, /<image|<script|href=|foreignObject|url\(/);
    assert.deepEqual(extraShopSpriteStyle(id), style);
    images.add(svg);
  }
  assert.equal(images.size, 4);
});

test("旧商品、未知编号和对象原型上的属性都交回原图集处理", () => {
  for (const id of ["coffee", "microbe-blindbox", "instant-camera", "shop-field-kit", "",
    "constructor", "toString", "__proto__", '"><script>']) {
    assert.equal(extraShopSpriteStyle(id), undefined, id);
  }
});
