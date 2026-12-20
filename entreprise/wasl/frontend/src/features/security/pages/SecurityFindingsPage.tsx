import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Search,
  ShieldAlert,
} from 'lucide-react'
import { EmptyState, PageHeader } from '../../../components/common'
import { mockSecurityFindings } from '../data/mockSecurityFindings'
import { FindingSeverityBadge } from '../components/FindingSeverityBadge'
import { FindingStatusBadge } from '../components/FindingStatusBadge'
import { SecurityFindingDrawer } from '../components/SecurityFindingDrawer'
import type {
  FindingSeverity,
  FindingStatus,
  SecurityFinding,
} from '../types/securityFinding'

const severities: FindingSeverity[] = [
  'Critical',
  'High',
  'Medium',
  'Low',
]

const statuses: FindingStatus[] = [
  'Open',
  'In Progress',
  'Resolved',
  'Accepted Risk',
]

export function SecurityFindingsPage() {
  const { projectId } = useParams<{ projectId: string }>()

  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedFinding, setSelectedFinding] =
    useState<SecurityFinding | null>(null)

  const projectFindings = useMemo(
    () =>
      mockSecurityFindings.filter(
        (finding) => finding.projectId === projectId,
      ),
    [projectId],
  )

  const filteredFindings = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return projectFindings.filter((finding) => {
      const matchesSearch =
        finding.id.toLowerCase().includes(searchText) ||
        finding.title.toLowerCase().includes(searchText) ||
        finding.description.toLowerCase().includes(searchText) ||
        finding.affectedComponentName.toLowerCase().includes(searchText) ||
        finding.owner.toLowerCase().includes(searchText)

      const matchesSeverity =
        severityFilter === 'All' ||
        finding.severity === severityFilter

      const matchesStatus =
        statusFilter === 'All' || finding.status === statusFilter

      return matchesSearch && matchesSeverity && matchesStatus
    })
  }, [projectFindings, search, severityFilter, statusFilter])

  const criticalCount = projectFindings.filter(
    (finding) => finding.severity === 'Critical',
  ).length

  const highCount = projectFindings.filter(
    (finding) => finding.severity === 'High',
  ).length

  const openCount = projectFindings.filter(
    (finding) => finding.status === 'Open',
  ).length

  const resolvedCount = projectFindings.filter(
    (finding) => finding.status === 'Resolved',
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Findings"
        description="Track identified security risks, assign remediation owners, and monitor resolution progress."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total findings"
          value={projectFindings.length}
          icon={<ShieldAlert className="h-5 w-5 text-blue-600" />}
        />
        <MetricCard
          label="Critical"
          value={criticalCount}
          icon={<AlertCircle className="h-5 w-5 text-rose-600" />}
        />
        <MetricCard
          label="High"
          value={highCount}
          icon={<AlertTriangle className="h-5 w-5 text-orange-600" />}
        />
        <MetricCard
          label="Resolved"
          value={resolvedCount}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search findings, components, or owners..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All severities</option>
            {severities.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No security findings found"
              description="Try changing your search or filters."
              icon={<Search className="h-8 w-8" />}
            />
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Finding</th>
                  <th className="px-4 py-3 font-medium">Severity</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Affected component</th>
                  <th className="px-4 py-3 font-medium">Owner</th>
                  <th className="px-4 py-3 font-medium">Target date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredFindings.map((finding) => (
                  <tr key={finding.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-slate-400">
                        {finding.id}
                      </p>
                      <p className="mt-1 max-w-xs font-medium text-slate-800">
                        {finding.title}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <FindingSeverityBadge severity={finding.severity} />
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {finding.category}
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {finding.affectedComponentName}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {finding.affectedComponentId}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {finding.owner}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {finding.targetDate}
                    </td>

                    <td className="px-4 py-4">
                      <FindingStatusBadge status={finding.status} />
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedFinding(finding)}
                        aria-label={`View ${finding.id}`}
                        className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filteredFindings.length} of {projectFindings.length} findings
          {openCount > 0 && ` · ${openCount} currently open`}
        </div>
      </section>

      <SecurityFindingDrawer
        finding={selectedFinding}
        onClose={() => setSelectedFinding(null)}
      />
    </div>
  )
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        {icon}
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  )
}
