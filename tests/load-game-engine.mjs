import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

/** Compile a disposable test copy; never add test exports to the shipped page. */
export function loadGameEngine(legacy = false, configurePage = (source) => source) {
  const workRoot = path.resolve("work");
  fs.mkdirSync(workRoot, { recursive: true });
  const prefix = `engine-test-${legacy ? "baseline" : "current"}-`;
  const root = fs.mkdtempSync(path.join(workRoot, prefix));
  process.once("exit", () => {
    // Only remove the exact temporary directory this invocation created.
    if (path.dirname(root) === workRoot && path.basename(root).startsWith(prefix))
      fs.rmSync(root, { recursive: true, force: true });
  });
  fs.mkdirSync(path.join(root, "app"), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), '{"type":"commonjs"}');
  for (const entry of fs.readdirSync("app")) {
    if (!/\.(tsx?|json)$/.test(entry)) continue;
    const input = fs.readFileSync(`app/${entry}`, "utf8");
    if (entry.endsWith(".json")) {
      fs.writeFileSync(path.join(root, "app", entry), input);
      continue;
    }
    let source = input.replace(/(from\s+["'][^"']+)\.tsx?(["'])/g, "$1.js$2");
    if (entry === "story-text-runtime.ts") source += "\nexport { portableCopy };\n";
    if (entry === "layout.tsx") source = source.replace(/^import "\.\/[^"]+\.css";$/gm, "");
    if (legacy && entry === "page.tsx") {
      source = source
        .replace("(0.964 * examCondition(san, mindset, mental) / examCondition(65, mindset))", "(0.86 + san * 0.0016)")
        .replace("(0.964 * examCondition(stats.san, stats.mindset, stats.mental) / examCondition(65, stats.mindset))", "(0.86 + stats.san * 0.0016)");
    }
    if (legacy && entry === "national-performance.ts") {
      source = source
        .replace("(0.9675 * examCondition(san, mindset, mental) / examCondition(65, mindset))", "(0.87 + san * 0.0015)")
        .replace("examCondition(san, mindset, mental) / examCondition(72, mindset)", "1");
    }
    if (entry === "page.tsx") {
      const cases = fs.readFileSync(new URL("./page-cases.fixture", import.meta.url), "utf8");
      source = configurePage(source + "\n" + cases);
      const tree = ts.createSourceFile(entry, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      let finalizer;
      const visit = (node) => {
        if (ts.isVariableDeclaration(node) && node.name.getText(tree) === "finishRealQuestionSession") finalizer = node.initializer.getText(tree);
        ts.forEachChild(node, visit);
      };
      visit(tree);
      if (!finalizer) throw new Error("Missing actual real-question finalizer");
      source += `\nfunction weeklyEventIds() { return [...weeklySocialEvents, ...linkedWeeklyEvents, ...causalLifeEvents].map(event => event.id); }
      function resolveRealQuestionRecap(pendingAssessment, realQuestionSession) {
        let resolved = pendingAssessment;
        const setPendingAssessment = (value) => { resolved = value; };
        const setProvincialAttempts = () => {};
        const setNationalAttempts = () => {};
        const setMistakeBook = () => {};
        const setRealQuestionSession = () => {};
        (${finalizer})();
        return resolved;
      }\n`;
    }
    const parsed = ts.createSourceFile(entry, source, ts.ScriptTarget.Latest, true, entry.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const imports = parsed.statements.filter(ts.isImportDeclaration);
    const other = parsed.statements.filter((statement) => !ts.isImportDeclaration(statement));
    const ordered = ts.factory.updateSourceFile(parsed, [...imports, ...other]);
    source = ts.createPrinter().printFile(ordered);
    let output = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, resolveJsonModule: true },
      fileName: entry,
    }).outputText;
    if (entry === "page.tsx") {
      output += "\nmodule.exports.gameEngine = { simulateProvincialExam, simulateNationalExam, generateAssessmentRecap, getWeekPhase, makeBookAction, adjustedWeeklyEffects, applyEffects, updateBookStudy, weightedModuleProgress, calendarFor, origins, pageFlowDeveloperCatalog, resolveRealQuestionRecap, assessmentFollowUpEvent, nextNationalFlowEvent, restoreNationalFlowEvent, restoreNationalTheoryTags, findMilestoneEvent, findWeeklyEvent, weeklyEventIds, PostCareerScreen, rivalSnapshot, RivalsPage, StudyMethodCard, generatedCoreRivalContexts, hashSeed, provinceFieldProfile, rivalsForSeed };\n";
    }
    fs.writeFileSync(path.join(root, "app", entry.replace(/\.tsx?$/, ".js")), output);
  }
  const requireCompiled = createRequire(import.meta.url);
  return { ...requireCompiled(path.join(root, "app", "page.js")).gameEngine,
    applyStoryTextOverride: requireCompiled(path.join(root, "app", "story-text-runtime.js")).applyStoryTextOverride,
    testBuildRoot: root,
  };
}
