import type { ADRStatus } from '../types/adr'

interface ADRStatusBadgeProps {
  status: ADRStatus
}

const styles: Record<ADRStatus, string> = {
  Proposed: 'bg-amber-100 text-amber-700',
  Accepted: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-rose-100 text-rose-700',
  Deprecated: 'bg-slate-100 text-slate-600',
  Superseded: 'bg-purple-100 text-purple-700',
}

export function ADRStatusBadge({ status }: ADRStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  )
}
