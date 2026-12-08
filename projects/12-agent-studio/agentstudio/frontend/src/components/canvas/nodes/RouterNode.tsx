import { Handle, Position, type NodeProps } from "@xyflow/react";
import { GitFork } from "lucide-react";
import type { StudioNode } from "@/types/graph";
import { cn } from "@/lib/utils";

export function RouterNode({ data, selected }: NodeProps<StudioNode>) {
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

      <div className="flex items-center gap-2 rounded-t-lg border-b border-slate-800 bg-cyan-950/60 px-3 py-2">
        <GitFork className="h-3.5 w-3.5 text-cyan-400" />
        <div>
          <div className="text-xs font-semibold text-white">{data.label}</div>
          <div className="font-mono text-[10px] text-cyan-300/80">
            conditional branching
          </div>
        </div>
      </div>

      <div className="space-y-1.5 px-3 py-2.5 text-[11px]">
        <div className="flex items-center justify-between rounded bg-slate-950/70 px-2 py-1 border border-slate-800">
          <span className="font-mono text-[10px] text-cyan-300">
            route_refund
          </span>
          <span className="text-[10px] text-slate-400">conditional</span>
        </div>
        <div className="flex items-center justify-between rounded bg-slate-950/70 px-2 py-1 border border-slate-800">
          <span className="font-mono text-[10px] text-slate-300">
            route_default
          </span>
          <span className="text-[10px] text-emerald-400">fallback</span>
        </div>
      </div>

      <Handle
        id="route_refund"
        type="source"
        position={Position.Right}
        style={{ top: "58%" }}
        className="!h-3 !w-3 !border-2 !border-slate-950 !bg-cyan-400"
      />
      <Handle
        id="route_default"
        type="source"
        position={Position.Right}
        style={{ top: "82%" }}
        className="!h-3 !w-3 !border-2 !border-slate-950 !bg-emerald-400"
      />
    </div>
  );
}
