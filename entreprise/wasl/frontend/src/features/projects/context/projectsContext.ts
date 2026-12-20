import { createContext } from 'react'

import type {
  CreateProjectPayload,
  Project,
  UpdateProjectPayload,
} from '../types/project'

export interface ProjectsContextValue {
  projects: Project[]
  loading: boolean
  error: string | null
  refreshProjects: () => Promise<void>
  getProject: (id: string) => Project | undefined
  createProject: (payload: CreateProjectPayload) => Promise<Project>
  updateProject: (id: string, payload: UpdateProjectPayload) => Promise<Project>
  deleteProject: (id: string) => Promise<void>
}

export const ProjectsContext = createContext<ProjectsContextValue | undefined>(
  undefined,
)
