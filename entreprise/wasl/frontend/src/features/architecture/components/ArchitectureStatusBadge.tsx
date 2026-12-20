import type { ArchitectureStatus } from '../types/architecture';

interface ArchitectureStatusBadgeProps {
  status: ArchitectureStatus;
}

const styles: Record<ArchitectureStatus, string> = {
  Draft: 'bg-gray-100 text-gray-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  Approved: 'bg-green-100 text-green-700',
};

export default function ArchitectureStatusBadge({
  status,
}: ArchitectureStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
