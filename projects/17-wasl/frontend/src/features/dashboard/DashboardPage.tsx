
import { useProjects } from "@/features/projects/hooks/useProjects";
import { PageHeader } from "@/components/common/PageHeader";
import ProjectStats from "./components/ProjectStats";
import RecentProjects from "./components/RecentProjects";
import QuickActions from "./components/QuickActions";

export default function DashboardPage() {
  const projects = useProjects();

  const activeProjects = projects.filter(
    (project) => project.status !== "archived",
  );

  const stats = {
    totalProjects: activeProjects.length,
    inProgress: activeProjects.filter(
      (project) => project.status === "in_progress",
    ).length,
    completed: activeProjects.filter(
      (project) => project.status === "completed",
    ).length,
    drafts: activeProjects.filter(
      (project) => project.status === "draft",
    ).length,
  };

  const recentProjects = [...activeProjects]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Dashboard"
        description="Get an overview of your solution design projects."
      />

      <ProjectStats stats={stats} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentProjects projects={recentProjects} />
        </div>

        <QuickActions />
      </div>
    </div>
  );
}

