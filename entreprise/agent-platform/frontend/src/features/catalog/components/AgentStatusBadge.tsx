import { Badge } from "../../../components/ui/Badge";
import type { AgentLifecycle } from "../catalog.types";

const labels: Record<AgentLifecycle, string> = {
  published: "Published",
  draft: "Draft",
  deprecated: "Deprecated",
};

export function AgentStatusBadge({ status }: { status: AgentLifecycle }) {
  const tone = status === "published" ? "success" : status === "deprecated" ? "danger" : "warning";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}
