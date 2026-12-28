import type { Edge, Node } from "@xyflow/react";

export type CanvasNode = Node<{ label: string; kind: string }>;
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

function isCanvasNode(value: unknown): value is CanvasNode {
  if (!isRecord(value) || !isRecord(value.data)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.position === "object" &&
    value.position !== null &&
    typeof (value.position as Record<string, unknown>).x === "number" &&
    typeof (value.position as Record<string, unknown>).y === "number" &&
    typeof value.data.label === "string" &&
    typeof value.data.kind === "string"
  );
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
    nodes: value.nodes.filter(isCanvasNode),
    edges: value.edges.filter(isCanvasEdge),
  };
}
