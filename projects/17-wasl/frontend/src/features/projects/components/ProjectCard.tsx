
import { CalendarDays, FolderKanban } from "lucide-react";
import type { Project } from "@/features/dashboard/types/project";
import ProjectStatusBadge from "@/features/dashboard/components/ProjectStatusBadge";

type ProjectCardProps = {
  project: Project;
  view: "grid" | "list";
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function ProjectCard({ project, view }: ProjectCardProps) {
  if (view === "list") {
    return (
      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 px-5 py-4 last:border-0 sm:grid-cols-12 sm:items-center">
        <div className="sm:col-span-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <FolderKanban size={19} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {project.name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {project.description}
              </p>
            </div>
          </div>
        </div>

        <div className="sm:col-span-3">
          <ProjectStatusBadge status={project.status} />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 sm:col-span-4">
          <CalendarDays size={15} />
          Updated {formatDate(project.updatedAt)}
        </div>
      </div>
    );
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
          <FolderKanban size={21} />
        </div>
        <ProjectStatusBadge status={project.status} />
      </div>

      <h3 className="mt-5 truncate font-semibold text-slate-900">
        {project.name}
      </h3>

      <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
        {project.description}
      </p>

      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <CalendarDays size={15} />
        Updated {formatDate(project.updatedAt)}
      </div>
    </article>
  );
}

