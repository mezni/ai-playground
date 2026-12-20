import {
  CalendarDays,
  FileWarning,
  Layers,
  User,
  X,
} from 'lucide-react'
import type { SecurityFinding } from '../types/securityFinding'
import { FindingSeverityBadge } from './FindingSeverityBadge'
import { FindingStatusBadge } from './FindingStatusBadge'

interface SecurityFindingDrawerProps {
  finding: SecurityFinding | null
  onClose: () => void
}

export function SecurityFindingDrawer({
  finding,
  onClose,
}: SecurityFindingDrawerProps) {
  if (!finding) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close finding details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/30"
      />

      <aside className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 p-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              {finding.id} · Security finding
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {finding.title}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <FindingSeverityBadge severity={finding.severity} />
              <FindingStatusBadge status={finding.status} />
            </div>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="ml-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <section>
            <h3 className="text-sm font-semibold text-slate-800">
              Description
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {finding.description}
            </p>
          </section>

          <section className="grid gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
            <InfoItem
              icon={<Layers className="h-4 w-4" />}
              label="Category"
              value={finding.category}
            />
            <InfoItem
              icon={<FileWarning className="h-4 w-4" />}
              label="Assessment domain"
              value={finding.assessmentDomain}
            />
            <InfoItem
              icon={<Layers className="h-4 w-4" />}
              label="Affected component"
              value={`${finding.affectedComponentId} · ${finding.affectedComponentName}`}
            />
            <InfoItem
              icon={<User className="h-4 w-4" />}
              label="Remediation owner"
              value={finding.owner}
            />
            <InfoItem
              icon={<CalendarDays className="h-4 w-4" />}
              label="Identified date"
              value={finding.identifiedDate}
            />
            <InfoItem
              icon={<CalendarDays className="h-4 w-4" />}
              label="Target date"
              value={finding.targetDate}
            />
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-800">
              Business and technical impact
            </h3>
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-4">
              <p className="text-sm leading-6 text-rose-900">
                {finding.impact}
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-800">
              Recommended remediation
            </h3>
            <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm leading-6 text-blue-900">
                {finding.recommendation}
              </p>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Traceability
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              This finding is associated with the{' '}
              <span className="font-medium text-slate-700">
                {finding.assessmentDomain}
              </span>{' '}
              assessment domain and the architecture component{' '}
              <span className="font-medium text-slate-700">
                {finding.affectedComponentId}
              </span>
              .
            </p>
          </section>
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

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 text-slate-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  )
}
