import type { Edge, Node } from "@xyflow/react";

export const shapeTypes = [
  "rectangle",
  "circle",
  "database",
  "queue",
  "rhombus",
  "cloud",
  "hexagon",
  "document",
  "parallelogram",
  "text",
] as const;

export type ShapeType = (typeof shapeTypes)[number];

export const shapeLabels: Record<ShapeType, string> = {
  rectangle: "Rectangle",
  circle: "Circle",
  database: "Cylinder",
  queue: "Pipe",
  rhombus: "Rhombus",
  cloud: "Cloud",
  hexagon: "Hexagon",
  document: "Document",
  parallelogram: "Parallelogram",
  text: "Text",
};

export const componentKinds = {
  client: { label: "Client", shape: "rectangle", color: "#64748b" },
  cdn: { label: "CDN", shape: "cloud", color: "#0891b2" },
  "load-balancer": { label: "Load balancer", shape: "hexagon", color: "#7c3aed" },
  "api-gateway": { label: "API gateway", shape: "hexagon", color: "#7c3aed" },
  service: { label: "Service", shape: "rectangle", color: "#2563eb" },
  worker: { label: "Worker", shape: "rectangle", color: "#2563eb" },
  cache: { label: "Cache", shape: "database", color: "#dc2626" },
  database: { label: "Database", shape: "database", color: "#059669" },
  "object-storage": { label: "Object storage", shape: "database", color: "#059669" },
  search: { label: "Search index", shape: "database", color: "#059669" },
  queue: { label: "Queue", shape: "queue", color: "#d97706" },
  external: { label: "External API", shape: "cloud", color: "#64748b" },
} as const satisfies Record<
  string,
  { label: string; shape: ShapeType; color: string }
>;

export type ComponentKind = keyof typeof componentKinds;

export const defaultShapeColor = "#2563eb";

export type CanvasNode = Node<{
  label: string;
  shape: ShapeType;
  kind?: ComponentKind;
}>;
export type CanvasEdge = Edge<{ async: boolean }>;

export type CanvasGraph = {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
};

export const emptyCanvasGraph: CanvasGraph = {
  nodes: [],
  edges: [],
};

export const defaultNodeSize = { width: 160, height: 84 };
export const defaultTextSize = { width: 180, height: 44 };

const maxNodes = 300;
const maxEdges = 600;
export const maxLabelLength = 200;
export const maxNodeTextLength = 2000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isShapeType(value: unknown): value is ShapeType {
  return shapeTypes.some((shape) => shape === value);
}

export function isComponentKind(value: unknown): value is ComponentKind {
  return typeof value === "string" && Object.hasOwn(componentKinds, value);
}

function firstNumber(...values: unknown[]) {
  return values.find(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value),
  );
}

function normalizeNode(value: unknown): CanvasNode | null {
  if (!isRecord(value) || !isRecord(value.data) || !isRecord(value.position)) {
    return null;
  }

  const x = firstNumber(value.position.x);
  const y = firstNumber(value.position.y);

  if (
    typeof value.id !== "string" ||
    x === undefined ||
    y === undefined ||
    typeof value.data.label !== "string"
  ) {
    return null;
  }

  // Resizing writes width and height on the node itself. Older snapshots only
  // have the original size in `style`.
  const style = isRecord(value.style) ? value.style : {};
  const { kind, shape } = value.data;

  return {
    id: value.id,
    type: "shape",
    position: { x, y },
    width: firstNumber(value.width, style.width) ?? defaultNodeSize.width,
    height: firstNumber(value.height, style.height) ?? defaultNodeSize.height,
    data: {
      label: value.data.label.slice(0, maxNodeTextLength),
      shape: isShapeType(shape) ? shape : "rectangle",
      ...(isComponentKind(kind) ? { kind } : {}),
    },
  };
}

function normalizeEdge(value: unknown): CanvasEdge | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.source !== "string" ||
    typeof value.target !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    source: value.source,
    target: value.target,
    sourceHandle:
      typeof value.sourceHandle === "string" ? value.sourceHandle : "right",
    targetHandle:
      typeof value.targetHandle === "string" ? value.targetHandle : "left",
    label:
      typeof value.label === "string"
        ? value.label.slice(0, maxLabelLength)
        : "",
    data: { async: isRecord(value.data) && value.data.async === true },
  };
}

/**
 * Reads a stored or submitted graph, keeping only the fields we persist. UI
 * state such as selection and measurements is dropped, so two graphs that look
 * the same also serialize the same.
 */
export function parseCanvasGraph(value: unknown): CanvasGraph {
  if (
    !isRecord(value) ||
    !Array.isArray(value.nodes) ||
    !Array.isArray(value.edges)
  ) {
    return emptyCanvasGraph;
  }

  const nodes = value.nodes
    .slice(0, maxNodes)
    .map(normalizeNode)
    .filter((node): node is CanvasNode => node !== null);
  const nodeIds = new Set(nodes.map((node) => node.id));

  return {
    nodes,
    edges: value.edges
      .slice(0, maxEdges)
      .map(normalizeEdge)
      .filter(
        (edge): edge is CanvasEdge =>
          edge !== null && nodeIds.has(edge.source) && nodeIds.has(edge.target),
      ),
  };
}

type Box = Pick<CanvasNode, "position" | "width" | "height">;

/** Picks the facing sides of two nodes, so an arrow takes the short way. */
export function facingHandles(source: Box, target: Box) {
  const center = ({ position, width, height }: Box) => ({
    x: position.x + (width ?? defaultNodeSize.width) / 2,
    y: position.y + (height ?? defaultNodeSize.height) / 2,
  });
  const from = center(source);
  const to = center(target);
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceHandle: "right", targetHandle: "left" }
      : { sourceHandle: "left", targetHandle: "right" };
  }

  return dy >= 0
    ? { sourceHandle: "bottom", targetHandle: "top" }
    : { sourceHandle: "top", targetHandle: "bottom" };
}

type Area = { x: number; y: number; width: number; height: number };

const spotGap = { x: 80, y: 56 };

/**
 * Finds the first open spot in an area, left to right and then down, with room
 * for an arrow on every side. Returns null when the area is full.
 */
export function findFreeSpot(nodes: Box[], area: Area) {
  const { width, height } = defaultNodeSize;

  for (let y = area.y; y + height <= area.y + area.height; y += height + spotGap.y) {
    for (let x = area.x; x + width <= area.x + area.width; x += width + spotGap.x) {
      const isFree = nodes.every(
        ({ position, ...size }) =>
          x >= position.x + (size.width ?? width) + spotGap.x / 2 ||
          x + width + spotGap.x / 2 <= position.x ||
          y >= position.y + (size.height ?? height) + spotGap.y / 2 ||
          y + height + spotGap.y / 2 <= position.y,
      );

      if (isFree) {
        return { x, y };
      }
    }
  }

  return null;
}
