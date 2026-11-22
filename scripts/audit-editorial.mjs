import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import ts from "typescript";

// Diagnostic only. Never mutate prose or the author's imported overrides.
const protectedPath = "app/default-story-overrides.json";
const protectedBytes = fs.readFileSync(protectedPath);
const overrides = JSON.parse(protectedBytes.toString("utf8"));
const protectedTexts = new Set();
function gather(value) {
  if (typeof value === "string") protectedTexts.add(value);
  else if (value && typeof value === "object") Object.values(value).forEach(gather);
}
gather(overrides);
const records = [];
const files = fs.readdirSync("app").filter((name) => /\.tsx?$/.test(name) && !/real-question|atlas-data/.test(name));
for (const file of files) {
  const filename = `app/${file}`;
  const source = ts.createSourceFile(filename, fs.readFileSync(filename, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
      const text = ts.isTemplateExpression(node) ? node.head.text + node.templateSpans.map((span) => `{变量}${span.literal.text}`).join("") : node.text;
      if ((text.match(/[\u4e00-\u9fff]/g) ?? []).length >= 12) {
        const flags = [];
        if (/不是.{0,30}而是/.test(text)) flags.push("否定转折需人工判断");
        if (/终于明白|你知道|你意识到|这意味着|本质上|一丝|一抹|不容置疑/.test(text)) flags.push("说理或套话需人工判断");
        if (/它只是|只属于|代价是|边界|出口|底色|真正属于/.test(text)) flags.push("高频表达需上下文复核");
        const position = source.getLineAndCharacterOfPosition(node.getStart(source));
        records.push({ file: filename, line: position.line + 1, text, protected: protectedTexts.has(text), flags });
      }
      // A template is a single editable unit; do not count its children twice.
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const report = {
  generatedAt: new Date().toISOString(),
  protectedFileSha256: crypto.createHash("sha256").update(protectedBytes).digest("hex"),
  protectedEventCount: Object.keys(overrides).length,
  total: records.length,
  flagged: records.filter((record) => record.flags.length && !record.protected).length,
  byFile: Object.fromEntries(files.map((file) => [file, records.filter((record) => record.file === `app/${file}`).length])),
  records,
};
fs.mkdirSync("work", { recursive: true });
fs.writeFileSync("work/editorial-inventory.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, records: undefined }, null, 2));
