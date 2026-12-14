
import { useOutletContext } from "react-router";
import {
  Blocks,
  ClipboardList,
  FileText,
  LockKeyhole,
} from "lucide-react";

import type { Project } from "@/features/dashboard/types/project";

type ProjectContext = {
  project: Project;
};

export default function ProjectOverviewPage() {
  const { project } = useOutletContext<ProjectContext>();

  const statistics = [
    {
      label: "Requirements",
      value: 0,
      icon: ClipboardList,
      description: "Captured requirements",
    },
    {
      label: "Architecture decisions",
      value: 0,
      icon: Blocks,
      description: "Recorded decisions",
    },
    {
      label: "Security assessments",
      value: 0,
      icon: LockKeyhole,
      description: "Completed assessments",
    },
    {
      label: "Documents",
      value: 0,
      icon: FileText,
      description: "Generated deliverables",
    },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          Project overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Summary of your project design activities.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-semibold text-slate-900">
                {item.value}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">
            Project information
          </h3>

          <dl className="mt-5 space-y-4">
            <div>
              <dt className="text-xs text-slate-500">Project name</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {project.name}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-slate-500">Description</dt>
              <dd className="mt-1 text-sm text-slate-700">
                {project.description || "No description provided."}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-slate-500">Created</dt>
              <dd className="mt-1 text-sm text-slate-700">
                {new Date(project.createdAt).toLocaleDateString("en-CA")}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-slate-500">Last updated</dt>
              <dd className="mt-1 text-sm text-slate-700">
                {new Date(project.updatedAt).toLocaleDateString("en-CA")}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">
            Recent activity
          </h3>

          <div className="mt-5 flex gap-3">
            <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />

            <div>
              <p className="text-sm font-medium text-slate-800">
                Project created
              </p>
              <p className="mt-1 text-xs text-slate-500">
                This project was added to your workspace.
              </p>
              <p className="mt-2 text-xs text-slate-400">
                {new Date(project.createdAt).toLocaleString("en-CA")}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

