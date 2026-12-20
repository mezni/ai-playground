import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft } from 'lucide-react'

import { Button, Card, EmptyState, PageHeader } from '../../../components/common'
import { ProjectMetadata } from '../components/details/ProjectMetadata'
import { ProjectNotFound } from '../components/details/ProjectNotFound'
import { useProjects } from '../context/useProjects'
import ProjectFormDrawer from '../components/ProjectFormDrawer'
import ProjectWorkspaceNav from '../components/ProjectWorkspaceNav'
import ProjectOverview from '../components/ProjectOverview'
import { projectsApi } from '../api/projectsApi'


type ProjectError = 'not-found' | 'invalid-id' | 'server-error'

function classifyProjectError(error: unknown): ProjectError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    if (status === 404) return 'not-found'
    if (status === 422) return 'invalid-id'
  }
  return 'server-error'
}

function ProjectDetailsPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { getProject, updateProject, deleteProject } = useProjects()
  const projectFromContext = projectId ? getProject(projectId) : undefined
  const [error, setError] = useState<ProjectError | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!notice || notice.type !== 'success') return
    const timer = window.setTimeout(() => setNotice(null), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (projectFromContext || !projectId) return

    let cancelled = false

    async function loadProject() {
      try {
        setError(null)
        await projectsApi.getById(projectId as string)

        if (!cancelled) {
          // Project fetched successfully - context already has it from getProject
          // just clear any error state
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          const classified = classifyProjectError(err)
          setError(classified)
        }
      }
    }

    void loadProject()

    return () => {
      cancelled = true
    }
  }, [projectId, projectFromContext])

  const hasProjectId = !!projectId
  const loading = hasProjectId && error === null && !projectFromContext

  if (loading) {
    return (
      <div className="mx-auto max-w-[1000px]">
        <PageHeader title="Project" description="Loading project..." />
        <Card>
          <p className="text-sm text-[#676879]">Loading project details...</p>
        </Card>
      </div>
    )
  }

  if (error === 'not-found') {
    return <ProjectNotFound />
  }

  if (error === 'invalid-id') {
    return (
      <div className="mx-auto max-w-[1000px]">
        <PageHeader title="Invalid project ID" />
        <Card>
          <div className="py-6 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#fdebed] text-[#e2445c]">
              <AlertCircle size={20} />
            </div>
            <h3 className="text-sm font-semibold text-[#323338]">Invalid project identifier</h3>
            <p className="mt-2 text-sm text-[#676879]">
              The project URL contains an invalid identifier.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Link to="/projects">
                <Button variant="secondary" leftIcon={<ArrowLeft size={15} />}>
                  Back to Projects
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (error === 'server-error') {
    return (
      <div className="mx-auto max-w-[1000px]">
        <PageHeader title="Project" />
        <Card>
          <div className="py-6 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#fdebed] text-[#e2445c]">
              <AlertCircle size={20} />
            </div>
            <h3 className="text-sm font-semibold text-[#323338]">Could not load project</h3>
            <p className="mt-2 text-sm text-[#676879]">
              Unable to load project details. Please try again.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button onClick={() => window.location.reload()}>Retry</Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (!projectFromContext && hasProjectId && error === null) {
    // No context hit yet and no error - show loading
    if (projectId) {
      return (
        <div className="mx-auto max-w-[1000px]">
          <PageHeader title="Project" description="Loading project..." />
          <Card>
            <p className="text-sm text-[#676879]">Loading project details...</p>
          </Card>
        </div>
      )
    }
  }

  if (!projectFromContext) {
    // No project in context and no project ID or fetch not happened yet
    return (
      <div className="mx-auto max-w-[1000px]">
        <PageHeader title="Project not found" />
        <Card>
          <EmptyState
            title="We couldn't find this project"
            description="The project may not exist or may have been removed."
            action={
              <Link to="/projects">
                <Button variant="secondary" leftIcon={<ArrowLeft size={15} />}>
                  Back to Projects
                </Button>
              </Link>
            }
          />
        </Card>
      </div>
    )
  }

  const project = projectFromContext
  const isProjectOverview = location.pathname === `/projects/${project.id}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="mb-3 text-sm text-[#676879] hover:text-[#0073EA]"
          >
            ← Back to projects
          </button>

          <h1 className="text-2xl font-semibold text-[#323338]">{project.name}</h1>
          <ProjectMetadata project={project} />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => { setDeleteError(null); setIsDeleteOpen(true) }}>Delete</Button>
          <Button onClick={() => setIsEditOpen(true)}>Edit Project</Button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-md border px-4 py-3 text-sm ${notice.type === 'success' ? 'border-[#bfe5c8] bg-[#edf9f0] text-[#1f7a43]' : 'border-[#f3c7cd] bg-[#fdebed] text-[#b63546]'}`}
          role={notice.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {notice.message}
        </div>
      )}
    )

    <ProjectWorkspaceNav projectId={project.id} />

      {isProjectOverview ? <ProjectOverview project={project} /> : <Outlet />}

      <ProjectFormDrawer
        key={`${project.id}-${isEditOpen ? 'open' : 'closed'}`}
        isOpen={isEditOpen}
        project={project}
        onClose={() => setIsEditOpen(false)}
        onSubmit={async (data) => {
          await updateProject(project.id, data)
          setNotice({ type: 'success', message: 'Project updated successfully.' })
        }}
      />

      {isDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setIsDeleteOpen(false)
              setDeleteError(null)
            }
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="delete-project-title" className="w-full max-w-md rounded-lg bg-white p-6 shadow-2xl">
            <h2 id="delete-project-title" className="text-lg font-semibold text-[#323338]">Delete project</h2>
            <p className="mt-2 text-sm text-[#676879]">
              Are you sure you want to delete <span className="font-medium text-[#323338]">{project.name}</span>? This action cannot be undone.
            </p>
            {deleteError && (
              <div className="mt-4 rounded-md border border-[#f3c7cd] bg-[#fdebed] px-3 py-2 text-sm text-[#b63546]">
                {deleteError}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" type="button" disabled={isDeleting} onClick={() => { setIsDeleteOpen(false); setDeleteError(null) }}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={isDeleting}
                className="bg-[#e2445c] hover:bg-[#c93b50] text-white"
                onClick={async () => {
                  setIsDeleting(true)
                  setDeleteError(null)
                  try {
                    await deleteProject(project.id)
                    navigate('/projects')
                  } catch (err) {
                    const message =
                      typeof err === 'object' && err !== null && 'response' in err &&
                      typeof (err as { response?: { data?: { detail?: unknown } } }).response?.data?.detail === 'string'
                        ? (err as { response: { data: { detail: string } } }).response.data.detail
                        : err instanceof Error && err.message
                            ? err.message
                            : 'Unable to delete project. Please try again.'
                    setDeleteError(message)
                  } finally {
                    setIsDeleting(false)
                  }
                }}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectDetailsPage