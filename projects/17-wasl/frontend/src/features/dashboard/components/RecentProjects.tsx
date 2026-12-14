
import { Link } from "react-router";
import { ArrowRight, FolderOpen } from "lucide-react";

import type { Project } from "../types/project";
import ProjectStatusBadge from "./ProjectStatusBadge";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function RecentProjects({
  projects,
}: {
  projects: Project[];
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <div>
          <h2 className="font-semibold text-slate-900">
            Recent projects
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your recently updated projects.
          </p>
        </div>

        <Link
          to="/projects"
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <FolderOpen size={36} className="text-slate-400" />
          <h3 className="mt-4 font-medium text-slate-900">
            No projects yet
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Create your first project to get started.
          </p>
          <Link
            to="/projects"
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create project
          </Link>
        </div>
      ) : (
        <>
          <div className="hidden grid-cols-12 gap-4 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
            <span className="col-span-5">Project</span>
            <span className="col-span-3">Status</span>
            <span className="col-span-4">Last updated</span>
          </div>

          <div className="divide-y divide-slate-100">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}/overview`}
                className="grid grid-cols-1 gap-3 px-5 py-4 transition-colors hover:bg-slate-50 md:grid-cols-12 md:items-center md:gap-4"
              >
                <div className="md:col-span-5">
                  <p className="text-sm font-medium text-slate-900">
                    {project.name}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {project.description}
                  </p>
                </div>

                <div className="md:col-span-3">
                  <ProjectStatusBadge status={project.status} />
                </div>

                <p className="text-xs text-slate-500 md:col-span-4">
                  Updated {formatDate(project.updatedAt)}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

