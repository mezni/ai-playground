import { useState } from "react";
import { CreateProjectDialog } from "./components/CreateProjectDialog";
import { useMemo } from "react";
import {
  FolderPlus,
  Grid2X2,
  List,
  Search,
  X,
} from "lucide-react";

import { useProjects } from "./hooks/useProjects";
import type {
  Project,
} from "@/features/dashboard/types/project";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";

import ProjectCard from "./components/ProjectCard";

type ProjectFilter = "all" | "in_progress" | "draft" | "completed" | "archived";
type ViewMode = "grid" | "list";

const PAGE_SIZE = 6;

const statusOptions = [
  { value: "all", label: "All active" },
  { value: "in_progress", label: "In progress" },
  { value: "draft", label: "Draft" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProjectFilter>("all");
  const [view, setView] = useState<ViewMode>("grid");
  const [page, setPage] = useState(1);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const projects = useProjects();

  const filteredProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return projects.filter((project: Project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        status === "all"
          ? project.status !== "archived"
          : project.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / PAGE_SIZE),
  );

  const currentProjects = filteredProjects.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function changeStatus(value: ProjectFilter) {
    setStatus(value);
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Projects"
        description="Manage your solution design projects."
        actions={
          <button
            type="button"
            onClick={() => setCreateDialogOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <FolderPlus size={17} />
            New project
          </button>
        }
      />

      {/* Search and view controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              placeholder="Search projects by name..."
              aria-label="Search projects by name"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {search && (
              <button
                type="button"
                onClick={() => changeSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1">
              {statusOptions.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => changeStatus(filter.value as ProjectFilter)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                    status === filter.value
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="flex shrink-0 rounded-lg border border-slate-200 p-1">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
                className={`rounded-md p-1.5 ${
                  view === "grid"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <Grid2X2 size={17} />
              </button>

              <button
                type="button"
                aria-label="List view"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
                className={`rounded-md p-1.5 ${
                  view === "list"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {filteredProjects.length}{" "}
          {filteredProjects.length === 1 ? "project" : "projects"} found
        </p>
      </div>

      {currentProjects.length === 0 ? (
        search || status !== "all" ? (
          <EmptyState
            title="No matching projects"
            description="Try changing your search term or selecting a different status filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setPage(1);
                }}
                className="text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <EmptyState
            title="No projects yet"
            description="Create your first project to start designing your solution."
            action={
              <button
                type="button"
                onClick={() => setCreateDialogOpen(true)}
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Create project
              </button>
            }
          />
        )
      ) : (
        <div
          className={
            view === "grid"
              ? "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
              : "overflow-hidden rounded-xl border border-slate-200 bg-white"
          }
        >
          {currentProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              view={view}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredProjects.length > PAGE_SIZE && (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
      <CreateProjectDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
}

