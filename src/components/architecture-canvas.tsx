"use client";

import {
  addEdge,
  Background,
  BaseEdge,
  ConnectionMode,
  Controls,
  EdgeLabelRenderer,
  getBezierPath,
  Handle,
  MarkerType,
  NodeResizer,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type EdgeProps,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ShapeBody } from "@/components/shape-body";
import {
  componentKinds,
  defaultNodeSize,
  defaultShapeColor,
  defaultTextSize,
  facingHandles,
  findFreeSpot,
  maxLabelLength,
  maxNodeTextLength,
  parseCanvasGraph,
  shapeLabels,
  shapeTypes,
  type CanvasEdge,
  type CanvasGraph,
  type CanvasNode,
  type ComponentKind,
  type ShapeType,
} from "@/lib/canvas";

const edgeColor = "#71717a";
const fitOptions = { maxZoom: 1, padding: "10%" } as const;
const DRAG_TYPE = "application/system-design-component";
const kinds = Object.keys(componentKinds) as ComponentKind[];
const drawnShapes = shapeTypes.filter((shape) => shape !== "text");

const CanvasModeContext = createContext<{
  readOnly: boolean;
  /** The component a new arrow starts from, once it has been picked. */
  arrowFrom: string | null;
  isDrawingArrow: boolean;
  /** A text box that was just added, so it opens ready to type in. */
  newTextId: string | null;
  onNewTextOpened: () => void;
  /** Merges into the latest node. React Flow's own updaters replace the whole
   * node, which brings back a selection that was just cleared. */
  setNodeLabel: (id: string, label: string) => void;
  growNode: (id: string, height: number) => void;
  /** The arrow whose text is being typed. */
  editingEdgeId: string | null;
  setEditingEdgeId: (id: string | null) => void;
  setEdgeLabel: (id: string, label: string) => void;
}>({
  readOnly: false,
  arrowFrom: null,
  isDrawingArrow: false,
  newTextId: null,
  onNewTextOpened: () => {},
  setNodeLabel: () => {},
  growNode: () => {},
  editingEdgeId: null,
  setEditingEdgeId: () => {},
  setEdgeLabel: () => {},
});

const handles = [
  { id: "right", position: Position.Right },
  { id: "left", position: Position.Left },
  { id: "top", position: Position.Top },
  { id: "bottom", position: Position.Bottom },
];

function ShapeNode({ id, data, selected }: NodeProps<CanvasNode>) {
  const {
    readOnly,
    arrowFrom,
    isDrawingArrow,
    newTextId,
    onNewTextOpened,
    setNodeLabel,
    growNode,
  } = useContext(CanvasModeContext);
  const [isEditing, setIsEditing] = useState(newTextId === id);
  const component = data.kind && componentKinds[data.kind];
  const isText = data.shape === "text";
  const label =
    data.label.trim() || (isText ? (readOnly ? "" : "Text") : "Untitled");
  const labelRef = useRef<HTMLSpanElement>(null);
  const fittedLabelRef = useRef(data.label);

  // When the text changes, make the box taller if it no longer fits.
  useEffect(() => {
    const element = labelRef.current;

    if (readOnly || !element || fittedLabelRef.current === data.label) {
      return;
    }

    fittedLabelRef.current = data.label;
    growNode(id, element.scrollHeight + (isText ? 16 : 44));
  }, [data.label, growNode, id, isEditing, isText, readOnly]);

  return (
    <div
      className={`group relative h-full w-full ${
        arrowFrom === id
          ? "rounded-lg outline-2 outline-offset-4 outline-blue-600"
          : ""
      }`}
      onDoubleClick={() => !readOnly && setIsEditing(true)}
    >
      <ShapeBody
        shape={data.shape}
        color={component?.color ?? defaultShapeColor}
      />
      {isText && !readOnly && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-lg border border-dashed border-zinc-400 opacity-0 group-hover:opacity-100"
        />
      )}
      <div
        className={`relative flex h-full w-full flex-col text-zinc-900 dark:text-zinc-100 ${
          isText ? "px-2 py-2 text-left" : "items-center justify-center px-4 text-center"
        } ${isEditing ? "" : "overflow-hidden"}`}
      >
        {component && label !== component.label && (
          <span className="text-xs leading-4 text-zinc-600 dark:text-zinc-400">
            {component.label}
          </span>
        )}
        {isEditing ? (
          <textarea
            autoFocus
            aria-label={isText ? "Text" : "Component name"}
            defaultValue={data.label}
            maxLength={maxNodeTextLength}
            rows={1}
            onFocus={(event) => {
              event.target.select();
              onNewTextOpened();
            }}
            onBlur={(event) => {
              setNodeLabel(id, event.target.value);
              setIsEditing(false);
            }}
            onKeyDown={(event) => {
              // Enter starts a new line. Clicking outside or Escape finishes.
              event.stopPropagation();
              if (
                event.key === "Escape" ||
                (event.key === "Enter" && (event.metaKey || event.ctrlKey))
              ) {
                event.currentTarget.blur();
              }
            }}
            className={`nodrag nowheel field-sizing-content min-h-7 w-full shrink-0 resize-none rounded bg-white px-1 py-1 text-sm leading-5 outline-2 outline-blue-600 dark:bg-zinc-900 ${
              isText ? "" : "text-center font-medium"
            }`}
          />
        ) : (
          <span
            ref={labelRef}
            className={`block max-h-full w-full overflow-hidden whitespace-pre-wrap break-words text-sm leading-5 ${
              isText ? (data.label.trim() ? "" : "text-zinc-500") : "font-medium"
            }`}
          >
            {label}
          </span>
        )}
      </div>
      {/* After the body, so the corners sit on top and are easy to grab. */}
      <NodeResizer
        color={defaultShapeColor}
        isVisible={!readOnly && !isDrawingArrow && !isEditing}
        minWidth={isText ? 60 : 90}
        minHeight={isText ? 36 : 56}
        lineClassName={selected ? "" : "opacity-0"}
        handleClassName={`h-3! w-3! rounded-sm! border-2! border-white! after:absolute after:-inset-1.5 after:content-[''] dark:border-zinc-900! ${
          selected ? "" : "opacity-0 group-hover:opacity-100"
        }`}
      />
      {handles.map((handle) => (
        <Handle
          key={handle.id}
          id={handle.id}
          type="source"
          position={handle.position}
          className={
            readOnly
              ? "opacity-0!"
              : `${isText ? "opacity-0! group-hover:opacity-100!" : ""} h-3! w-3! border-2! border-white! bg-zinc-400! transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-blue-600! group-hover:bg-blue-600! dark:border-zinc-900! dark:bg-zinc-500!`
          }
        />
      ))}
    </div>
  );
}

const nodeTypes = { shape: ShapeNode };

function ArrowEdge({
  id,
  label,
  selected,
  markerEnd,
  style,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
}: EdgeProps<CanvasEdge>) {
  const { readOnly, editingEdgeId, setEditingEdgeId, setEdgeLabel } =
    useContext(CanvasModeContext);
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const text = String(label ?? "");
  const isEditing = !readOnly && editingEdgeId === id;

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      {(isEditing || text.trim() || (selected && !readOnly)) && (
        <EdgeLabelRenderer>
          {/* Events here bubble to the arrow, so clicking the text selects it. */}
          <div
            className="nodrag nopan absolute w-max max-w-48 text-center text-xs leading-4 text-zinc-900 dark:text-zinc-100"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: readOnly ? "none" : "all",
              zIndex: isEditing || selected ? 1001 : undefined,
            }}
          >
            {isEditing ? (
              <textarea
                autoFocus
                aria-label="Arrow text"
                defaultValue={text}
                maxLength={maxLabelLength}
                rows={1}
                onFocus={(event) => event.target.select()}
                onBlur={(event) => {
                  setEdgeLabel(id, event.target.value.trim());
                  setEditingEdgeId(null);
                }}
                onKeyDown={(event) => {
                  event.stopPropagation();
                  if (
                    event.key === "Escape" ||
                    (event.key === "Enter" && (event.metaKey || event.ctrlKey))
                  ) {
                    event.currentTarget.blur();
                  }
                }}
                className="nowheel field-sizing-content block min-w-20 max-w-48 resize-none rounded bg-white px-1.5 py-1 text-center outline-2 outline-blue-600 dark:bg-zinc-900"
              />
            ) : text.trim() ? (
              <span className="block whitespace-pre-wrap break-words rounded bg-background px-1 py-0.5">
                {text}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setEditingEdgeId(id)}
                className="rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-zinc-600 hover:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              >
                Add text
              </button>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const edgeTypes = { arrow: ArrowEdge };

function createNode(
  kind: ComponentKind | undefined,
  shape: ShapeType,
  position: { x: number; y: number },
): CanvasNode {
  return {
    id: `node-${crypto.randomUUID()}`,
    type: "shape",
    position,
    ...(shape === "text" ? defaultTextSize : defaultNodeSize),
    data: {
      label: kind
        ? componentKinds[kind].label
        : shape === "text"
          ? ""
          : shapeLabels[shape],
      shape,
      ...(kind ? { kind } : {}),
    },
  };
}

function createEdge(source: string, target: string, label: string): CanvasEdge {
  return {
    id: `edge-${crypto.randomUUID()}`,
    source,
    target,
    sourceHandle: "right",
    targetHandle: "left",
    label,
    data: { async: false },
  };
}

function starterGraph(): CanvasGraph {
  const client = createNode("client", "rectangle", { x: 0, y: 0 });
  const service = createNode("service", "rectangle", { x: 280, y: 0 });
  const database = createNode("database", "database", { x: 560, y: 0 });

  return {
    nodes: [client, service, database],
    edges: [
      createEdge(client.id, service.id, "request"),
      createEdge(service.id, database.id, "query"),
    ],
  };
}

function serialize(nodes: CanvasNode[], edges: CanvasEdge[]) {
  return JSON.stringify(parseCanvasGraph({ nodes, edges }));
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

const fieldClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm font-normal dark:border-zinc-700 dark:bg-zinc-900";
const toolbarButtonClass =
  "px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:hover:bg-zinc-800";

type ArchitectureCanvasProps = {
  initialGraph: CanvasGraph;
  readOnly?: boolean;
  /** Called when the design changes, but not when the selection does. */
  onChange?: (graph: CanvasGraph) => void;
};

function Canvas({
  initialGraph,
  readOnly = false,
  onChange,
}: ArchitectureCanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<CanvasNode>(
    initialGraph.nodes,
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<CanvasEdge>(
    initialGraph.edges,
  );
  const [history, setHistory] = useState(() => ({
    entries: [serialize(initialGraph.nodes, initialGraph.edges)],
    index: 0,
  }));
  const { screenToFlowPosition, updateEdge, deleteElements, fitView } =
    useReactFlow<CanvasNode, CanvasEdge>();
  // Set while the "Draw arrow" tool is on. `from` is null until a start is picked.
  const [arrow, setArrow] = useState<{ from: string | null } | null>(null);
  const [newTextId, setNewTextId] = useState<string | null>(null);
  const [editingEdgeId, setEditingEdgeId] = useState<string | null>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  const serialized = useMemo(() => serialize(nodes, edges), [nodes, edges]);
  const reportedRef = useRef(serialized);
  const hasUnrecordedChange = serialized !== history.entries[history.index];
  const canUndo = history.index > 0 || hasUnrecordedChange;
  const canRedo =
    !hasUnrecordedChange && history.index < history.entries.length - 1;

  useEffect(() => {
    if (serialized === reportedRef.current) {
      return;
    }

    reportedRef.current = serialized;
    onChange?.(JSON.parse(serialized) as CanvasGraph);
  }, [onChange, serialized]);

  // Wait for a pause so a drag or a typed label is one undo step.
  useEffect(() => {
    if (!hasUnrecordedChange) {
      return;
    }

    const timer = setTimeout(() => {
      setHistory(({ entries, index }) => {
        const next = [...entries.slice(0, index + 1), serialized].slice(-100);
        return { entries: next, index: next.length - 1 };
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [hasUnrecordedChange, serialized]);

  const restore = useCallback(
    (entry: string) => {
      const graph = parseCanvasGraph(JSON.parse(entry));
      // Without `measured`, React Flow forgets where the handles are and hides
      // every edge until it measures the nodes again.
      setNodes(
        graph.nodes.map((node) => ({
          ...node,
          measured: { width: node.width, height: node.height },
        })),
      );
      setEdges(graph.edges);
    },
    [setEdges, setNodes],
  );

  const undo = useCallback(() => {
    if (hasUnrecordedChange) {
      const kept = history.entries.slice(0, history.index + 1);
      setHistory({ entries: [...kept, serialized], index: history.index });
      restore(kept[history.index]);
    } else if (history.index > 0) {
      setHistory({ ...history, index: history.index - 1 });
      restore(history.entries[history.index - 1]);
    }
  }, [hasUnrecordedChange, history, restore, serialized]);

  const redo = useCallback(() => {
    if (canRedo) {
      setHistory({ ...history, index: history.index + 1 });
      restore(history.entries[history.index + 1]);
    }
  }, [canRedo, history, restore]);

  const selectedNodes = nodes.filter((node) => node.selected);
  const selectedEdges = edges.filter((edge) => edge.selected);
  const selectedNode =
    selectedNodes.length === 1 ? selectedNodes[0] : undefined;
  const selectedEdge =
    selectedNodes.length === 0 && selectedEdges.length === 1
      ? selectedEdges[0]
      : undefined;

  const duplicateSelection = useCallback(() => {
    setNodes((current) => {
      const copies = current
        .filter((node) => node.selected)
        .map((node) => ({
          ...node,
          id: `node-${crypto.randomUUID()}`,
          position: { x: node.position.x + 32, y: node.position.y + 32 },
        }));

      return copies.length === 0
        ? current
        : [
            ...current.map((node) => ({ ...node, selected: false })),
            ...copies,
          ];
    });
  }, [setNodes]);

  useEffect(() => {
    if (readOnly) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setArrow(null);
        return;
      }

      if (!(event.metaKey || event.ctrlKey) || isTyping(event.target)) {
        return;
      }

      const key = event.key.toLowerCase();

      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (key === "y") {
        event.preventDefault();
        redo();
      } else if (key === "d") {
        event.preventDefault();
        duplicateSelection();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [duplicateSelection, readOnly, redo, undo]);

  const addComponent = (
    kind: ComponentKind | undefined,
    shape: ShapeType,
    point?: { x: number; y: number },
  ) => {
    let position: { x: number; y: number };
    let isOutOfView = false;

    if (point) {
      const center = screenToFlowPosition(point);
      position = {
        x: center.x - defaultNodeSize.width / 2,
        y: center.y - defaultNodeSize.height / 2,
      };
    } else {
      const bounds = surfaceRef.current?.getBoundingClientRect();
      const left = bounds?.left ?? 0;
      const top = bounds?.top ?? 0;
      // Stay clear of the toolbar, and of the details box on wide screens.
      const start = screenToFlowPosition({ x: left + 20, y: top + 68 });
      const end = screenToFlowPosition({
        x: left + (bounds?.width ?? 0) - (window.innerWidth >= 1024 ? 250 : 20),
        y: top + (bounds?.height ?? 0) - 20,
      });
      const spot = findFreeSpot(nodes, {
        ...start,
        width: end.x - start.x,
        height: end.y - start.y,
      });

      isOutOfView = spot === null;
      position = spot ?? {
        x: Math.min(start.x, ...nodes.map((node) => node.position.x)),
        y:
          Math.max(
            start.y,
            ...nodes.map(
              (node) =>
                node.position.y + (node.height ?? defaultNodeSize.height),
            ),
          ) + 56,
      };
    }

    const node = createNode(kind, shape, position);

    if (shape === "text") {
      setNewTextId(node.id);
    }

    setNodes((current) => [
      ...current.map((item) => ({ ...item, selected: false })),
      { ...node, selected: true },
    ]);
    setEdges((current) => current.map((edge) => ({ ...edge, selected: false })));

    if (isOutOfView) {
      requestAnimationFrame(() => fitView(fitOptions));
    }
  };

  const onDrop = (event: React.DragEvent) => {
    const [kind, shape] = event.dataTransfer.getData(DRAG_TYPE).split("|");

    if (!shape) {
      return;
    }

    event.preventDefault();
    addComponent((kind || undefined) as ComponentKind | undefined, shape as ShapeType, {
      x: event.clientX,
      y: event.clientY,
    });
  };

  const onConnect = (connection: Connection) => {
    const id = `edge-${crypto.randomUUID()}`;

    setEdges((current) =>
      addEdge<CanvasEdge>(
        { ...connection, id, label: "", data: { async: false } },
        current,
      ),
    );
    setEditingEdgeId(id);
  };

  const pickArrowEnd = (node: CanvasNode) => {
    if (!arrow || arrow.from === node.id) {
      return;
    }

    const source = nodes.find(({ id }) => id === arrow.from);

    if (!source) {
      setArrow({ from: node.id });
      return;
    }

    const edge = createEdge(source.id, node.id, "");

    // Select the new arrow and open its text, ready to type in.
    setNodes((current) =>
      current.map((item) => ({ ...item, selected: false })),
    );
    setEdges((current) => [
      ...current.map((edge) => ({ ...edge, selected: false })),
      {
        ...edge,
        ...facingHandles(source, node),
        selected: true,
      },
    ]);
    setEditingEdgeId(edge.id);
    setArrow(null);
  };

  const setEdgeLabel = useCallback(
    (id: string, label: string) =>
      setEdges((current) =>
        current.map((edge) => (edge.id === id ? { ...edge, label } : edge)),
      ),
    [setEdges],
  );

  const setNodeLabel = useCallback(
    (id: string, label: string) =>
      setNodes((current) =>
        current.map((node) =>
          node.id === id ? { ...node, data: { ...node.data, label } } : node,
        ),
      ),
    [setNodes],
  );

  const growNode = useCallback(
    (id: string, height: number) =>
      setNodes((current) =>
        current.map((node) =>
          node.id === id && height > (node.height ?? 0)
            ? { ...node, height }
            : node,
        ),
      ),
    [setNodes],
  );

  const updateSelectedNode = (data: Partial<CanvasNode["data"]>) =>
    setNodes((current) =>
      current.map((node) =>
        node.id === selectedNode?.id
          ? { ...node, data: { ...node.data, ...data } }
          : node,
      ),
    );

  const styledEdges = useMemo(
    () =>
      edges.map((edge) => ({
        ...edge,
        type: "arrow",
        markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: edgeColor },
        style: {
          stroke: edge.selected ? defaultShapeColor : edgeColor,
          strokeWidth: edge.selected ? 2.5 : 1.5,
          strokeDasharray: edge.data?.async ? "6 5" : undefined,
        },
      })),
    [edges],
  );

  const paletteItem = (
    key: string,
    label: string,
    kind: ComponentKind | undefined,
    shape: ShapeType,
  ) => (
    <button
      key={key}
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(DRAG_TYPE, `${kind ?? ""}|${shape}`);
        event.dataTransfer.effectAllowed = "move";
      }}
      onClick={() => addComponent(kind, shape)}
      className="flex shrink-0 cursor-grab items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
    >
      <span className="relative block h-5 w-7 shrink-0">
        {shape === "text" ? (
          <span
            aria-hidden="true"
            className="flex h-full items-center justify-center text-base font-medium"
          >
            T
          </span>
        ) : (
          <ShapeBody
            shape={shape}
            color={kind ? componentKinds[kind].color : defaultShapeColor}
          />
        )}
      </span>
      {label}
    </button>
  );

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      {!readOnly && (
        <aside
          aria-label="Components"
          className="flex shrink-0 gap-0.5 overflow-auto border-b border-zinc-200 p-2 dark:border-zinc-800 lg:w-44 lg:flex-col lg:border-b-0 lg:border-r"
        >
          {kinds.map((kind) =>
            paletteItem(
              kind,
              componentKinds[kind].label,
              kind,
              componentKinds[kind].shape,
            ),
          )}
          {paletteItem("text", shapeLabels.text, undefined, "text")}
          <details className="shrink-0 lg:mt-1">
            <summary className="cursor-pointer rounded-lg px-2 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
              Basic shapes
            </summary>
            <div className="flex lg:flex-col">
              {drawnShapes.map((shape) =>
                paletteItem(shape, shapeLabels[shape], undefined, shape),
              )}
            </div>
          </details>
        </aside>
      )}

      <div
        ref={surfaceRef}
        className="relative min-h-0 min-w-0 flex-1"
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
      >
        <CanvasModeContext
          value={{
            readOnly,
            arrowFrom: arrow?.from ?? null,
            isDrawingArrow: arrow !== null,
            newTextId,
            onNewTextOpened: () => setNewTextId(null),
            setNodeLabel,
            growNode,
            editingEdgeId,
            setEditingEdgeId,
            setEdgeLabel,
          }}
        >
          <ReactFlow
            nodes={nodes}
            edges={styledEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_event, node) => pickArrowEnd(node)}
            onEdgeDoubleClick={(_event, edge) => {
              if (!readOnly && !arrow) {
                setEditingEdgeId(edge.id);
              }
            }}
            connectOnClick={!arrow}
            connectionRadius={36}
            connectionLineStyle={{ stroke: defaultShapeColor, strokeWidth: 2 }}
            connectionMode={ConnectionMode.Loose}
            fitView
            fitViewOptions={fitOptions}
            minZoom={0.2}
            zoomOnDoubleClick={false}
            preventScrolling={!readOnly}
            nodesDraggable={!readOnly && !arrow}
            nodesConnectable={!readOnly}
            elementsSelectable={!readOnly && !arrow}
            deleteKeyCode={readOnly ? null : ["Delete", "Backspace"]}
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={20} />
            <Controls showInteractive={false} fitViewOptions={fitOptions} />
          </ReactFlow>
        </CanvasModeContext>

        {!readOnly && (
          <div className="absolute left-3 top-3 flex divide-x divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:divide-zinc-700 dark:border-zinc-700 dark:bg-zinc-900">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className={toolbarButtonClass}
            >
              Undo
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              className={toolbarButtonClass}
            >
              Redo
            </button>
            <button
              type="button"
              aria-pressed={arrow !== null}
              disabled={nodes.length < 2}
              title={
                nodes.length < 2 ? "Add two components first" : undefined
              }
              onClick={() => setArrow(arrow ? null : { from: null })}
              className={`flex items-center gap-1.5 ${
                arrow
                  ? "bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                  : toolbarButtonClass
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-4 w-4 fill-none stroke-current stroke-[1.5]"
              >
                <path d="M2 8H13M9 4L13 8L9 12" />
              </svg>
              Draw arrow
            </button>
          </div>
        )}

        {arrow && (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-5 mx-auto w-fit rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white dark:bg-white dark:text-zinc-950"
          >
            {arrow.from
              ? "Now click the component it points to"
              : "Click the component the arrow starts from"}
          </p>
        )}

        {nodes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-xs text-center">
              <p className="font-medium">
                {readOnly ? "No diagram in this session" : "Start your diagram"}
              </p>
              {!readOnly && (
                <>
                  <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    Add components from the list, then use Draw arrow to
                    connect them.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const graph = starterGraph();
                      setNodes(graph.nodes);
                      setEdges(graph.edges);
                      requestAnimationFrame(() =>
                        fitView(fitOptions),
                      );
                    }}
                    className="pointer-events-auto mt-4 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium hover:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    Add client, service, and database
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {!readOnly && !arrow && (selectedNode || selectedEdge) && (
          <div className="absolute inset-x-3 bottom-3 grid grid-cols-2 gap-3 lg:grid-cols-1 lg:bottom-auto lg:left-auto lg:top-3 lg:w-56 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg shadow-zinc-950/5 dark:border-zinc-700 dark:bg-zinc-900">
            {selectedNode && (
              <>
                <label className="col-span-full grid gap-1.5 text-sm font-medium">
                  {selectedNode.data.shape === "text" ? "Text" : "Name"}
                  <textarea
                    value={selectedNode.data.label}
                    rows={2}
                    maxLength={maxNodeTextLength}
                    onChange={(event) =>
                      updateSelectedNode({ label: event.target.value })
                    }
                    className={`resize-none ${fieldClass}`}
                  />
                </label>
                {selectedNode.data.shape !== "text" && (
                  <>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Type
                      <select
                        value={selectedNode.data.kind ?? ""}
                        onChange={(event) => {
                          const kind = (event.target.value || undefined) as
                            | ComponentKind
                            | undefined;
                          const oldKind = selectedNode.data.kind;
                          const hasDefaultName =
                            oldKind &&
                            selectedNode.data.label ===
                              componentKinds[oldKind].label;

                          updateSelectedNode({
                            kind,
                            ...(kind ? { shape: componentKinds[kind].shape } : {}),
                            ...(kind && hasDefaultName
                              ? { label: componentKinds[kind].label }
                              : {}),
                          });
                        }}
                        className={fieldClass}
                      >
                        <option value="">Plain shape</option>
                        {kinds.map((kind) => (
                          <option key={kind} value={kind}>
                            {componentKinds[kind].label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Shape
                      <select
                        value={selectedNode.data.shape}
                        onChange={(event) =>
                          updateSelectedNode({
                            shape: event.target.value as ShapeType,
                          })
                        }
                        className={fieldClass}
                      >
                        {drawnShapes.map((shape) => (
                          <option key={shape} value={shape}>
                            {shapeLabels[shape]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
              </>
            )}
            {selectedEdge && (
              <>
                <label className="col-span-full grid gap-1.5 text-sm font-medium">
                  Text
                  <textarea
                    rows={2}
                    maxLength={maxLabelLength}
                    value={String(selectedEdge.label ?? "")}
                    placeholder="For example, write event"
                    onChange={(event) =>
                      setEdgeLabel(selectedEdge.id, event.target.value)
                    }
                    className={`resize-none ${fieldClass}`}
                  />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedEdge.data?.async ?? false}
                    onChange={(event) =>
                      updateEdge(selectedEdge.id, {
                        data: { async: event.target.checked },
                      })
                    }
                    className="h-4 w-4 accent-blue-600"
                  />
                  Asynchronous
                </label>
              </>
            )}
            <button
              type="button"
              onClick={() =>
                deleteElements({ nodes: selectedNodes, edges: selectedEdges })
              }
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-red-700 last:odd:col-span-full hover:border-red-400 hover:bg-red-50 dark:border-zinc-700 dark:text-red-400 dark:hover:bg-red-950"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function ArchitectureCanvas(props: ArchitectureCanvasProps) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  );
}
