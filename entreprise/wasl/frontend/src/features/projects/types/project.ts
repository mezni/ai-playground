export type ProjectStatus =
  | 'Planning'
  | 'In Progress'
  | 'On Hold'
  | 'Completed'

export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Critical'

export interface Project {
  id: string
  code: string
  name: string
  description: string
  owner: string
  sponsor: string
  status: ProjectStatus
  priority: ProjectPriority
  startDate: string
  targetDate: string
  createdAt: string
  updatedAt: string
}

export interface CreateProjectPayload {
  name: string
  description?: string
  owner: string
  sponsor?: string
  status: ProjectStatus
  priority: ProjectPriority
  startDate?: string
  targetDate?: string
}

export interface UpdateProjectPayload {
  name?: string
  description?: string
  owner?: string
  sponsor?: string
  status?: ProjectStatus
  priority?: ProjectPriority
  startDate?: string
  targetDate?: string
}
