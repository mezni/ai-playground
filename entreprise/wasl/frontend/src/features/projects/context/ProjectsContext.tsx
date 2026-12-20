import { useCallback, useEffect, useState, type ReactNode } from 'react'

import { projectsApi } from '../api/projectsApi'
import type {
  CreateProjectPayload,
  Project,
  UpdateProjectPayload,
} from '../types/project'
import { ProjectsContext } from './projectsContext'

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as { response?: { data?: { detail?: unknown } } }).response?.data
      ?.detail === 'string'
  ) {
    return (error as { response: { data: { detail: string } } }).response.data.detail
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Unable to load projects. Please check the API connection and try again.'
}

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadProjects = useCallback(async (showLoading: boolean) => {
    if (showLoading) {
      setLoading(true)
      setError(null)
    }
    try {
      const data = await projectsApi.getAll()
      setProjects(data)
      setError(null)
    } catch (err) {
      // Preserve existing project collection on failed refreshes.
      setError(getErrorMessage(err))
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const data = await projectsApi.getAll()
        if (!active) return
        setProjects(data)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [])

  const refreshProjects = useCallback(async () => {
    await loadProjects(true)
  }, [loadProjects])

  const getProject = (id: string) => projects.find((project) => project.id === id)

  const createProject = async (
    payload: CreateProjectPayload,
  ): Promise<Project> => {
    try {
      const createdProject = await projectsApi.create(payload)
      setProjects((currentProjects) => [createdProject, ...currentProjects])
      return createdProject
    } catch (err) {
      console.error('Failed to create project:', err)
      // Propagate to calling form so it can stay open and show feedback.
      throw err
    }
  }

  const updateProject = async (
    id: string,
    payload: UpdateProjectPayload,
  ): Promise<Project> => {
    try {
      const updatedProject = await projectsApi.update(id, payload)

      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project.id === id ? updatedProject : project,
        ),
      )

      return updatedProject
    } catch (err) {
      console.error('Failed to update project:', err)
      throw err
    }
  }

  const deleteProject = async (id: string): Promise<void> => {
    try {
      await projectsApi.delete(id)

      setProjects((currentProjects) =>
        currentProjects.filter((project) => project.id !== id),
      )
    } catch (err) {
      console.error('Failed to delete project:', err)
      throw err
    }
  }

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        loading,
        error,
        refreshProjects,
        getProject,
        createProject,
        updateProject,
        deleteProject,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  )
}
