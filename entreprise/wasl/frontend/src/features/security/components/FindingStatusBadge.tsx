import type { FindingStatus } from '../types/securityFinding'

interface FindingStatusBadgeProps {
  status: FindingStatus
}

const styles: Record<FindingStatus, string> = {
  Open: 'bg-rose-100 text-rose-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-emerald-100 text-emerald-700',
  'Accepted Risk': 'bg-amber-100 text-amber-700',
}

export function FindingStatusBadge({
  status,
}: FindingStatusBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  )
}
