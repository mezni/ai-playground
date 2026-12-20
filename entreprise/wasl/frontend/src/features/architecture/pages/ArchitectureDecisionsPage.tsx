import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { BookOpen, Eye, Plus, Search } from 'lucide-react'
import { EmptyState, PageHeader } from '../../../components/common'
import { mockADRs } from '../data/mockADRs'
import { ADRDetailsDrawer } from '../components/ADRDetailsDrawer'
import { ADRStatusBadge } from '../components/ADRStatusBadge'
import type {
  ADRCategory,
  ADRStatus,
  ArchitectureDecision,
} from '../types/adr'

const categories: ADRCategory[] = [
  'Application Architecture',
  'Data Architecture',
  'Integration',
  'Security',
  'Infrastructure',
  'AI / ML',
]

const statuses: ADRStatus[] = [
  'Proposed',
  'Accepted',
  'Rejected',
  'Deprecated',
  'Superseded',
]

export function ArchitectureDecisionsPage() {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedADR, setSelectedADR] =
    useState<ArchitectureDecision | null>(null)

  // Mock data is intentionally read-only in this step.
  const { projectId } = useParams<{ projectId: string }>()

  const projectADRs = useMemo(
    () => mockADRs.filter((adr) => adr.projectId === projectId),
    [projectId],
  )

  const filteredADRs = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return projectADRs.filter((adr) => {
      const matchesSearch =
        adr.id.toLowerCase().includes(searchText) ||
        adr.title.toLowerCase().includes(searchText) ||
        adr.decision.toLowerCase().includes(searchText)

      const matchesCategory =
        categoryFilter === 'All' || adr.category === categoryFilter

      const matchesStatus =
        statusFilter === 'All' || adr.status === statusFilter

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [projectADRs, search, categoryFilter, statusFilter])

  const acceptedCount = projectADRs.filter(
    (adr) => adr.status === 'Accepted',
  ).length

  const proposedCount = projectADRs.filter(
    (adr) => adr.status === 'Proposed',
  ).length

  const otherCount = projectADRs.filter(
    (adr) => !['Accepted', 'Proposed'].includes(adr.status),
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Architecture Decision Records"
        description="Document architecture decisions, their rationale, alternatives, and consequences."
        actions={
          <button
            type="button"
            disabled
            title="ADR creation will be implemented in the next step."
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-blue-300 px-4 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" />
            New ADR
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total decisions" value={projectADRs.length} />
        <SummaryCard label="Accepted" value={acceptedCount} />
        <SummaryCard label="Proposed" value={proposedCount} />
        <SummaryCard label="Other statuses" value={otherCount} />
      </div>

      <div className="w-full overflow-x-auto overflow-y-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by ADR ID, title, or decision..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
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

        {filteredADRs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No architecture decisions found"
              description="Try changing your search or filters."
              icon={<BookOpen className="h-8 w-8" />}
            />
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">ID / Decision</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Decision date</th>
                  <th className="px-4 py-3 font-medium">Deciders</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredADRs.map((adr) => (
                  <tr key={adr.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-slate-400">
                        {adr.id}
                      </p>
                      <p className="mt-1 max-w-md font-medium text-slate-800">
                        {adr.title}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {adr.category}
                    </td>

                    <td className="px-4 py-4">
                      <ADRStatusBadge status={adr.status} />
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {adr.date}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {adr.deciders.join(', ')}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedADR(adr)}
                        aria-label={`View ${adr.id}`}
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
      </div>

      <ADRDetailsDrawer
        adr={selectedADR}
        onClose={() => setSelectedADR(null)}
      />
    </div>
  )
}

function SummaryCard({
  label,
  value,
}: {
  label: string
  value: number
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-800">{value}</p>
    </div>
  )
}

