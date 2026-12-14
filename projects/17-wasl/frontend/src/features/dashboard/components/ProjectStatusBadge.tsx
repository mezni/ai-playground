
import type { ProjectStatus } from "@/features/dashboard/types/project";
import { StatusBadge } from "@/components/common/StatusBadge";

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
}

export function ProjectStatusBadge({
  status,
}: ProjectStatusBadgeProps) {
  return <StatusBadge status={status} />;
}

export default ProjectStatusBadge;

