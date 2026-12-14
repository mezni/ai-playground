
import {
  FolderKanban,
  CircleDashed,
  CheckCircle2,
  FileEdit,
} from "lucide-react";

import type { DashboardStats } from "../types/project";

const cards = [
  {
    key: "totalProjects",
    label: "Total projects",
    icon: FolderKanban,
    color: "bg-blue-50 text-blue-600",
  },
  {
    key: "inProgress",
    label: "In progress",
    icon: CircleDashed,
    color: "bg-amber-50 text-amber-600",
  },
  {
    key: "completed",
    label: "Completed",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    key: "drafts",
    label: "Drafts",
    icon: FileEdit,
    color: "bg-slate-100 text-slate-600",
  },
] as const;

export default function ProjectStats({
  stats,
}: {
  stats: DashboardStats;
}) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.key}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {card.label}
              </p>

              <div className={`rounded-lg p-2 ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-semibold text-slate-900">
              {stats[card.key]}
            </p>
          </div>
        );
      })}
    </section>
  );
}

