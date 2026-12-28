import assert from "node:assert/strict";
import { test } from "node:test";

import { safePath } from "./safe-path.ts";

test("keeps paths inside the app", () => {
  assert.equal(safePath("/practice/abc/review"), "/practice/abc/review");
  assert.equal(safePath("/problems?topic=SEARCH"), "/problems?topic=SEARCH");
});

test("refuses anything that could leave the app", () => {
  for (const value of [
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "",
    undefined,
    ["/history"],
  ]) {
    assert.equal(safePath(value), "/problems", String(value));
  }
  assert.ok(!safePath("/.//evil.example").startsWith("//"));
});
