import assert from "node:assert/strict";
import { test } from "node:test";

import { parseCanvasGraph } from "./canvas.ts";
import { runDesignChecks } from "./design-checks.ts";
import {
  formatClock,
  formatDuration,
  interviewStages,
  parseNotes,
  parseSelfReview,
  reviewScore,
  rubric,
  stageAtTime,
} from "./interview.ts";

test("stage shares add up to the whole interview", () => {
  const total = interviewStages.reduce((sum, stage) => sum + stage.share, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("suggests the stage that matches the clock", () => {
  assert.equal(stageAtTime(0, 60), "requirements");
  assert.equal(stageAtTime(10 * 60, 60), "estimates");
  assert.equal(stageAtTime(500 * 60, 60), "trade-offs");
});

test("scores only a complete review", () => {
  const all = (score: number) =>
    parseSelfReview({
      scores: Object.fromEntries(rubric.map(({ id }) => [id, score])),
    });

  assert.equal(reviewScore(all(4)), 100);
  assert.equal(reviewScore(all(2)), 50);
  assert.equal(reviewScore(parseSelfReview({ scores: { scope: 4 } })), null);
  assert.equal(reviewScore(all(9)), null);
});

test("formats time", () => {
  assert.equal(formatClock(65), "01:05");
  assert.equal(formatClock(3725), "1:02:05");
  assert.equal(formatDuration(20), "under 1 min");
  assert.equal(formatDuration(3600), "1 hr");
  assert.equal(formatDuration(5400), "1 hr 30 min");
});

test("design checks fail on an empty design and pass on a complete one", () => {
  const empty = runDesignChecks(parseCanvasGraph(null), parseNotes(null));
  assert.ok(empty.every((check) => !check.passed));

  const make = (id: string, kind: string) => ({
    id,
    position: { x: 0, y: 0 },
    data: { label: id, shape: "rectangle", kind },
  });
  const complete = runDesignChecks(
    parseCanvasGraph({
      nodes: [make("c", "client"), make("k", "cache"), make("d", "database")],
      edges: [
        { id: "1", source: "c", target: "k", label: "read" },
        { id: "2", source: "k", target: "d", label: "miss" },
      ],
    }),
    parseNotes({ estimates: "40 writes/s", "trade-offs": "Stale reads" }),
  );
  assert.deepEqual(
    complete.filter((check) => !check.passed),
    [],
  );
});
