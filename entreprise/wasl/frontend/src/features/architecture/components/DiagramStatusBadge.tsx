import type { DiagramStatus } from '../types/diagram'

interface DiagramStatusBadgeProps {
  status: DiagramStatus
}

const styles: Record<DiagramStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700',
  'In Review': 'bg-amber-100 text-amber-700',
  Approved: 'bg-emerald-100 text-emerald-700',
}

export function DiagramStatusBadge({ status }: DiagramStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  )
}
