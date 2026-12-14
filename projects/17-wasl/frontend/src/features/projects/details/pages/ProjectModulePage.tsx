
import { useOutletContext } from "react-router";
import type { Project } from "@/features/dashboard/types/project";

type ProjectContext = {
  project: Project;
};

type ProjectModulePageProps = {
  title: string;
  description: string;
};

export default function ProjectModulePage({
  title,
  description,
}: ProjectModulePageProps) {
  const { project } = useOutletContext<ProjectContext>();

  return (
    <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <h2 className="text-lg font-semibold text-slate-900">
        {title}
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {description}
      </p>

      <p className="mt-4 text-xs text-slate-400">
        Project: {project.name}
      </p>

      <span className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
        Coming soon
      </span>
    </section>
  );
}

