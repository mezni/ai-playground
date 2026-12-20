import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Eye,
  FileImage,
  MoreHorizontal,
  Plus,
  Search,
} from 'lucide-react'
import { Button, EmptyState, PageHeader } from '../../../components/common'
import { mockDiagrams } from '../data/mockDiagrams'
import { DiagramPreview } from '../components/DiagramPreview'
import { DiagramStatusBadge } from '../components/DiagramStatusBadge'
import type { DiagramStatus, DiagramType } from '../types/diagram'

const diagramTypes: DiagramType[] = [
  'Context',
  'Container',
  'Component',
  'Deployment',
  'Sequence',
  'Data Flow',
]

const statuses: DiagramStatus[] = ['Draft', 'In Review', 'Approved']

export function ArchitectureDiagramsPage() {
  const { projectId } = useParams<{ projectId: string }>()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const diagrams = useMemo(() => {
    return mockDiagrams.filter((diagram) => {
      const matchesProject = diagram.projectId === projectId
      const searchText = search.toLowerCase()

      const matchesSearch =
        diagram.name.toLowerCase().includes(searchText) ||
        diagram.description.toLowerCase().includes(searchText) ||
        diagram.id.toLowerCase().includes(searchText)

      const matchesType =
        typeFilter === 'All' || diagram.type === typeFilter

      const matchesStatus =
        statusFilter === 'All' || diagram.status === statusFilter

      return matchesProject && matchesSearch && matchesType && matchesStatus
    })
  }, [projectId, search, typeFilter, statusFilter])

  const projectDiagrams = mockDiagrams.filter(
    (diagram) => diagram.projectId === projectId,
  )

  const approvedCount = projectDiagrams.filter(
    (diagram) => diagram.status === 'Approved',
  ).length

  const reviewCount = projectDiagrams.filter(
    (diagram) => diagram.status === 'In Review',
  ).length

  const draftCount = projectDiagrams.filter(
    (diagram) => diagram.status === 'Draft',
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Architecture Diagrams"
        description="Create and organize visual representations of your solution architecture."
        actions={
          <Button
            onClick={() => {
              // Diagram creation will be implemented in a later step.
            }}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            New Diagram
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total diagrams" value={projectDiagrams.length} />
        <SummaryCard label="Approved" value={approvedCount} />
        <SummaryCard label="In review" value={reviewCount} />
        <SummaryCard label="Drafts" value={draftCount} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search diagrams..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All diagram types</option>
            {diagramTypes.map((type) => (
              <option key={type} value={type}>
                {type}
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

        {diagrams.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No diagrams found"
              description="Try changing your search or filters, or create a new diagram."
              icon={<FileImage className="h-8 w-8" />}
            />
          </div>
        ) : (
          <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">
            {diagrams.map((diagram) => (
              <article
                key={diagram.id}
                className="overflow-hidden rounded-xl border border-slate-200 transition hover:border-blue-300 hover:shadow-sm"
              >
                <div className="p-3">
                  <DiagramPreview type={diagram.type} />
                </div>

                <div className="space-y-3 px-4 pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        {diagram.id} · {diagram.type}
                      </p>
                      <h3 className="mt-1 font-semibold text-slate-800">
                        {diagram.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      aria-label={`More actions for ${diagram.name}`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>

                  <p className="line-clamp-2 min-h-10 text-sm text-slate-500">
                    {diagram.description}
                  </p>

                  <div className="flex items-center justify-between gap-2">
                    <DiagramStatusBadge status={diagram.status} />
                    <span className="text-xs text-slate-500">
                      Version {diagram.version}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>Updated {diagram.updatedAt}</span>
                    <span>{diagram.owner}</span>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Eye className="h-4 w-4" />}
                      onClick={() => {
                        // Diagram viewer will be implemented in a later step.
                      }}
                    >
                      View
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

interface SummaryCardProps {
  label: string
  value: number
}

function SummaryCard({ label, value }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-800">{value}</p>
    </div>
  )
}
