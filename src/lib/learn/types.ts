import type { ComponentKind } from "../canvas.ts";

/** Diagrams are 360 units wide, so their text stays readable on a phone. */
export const DIAGRAM_WIDTH = 360;

export type DiagramBox = {
  id: string;
  /** Use \n for a second line. */
  text: string;
  /** The center of the box. */
  x: number;
  y: number;
  kind: ComponentKind;
  width: number;
  /** Drawn faded and dashed, for something that has failed or is missing. */
  off?: boolean;
  /** Keeps the color but draws a plain box, for things that store nothing. */
  plain?: boolean;
};

export type DiagramArrow = {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
};

export type BoxDiagram = {
  type: "boxes";
  height: number;
  boxes: DiagramBox[];
  arrows: DiagramArrow[];
  notes?: { text: string; x: number; y: number }[];
};

export type RingDiagram = {
  type: "ring";
  /** Angles are in degrees, clockwise from the top. */
  servers: { name: string; angle: number; isNew?: boolean }[];
  keys: { name: string; angle: number }[];
};

export type Section = {
  title: string;
  points: string[];
  /** Describes the diagram for people who cannot see it. */
  alt: string;
  diagram: BoxDiagram | RingDiagram;
};

export type Topic = {
  slug: string;
  title: string;
  group: "Handling traffic" | "Storing data";
  summary: string;
  sections: Section[];
  /** Things worth saying out loud in an interview. */
  interview: string[];
  study: { title: string; source: string; url: string }[];
  /** Slugs of problems that use this idea. */
  practice: string[];
};

export function box(
  id: string,
  text: string,
  x: number,
  y: number,
  kind: ComponentKind = "service",
  extra: Partial<Pick<DiagramBox, "width" | "off" | "plain">> = {},
): DiagramBox {
  return { id, text, x, y, kind, width: 84, ...extra };
}

export function arrow(
  from: string,
  to: string,
  label?: string,
  dashed?: boolean,
): DiagramArrow {
  return { from, to, label, dashed };
}
