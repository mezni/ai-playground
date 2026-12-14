
import { ArrowRight, FilePlus2, FolderPlus, LayoutGrid } from "lucide-react";
import { Link } from "react-router";

const actions = [
  {
    label: "Create a project",
    description: "Start a new solution design.",
    path: "/projects",
    icon: FolderPlus,
  },
  {
    label: "Manage projects",
    description: "View and manage your projects.",
    path: "/projects",
    icon: LayoutGrid,
  },
  {
    label: "Explore requirements",
    description: "Review project requirements.",
    path: "/requirements",
    icon: FilePlus2,
  },
];

export default function QuickActions() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">Quick actions</h2>
      <p className="mt-1 text-sm text-slate-500">
        Common workspace activities.
      </p>

      <div className="mt-4 space-y-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.label}
              to={action.path}
              className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-slate-50"
            >
              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">
                  {action.label}
                </p>
                <p className="text-xs text-slate-500">
                  {action.description}
                </p>
              </div>

              <ArrowRight size={16} className="text-slate-400" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

