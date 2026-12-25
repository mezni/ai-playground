import { Badge } from "../../../components/ui/Badge";
import type { TeamStatus } from "../teams.types";

export function TeamStatusBadge({ status }: { status: TeamStatus }) {
  const tone = status === "Active" ? "success" : status === "Pending" ? "warning" : "danger";
  return <Badge tone={tone}>{status}</Badge>;
}
