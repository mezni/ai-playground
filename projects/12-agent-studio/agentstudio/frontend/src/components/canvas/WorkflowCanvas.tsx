import { useCallback, useMemo, type DragEvent } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react";
import type { NodeKind } from "@/types/spec";
import type { StudioEdge, StudioNode } from "@/types/graph";
import type { ValidationIssue } from "@/types/validation";
import { StartNode } from "./nodes/StartNode";
import { AgentNode } from "./nodes/AgentNode";
import { RouterNode } from "./nodes/RouterNode";
import { ParallelNode } from "./nodes/ParallelNode";
import { HumanApprovalNode } from "./nodes/HumanApprovalNode";
import { ConditionalEdge } from "./edges/ConditionalEdge";
import { CanvasToolbar } from "./CanvasToolbar";

interface WorkflowCanvasInnerProps {
  nodes: StudioNode[];
  edges: StudioEdge[];
  issues: ValidationIssue[];
  onNodesChange: (changes: never) => void;
  onEdgesChange: (changes: never) => void;
  onConnect: (connection: never) => void;
  onAddNode: (kind: NodeKind, position?: { x: number; y: number }) => string;
  onSelectNode: (nodeId: string | null) => void;
  onSelectEdge: (edgeId: string | null) => void;
  onOpenValidation: () => void;
}

function WorkflowCanvasInner({
  nodes,
  edges,
  issues,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onAddNode,
  onSelectNode,
  onSelectEdge,
  onOpenValidation,
}: WorkflowCanvasInnerProps) {
  const { screenToFlowPosition } = useReactFlow();

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      start: StartNode,
      agent: AgentNode,
      router: RouterNode,
      parallel: ParallelNode,
      human_approval: HumanApprovalNode,
    }),
    []
  );

  const edgeTypes: EdgeTypes = useMemo(
    () => ({
      conditional: ConditionalEdge,
    }),
    []
  );

  const styledEdges = useMemo(
    () =>
      edges.map((edge) => ({
        ...edge,
        type: "conditional",
      })),
    [edges]
  );

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const rawKind = event.dataTransfer.getData(
        "application/agentstudio-node-kind"
      ) as NodeKind | "";
      if (!rawKind) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      onAddNode(rawKind, position);
    },
    [onAddNode, screenToFlowPosition]
  );

  return (
    <div
      className="relative h-full w-full"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow<StudioNode, StudioEdge>
        nodes={nodes}
        edges={styledEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => onSelectNode(node.id)}
        onEdgeClick={(_, edge) => onSelectEdge(edge.id)}
        onPaneClick={() => {
          onSelectNode(null);
          onSelectEdge(null);
        }}
        fitView
        colorMode="dark"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={18}
          size={1}
          color="#1e293b"
        />
        <Controls className="!bg-slate-900 !border-slate-800 !text-slate-200" />
        <MiniMap
          className="!bg-slate-900 !border-slate-800"
          nodeColor="#334155"
          maskColor="rgba(2, 6, 23, 0.72)"
        />
      </ReactFlow>

      <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
        <CanvasToolbar
          issues={issues}
          onQuickAdd={(kind) => onAddNode(kind)}
          onOpenValidation={onOpenValidation}
        />
      </div>
    </div>
  );
}

export function WorkflowCanvas(props: WorkflowCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
