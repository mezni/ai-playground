import {
  Activity,
  Database,
  Eye,
  Fingerprint,
  Globe,
  Lock,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { SecurityDomainAssessment } from '../types/securityAssessment'
import { AssessmentStatusBadge } from './AssessmentStatusBadge'

interface SecurityDomainCardProps {
  assessment: SecurityDomainAssessment
  onView: (assessment: SecurityDomainAssessment) => void
}

const domainIcons: Record<string, LucideIcon> = {
  'Identity & Access Management': Fingerprint,
  'Data Protection': Database,
  'Network Security': Globe,
  'Application Security': Lock,
  'Logging & Monitoring': Activity,
  'Infrastructure Security': Server,
  'Third-Party Security': Users,
  'AI Security': Sparkles,
}

export function SecurityDomainCard({
  assessment,
  onView,
}: SecurityDomainCardProps) {
  const Icon = domainIcons[assessment.domain] ?? ShieldCheck
  const progress =
    assessment.controlCount === 0
      ? 0
      : Math.round(
          (assessment.completedControlCount / assessment.controlCount) * 100,
        )

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon className="h-5 w-5" />
        </div>
        <AssessmentStatusBadge status={assessment.status} />
      </div>

      <h3 className="mt-4 font-semibold text-slate-800">
        {assessment.domain}
      </h3>

      <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
        {assessment.description}
      </p>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Control completion</span>
          <span className="font-medium text-slate-700">
            {assessment.completedControlCount}/{assessment.controlCount}
          </span>
        </div>

        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={`${assessment.domain} control completion`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div>
          <p className="text-xs text-slate-400">Owner</p>
          <p className="mt-1 text-xs font-medium text-slate-700">
            {assessment.owner}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onView(assessment)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50"
        >
          <Eye className="h-4 w-4" />
          Review
        </button>
      </div>
    </article>
  )
}
