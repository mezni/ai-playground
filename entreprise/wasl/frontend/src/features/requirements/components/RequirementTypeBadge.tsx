import type { RequirementType } from '../types/requirement'

interface RequirementTypeBadgeProps {
  type: RequirementType
}

const styles: Record<RequirementType, string> = {
  Business: 'bg-purple-50 text-purple-700',
  Functional: 'bg-blue-50 text-blue-700',
  'Non-Functional': 'bg-cyan-50 text-cyan-700',
  Technical: 'bg-indigo-50 text-indigo-700',
  Security: 'bg-rose-50 text-rose-700',
}

export default function RequirementTypeBadge({
  type,
}: RequirementTypeBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[type]}`}
    >
      {type}
    </span>
  )
}
