import type { ReactNode } from "react";
import { Handle, Position } from "@xyflow/react";
import { cn } from "@/lib/utils";

interface BaseNodeCardProps {
  title: string;
  subtitle?: string;
  selected?: boolean;
  accentClass: string;
  icon: ReactNode;
  hasInputHandle?: boolean;
  hasDefaultOutputHandle?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
}

export function BaseNodeCard({
  title,
  subtitle,
  selected,
  accentClass,
  icon,
  hasInputHandle = true,
  hasDefaultOutputHandle = true,
  children,
  footer,
}: BaseNodeCardProps) {
  return (
    <div
      className={cn(
        "w-64 rounded-lg border bg-slate-900/95 text-slate-100 shadow-lg transition-all",
        selected
          ? "border-emerald-400 ring-2 ring-emerald-400/30"
          : "border-slate-700/90 hover:border-slate-600"
      )}
    >
      {hasInputHandle && (
        <Handle
          type="target"
          position={Position.Left}
          className="!h-3 !w-3 !border-2 !border-slate-950 !bg-slate-300"
        />
      )}

      <div
        className={cn(
          "flex items-center justify-between gap-2 rounded-t-lg border-b border-slate-800 px-3 py-2",
          accentClass
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0">{icon}</span>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-white">
              {title}
            </div>
            {subtitle && (
              <div className="truncate font-mono text-[10px] text-slate-300/80">
                {subtitle}
              </div>
            )}
          </div>
        </div>
      </div>

      {children && <div className="space-y-2 px-3 py-2.5 text-xs">{children}</div>}

      {footer && (
        <div className="border-t border-slate-800/90 bg-slate-950/50 px-3 py-1.5 rounded-b-lg text-[11px] text-slate-400">
          {footer}
        </div>
      )}

      {hasDefaultOutputHandle && (
        <Handle
          type="source"
          position={Position.Right}
          className="!h-3 !w-3 !border-2 !border-slate-950 !bg-emerald-400"
        />
      )}
    </div>
  );
}
