"use client";

import {
  addEdge,
  Background,
  Controls,
  Handle,
  MiniMap,
  NodeResizer,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type NodeProps,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { saveCanvasSnapshot } from "@/app/practice/actions";
import type {
  CanvasGraph,
  CanvasNode,
  ShapeType,
} from "@/lib/canvas";

const shapes = [
  { shape: "rectangle", label: "Rectangle" },
  { shape: "circle", label: "Circle" },
  { shape: "database", label: "Database cylinder" },
  { shape: "rhombus", label: "Rhombus" },
  { shape: "cloud", label: "Cloud" },
  { shape: "hexagon", label: "Hexagon" },
  { shape: "document", label: "Document" },
  { shape: "parallelogram", label: "Parallelogram" },
] as const;

const shapeLabels: Record<ShapeType, string> = {
  rectangle: "Rectangle",
  circle: "Circle",
  database: "Database cylinder",
  rhombus: "Rhombus",
  cloud: "Cloud",
  hexagon: "Hexagon",
  document: "Document",
  parallelogram: "Parallelogram",
};

function shapeStyle(shape: ShapeType) {
  if (shape === "circle") {
    return { borderRadius: "50%" };
  }

  if (shape === "database") {
    return { borderRadius: "50% / 12%" };
  }

  if (shape === "rhombus") {
    return { clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" };
  }

  if (shape === "hexagon") {
    return { clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" };
  }

  if (shape === "document") {
    return { clipPath: "polygon(0% 0%, 100% 0%, 100% 82%, 82% 100%, 0% 100%)" };
  }

  if (shape === "parallelogram") {
    return { clipPath: "polygon(18% 0%, 100% 0%, 82% 100%, 0% 100%)" };
  }

  return { borderRadius: 8 };
}

function ShapePreview({ shape }: { shape: ShapeType }) {
  if (shape === "cloud") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 100 70"
        className="h-12 w-16 text-blue-50 dark:text-blue-950"
      >
        <path
          d="M28 61C14 61 8 52 8 43C8 33 16 25 28 25C31 10 43 5 55 5C69 5 80 14 82 28C93 29 98 36 98 45C98 55 91 61 80 61Z"
          fill="currentColor"
          stroke="#2563eb"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="block h-12 w-16 border-2 border-blue-500 bg-blue-50 dark:bg-blue-950"
      style={shapeStyle(shape)}
    />
  );
}

function ShapeNode({ data, selected }: NodeProps<CanvasNode>) {
  return (
    <>
      <NodeResizer
        color="#2563eb"
        isVisible={selected}
        minWidth={80}
        minHeight={60}
        keepAspectRatio={data.shape === "circle"}
      />
      <Handle type="target" position={Position.Left} />
      {data.shape === "cloud" ? (
        <div className="relative h-full w-full">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 70"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full text-blue-50 dark:text-blue-950"
          >
            <path
              d="M28 61C14 61 8 52 8 43C8 33 16 25 28 25C31 10 43 5 55 5C69 5 80 14 82 28C93 29 98 36 98 45C98 55 91 61 80 61Z"
              fill="currentColor"
              stroke="#2563eb"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="relative flex h-full w-full items-center justify-center px-5 text-center text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {data.label || "Untitled"}
          </span>
        </div>
      ) : (
        <div
          className="flex h-full w-full items-center justify-center border-2 border-blue-500 bg-blue-50 px-3 text-center text-sm font-medium text-zinc-900 dark:bg-blue-950 dark:text-zinc-100"
          style={shapeStyle(data.shape)}
        >
          {data.label || "Untitled"}
        </div>
      )}
      <Handle type="source" position={Position.Right} />
    </>
  );
}

const nodeTypes = { shape: ShapeNode };

type ArchitectureCanvasProps = {
  sessionId: string;
  initialGraph: CanvasGraph;
};

type SaveStatus = "saved" | "saving" | "error";

function Canvas({ sessionId, initialGraph }: ArchitectureCanvasProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<CanvasNode>(
    initialGraph.nodes,
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    initialGraph.edges,
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [saveError, setSaveError] = useState<string>();
  const [historyState, setHistoryState] = useState({
    index: 0,
    length: 1,
  });
  const { screenToFlowPosition } = useReactFlow();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const historyRef = useRef<CanvasGraph[]>([initialGraph]);
  const historyIndexRef = useRef(0);
  const isRestoringHistoryRef = useRef(false);

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId),
    [nodes, selectedNodeId],
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            id: `edge-${connection.source}-${connection.target}-${crypto.randomUUID()}`,
          },
          currentEdges,
        ),
      ),
    [setEdges],
  );

  const onNodeClick: NodeMouseHandler<CanvasNode> = useCallback(
    (_event, node) => setSelectedNodeId(node.id),
    [],
  );

  const addShape = useCallback(
    (shape: ShapeType, position?: { x: number; y: number }) => {
      const id = `node-${crypto.randomUUID()}`;
      const nextPosition = position ?? {
        x: 120 + (nodes.length % 4) * 180,
        y: 100 + (nodes.length % 3) * 140,
      };

      setNodes((currentNodes) => [
        ...currentNodes,
        {
          id,
          type: "shape",
          position: nextPosition,
          data: { shape, label: "Untitled" },
          style: { width: 160, height: 100 },
        },
      ]);
      setSelectedNodeId(id);
    },
    [nodes.length, setNodes],
  );

  const onDragStart = useCallback(
    (event: React.DragEvent, shape: ShapeType) => {
      event.dataTransfer.setData(
        "application/system-design-shape",
        shape,
      );
      event.dataTransfer.effectAllowed = "move";
    },
    [],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const data = event.dataTransfer.getData(
        "application/system-design-shape",
      );

      if (!data) {
        return;
      }

      addShape(
        data as ShapeType,
        screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      );
    },
    [addShape, screenToFlowPosition],
  );

  const updateSelectedLabel = useCallback(
    (label: string) => {
      if (!selectedNodeId) {
        return;
      }

      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === selectedNodeId
            ? { ...node, data: { ...node.data, label } }
            : node,
        ),
      );
    },
    [selectedNodeId, setNodes],
  );

  const deleteSelectedNode = useCallback(() => {
    if (!selectedNodeId) {
      return;
    }

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNodeId),
    );
    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      ),
    );
    setSelectedNodeId(undefined);
  }, [selectedNodeId, setEdges, setNodes]);

  const undo = useCallback(() => {
    if (historyIndexRef.current === 0) {
      return;
    }

    historyIndexRef.current -= 1;
    const graph = historyRef.current[historyIndexRef.current];
    isRestoringHistoryRef.current = true;
    setNodes(graph.nodes);
    setEdges(graph.edges);
    setSelectedNodeId(undefined);
    setHistoryState({
      index: historyIndexRef.current,
      length: historyRef.current.length,
    });
  }, [setEdges, setNodes]);

  const redo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) {
      return;
    }

    historyIndexRef.current += 1;
    const graph = historyRef.current[historyIndexRef.current];
    isRestoringHistoryRef.current = true;
    setNodes(graph.nodes);
    setEdges(graph.edges);
    setSelectedNodeId(undefined);
    setHistoryState({
      index: historyIndexRef.current,
      length: historyRef.current.length,
    });
  }, [setEdges, setNodes]);

  useEffect(() => {
    if (isRestoringHistoryRef.current) {
      isRestoringHistoryRef.current = false;
      return;
    }

    const historyTimer = setTimeout(() => {
      const currentGraph = { nodes, edges };
      const history = historyRef.current;
      const currentIndex = historyIndexRef.current;
      const currentHistoryGraph = history[currentIndex];

      if (
        JSON.stringify(currentHistoryGraph) === JSON.stringify(currentGraph)
      ) {
        return;
      }

      const nextHistory = history.slice(0, currentIndex + 1);
      nextHistory.push(currentGraph);
      historyRef.current = nextHistory;
      historyIndexRef.current = nextHistory.length - 1;
      setHistoryState({
        index: historyIndexRef.current,
        length: nextHistory.length,
      });
    }, 300);

    return () => clearTimeout(historyTimer);
  }, [edges, nodes]);

  useEffect(() => {
    clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(async () => {
      setSaveStatus("saving");
      setSaveError(undefined);

      try {
        await saveCanvasSnapshot(sessionId, { nodes, edges });
        setSaveStatus("saved");
      } catch (error) {
        console.error("Canvas autosave failed", error);
        setSaveStatus("error");
        setSaveError("Autosave failed. Your latest changes are not saved.");
      }
    }, 800);

    return () => clearTimeout(saveTimer.current);
  }, [edges, nodes, sessionId]);

  return (
    <div className="grid min-h-[calc(100vh-9rem)] overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:grid-cols-[15rem_1fr_14rem]">
      <aside className="border-b border-zinc-200 p-4 dark:border-zinc-800 lg:border-b-0 lg:border-r">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Shapes
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {shapes.map((shape) => (
            <button
              key={shape.shape}
              type="button"
              draggable
              onDragStart={(event) =>
                onDragStart(event, shape.shape)
              }
              onClick={() =>
                addShape(shape.shape)
              }
              aria-label={shapeLabels[shape.shape]}
              title={shapeLabels[shape.shape]}
              className="flex min-h-24 cursor-grab items-center justify-center rounded-lg border border-zinc-300 p-3 hover:border-blue-400 dark:border-zinc-700"
            >
              <ShapePreview shape={shape.shape} />
            </button>
          ))}
        </div>
      </aside>

      <section
        className="relative min-h-[32rem]"
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          fitView
          deleteKeyCode={["Delete", "Backspace"]}
          proOptions={{ hideAttribution: true }}
        >
          <Background />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <div className="flex overflow-hidden rounded-lg border border-zinc-200 bg-white shadow dark:border-zinc-700 dark:bg-zinc-900">
            <button
              type="button"
              onClick={undo}
              disabled={historyState.index === 0}
              className="px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyState.index >= historyState.length - 1}
              className="border-l border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700"
            >
              Redo
            </button>
          </div>
          <div className="rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow dark:bg-zinc-900">
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "saved" && "Saved"}
            {saveStatus === "error" && "Save failed"}
          </div>
        </div>
        {saveError && (
          <p role="alert" className="absolute bottom-4 left-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-300">
            {saveError}
          </p>
        )}
      </section>

      <aside className="border-t border-zinc-200 p-4 dark:border-zinc-800 lg:border-l lg:border-t-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Properties
        </p>
        {selectedNode ? (
          <div className="mt-4 grid gap-4">
            <label className="grid gap-2 text-sm font-medium">
              Label
              <input
                value={selectedNode.data.label}
                onChange={(event) => updateSelectedLabel(event.target.value)}
                className="rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Shape
              <select
                value={selectedNode.data.shape}
                onChange={(event) => {
                  const shape = event.target.value as ShapeType;
                  setNodes((currentNodes) =>
                    currentNodes.map((node) =>
                      node.id === selectedNodeId
                        ? {
                            ...node,
                            data: { ...node.data, shape },
                          }
                        : node,
                    ),
                  );
                }}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
              >
                {shapes.map((shape) => (
                  <option key={shape.shape} value={shape.shape}>
                    {shapeLabels[shape.shape]}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={deleteSelectedNode}
              className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
            >
              Delete component
            </button>
          </div>
        ) : (
          <p className="mt-4 text-sm leading-6 text-zinc-500">
            Select a component to edit its label or remove it.
          </p>
        )}
      </aside>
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
