import type { Edge, Node } from "@xyflow/react";

export type ShapeType =
  | "rectangle"
  | "circle"
  | "database"
  | "rhombus"
  | "cloud"
  | "hexagon"
  | "document"
  | "parallelogram";

export type CanvasNode = Node<{ label: string; shape: ShapeType }>;
export type CanvasEdge = Edge;

export type CanvasGraph = {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
};

export const emptyCanvasGraph: CanvasGraph = {
  nodes: [],
  edges: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeCanvasNode(value: unknown): CanvasNode | null {
  if (!isRecord(value) || !isRecord(value.data)) {
    return null;
  }

  const position = value.position;
  const style = isRecord(value.style) ? value.style : {};

  if (
    typeof value.id !== "string" ||
    !isRecord(position) ||
    typeof position.x !== "number" ||
    typeof position.y !== "number" ||
    typeof value.data.label !== "string"
  ) {
    return null;
  }

  const shape =
    value.data.shape === "rectangle" ||
    value.data.shape === "circle" ||
    value.data.shape === "database" ||
    value.data.shape === "rhombus"
      ? value.data.shape
      : value.data.shape === "cloud"
        ? value.data.shape
      : value.data.shape === "hexagon"
        ? value.data.shape
      : value.data.shape === "document"
        ? value.data.shape
      : value.data.shape === "parallelogram"
        ? value.data.shape
      : "rectangle";

  return {
    id: value.id,
    type: "shape",
    position: { x: position.x, y: position.y },
    data: { label: value.data.label, shape },
    style: {
      width: typeof style.width === "number" ? style.width : 160,
      height: typeof style.height === "number" ? style.height : 100,
    },
  };
}

function isCanvasEdge(value: unknown): value is CanvasEdge {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.source === "string" &&
    typeof value.target === "string"
  );
}

export function parseCanvasGraph(value: unknown): CanvasGraph {
  if (!isRecord(value) || !Array.isArray(value.nodes) || !Array.isArray(value.edges)) {
    return emptyCanvasGraph;
  }

  return {
    nodes: value.nodes
      .map(normalizeCanvasNode)
      .filter((node): node is CanvasNode => node !== null),
    edges: value.edges.filter(isCanvasEdge),
  };
}
