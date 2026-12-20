import { X, ClipboardList, CalendarDays, User, FolderKanban } from 'lucide-react'

import StatusBadge from '../../../components/common/StatusBadge'
import type { Requirement, RequirementStatus } from '../types/requirement'

interface RequirementDetailsDrawerProps {
  requirement: Requirement | null
  onClose: () => void
}

function DetailField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div>
      <p className="text-xs font-medium text-[#92929D]">{label}</p>
      <p className="mt-1 text-sm font-medium text-[#323338]">
        {value || 'Not defined'}
      </p>
    </div>
  )
}

const statusTone: Record<RequirementStatus, 'neutral' | 'warning' | 'success' | 'primary'> = {
  Draft: 'neutral',
  'Under Review': 'warning',
  Approved: 'success',
  Implemented: 'primary',
}


export default function RequirementDetailsDrawer({
  requirement,
  onClose,
}: RequirementDetailsDrawerProps) {
  if (!requirement) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="requirement-drawer-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-[#E6E9EF] px-6 py-4">
          <div>
            <p className="text-xs font-medium text-[#92929D]">
              {requirement.id}
            </p>
            <h2
              id="requirement-drawer-title"
              className="mt-1 text-lg font-semibold text-[#323338]"
            >
              Requirement details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close requirement details"
            className="rounded-md p-2 text-[#676879] hover:bg-[#F6F7FB]"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section>
            <div className="flex items-center gap-2 text-[#0073EA]">
              <ClipboardList size={18} />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Requirement
              </span>
            </div>

            <h3 className="mt-3 text-xl font-semibold text-[#323338]">
              {requirement.title}
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#676879]">
              {requirement.description || 'No description provided.'}
            </p>
          </section>

          <section className="rounded-lg border border-[#E6E9EF] p-4">
            <h3 className="mb-4 text-sm font-semibold text-[#323338]">
              Classification
            </h3>

            <div className="grid grid-cols-2 gap-5">
              <DetailField label="Type" value={requirement.type} />

              <div>
                <p className="mb-2 text-xs font-medium text-[#92929D]">
                  Status
                </p>
                <StatusBadge label={requirement.status} tone={statusTone[requirement.status]} />
              </div>

              <DetailField label="Priority" value={requirement.priority} />
              <DetailField label="Owner" value={requirement.owner} />
            </div>
          </section>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-[#323338]">
              Project information
            </h3>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <p className="text-xs font-medium text-[#92929D]">
                  Project
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#323338]">
                  <FolderKanban size={15} className="text-[#676879]" />
                  {requirement.projectId}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#92929D]">
                  Created date
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#323338]">
                  <CalendarDays size={15} className="text-[#676879]" />
                  {requirement.createdAt}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-[#92929D]">
                  Responsible owner
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#323338]">
                  <User size={15} className="text-[#676879]" />
                  {requirement.owner}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-dashed border-[#D0D4E4] p-4">
            <h3 className="text-sm font-semibold text-[#323338]">
              Traceability
            </h3>
            <p className="mt-2 text-sm text-[#676879]">
              Related business objectives, architecture components, and
              design decisions will appear here.
            </p>
            <p className="mt-3 text-xs text-[#92929D]">
              Traceability will be implemented in a later step.
            </p>
          </section>
        </div>

        <footer className="flex justify-end border-t border-[#E6E9EF] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#D0D4E4] px-4 py-2 text-sm font-medium text-[#323338] hover:bg-[#F6F7FB]"
          >
            Close
          </button>
        </footer>
      </aside>
    </div>
  )
}
