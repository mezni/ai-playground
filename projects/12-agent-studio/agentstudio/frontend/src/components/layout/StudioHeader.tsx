import {
  GitBranch,
  FlaskConical,
  Columns2,
  Workflow,
  FileCode2,
  FolderGit2,
} from "lucide-react";
import type { GitHubConfig, ViewMode } from "@/types/spec";
import { cn } from "@/lib/utils";

interface StudioHeaderProps {
  projectName: string;
  github: GitHubConfig;
  evalCount: number;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenGithub: () => void;
  onOpenEvals: () => void;
}

export function StudioHeader({
  projectName,
  github,
  evalCount,
  viewMode,
  onChangeViewMode,
  onOpenGithub,
  onOpenEvals,
}: StudioHeaderProps) {
  const repoLabel =
    github.owner && github.repo
      ? `${github.owner}/${github.repo}`
      : "Configure GitHub repo";

  const modes: { id: ViewMode; label: string; icon: typeof Workflow }[] = [
    { id: "canvas", label: "Canvas", icon: Workflow },
    { id: "split", label: "Split", icon: Columns2 },
    { id: "yaml", label: "YAML", icon: FileCode2 },
  ];

  return (
    <header className="flex h-13 items-center justify-between border-b border-slate-800 bg-slate-950 px-4 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 font-semibold tracking-tight text-white">
          <FolderGit2 className="h-4 w-4 text-emerald-400" />
          <span>agentstudio</span>
        </div>
        <span className="text-slate-600">/</span>
        <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs text-slate-200 border border-slate-800">
          {projectName}
        </span>
        <span className="rounded bg-emerald-950/70 px-2 py-0.5 font-mono text-[11px] text-emerald-300 border border-emerald-800/60">
          agentstudio.io/v1
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenGithub}
          className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-colors"
        >
          <GitBranch className="h-3.5 w-3.5 text-sky-400" />
          <span className="max-w-44 truncate font-mono">{repoLabel}</span>
          <span className="text-slate-500">({github.defaultBranch})</span>
        </button>

        <button
          type="button"
          onClick={onOpenEvals}
          className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-colors"
        >
          <FlaskConical className="h-3.5 w-3.5 text-amber-400" />
          <span>Evals</span>
          <span className="rounded-full bg-slate-800 px-1.5 py-0.2 font-mono text-[11px] text-amber-300">
            {evalCount}
          </span>
        </button>

        <div className="ml-2 flex items-center rounded-md border border-slate-800 bg-slate-900 p-0.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeViewMode(m.id)}
                className={cn(
                  "flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors",
                  active
                    ? "bg-slate-800 text-white font-medium"
                    : "text-slate-400 hover:text-slate-200"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
