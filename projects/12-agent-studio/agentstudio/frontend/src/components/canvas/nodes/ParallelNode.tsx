import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Layers } from "lucide-react";
import type { StudioNode } from "@/types/graph";
import { cn } from "@/lib/utils";

export function ParallelNode({ data, selected }: NodeProps<StudioNode>) {
  const branches = data.branches ?? [];

  return (
    <div
      className={cn(
        "relative w-64 rounded-lg border bg-slate-900/95 text-slate-100 shadow-lg transition-all",
        selected
          ? "border-emerald-400 ring-2 ring-emerald-400/30"
          : "border-slate-700/90 hover:border-slate-600"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-slate-950 !bg-slate-300"
      />

      <div className="flex items-center justify-between rounded-t-lg border-b border-slate-800 bg-violet-950/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-violet-400" />
          <div>
            <div className="text-xs font-semibold text-white">{data.label}</div>
            <div className="font-mono text-[10px] text-violet-300/80">
              fork / join ({data.joinPolicy ?? "wait_all"})
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 px-3 py-2.5 text-[11px]">
        <div className="text-[10px] uppercase tracking-wider text-slate-400">
          Concurrent Branches ({branches.length})
        </div>
        {branches.length > 0 ? (
          branches.map((branchId, idx) => (
            <div
              key={`${branchId}_${idx}`}
              className="truncate rounded border border-violet-800/50 bg-slate-950/70 px-2 py-1 font-mono text-[10px] text-violet-200"
            >
              {branchId}
            </div>
          ))
        ) : (
          <div className="text-[11px] italic text-slate-500">
            Connect outgoing branch edges
          </div>
        )}
        {data.joinNodeId && (
          <div className="pt-1 font-mono text-[10px] text-slate-400">
            join → <span className="text-emerald-300">{data.joinNodeId}</span>
          </div>
        )}
      </div>

      <Handle
        id="branch_0"
        type="source"
        position={Position.Right}
        style={{ top: "38%" }}
        className="!h-3 !w-3 !border-2 !border-slate-950 !bg-violet-400"
      />
      <Handle
        id="branch_1"
        type="source"
        position={Position.Right}
        style={{ top: "70%" }}
        className="!h-3 !w-3 !border-2 !border-slate-950 !bg-violet-400"
      />
    </div>
  );
}
