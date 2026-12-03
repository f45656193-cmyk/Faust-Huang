import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { competitionAbilities } from "../app/competition-abilities.ts";
import { allowanceChanceLevel } from "../app/allowance-display.ts";
import { itemSpriteStyle, shopItemSpriteStyle } from "../app/item-sprites.ts";

const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

test("手机分区仅切换教材和行动，始终使用顶部同一份周计划和结算", () => {
  for (const section of ["books", "activities"]) {
    assert(page.includes(`["${section}",`), section);
    assert(css.includes(`[data-mobile-panel="${section}"]`), section);
  }
  assert.match(page, /const canSettleWeek = remainingTime === 0 && !blockedPlan/);
  assert.match(page, /className="mobile-planner-dock"[\s\S]*?onClick=\{settleWeek\} disabled=\{!canSettleWeek\}/);
  assert.match(page, /className="schedule-total"[\s\S]*?onClick=\{settleWeek\}[\s\S]*?disabled=\{!canSettleWeek\}/);
  const plan = page.slice(page.indexOf('id="weekly-plan-overview"'), page.indexOf('className="planner-status-summary"'));
  assert.match(plan, /<progress value=\{totalFreePoints === 0 \? 1 : usedTime\} max=\{totalFreePoints \|\| 1\}/);
  assert.match(plan, /onClick=\{\(\) => setSchedule\(\[\]\)\}>清空/);
  assert.match(plan, /<details className="planner-plan-details">/);
  assert(!plan.includes('移除'));
  assert(!css.includes('.planner-plan-scroll'));
  assert.match(page, /getElementById\("weekly-plan-overview"\)[\s\S]*?scrollIntoView/);
  assert(!page.includes('className="mobile-status-tools"'));
});

test("手机分类含实验，外培不能停留在已隐藏的常规分类", () => {
  for (const category of ["study", "regular", "relationship", "recovery", "experiment"]) {
    assert(css.includes(`.action-group[data-mobile-category="${category}"]`), category);
  }
  assert.match(page, /activeMobileActionCategory = weekPhase.isTraining && mobileActionCategory === "regular"\s*\? "recovery"/);
  assert(page.includes('data-mobile-category={activeMobileActionCategory}'));
});

test("真题说明可展开，底栏适配安全区，桌面不显示手机快捷控件", () => {
  assert(page.includes('aria-controls="real-question-help"'));
  assert.match(page, /className="planner-calendar"[\s\S]*?className="calendar-question-mode"[\s\S]*?id="real-question-help" hidden=\{!questionHelpOpen\}[\s\S]*?id="weekly-plan-overview"/);
  assert.match(css, /\.mobile-planner-nav,[\s\S]*?\.mobile-planner-dock \{ display: none; \}/);
  assert.match(css, /\.mobile-planner-dock \{[\s\S]*?position: fixed;[\s\S]*?safe-area-inset-bottom/);
  assert.match(css, /\.week-review-continue \{[\s\S]*?position: fixed;/);
});

test("要钱入口的三色分级读取同一申请概率，且标明参考金额", () => {
  assert.deepEqual([0.399, 0.4, 0.699, 0.7].map(allowanceChanceLevel).map(x => x.tone), ["low", "medium", "medium", "high"]);
  assert.match(page, /allowanceChanceLevel\(allowanceProjection\(typicalAllowance, playerStats\).successChance\)/);
  assert.match(page, /当前家庭支持 \{formatNumber\(playerStats.familySupport\)\}[\s\S]*?data-tone=\{allowanceLevel.tone\}[\s\S]*?typicalAllowance.amount/);
});

test("商店右侧给出收支，暂时没有公开效果的道具仍保留风味", () => {
  assert.match(page, /className="store-wallet"[\s\S]*?每四周固定到账[\s\S]*?已排支出/);
  assert.match(page, /item.effectVisible && <p>\{item.description\}<\/p>[\s\S]*?<small>\{item.flavor\}<\/small>/);
  assert(!page.includes('道具只使用个人零花钱'));
  assert(!page.includes('rarityLabels['));
  assert.match(page, /className="store-item-name-price"\s*>\s*<h2>\{item.name\}<\/h2>\s*<div className="store-item-price">\s*<strong>¥\{salePrice\}<\/strong>/);
});

test("四张独立商品图标在根目录和 GitHub Pages 子路径下都能取到", async () => {
  const image = await readFile(new URL("../public/items/causal-keepsakes.png", import.meta.url));
  assert.equal(image.readUInt32BE(16), image.readUInt32BE(20));
  for (const [subpath, base] of [["", "http://localhost:3000/"], ["/Faust-Huang", "https://f45656193-cmyk.github.io/Faust-Huang/"]]) {
    for (let i = 0; i < 4; i++) {
      const sprite = shopItemSpriteStyle(14 + i, i);
      const asset = sprite.backgroundImage.slice(4, -1);
      assert.equal(new URL(asset, base).pathname, `${subpath}/items/causal-keepsakes.png`);
      assert.equal(sprite.backgroundSize, "200% 200%");
      assert.equal(sprite.backgroundPosition, `${(i % 2) * 100}% ${Math.floor(i / 2) * 100}%`);
    }
  }
});

test("小卖部和书桌抽屉共用完整、不串格的图集取图范围", async () => {
  const image = await readFile(new URL("../public/items/keepsake-atlas.png", import.meta.url));
  const canvas = [image.readUInt32BE(16), image.readUInt32BE(20)];
  // 实图中不透明像素的边界，右侧和下侧为开区间。
  const examples = [[13, [772, 189, 905, 296]], [41, [156, 777, 300, 906]],
    [53, [778, 928, 886, 1059]], [54, [921, 935, 1050, 1064]],
    [61, [785, 1088, 903, 1225]], [63, [1084, 1086, 1217, 1226]]];
  for (const [index, [left, top, right, bottom]] of examples) {
    const sprite = itemSpriteStyle(index);
    const shop = shopItemSpriteStyle(index);
    assert.equal(shop.backgroundPosition, sprite.backgroundPosition);
    assert.equal(shop.backgroundSize, sprite.backgroundSize);
    const sizes = sprite.backgroundSize.split(" ").map(parseFloat);
    const positions = sprite.backgroundPosition.split(" ").map(parseFloat);
    const [width, height] = canvas.map((edge, i) => edge * 100 / sizes[i]);
    const [x, y] = canvas.map((edge, i) => (edge - [width, height][i]) * positions[i] / 100);
    assert(x <= left + 0.001 && y <= top + 0.001 && x + width >= right - 0.001 && y + height >= bottom - 0.001,
      `图标 ${index} 的裁切框 [${x}, ${y}, ${width}, ${height}] 不包含完整道具`);
    if (index === 53) assert(x + width <= 921, "不得带进右侧纪念物");
  }
  assert.match(page, /style=\{shopItemSpriteStyle\(item\.atlasIndex, item\.customSpriteIndex\)\}/);
});

test("周计划顶部按工具栏、日历和计划、状态排列，要钱与退赛只在页底", () => {
  const main = page.slice(page.indexOf('planner-shell planner-overview-shell'), page.indexOf('className="mobile-planner-dock"'));
  assert.match(main, /planner-toolbar[\s\S]*?存读档[\s\S]*?achievementLauncher\(\)[\s\S]*?keepsakeLauncher\(\)[\s\S]*?archiveLauncher\(\)/);
  assert.match(main, /planner-overview-grid[\s\S]*?planner-calendar[\s\S]*?weekly-plan-overview[\s\S]*?fixedThisWeek\.map[\s\S]*?planner-status-summary[\s\S]*?展开详细状态/);
  assert.match(main, /planner-footer-actions[\s\S]*?问父母要点钱[\s\S]*?提出退赛/);
  assert.equal((main.match(/问父母要点钱/g) ?? []).length, 1);
  assert.equal((main.match(/提出退赛/g) ?? []).length, 1);
});

test("七维图与能力列表共用真实数值，未解锁实验不会显示假分数", () => {
  const stats = { module1: 10, module2: 20, module3: 30, module4: 40, problemSpeed: 50, experiment: 60, reasoning: 70, experimentUnlocked: false };
  const locked = competitionAbilities(stats);
  assert.deepEqual(locked.map(({ label }) => label), ["模块一", "模块二", "模块三", "模块四", "做题速率", "实验", "思辨"]);
  assert.deepEqual(locked.map(({ value }) => value), [10, 20, 30, 40, 50, null, 70]);
  assert.equal(competitionAbilities({ ...stats, experimentUnlocked: true })[5].value, 60);
  assert.match(page, /<CompetitionRadar abilities=\{abilityValues\} \/>[\s\S]*?abilityValues\.map/);
});

test("教材只在选择卡写书名，学习行动标题旁标SAN，右列逐项显示收益", () => {
  const books = page.slice(page.indexOf('<section className="book-section">'), page.indexOf('<section className="action-group supplementary-library">'));
  assert.match(books, /<strong>\{book.title\}<\/strong>/);
  assert(!books.includes("{book.discipline}"));
  assert(!books.includes("{selectedBook.title}"));
  const method = page.slice(page.indexOf("function StudyMethodCard("), page.indexOf("function PostCareerScreen("));
  assert.match(method, /study-method-title[\s\S]*?\{label\}[\s\S]*?study-method-san[\s\S]*?study-method-rewards[\s\S]*?rewards\.map/);
  assert(!method.includes("effectPreview(action.effects)"));
  assert.match(css, /\.study-method-rewards \{[\s\S]*?border-inline-start/);
});

test("实验及其他行动共用教材行动卡，摸鱼仍显示下一次安排的真实消耗", () => {
  const actions = page.slice(page.indexOf('className="action-group experiment-actions"'), page.indexOf('className="planner-footer"'));
  assert.match(actions, /makeExperimentAction\(module\)[\s\S]*?<StudyMethodCard[\s\S]*?onSelect=\{\(\) => addAction\(action\)\}/);
  assert.match(actions, /slackProjection\([\s\S]*?cost: slack.cost, effects: \{ san: slack.san, mindset: slack.mindset \}[\s\S]*?<StudyMethodCard[\s\S]*?action=\{displayedAction\}[\s\S]*?onSelect=\{\(\) => addAction\(action\)\}/);
  assert.doesNotMatch(page, /长期影响不会立刻出现|className="action-card"/);
  const method = page.slice(page.indexOf("function StudyMethodCard("), page.indexOf("function PostCareerScreen("));
  assert.match(method, /san < 0 && <span className="study-method-san"/);
  assert.match(method, /key !== "san" \|\| value > 0/);
});

test("周回顾标题不加解说，竞争对手分组只保留标题及解锁条件", () => {
  assert.match(page, /<h1>\{pendingWeekReview.headline\}<\/h1>\s*<div className="week-review-san"/);
  assert.match(page, /<h1>时间过去以后，选择才显出形状。<\/h1>\s*<\/div>/);
  assert.match(page, /className="rival-tier-heading">\s*<h2>\{group.title\}<\/h2>\s*<\/div>/);
  assert.match(page, /className="rival-tier-locked">[\s\S]*?<span>\{group.lockedText\}<\/span>/);
});

test("通用事件结果直接给出剧情和数值，不解释隐藏影响", () => {
  const result = page.slice(page.indexOf('className="visual-novel-result"'), page.indexOf('if (allowanceRequestOpen && playerStats)'));
  assert.match(result, /eventResultNotice\.result[\s\S]*?className="event-result-effects"[\s\S]*?onClick=\{continueAfterEventResult\}/);
  assert.doesNotMatch(result, /<small>|有些影响|换算成即时数值/);
});
