import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Search,
  Plus,
  ClipboardList,
  CircleCheck,
  Clock,
  AlertCircle,
  Eye,
  Pencil,
} from 'lucide-react'

import PageHeader from '../../../components/common/PageHeader'
import Card from '../../../components/common/Card'
import EmptyState from '../../../components/common/EmptyState'

import type {
  Requirement,
  RequirementPriority,
  RequirementStatus,
  RequirementType,
} from '../types/requirement'
import RequirementDetailsDrawer from '../components/RequirementDetailsDrawer'
import { useRequirements } from '../context/useRequirements'
import RequirementFormDrawer from '../components/RequirementFormDrawer'
import RequirementTypeBadge from '../components/RequirementTypeBadge'
import RequirementPriorityBadge from '../components/RequirementPriorityBadge'
import RequirementTraceabilityView from '../components/RequirementTraceabilityView'

const statusOptions: RequirementStatus[] = [
  'Draft',
  'Under Review',
  'Approved',
  'Implemented',
]

const typeOptions: RequirementType[] = [
  'Business',
  'Functional',
  'Non-Functional',
  'Technical',
  'Security',
]

const priorityOptions: RequirementPriority[] = [
  'Low',
  'Medium',
  'High',
  'Critical',
]

const priorityRank: Record<RequirementPriority, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
}

function SummaryCard({
  title,
  value,
  icon: Icon,
}: {
  title: string
  value: number
  icon: React.ElementType
}) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[#676879]">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-[#323338]">
            {value}
          </p>
        </div>
        <div className="rounded-lg bg-blue-50 p-3 text-[#0073EA]">
          <Icon size={21} />
        </div>
      </div>
    </Card>
  )
}

export default function RequirementsPage() {
  const { projectId } = useParams<{ projectId: string }>()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('default')
  const [activeView, setActiveView] = useState<'list' | 'traceability'>(
    'list',
  )
  const [selectedRequirement, setSelectedRequirement] =
    useState<Requirement | null>(null)

  const { requirements, addRequirement, updateRequirement } =
    useRequirements()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingRequirement, setEditingRequirement] =
    useState<Requirement | null>(null)

  const projectRequirements = useMemo(
    () =>
      requirements.filter(
        (requirement) => requirement.projectId === projectId,
      ),
    [requirements, projectId],
  )

  const filteredRequirements = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim()

    const filtered = projectRequirements.filter((requirement) => {
      const matchesSearch =
        requirement.id.toLowerCase().includes(normalizedSearch) ||
        requirement.title.toLowerCase().includes(normalizedSearch)

      const matchesType =
        typeFilter === 'All' || requirement.type === typeFilter

      const matchesStatus =
        statusFilter === 'All' || requirement.status === statusFilter

      const matchesPriority =
        priorityFilter === 'All' ||
        requirement.priority === priorityFilter

      return (
        matchesSearch &&
        matchesType &&
        matchesStatus &&
        matchesPriority
      )
    })

    if (sortOrder === 'priority-desc') {
      return [...filtered].sort(
        (a, b) =>
          priorityRank[b.priority] - priorityRank[a.priority],
      )
    }

    if (sortOrder === 'priority-asc') {
      return [...filtered].sort(
        (a, b) =>
          priorityRank[a.priority] - priorityRank[b.priority],
      )
    }

    return filtered
  }, [
    projectRequirements,
    search,
    typeFilter,
    statusFilter,
    priorityFilter,
    sortOrder,
  ])

  const total = projectRequirements.length
  const approved = projectRequirements.filter(
    (requirement) => requirement.status === 'Approved',
  ).length
  const implemented = projectRequirements.filter(
    (requirement) => requirement.status === 'Implemented',
  ).length
  const critical = projectRequirements.filter(
    (requirement) => requirement.priority === 'Critical',
  ).length

  const hasRequirements = filteredRequirements.length > 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Requirements"
        description="Capture, organize, and track project requirements."
        actions={
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-[#0073EA] px-4 py-2 text-sm font-medium text-white hover:bg-[#0060B9]"
          >
            <Plus size={16} />
            Add requirement
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total requirements"
          value={total}
          icon={ClipboardList}
        />
        <SummaryCard
          title="Approved"
          value={approved}
          icon={CircleCheck}
        />
        <SummaryCard
          title="Implemented"
          value={implemented}
          icon={Clock}
        />
        <SummaryCard
          title="Critical priority"
          value={critical}
          icon={AlertCircle}
        />
      </div>

      <Card>
        <div className="flex items-center gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveView('list')}
            className={`border-b-2 px-4 py-3 text-sm font-medium ${
              activeView === 'list'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Requirements
          </button>

          <button
            type="button"
            onClick={() => setActiveView('traceability')}
            className={`border-b-2 px-4 py-3 text-sm font-medium ${
              activeView === 'traceability'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Traceability
          </button>
        </div>

        <div className="flex flex-col gap-3 border-b border-[#E6E9EF] pb-4 pt-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#92929D]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by ID or title..."
              className="w-full rounded-md border border-[#D0D4E4] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0073EA]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="rounded-md border border-[#D0D4E4] bg-white px-3 py-2 text-sm"
            >
              <option value="All">All types</option>
              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-md border border-[#D0D4E4] bg-white px-3 py-2 text-sm"
            >
              <option value="All">All statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className="rounded-md border border-[#D0D4E4] bg-white px-3 py-2 text-sm"
            >
              <option value="All">All priorities</option>
              {priorityOptions.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              aria-label="Sort requirements"
              className="rounded-md border border-[#D0D4E4] bg-white px-3 py-2 text-sm"
            >
              <option value="default">Default order</option>
              <option value="priority-desc">Highest priority first</option>
              <option value="priority-asc">Lowest priority first</option>
            </select>
          </div>
        </div>

        {activeView === 'list' ? (
          <div>
            <div className="w-full overflow-x-auto">
              {hasRequirements ? (
                <table className="w-full min-w-[850px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E6E9EF] text-xs text-[#676879]">
                      <th className="px-4 py-3 font-medium">Requirement</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Priority</th>
                      <th className="px-4 py-3 font-medium">Owner</th>
                      <th className="px-4 py-3 font-medium">Created</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRequirements.map((requirement: Requirement) => (
                      <tr
                        key={requirement.id}
                        className="border-b border-[#E6E9EF] last:border-0 hover:bg-[#F6F7FB]"
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#323338]">
                            {requirement.title}
                          </div>
                          <div className="mt-1 text-xs text-[#92929D]">
                            {requirement.id}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <RequirementTypeBadge type={requirement.type} />
                        </td>

                        <td className="px-4 py-3">
                          <select
                            value={requirement.status}
                            aria-label={`Change status for ${requirement.id}`}
                            onChange={(event) => {
                              const updatedStatus = event.target.value as RequirementStatus

                              updateRequirement(requirement.id, {
                                ...requirement,
                                status: updatedStatus,
                              })
                            }}
                            className="max-w-[140px] rounded-md border border-[#E6E9EF] bg-white px-2 py-1.5 text-xs font-medium text-[#323338] outline-none focus:border-[#0073EA]"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-3">
                          <RequirementPriorityBadge priority={requirement.priority} />
                        </td>

                        <td className="px-4 py-3 text-sm text-[#676879]">
                          {requirement.owner}
                        </td>

                        <td className="px-4 py-3 text-sm text-[#676879]">
                          {requirement.createdAt}
                        </td>

                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedRequirement(requirement)}
                              aria-label={`View ${requirement.id}`}
                              className="rounded p-2 text-[#676879] hover:bg-[#E6E9EF] hover:text-[#0073EA]"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingRequirement(requirement)}
                              aria-label={`Edit ${requirement.id}`}
                              className="rounded p-2 text-[#676879] hover:bg-[#E6E9EF] hover:text-[#0073EA]"
                            >
                              <Pencil size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <EmptyState
                  title="No requirements found"
                  description={
                    projectRequirements.length === 0
                      ? 'This project does not have any requirements yet.'
                      : 'Try changing your search or filters.'
                  }
                />
              )}
            </div>

            <div className="border-t border-[#E6E9EF] pt-3 text-xs text-[#92929D]">
              Showing {filteredRequirements.length} of {total} requirements
            </div>
          </div>
        ) : (
          <RequirementTraceabilityView requirements={filteredRequirements} />
        )}
      </Card>

      <RequirementDetailsDrawer
        requirement={selectedRequirement}
        onClose={() => setSelectedRequirement(null)}
      />

      {isCreateOpen && (
        <RequirementFormDrawer
          isOpen
          projectId={projectId ?? ''}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={(data) => {
            if (!projectId) return

            addRequirement({
              ...data,
              projectId,
            })
          }}
        />
      )}

      {editingRequirement && (
        <RequirementFormDrawer
          key={editingRequirement.id}
          isOpen
          projectId={projectId ?? ''}
          requirement={editingRequirement}
          onClose={() => setEditingRequirement(null)}
          onSubmit={(data) => {
            if (!editingRequirement) return

            updateRequirement(editingRequirement.id, {
              ...data,
              projectId: editingRequirement.projectId,
            })
          }}
        />
      )}
    </div>
  )
}
