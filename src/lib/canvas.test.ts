import assert from "node:assert/strict";
import { test } from "node:test";

import { facingHandles, findFreeSpot, parseCanvasGraph } from "./canvas.ts";

const node = (id: string, extra: object = {}) => ({
  id,
  position: { x: 0, y: 0 },
  data: { label: id, shape: "rectangle" },
  ...extra,
});

test("keeps a resized node's size instead of its original style", () => {
  const graph = parseCanvasGraph({
    nodes: [
      node("a", { width: 300, height: 200, style: { width: 160, height: 100 } }),
      node("b", { style: { width: 170, height: 110 } }),
    ],
    edges: [],
  });

  assert.deepEqual(
    graph.nodes.map(({ width, height }) => [width, height]),
    [
      [300, 200],
      [170, 110],
    ],
  );
});

test("ignores UI state, so selecting a node is not a change", () => {
  const plain = parseCanvasGraph({ nodes: [node("a")], edges: [] });
  const selected = parseCanvasGraph({
    nodes: [node("a", { selected: true, measured: { width: 1, height: 1 } })],
    edges: [],
  });

  assert.equal(JSON.stringify(selected), JSON.stringify(plain));
  assert.equal(JSON.stringify(parseCanvasGraph(plain)), JSON.stringify(plain));
});

test("upgrades old edges and drops edges to missing nodes", () => {
  const graph = parseCanvasGraph({
    nodes: [node("a"), node("b")],
    edges: [
      { id: "ok", source: "a", target: "b" },
      { id: "dangling", source: "a", target: "gone" },
    ],
  });

  assert.equal(graph.edges.length, 1);
  assert.equal(graph.edges[0].sourceHandle, "right");
  assert.equal(graph.edges[0].targetHandle, "left");
});

test("survives malformed input", () => {
  assert.deepEqual(parseCanvasGraph(null), { nodes: [], edges: [] });
  assert.deepEqual(
    parseCanvasGraph({ nodes: [null, { id: 1 }, node("a", { position: { x: NaN, y: 0 } })], edges: ["x"] }),
    { nodes: [], edges: [] },
  );
  const [odd] = parseCanvasGraph({
    nodes: [node("a", { data: { label: "a", shape: "blob", kind: "toString" } })],
    edges: [],
  }).nodes;
  assert.deepEqual(odd.data, { label: "a", shape: "rectangle" });
});

test("arrows leave and enter on the sides that face each other", () => {
  const at = (x: number, y: number) => ({ position: { x, y } });
  const sides = (x: number, y: number) =>
    Object.values(facingHandles(at(0, 0), at(x, y)));

  assert.deepEqual(sides(300, 20), ["right", "left"]);
  assert.deepEqual(sides(-300, 20), ["left", "right"]);
  assert.deepEqual(sides(20, 300), ["bottom", "top"]);
  assert.deepEqual(sides(20, -300), ["top", "bottom"]);
});

test("new components never land on top of existing ones", () => {
  const area = { x: 0, y: 0, width: 420, height: 240 };
  const placed: { position: { x: number; y: number } }[] = [];

  for (let spot = findFreeSpot(placed, area); spot; spot = findFreeSpot(placed, area)) {
    placed.push({ position: spot });
  }

  assert.deepEqual(
    placed.map(({ position }) => [position.x, position.y]),
    [
      [0, 0],
      [240, 0],
      [0, 140],
      [240, 140],
    ],
  );
});
