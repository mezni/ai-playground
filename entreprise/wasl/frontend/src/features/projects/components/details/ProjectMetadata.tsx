import type { Project } from "../../types/project";

import { StatusBadge } from "../../../../components/common";

interface ProjectMetadataProps {
  project: Project;
}

export function ProjectMetadata({
  project,
}: ProjectMetadataProps) {
  return (
    <dl className="space-y-2 text-sm">
      <dt className="font-medium text-[#323338]">Project name</dt>
      <dd className="font-semibold text-[#1e293b]">{project.name}</dd>

      <dt className="font-medium text-[#323338]">Description</dt>
      <dd className="text-[#64748b]">{project.description || "No description provided."}</dd>

      <dt className="font-medium text-[#323338]">Status</dt>
      <dd className="flex items-center">
        <StatusBadge label={project.status} tone="neutral" />
        <span className="ml-2 text-[#64748b]">{project.status}</span>
      </dd>

      <dt className="font-medium text-[#323338]">Created</dt>
      <dd>{new Date(project.createdAt).toLocaleDateString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })}</dd>

      <dt className="font-medium text-[#323338]">Last updated</dt>
      <dd>{new Date(project.updatedAt).toLocaleDateString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })}</dd>
    </dl>
  )
}