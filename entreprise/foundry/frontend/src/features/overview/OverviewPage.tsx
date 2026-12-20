
import {
  Activity,
  Bot,
  GitBranch,
  ShieldCheck,
} from "lucide-react";

import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { Card } from "../../components/ui/Card";

const metrics = [
  {
    label: "Registered Agents",
    value: 12,
    description: "Available in the platform",
    icon: Bot,
  },
  {
    label: "Active Workflows",
    value: 4,
    description: "Configured workflows",
    icon: GitBranch,
  },
  {
    label: "Executions Today",
    value: 28,
    description: "Across all workflows",
    icon: Activity,
  },
  {
    label: "Pending Approvals",
    value: 3,
    description: "Require human review",
    icon: ShieldCheck,
  },
];

export function OverviewPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        eyebrow="Workspace"
        title="Overview"
        description="Monitor your agents, workflows and platform activity."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.label} {...metric} />
        ))}
      </section>

      <Card className="mt-6">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-indigo-400" />
          <h2 className="text-base font-semibold text-white">
            Recent Activity
          </h2>
        </div>

        <div className="mt-6 rounded-lg border border-dashed border-zinc-700 p-10 text-center">
          <p className="text-sm text-text-secondary">
            No execution activity available.
          </p>
        </div>
      </Card>
    </div>
  );
}

