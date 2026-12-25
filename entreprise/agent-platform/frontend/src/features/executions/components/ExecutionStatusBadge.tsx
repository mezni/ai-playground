import { Badge } from "../../../components/ui/Badge";
import type { ExecutionStatus } from "../executions.types";

const labels: Record<ExecutionStatus, string> = {
  succeeded: "Succeeded", running: "Running", failed: "Failed", queued: "Queued", cancelled: "Cancelled",
};

export function ExecutionStatusBadge({ status }: { status: ExecutionStatus }) {
  const tone = status === "succeeded" ? "success" : status === "failed" || status === "cancelled" ? "danger" : status === "running" ? "info" : "warning";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}
