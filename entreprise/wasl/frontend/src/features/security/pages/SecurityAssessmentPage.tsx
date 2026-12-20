import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { PageHeader } from '../../../components/common'
import { mockSecurityAssessments } from '../data/mockSecurityAssessments'
import { SecurityDomainCard } from '../components/SecurityDomainCard'
import { SecurityDomainDrawer } from '../components/SecurityDomainDrawer'
import type {
  AssessmentStatus,
  SecurityDomainAssessment,
} from '../types/securityAssessment'

const domainStatuses: AssessmentStatus[] = [
  'Not Started',
  'In Progress',
  'Reviewed',
  'Attention Required',
]

export function SecurityAssessmentPage() {
  const { projectId } = useParams<{ projectId: string }>()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedDomain, setSelectedDomain] =
    useState<SecurityDomainAssessment | null>(null)

  const assessment = mockSecurityAssessments.find(
    (item) => item.projectId === projectId,
  )

  const domains = useMemo(() => assessment?.domains ?? [], [assessment])

  const filteredDomains = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return domains.filter((domain) => {
      const matchesSearch =
        domain.domain.toLowerCase().includes(searchText) ||
        domain.description.toLowerCase().includes(searchText) ||
        domain.owner.toLowerCase().includes(searchText)

      const matchesStatus =
        statusFilter === 'All' || domain.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [domains, search, statusFilter])

  if (!assessment) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-slate-300" />
        <h2 className="mt-3 font-semibold text-slate-800">
          No security assessment found
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          A security assessment has not been configured for this project yet.
        </p>
      </div>
    )
  }

  const totalControls = domains.reduce(
    (total, domain) => total + domain.controlCount,
    0,
  )

  const completedControls = domains.reduce(
    (total, domain) => total + domain.completedControlCount,
    0,
  )

  const reviewedCount = domains.filter(
    (domain) => domain.status === 'Reviewed',
  ).length

  const attentionCount = domains.filter(
    (domain) => domain.status === 'Attention Required',
  ).length

  const completion =
    totalControls === 0
      ? 0
      : Math.round((completedControls / totalControls) * 100)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Assessment"
        description="Review security domains, assessment progress, and project security coverage."
      />

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Project security assessment
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {assessment.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Assessment framework: {assessment.framework}
            </p>
          </div>

          <span className="inline-flex w-fit items-center rounded-full bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {assessment.status}
          </span>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <AssessmentInfo
            icon={<ClipboardCheck className="h-4 w-4" />}
            label="Assessment owner"
            value={assessment.owner}
          />
          <AssessmentInfo
            icon={<CalendarDays className="h-4 w-4" />}
            label="Start date"
            value={assessment.startDate}
          />
          <AssessmentInfo
            icon={<CalendarDays className="h-4 w-4" />}
            label="Target completion"
            value={assessment.targetDate}
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Security domains"
          value={domains.length}
          description="Domains in assessment scope"
          icon={<ShieldCheck className="h-5 w-5 text-blue-600" />}
        />
        <MetricCard
          label="Controls completed"
          value={`${completedControls}/${totalControls}`}
          description={`${completion}% control completion`}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
        />
        <MetricCard
          label="Domains reviewed"
          value={reviewedCount}
          description="Completed domain reviews"
          icon={<ClipboardCheck className="h-5 w-5 text-indigo-600" />}
        />
        <MetricCard
          label="Attention required"
          value={attentionCount}
          description="Domains needing further review"
          icon={<AlertTriangle className="h-5 w-5 text-rose-600" />}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Overall assessment progress
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Completion based on the illustrative control data.
            </p>
          </div>
          <span className="text-2xl font-semibold text-slate-900">
            {completion}%
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{completedControls} controls completed</span>
          <span>{totalControls - completedControls} remaining</span>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-semibold text-slate-900">
            Security domains
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review each security domain and its assessment progress.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search security domains..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All statuses</option>
            {domainStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {filteredDomains.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <Search className="mx-auto h-8 w-8 text-slate-300" />
            <h3 className="mt-3 font-medium text-slate-800">
              No security domains found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredDomains.map((domain) => (
              <SecurityDomainCard
                key={domain.id}
                assessment={domain}
                onView={setSelectedDomain}
              />
            ))}
          </div>
        )}
      </section>

      <SecurityDomainDrawer
        assessment={selectedDomain}
        onClose={() => setSelectedDomain(null)}
      />
    </div>
  )
}

function MetricCard({
  label,
  value,
  description,
  icon,
}: {
  label: string
  value: string | number
  description: string
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  )
}

function AssessmentInfo({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-slate-400">{icon}</span>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}
