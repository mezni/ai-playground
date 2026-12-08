import type { NodeProps } from "@xyflow/react";
import { Play } from "lucide-react";
import type { StudioNode } from "@/types/graph";
import { BaseNodeCard } from "./BaseNodeCard";

export function StartNode({ data, selected }: NodeProps<StudioNode>) {
  return (
    <BaseNodeCard
      title={data.label}
      subtitle="entrypoint • trigger"
      selected={selected}
      accentClass="bg-emerald-950/60"
      icon={<Play className="h-3.5 w-3.5 text-emerald-400" />}
      hasInputHandle={false}
      hasDefaultOutputHandle={true}
    >
      <p className="text-[11px] text-slate-400">
        Receives incoming request payload and initializes workflow context.
      </p>
    </BaseNodeCard>
  );
}
