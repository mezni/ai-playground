import type { ReactNode } from "react";
import type { GitHubConfig, ViewMode } from "@/types/spec";
import { StudioHeader } from "./StudioHeader";

interface StudioShellProps {
  projectName: string;
  github: GitHubConfig;
  evalCount: number;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenGithub: () => void;
  onOpenEvals: () => void;
  palette: ReactNode;
  workspace: ReactNode;
  inspector: ReactNode;
}

export function StudioShell({
  projectName,
  github,
  evalCount,
  viewMode,
  onChangeViewMode,
  onOpenGithub,
  onOpenEvals,
  palette,
  workspace,
  inspector,
}: StudioShellProps) {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <StudioHeader
        projectName={projectName}
        github={github}
        evalCount={evalCount}
        viewMode={viewMode}
        onChangeViewMode={onChangeViewMode}
        onOpenGithub={onOpenGithub}
        onOpenEvals={onOpenEvals}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="w-60 shrink-0 border-r border-slate-800 bg-slate-900/60 overflow-y-auto">
          {palette}
        </aside>

        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-950">
          {workspace}
        </main>

        <aside className="w-88 shrink-0 border-l border-slate-800 bg-slate-900/60 overflow-y-auto">
          {inspector}
        </aside>
      </div>
    </div>
  );
}
