import { useStudioStore } from "@/store/useStudioStore";
import { StudioShell } from "@/components/layout/StudioShell";
import { NodePalette } from "@/components/canvas/NodePalette";
import { WorkflowCanvas } from "@/components/canvas/WorkflowCanvas";

export function App() {
  const {
    projectName,
    github,
    nodes,
    edges,
    evals,
    selectedNodeId,
    selectedEdgeId,
    viewMode,
    setViewMode,
    setActiveDrawer,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    selectNode,
    selectEdge,
    getValidationIssues,
  } = useStudioStore();

  const issues = getValidationIssues();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;

  return (
    <StudioShell
      projectName={projectName}
      github={github}
      evalCount={evals.length}
      viewMode={viewMode}
      onChangeViewMode={setViewMode}
      onOpenGithub={() => setActiveDrawer("github")}
      onOpenEvals={() => setActiveDrawer("evals")}
      palette={<NodePalette onAddNode={(kind) => addNode(kind)} />}
      workspace={
        <WorkflowCanvas
          nodes={nodes}
          edges={edges}
          issues={issues}
          onNodesChange={onNodesChange as never}
          onEdgesChange={onEdgesChange as never}
          onConnect={onConnect as never}
          onAddNode={addNode}
          onSelectNode={selectNode}
          onSelectEdge={selectEdge}
          onOpenValidation={() => setActiveDrawer("validation")}
        />
      }
      inspector={
        <div className="p-4 text-xs text-slate-400">
          <p className="font-semibold uppercase tracking-wider text-slate-300">
            Inspector
          </p>
          {selectedNode && (
            <div className="mt-3 space-y-1 rounded border border-slate-800 bg-slate-950/70 p-3">
              <div className="font-mono text-[11px] text-emerald-400">
                {selectedNode.data.kind} ({selectedNode.id})
              </div>
              <div className="font-medium text-slate-100">
                {selectedNode.data.label}
              </div>
            </div>
          )}
          {selectedEdge && !selectedNode && (
            <div className="mt-3 space-y-1 rounded border border-slate-800 bg-slate-950/70 p-3">
              <div className="font-mono text-[11px] text-cyan-400">
                edge ({selectedEdge.id})
              </div>
              <div className="font-mono text-slate-200">
                {selectedEdge.data?.condition ?? "default"}
              </div>
            </div>
          )}
          {!selectedNode && !selectedEdge && (
            <p className="mt-2">
              Select a node or edge to edit properties (full inspector forms land in Step 4).
            </p>
          )}
        </div>
      }
    />
  );
}

export default App;
