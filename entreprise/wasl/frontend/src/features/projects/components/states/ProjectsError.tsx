import { AlertCircle } from 'lucide-react'

import { Button } from '../../../../components/common'

interface ProjectsErrorProps {
  message: string
  onRetry: () => void
}

export function ProjectsError({ message, onRetry }: ProjectsErrorProps) {
  return (
    <div
      className="flex flex-col items-center gap-4 py-16 text-center"
      role="alert"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fdebed] text-[#e2445c]">
        <AlertCircle size={20} />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[#323338]">Could not load projects</h3>
        <p className="mt-2 max-w-md text-sm text-[#676879]">{message}</p>
        <p className="mt-2 text-xs text-[#9699a6]">
          No mock data is shown. PostgreSQL via the API is the source of truth.
        </p>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
