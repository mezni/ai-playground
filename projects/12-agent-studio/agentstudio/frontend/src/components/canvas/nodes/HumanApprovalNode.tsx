import type { NodeProps } from "@xyflow/react";
import { ShieldAlert, Clock } from "lucide-react";
import type { StudioNode } from "@/types/graph";
import { BaseNodeCard } from "./BaseNodeCard";

export function HumanApprovalNode({ data, selected }: NodeProps<StudioNode>) {
  const approval = data.approval;

  return (
    <BaseNodeCard
      title={data.label}
      subtitle="human-in-the-loop gate"
      selected={selected}
      accentClass="bg-amber-950/70"
      icon={<ShieldAlert className="h-3.5 w-3.5 text-amber-400" />}
      footer={
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300">
            <Clock className="h-3 w-3" />
            {approval?.timeoutMinutes ?? 60}m timeout
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            onTimeout: {approval?.onTimeout ?? "reject"}
          </span>
        </div>
      }
    >
      <div className="rounded border border-amber-800/50 bg-slate-950/80 px-2 py-1.5 font-mono text-[10px] text-amber-200">
        when: {approval?.triggerWhen || "amount > 100"}
      </div>
      {approval?.escalationChannel && (
        <div className="text-[11px] text-slate-400">
          Channel:{" "}
          <span className="font-mono text-slate-200">
            {approval.escalationChannel}
          </span>
        </div>
      )}
    </BaseNodeCard>
  );
}
