import type { DragEvent } from "react";
import { Bot, GitFork, Layers, Play, ShieldAlert } from "lucide-react";
import type { NodeKind } from "@/types/spec";

interface PaletteItem {
  kind: NodeKind;
  title: string;
  description: string;
  icon: typeof Bot;
  iconColor: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    kind: "start",
    title: "Start Trigger",
    description: "Workflow input & entrypoint",
    icon: Play,
    iconColor: "text-emerald-400",
  },
  {
    kind: "agent",
    title: "Agent Node",
    description: "LLM prompt, tools & guardrails",
    icon: Bot,
    iconColor: "text-indigo-400",
  },
  {
    kind: "router",
    title: "Branch Router",
    description: "Conditional expression routing",
    icon: GitFork,
    iconColor: "text-cyan-400",
  },
  {
    kind: "parallel",
    title: "Parallel Fork",
    description: "Concurrent branches & join barrier",
    icon: Layers,
    iconColor: "text-violet-400",
  },
  {
    kind: "human_approval",
    title: "Human Approval",
    description: "HITL pause, timeout & escalation",
    icon: ShieldAlert,
    iconColor: "text-amber-400",
  },
];

interface NodePaletteProps {
  onAddNode: (kind: NodeKind) => void;
}

export function NodePalette({ onAddNode }: NodePaletteProps) {
  const handleDragStart = (event: DragEvent<HTMLButtonElement>, kind: NodeKind) => {
    event.dataTransfer.setData("application/agentstudio-node-kind", kind);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="p-3 space-y-3">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Workflow Nodes
        </h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Drag onto the canvas or click to insert.
        </p>
      </div>

      <div className="space-y-2">
        {PALETTE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.kind}
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, item.kind)}
              onClick={() => onAddNode(item.kind)}
              className="flex w-full items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 text-left transition-colors hover:border-slate-700 hover:bg-slate-800/80 cursor-grab active:cursor-grabbing"
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${item.iconColor}`} />
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-100">
                  {item.title}
                </div>
                <div className="text-[11px] leading-snug text-slate-400">
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
