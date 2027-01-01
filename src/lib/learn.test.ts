import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { practiceTitles, readingMinutes, topics } from "./learn/topics.ts";
import { DIAGRAM_WIDTH } from "./learn/types.ts";

test("every topic is a short read", () => {
  for (const topic of topics) {
    assert.ok(readingMinutes(topic) <= 7, topic.slug);
  }
  assert.equal(new Set(topics.map(({ slug }) => slug)).size, topics.length);
});

test("practice links point to real problems", () => {
  const seed = readFileSync(
    new URL("../../prisma/seed.ts", import.meta.url),
    "utf8",
  );

  for (const [slug, title] of Object.entries(practiceTitles)) {
    assert.ok(seed.includes(`slug: "${slug}"`), slug);
    assert.match(seed, new RegExp(`title: "Design (an? )?${title}"`));
  }
  for (const slug of topics.flatMap(({ practice }) => practice)) {
    assert.ok(Object.hasOwn(practiceTitles, slug), slug);
  }
});

test("diagrams fit, do not overlap, and have no dangling arrows", () => {
  for (const { slug, sections } of topics) {
    for (const { title, diagram } of sections) {
      if (diagram.type !== "boxes") {
        continue;
      }

      const name = `${slug}: ${title}`;
      const areas = diagram.boxes.map(({ id, x, y, width, text }) => {
        const height = 24 + text.split("\n").length * 14;
        return {
          id,
          left: x - width / 2,
          right: x + width / 2,
          top: y - height / 2,
          bottom: y + height / 2,
        };
      });

      for (const [index, a] of areas.entries()) {
        assert.ok(a.left >= 2 && a.right <= DIAGRAM_WIDTH - 2, `${name} ${a.id}`);
        assert.ok(a.top >= 2 && a.bottom <= diagram.height - 2, `${name} ${a.id}`);
        for (const b of areas.slice(index + 1)) {
          assert.ok(
            a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top,
            `${name}: ${a.id} overlaps ${b.id}`,
          );
        }
      }
      for (const { from, to } of diagram.arrows) {
        assert.ok(areas.some(({ id }) => id === from), `${name} ${from}`);
        assert.ok(areas.some(({ id }) => id === to), `${name} ${to}`);
      }
    }
  }
});
