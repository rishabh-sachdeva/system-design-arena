import assert from "node:assert/strict";
import test from "node:test";

import { cleanAuthorName, MAX_AUTHOR_NAME } from "./author-name.ts";

test("author names are trimmed, limited, and free of hidden characters", () => {
  assert.equal(cleanAuthorName("  Asha   K "), "Asha K");
  assert.equal(cleanAuthorName("a\u202Eb\u0000c\nd"), "a b c d");
  assert.equal(cleanAuthorName("x".repeat(200)).length, MAX_AUTHOR_NAME);
  assert.equal(cleanAuthorName("   "), "");
  assert.equal(cleanAuthorName(null), "");
});
