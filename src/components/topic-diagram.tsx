import { componentKinds } from "@/lib/canvas";
import {
  DIAGRAM_WIDTH,
  type BoxDiagram,
  type DiagramBox,
  type RingDiagram,
  type Section,
} from "@/lib/learn/types";

const lineColor = "#71717a";
const serverColor = componentKinds.service.color;
const newServerColor = componentKinds.queue.color;

const heightOf = ({ text }: DiagramBox) => 24 + text.split("\n").length * 14;

/** Where a line from the center of `from` to the center of `to` leaves `from`. */
function edgePoint(from: DiagramBox, to: DiagramBox, gap: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const scale = Math.min(
    (from.width / 2 + gap) / Math.abs(dx || 1e-6),
    (heightOf(from) / 2 + gap) / Math.abs(dy || 1e-6),
    length,
  );

  return { x: from.x + dx * scale, y: from.y + dy * scale };
}

function ArrowHead({ id }: { id: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 8 8"
      refX="7"
      refY="4"
      markerWidth="7"
      markerHeight="7"
      orient="auto-start-reverse"
    >
      <path d="M0 0.5L8 4L0 7.5Z" fill={lineColor} />
    </marker>
  );
}

function Box({ box }: { box: DiagramBox }) {
  const { shape, color } = componentKinds[box.kind];
  const height = heightOf(box);
  const left = box.x - box.width / 2;
  const top = box.y - height / 2;
  const lines = box.text.split("\n");
  const paint = {
    fill: color,
    fillOpacity: 0.12,
    stroke: color,
    strokeWidth: 1.25,
    strokeDasharray: box.off ? "4 3" : undefined,
  };
  const isCylinder = shape === "database" && !box.plain;

  return (
    <g opacity={box.off ? 0.55 : undefined}>
      {isCylinder ? (
        <>
          <path
            d={`M${left} ${top + 5}a${box.width / 2} 5 0 0 1 ${box.width} 0v${height - 10}a${box.width / 2} 5 0 0 1 ${-box.width} 0Z`}
            {...paint}
          />
          <path
            d={`M${left} ${top + 5}a${box.width / 2} 5 0 0 0 ${box.width} 0`}
            {...paint}
            fill="none"
          />
        </>
      ) : (
        <rect x={left} y={top} width={box.width} height={height} rx="6" {...paint} />
      )}
      {lines.map((line, index) => (
        <text
          key={index}
          x={box.x}
          y={box.y + (index - (lines.length - 1) / 2) * 14 + (isCylinder ? 3 : 0)}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={index === 0 ? 11.5 : 10.5}
          fontWeight={index === 0 ? 500 : 400}
          fill="currentColor"
          opacity={index === 0 ? undefined : 0.75}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function Boxes({ diagram, id }: { diagram: BoxDiagram; id: string }) {
  const byId = new Map(diagram.boxes.map((box) => [box.id, box]));

  return (
    <>
      <defs>
        <ArrowHead id={id} />
      </defs>
      {diagram.boxes.map((box) => (
        <Box key={box.id} box={box} />
      ))}
      {diagram.arrows.map(({ from, to, label, dashed }) => {
        const source = byId.get(from);
        const target = byId.get(to);

        if (!source || !target) {
          return null;
        }

        const start = edgePoint(source, target, 2);
        const end = edgePoint(target, source, 3);

        return (
          <g key={`${from}-${to}-${label}`}>
            <path
              d={`M${start.x} ${start.y}L${end.x} ${end.y}`}
              stroke={lineColor}
              strokeWidth="1.25"
              strokeDasharray={dashed ? "4 3" : undefined}
              markerEnd={`url(#${id})`}
            />
            {label && (
              <text
                x={(start.x + end.x) / 2}
                y={(start.y + end.y) / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="10.5"
                fill="currentColor"
                stroke="var(--background)"
                strokeWidth="5"
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {label}
              </text>
            )}
          </g>
        );
      })}
      {diagram.notes?.map(({ text, x, y }) => (
        <text
          key={text}
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="10.5"
          fill="currentColor"
          opacity="0.75"
        >
          {text}
        </text>
      ))}
    </>
  );
}

const ring = { x: DIAGRAM_WIDTH / 2, y: 112, radius: 76, height: 224 };

const round = (value: number) => Math.round(value * 100) / 100;

function onRing(angle: number, radius = ring.radius) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: round(ring.x + radius * Math.sin(radians)),
    y: round(ring.y - radius * Math.cos(radians)),
  };
}

function Ring({ diagram, id }: { diagram: RingDiagram; id: string }) {
  const clockwise = (from: number, to: number) => (to - from + 360) % 360;

  return (
    <>
      <defs>
        <ArrowHead id={id} />
      </defs>
      <circle
        cx={ring.x}
        cy={ring.y}
        r={ring.radius}
        fill="none"
        stroke={lineColor}
        strokeOpacity="0.4"
        strokeWidth="1.25"
      />
      {diagram.keys.map((key) => {
        // A key belongs to the first server clockwise from it.
        const owner = diagram.servers.reduce((best, server) =>
          clockwise(key.angle, server.angle) < clockwise(key.angle, best.angle)
            ? server
            : best,
        );
        const inner = ring.radius - 11;
        const start = onRing(key.angle + 7, inner);
        const end = onRing(owner.angle - 6, inner);
        const isLong = clockwise(key.angle, owner.angle) > 180 ? 1 : 0;
        const dot = onRing(key.angle);
        const text = onRing(key.angle, ring.radius + 17);

        return (
          <g key={key.name}>
            <path
              d={`M${start.x} ${start.y}A${inner} ${inner} 0 ${isLong} 1 ${end.x} ${end.y}`}
              fill="none"
              stroke={lineColor}
              strokeWidth="1.25"
              markerEnd={`url(#${id})`}
            />
            <circle cx={dot.x} cy={dot.y} r="4" fill="currentColor" />
            <text
              x={text.x}
              y={text.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10.5"
              fill="currentColor"
            >
              {key.name}
            </text>
          </g>
        );
      })}
      {diagram.servers.map((server) => {
        const point = onRing(server.angle);
        return (
          <g key={`${server.name}-${server.angle}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="13"
              fill={server.isNew ? newServerColor : serverColor}
              stroke="var(--background)"
              strokeWidth="2"
            />
            <text
              x={point.x}
              y={point.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="11.5"
              fontWeight="600"
              fill="#ffffff"
            >
              {server.name}
            </text>
          </g>
        );
      })}
    </>
  );
}

export function TopicDiagram({ section, id }: { section: Section; id: string }) {
  const { diagram, alt } = section;
  const height = diagram.type === "ring" ? ring.height : diagram.height;

  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={`0 0 ${DIAGRAM_WIDTH} ${height}`}
      className="mx-auto block h-auto w-full max-w-md text-zinc-900 dark:text-zinc-100"
    >
      {diagram.type === "ring" ? (
        <Ring diagram={diagram} id={id} />
      ) : (
        <Boxes diagram={diagram} id={id} />
      )}
    </svg>
  );
}
