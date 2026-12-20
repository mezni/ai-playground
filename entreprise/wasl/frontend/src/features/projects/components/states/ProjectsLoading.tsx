export function ProjectsLoading() {
  return (
    <div
      className="flex items-center justify-center py-16"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 text-[#676879]">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#0073ea] border-t-transparent" />
        <span className="text-sm">Loading projects...</span>
      </div>
    </div>
  )
}
