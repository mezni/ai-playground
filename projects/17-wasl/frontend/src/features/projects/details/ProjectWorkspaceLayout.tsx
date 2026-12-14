
import { Link, NavLink, Outlet, useParams } from "react-router";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  Blocks,
  Calculator,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  ClipboardList,
} from "lucide-react";

import { useProjects } from "../hooks/useProjects";
import ProjectStatusBadge from "@/features/dashboard/components/ProjectStatusBadge";
import ProjectNotFoundPage from "./pages/ProjectNotFoundPage";
import { projectTypeLabels } from "./project-labels";
import { EditProjectDialog } from "@/features/projects/components/EditProjectDialog";
import {
  archiveProject,
  restoreProject,
} from "@/features/projects/data/project-store";

const sections = [
  {
    label: "Overview",
    path: "overview",
    icon: LayoutDashboard,
  },
  {
    label: "Requirements",
    path: "requirements",
    icon: ClipboardList,
  },
  {
    label: "Architecture",
    path: "architecture",
    icon: Blocks,
  },
  {
    label: "Security",
    path: "security",
    icon: LockKeyhole,
  },
  {
    label: "Costing",
    path: "costing",
    icon: Calculator,
  },
  {
    label: "Documents",
    path: "documents",
    icon: FileText,
  },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function ProjectWorkspaceLayout() {
  const { projectId } = useParams();
  const projects = useProjects();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const navigate = useNavigate();

  const project = projects.find((item) => item.id === projectId);

  if (!project) {
    return <ProjectNotFoundPage />;
  }

  function handleArchive() {
    if (!project) return;

    const confirmed = window.confirm(
      `Archive "${project.name}"? You can restore it later.`,
    );

    if (!confirmed) return;

    const archived = archiveProject(project.id);

    if (!archived) {
      toast.error("Unable to archive this project.");
      return;
    }

    toast.success("Project archived.");
    navigate("/projects");
  }

  function handleRestore() {
    if (!project) return;

    const confirmed = window.confirm(
      `Restore "${project.name}"?`,
    );

    if (!confirmed) return;

    const restored = restoreProject(project.id);

    if (!restored) {
      toast.error("Unable to restore this project.");
      return;
    }

    toast.success("Project restored.");
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to projects
      </Link>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {project.name}
              </h1>

              <ProjectStatusBadge status={project.status} />
            </div>

            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              {project.description || "No project description provided."}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>
                Project ID:{" "}
                <span className="font-medium text-slate-700">
                  {project.id}
                </span>
              </span>

              <span>
                Type:{" "}
                <span className="font-medium text-slate-700">
                  {project.type
                    ? projectTypeLabels[project.type]
                    : "Not specified"}
                </span>
              </span>

              <span>
                Created:{" "}
                <span className="font-medium text-slate-700">
                  {formatDate(project.createdAt)}
                </span>
              </span>
            </div>
          </div>

          {project.status !== "archived" && (
            <button
              type="button"
              onClick={() => setEditDialogOpen(true)}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Edit project
            </button>
          )}

          {project.status !== "archived" ? (
            <button
              type="button"
              onClick={handleArchive}
              className="rounded-md border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              Archive project
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRestore}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Restore project
            </button>
          )}
        </div>
      </section>

      <nav className="flex gap-1 overflow-x-auto border-b border-slate-200">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <NavLink
              key={section.path}
              to={section.path}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`
              }
            >
              <Icon size={16} />
              {section.label}
            </NavLink>
          );
        })}
      </nav>

      <Outlet context={{ project }} />

      {project.status !== "archived" && (
        <EditProjectDialog
          project={project}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
        />
      )}
    </div>
  );
}

