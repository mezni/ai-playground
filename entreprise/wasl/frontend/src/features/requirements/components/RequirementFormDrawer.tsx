import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

import type {
  Requirement,
  RequirementPriority,
  RequirementStatus,
  RequirementType,
} from '../types/requirement'

type RequirementFormData = Omit<
  Requirement,
  'id' | 'projectId' | 'createdAt'
>

interface RequirementFormDrawerProps {
  isOpen: boolean
  projectId: string
  requirement?: Requirement
  onClose: () => void
  onSubmit: (data: RequirementFormData) => void
}

interface FormValues {
  title: string
  description: string
  type: RequirementType
  status: RequirementStatus
  priority: RequirementPriority
  owner: string
}

const emptyForm: FormValues = {
  title: '',
  description: '',
  type: 'Functional',
  status: 'Draft',
  priority: 'Medium',
  owner: '',
}

const inputClass =
  'mt-1 w-full rounded-md border border-[#D0D4E4] bg-white px-3 py-2 text-sm text-[#323338] outline-none focus:border-[#0073EA] focus:ring-2 focus:ring-[#0073EA]/10'

const labelClass = 'block text-sm font-medium text-[#323338]'

function getInitialForm(requirement?: Requirement): FormValues {
  if (!requirement) return emptyForm

  return {
    title: requirement.title,
    description: requirement.description,
    type: requirement.type,
    status: requirement.status,
    priority: requirement.priority,
    owner: requirement.owner,
  }
}

export default function RequirementFormDrawer({
  isOpen,
  projectId,
  requirement,
  onClose,
  onSubmit,
}: RequirementFormDrawerProps) {
  const [form, setForm] = useState<FormValues>(() =>
    getInitialForm(requirement),
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const updateField = (field: keyof FormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: Record<string, string> = {}

    if (!form.title.trim()) {
      nextErrors.title = 'Requirement title is required.'
    }

    if (!form.owner.trim()) {
      nextErrors.owner = 'Requirement owner is required.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      owner: form.owner.trim(),
    })

    onClose()
  }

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
        aria-labelledby="requirement-form-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-[#E6E9EF] px-6 py-4">
          <div>
            <h2
              id="requirement-form-title"
              className="text-lg font-semibold text-[#323338]"
            >
              {requirement ? 'Edit requirement' : 'Create requirement'}
            </h2>
            <p className="mt-1 text-sm text-[#676879]">
              Project: {projectId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-2 text-[#676879] hover:bg-[#F6F7FB]"
          >
            <X size={20} />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div>
              <label htmlFor="requirement-title" className={labelClass}>
                Requirement title *
              </label>
              <input
                id="requirement-title"
                className={inputClass}
                value={form.title}
                onChange={(event) =>
                  updateField('title', event.target.value)
                }
                placeholder="e.g. Customer authentication"
                autoFocus
              />
              {errors.title && (
                <p className="mt-1 text-xs text-[#E2445C]">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="requirement-description"
                className={labelClass}
              >
                Description
              </label>
              <textarea
                id="requirement-description"
                rows={4}
                className={inputClass}
                value={form.description}
                onChange={(event) =>
                  updateField('description', event.target.value)
                }
                placeholder="Describe the requirement and its expected outcome..."
              />
            </div>

            <div>
              <label htmlFor="requirement-owner" className={labelClass}>
                Owner *
              </label>
              <input
                id="requirement-owner"
                className={inputClass}
                value={form.owner}
                onChange={(event) =>
                  updateField('owner', event.target.value)
                }
                placeholder="Responsible person"
              />
              {errors.owner && (
                <p className="mt-1 text-xs text-[#E2445C]">
                  {errors.owner}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="requirement-type" className={labelClass}>
                  Type
                </label>
                <select
                  id="requirement-type"
                  className={inputClass}
                  value={form.type}
                  onChange={(event) =>
                    updateField('type', event.target.value)
                  }
                >
                  <option value="Business">Business</option>
                  <option value="Functional">Functional</option>
                  <option value="Non-Functional">Non-Functional</option>
                  <option value="Technical">Technical</option>
                  <option value="Security">Security</option>
                </select>
              </div>

              <div>
                <label htmlFor="requirement-status" className={labelClass}>
                  Status
                </label>
                <select
                  id="requirement-status"
                  className={inputClass}
                  value={form.status}
                  onChange={(event) =>
                    updateField('status', event.target.value)
                  }
                >
                  <option value="Draft">Draft</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Implemented">Implemented</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="requirement-priority" className={labelClass}>
                Priority
              </label>
              <select
                id="requirement-priority"
                className={inputClass}
                value={form.priority}
                onChange={(event) =>
                  updateField('priority', event.target.value)
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <footer className="flex justify-end gap-3 border-t border-[#E6E9EF] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#D0D4E4] px-4 py-2 text-sm font-medium text-[#323338] hover:bg-[#F6F7FB]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-md bg-[#0073EA] px-4 py-2 text-sm font-medium text-white hover:bg-[#0060B9]"
            >
              {requirement ? 'Save changes' : 'Create requirement'}
            </button>
          </footer>
        </form>
      </aside>
    </div>
  )
}
