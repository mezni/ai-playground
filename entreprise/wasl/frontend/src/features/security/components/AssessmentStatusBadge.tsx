import type { AssessmentStatus } from '../types/securityAssessment'

interface AssessmentStatusBadgeProps {
  status: AssessmentStatus
}

const styles: Record<AssessmentStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-blue-100 text-blue-700',
  Reviewed: 'bg-emerald-100 text-emerald-700',
  'Attention Required': 'bg-rose-100 text-rose-700',
}

export function AssessmentStatusBadge({
  status,
}: AssessmentStatusBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  )
}
