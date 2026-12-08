import type { NodeProps } from "@xyflow/react";
import { Bot, ShieldCheck, Wrench } from "lucide-react";
import type { StudioNode } from "@/types/graph";
import { BaseNodeCard } from "./BaseNodeCard";

export function AgentNode({ data, selected }: NodeProps<StudioNode>) {
  const guardrails = data.guardrails ?? [];
  const inputGuards = guardrails.filter((g) => g.phase === "input");
  const outputGuards = guardrails.filter((g) => g.phase === "output");
  const tools = data.tools ?? [];

  return (
    <BaseNodeCard
      title={data.label}
      subtitle={data.model ?? "gpt-4o-mini"}
      selected={selected}
      accentClass="bg-indigo-950/60"
      icon={<Bot className="h-3.5 w-3.5 text-indigo-400" />}
      footer={
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1">
            <Wrench className="h-3 w-3 text-slate-400" />
            {tools.length} {tools.length === 1 ? "tool" : "tools"}
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {guardrails.length} guards
          </span>
        </div>
      }
    >
      {data.systemPrompt && (
        <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-300">
          {data.systemPrompt}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {inputGuards.map((g) => (
          <span
            key={g.id}
            title={`Input guardrail (${g.onFail})`}
            className="inline-flex items-center gap-1 rounded border border-sky-700/60 bg-sky-950/60 px-1.5 py-0.5 font-mono text-[10px] text-sky-300"
          >
            <ShieldCheck className="h-2.5 w-2.5" />
            in:{g.type}
          </span>
        ))}

        {outputGuards.map((g) => (
          <span
            key={g.id}
            title={`Output guardrail (${g.onFail})`}
            className="inline-flex items-center gap-1 rounded border border-purple-700/60 bg-purple-950/60 px-1.5 py-0.5 font-mono text-[10px] text-purple-300"
          >
            <ShieldCheck className="h-2.5 w-2.5" />
            out:{g.type}
          </span>
        ))}

        {guardrails.length === 0 && (
          <span className="text-[11px] italic text-slate-500">
            No guardrails attached
          </span>
        )}
      </div>
    </BaseNodeCard>
  );
}
