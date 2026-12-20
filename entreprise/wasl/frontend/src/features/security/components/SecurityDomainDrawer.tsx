import { X, ShieldCheck } from 'lucide-react'
import type { SecurityDomainAssessment } from '../types/securityAssessment'
import { AssessmentStatusBadge } from './AssessmentStatusBadge'

interface SecurityDomainDrawerProps {
  assessment: SecurityDomainAssessment | null
  onClose: () => void
}

export function SecurityDomainDrawer({
  assessment,
  onClose,
}: SecurityDomainDrawerProps) {
  if (!assessment) return null

  const progress =
    assessment.controlCount === 0
      ? 0
      : Math.round(
          (assessment.completedControlCount / assessment.controlCount) * 100,
        )

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close security domain details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30"
      />

      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Security domain assessment
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {assessment.domain}
            </h2>
            <div className="mt-3">
              <AssessmentStatusBadge status={assessment.status} />
            </div>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <section>
            <h3 className="text-sm font-semibold text-slate-800">
              Assessment scope
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {assessment.description}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-800">
                Control completion
              </h3>
            </div>

            <p className="mt-3 text-2xl font-semibold text-slate-900">
              {progress}%
            </p>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {assessment.completedControlCount} of {assessment.controlCount}{' '}
              controls completed
            </p>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-800">
              Assessment information
            </h3>

            <dl className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
              <InfoRow label="Assessment owner" value={assessment.owner} />
              <InfoRow
                label="Last reviewed"
                value={assessment.lastReviewed ?? 'Not reviewed yet'}
              />
              <InfoRow label="Domain ID" value={assessment.id} />
            </dl>
          </section>

          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-medium text-blue-900">
              Detailed control assessment
            </p>
            <p className="mt-1 text-sm leading-5 text-blue-800">
              Individual security controls and findings will be managed in the
              next security implementation steps.
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-right text-sm font-medium text-slate-800">
        {value}
      </dd>
    </div>
  )
}
