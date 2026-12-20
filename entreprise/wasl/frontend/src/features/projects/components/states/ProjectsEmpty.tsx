import { FolderKanban, Plus } from 'lucide-react'

import { Button } from '../../../../components/common'

interface ProjectsEmptyProps {
  onCreate?: () => void
}

export function ProjectsEmpty({ onCreate }: ProjectsEmptyProps) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f2f5] text-[#676879]">
        <FolderKanban size={22} />
      </div>
      <h3 className="text-sm font-semibold text-[#323338]">No projects yet</h3>
      <p className="mt-2 max-w-sm text-sm text-[#676879]">
        Create your first project to start designing your solution architecture.
      </p>
      {onCreate && (
        <div className="mt-4">
          <Button size="sm" leftIcon={<Plus size={15} />} onClick={onCreate}>
            New Project
          </Button>
        </div>
      )}
    </div>
  )
}
