import type { CanvasGraph, CanvasNode, ComponentKind } from "./canvas.ts";
import type { InterviewNotes } from "./interview.ts";

export type DesignCheck = {
  id: string;
  passed: boolean;
  title: string;
  detail: string;
};

const storageKinds: ComponentKind[] = [
  "database",
  "object-storage",
  "search",
  "cache",
];
const scalingKinds: ComponentKind[] = [
  "cache",
  "cdn",
  "queue",
  "load-balancer",
];

function kindOf(node: CanvasNode): ComponentKind | undefined {
  // Plain cylinders are how people drew databases before component types.
  return (
    node.data.kind ??
    (node.data.shape === "database" ? "database" : undefined)
  );
}

function listNames(nodes: CanvasNode[]) {
  const names = nodes.map((node) => node.data.label.trim() || "Untitled");
  const shown = names.slice(0, 3).join(", ");

  return names.length > 3 ? `${shown} and ${names.length - 3} more` : shown;
}

/**
 * Simple rules that spot common gaps. They look at structure only and cannot
 * tell whether a design is good.
 */
export function runDesignChecks(
  graph: CanvasGraph,
  notes: InterviewNotes,
): DesignCheck[] {
  const { edges } = graph;
  // Text boxes are notes on the canvas, not parts of the system.
  const nodes = graph.nodes.filter((node) => node.data.shape !== "text");
  const has = (kinds: ComponentKind[]) =>
    nodes.some((node) => {
      const kind = kindOf(node);
      return kind !== undefined && kinds.includes(kind);
    });
  const connectedIds = new Set(
    edges.flatMap((edge) => [edge.source, edge.target]),
  );
  const loose = nodes.filter((node) => !connectedIds.has(node.id));
  const unlabeled = edges.filter(
    (edge) => typeof edge.label !== "string" || edge.label.trim() === "",
  );

  return [
    {
      id: "connected",
      passed: nodes.length > 0 && loose.length === 0,
      title: "Every component is connected",
      detail:
        nodes.length === 0
          ? "The canvas is empty."
          : loose.length > 0
            ? `Not connected to anything: ${listNames(loose)}.`
            : "Nothing is left floating.",
    },
    {
      id: "entry",
      passed: has(["client"]),
      title: "The request has a starting point",
      detail: has(["client"])
        ? "Your diagram starts from a client."
        : "Add a client so a reader can follow a request from the start.",
    },
    {
      id: "storage",
      passed: has(storageKinds),
      title: "Data has a home",
      detail: has(storageKinds)
        ? "Your diagram shows where data is stored."
        : "Show where the data lives: a database, object storage, or an index.",
    },
    {
      id: "scaling",
      passed: has(scalingKinds),
      title: "There is a plan for load",
      detail: has(scalingKinds)
        ? "You use a cache, CDN, queue, or load balancer."
        : "No cache, CDN, queue, or load balancer. Be ready to explain why.",
    },
    {
      id: "labels",
      passed: edges.length > 0 && unlabeled.length === 0,
      title: "Connections say what they carry",
      detail:
        edges.length === 0
          ? "There are no connections yet."
          : unlabeled.length > 0
            ? `${unlabeled.length} of ${edges.length} connections have no label.`
            : "Every connection is labeled.",
    },
    {
      id: "numbers",
      passed: /\d/.test(notes.estimates),
      title: "Estimates include numbers",
      detail: /\d/.test(notes.estimates)
        ? "Your estimates have figures to point to."
        : "Write down at least requests per second and storage.",
    },
    {
      id: "deep-dive",
      passed: notes["deep-dive"].trim() !== "",
      title: "The deep dive is written down",
      detail:
        notes["deep-dive"].trim() !== ""
          ? "You went into detail on one part."
          : "Pick the hardest part. Say what you chose and what you gave up.",
    },
  ];
}
