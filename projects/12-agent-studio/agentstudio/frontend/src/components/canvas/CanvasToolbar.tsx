import { AlertTriangle, CheckCircle2, Plus } from "lucide-react";
import type { NodeKind } from "@/types/spec";
import type { ValidationIssue } from "@/types/validation";
import { cn } from "@/lib/utils";

interface CanvasToolbarProps {
  issues: ValidationIssue[];
  onQuickAdd: (kind: NodeKind) => void;
  onOpenValidation: () => void;
}

export function CanvasToolbar({
  issues,
  onQuickAdd,
  onOpenValidation,
}: CanvasToolbarProps) {
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;

  return (
    <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/95 px-3 py-1.5 shadow-xl backdrop-blur">
      <button
        type="button"
        onClick={() => onQuickAdd("agent")}
        className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700"
      >
        <Plus className="h-3.5 w-3.5 text-indigo-400" />
        Agent
      </button>

      <button
        type="button"
        onClick={() => onQuickAdd("human_approval")}
        className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700"
      >
        <Plus className="h-3.5 w-3.5 text-amber-400" />
        HITL Gate
      </button>

      <div className="mx-1 h-4 w-px bg-slate-800" />

      <button
        type="button"
        onClick={onOpenValidation}
        className={cn(
          "inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium transition-colors",
          errorCount > 0
            ? "bg-rose-950/80 text-rose-300 border border-rose-800/70"
            : warningCount > 0
              ? "bg-amber-950/70 text-amber-300 border border-amber-800/60"
              : "bg-emerald-950/70 text-emerald-300 border border-emerald-800/60"
        )}
      >
        {errorCount > 0 || warningCount > 0 ? (
          <>
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              {errorCount} err · {warningCount} warn
            </span>
          </>
        ) : (
          <>
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Graph Valid</span>
          </>
        )}
      </button>
    </div>
  );
}
