import { AlertCircle, ArrowDown, Minus, ArrowUp } from 'lucide-react'
import type { RequirementPriority } from '../types/requirement'

interface RequirementPriorityBadgeProps {
  priority: RequirementPriority
}

const priorityConfig = {
  Low: {
    className: 'bg-slate-100 text-slate-600',
    icon: ArrowDown,
  },
  Medium: {
    className: 'bg-blue-50 text-blue-700',
    icon: Minus,
  },
  High: {
    className: 'bg-amber-50 text-amber-700',
    icon: ArrowUp,
  },
  Critical: {
    className: 'bg-rose-50 text-rose-700',
    icon: AlertCircle,
  },
}

export default function RequirementPriorityBadge({
  priority,
}: RequirementPriorityBadgeProps) {
  const config = priorityConfig[priority]
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon size={13} />
      {priority}
    </span>
  )
}
