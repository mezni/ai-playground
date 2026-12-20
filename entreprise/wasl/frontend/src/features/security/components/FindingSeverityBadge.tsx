import type { FindingSeverity } from '../types/securityFinding'

interface FindingSeverityBadgeProps {
  severity: FindingSeverity
}

const styles: Record<FindingSeverity, string> = {
  Critical: 'bg-rose-100 text-rose-700',
  High: 'bg-orange-100 text-orange-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-slate-100 text-slate-600',
}

export function FindingSeverityBadge({
  severity,
}: FindingSeverityBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[severity]}`}
    >
      {severity}
    </span>
  )
}
