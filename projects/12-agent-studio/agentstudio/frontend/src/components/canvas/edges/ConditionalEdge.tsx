import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import type { StudioEdge } from "@/types/graph";
import { cn } from "@/lib/utils";

export function ConditionalEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
  markerEnd,
}: EdgeProps<StudioEdge>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const labelText = data?.condition
    ? data.condition
    : data?.isDefault
      ? undefined
      : "conditional";

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: selected ? "#34d399" : data?.condition ? "#22d3ee" : "#64748b",
          strokeWidth: selected || data?.condition ? 2.2 : 1.6,
        }}
      />

      {labelText && (
        <EdgeLabelRenderer>
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
            className={cn(
              "nodrag nopan pointer-events-auto rounded border px-1.5 py-0.5 font-mono text-[10px] shadow",
              selected
                ? "border-emerald-400 bg-slate-900 text-emerald-300"
                : "border-slate-700 bg-slate-900/95 text-cyan-200"
            )}
          >
            {labelText}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
