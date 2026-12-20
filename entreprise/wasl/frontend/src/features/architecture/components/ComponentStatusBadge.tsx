import type { ComponentStatus } from '../types/component';

interface ComponentStatusBadgeProps {
  status: ComponentStatus;
}

const styles: Record<ComponentStatus, string> = {
  Planned: 'bg-gray-100 text-gray-700',
  'In Development': 'bg-blue-100 text-blue-700',
  Available: 'bg-green-100 text-green-700',
  Deprecated: 'bg-red-100 text-red-700',
};

export default function ComponentStatusBadge({
  status,
}: ComponentStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
