import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

test("作者导入的55个事件覆盖包保持逐字不变", async () => {
  const bytes = await readFile(new URL("../app/default-story-overrides.json", import.meta.url));
  assert.equal(Object.keys(JSON.parse(bytes.toString("utf8"))).length, 55);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), "1cd336e0b8af4f314d55f8f19a313a2095b93230b182f7ec5a836f124450c616");
});
