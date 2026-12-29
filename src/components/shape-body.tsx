import type { ShapeType } from "@/lib/canvas";

const outlines: Record<Exclude<ShapeType, "rectangle" | "text">, string> = {
  circle: "M50 1C77 1 99 23 99 50S77 99 50 99S1 77 1 50S23 1 50 1Z",
  database: "M1 14C1 -3 99 -3 99 14V86C99 103 1 103 1 86Z",
  queue: "M8 1H92C101 1 101 99 92 99H8C-1 99 -1 1 8 1Z",
  rhombus: "M50 1L99 50L50 99L1 50Z",
  cloud:
    "M25 92C9 92 2 79 2 63C2 48 11 36 25 36C28 13 41 3 54 3C69 3 81 17 83 38C94 40 98 52 98 65C98 81 91 92 80 92Z",
  hexagon: "M14 1H86L99 50L86 99H14L1 50Z",
  document: "M1 1H82L99 20V99H1Z",
  parallelogram: "M16 1H99L84 99H1Z",
};

const details: Partial<Record<ShapeType, string>> = {
  database: "M1 14C1 31 99 31 99 14",
  queue: "M92 1C83 1 83 99 92 99",
  document: "M82 1V20H99",
};

/** Fills its positioned parent with a shape whose border survives any resize. */
export function ShapeBody({ shape, color }: { shape: ShapeType; color: string }) {
  if (shape === "text") {
    return null;
  }

  if (shape === "rectangle") {
    return (
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-lg border-[1.5px] bg-white dark:bg-zinc-900"
        style={{
          borderColor: color,
          backgroundImage: `linear-gradient(${color}1f, ${color}1f)`,
        }}
      />
    );
  }

  const detail = details[shape];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
    >
      <path d={outlines[shape]} className="fill-white dark:fill-zinc-900" />
      <path
        d={outlines[shape]}
        fill={`${color}1f`}
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {detail && (
        <path
          d={detail}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
