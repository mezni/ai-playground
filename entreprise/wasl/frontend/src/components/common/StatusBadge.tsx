type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'

interface StatusBadgeProps {
  label: string
  tone?: BadgeTone
}

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-[#f0f2f5] text-[#676879]',
  primary: 'bg-[#e5f2ff] text-[#0073ea]',
  success: 'bg-[#e5f9f0] text-[#008a52]',
  warning: 'bg-[#fff4e5] text-[#a96300]',
  danger: 'bg-[#ffebee] text-[#c62843]',
  info: 'bg-[#e5f6fc] text-[#00749f]',
}

function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {label}
    </span>
  )
}

export default StatusBadge
