import type {
  CreateProjectPayload,
  Project,
  ProjectPriority,
  ProjectStatus,
  UpdateProjectPayload,
} from '../types/project'

export interface ProjectApiResponse {
  id: string
  code: string
  name: string
  description: string | null
  status: 'draft' | 'active' | 'on_hold' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'critical'
  owner: string
  sponsor: string | null
  start_date: string | null
  target_date: string | null
  created_at: string
  updated_at: string
}

export interface PaginatedProjectsResponse {
  items: ProjectApiResponse[]
  total: number
  skip: number
  limit: number
}

const statusFromApi: Record<ProjectApiResponse['status'], ProjectStatus> = {
  draft: 'Planning',
  active: 'In Progress',
  on_hold: 'On Hold',
  completed: 'Completed',
  cancelled: 'On Hold',
}

const statusToApi: Record<ProjectStatus, ProjectApiResponse['status']> = {
  Planning: 'draft',
  'In Progress': 'active',
  'On Hold': 'on_hold',
  Completed: 'completed',
}

const priorityFromApi: Record<ProjectApiResponse['priority'], ProjectPriority> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

const priorityToApi: Record<ProjectPriority, ProjectApiResponse['priority']> = {
  Low: 'low',
  Medium: 'medium',
  High: 'high',
  Critical: 'critical',
}

function toDateInput(value: string | null): string {
  if (!value) return ''
  return value.slice(0, 10)
}

function toNullableString(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function toNullableDate(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

export function mapProjectFromApi(response: ProjectApiResponse): Project {
  return {
    id: response.id,
    code: response.code,
    name: response.name,
    description: response.description ?? '',
    owner: response.owner,
    sponsor: response.sponsor ?? '',
    status: statusFromApi[response.status],
    priority: priorityFromApi[response.priority],
    startDate: toDateInput(response.start_date),
    targetDate: toDateInput(response.target_date),
    createdAt: response.created_at,
    updatedAt: toDateInput(response.updated_at),
  }
}

export function mapProjectsFromApi(
  responses: ProjectApiResponse[],
): Project[] {
  return responses.map(mapProjectFromApi)
}

export function toProjectCreateRequest(payload: CreateProjectPayload) {
  return {
    name: payload.name.trim(),
    description: toNullableString(payload.description),
    status: statusToApi[payload.status],
    priority: priorityToApi[payload.priority],
    owner: payload.owner.trim(),
    sponsor: toNullableString(payload.sponsor),
    start_date: toNullableDate(payload.startDate),
    target_date: toNullableDate(payload.targetDate),
  }
}

export function toProjectUpdateRequest(payload: UpdateProjectPayload) {
  return {
    ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
    ...(payload.description !== undefined
      ? { description: toNullableString(payload.description) }
      : {}),
    ...(payload.status !== undefined ? { status: statusToApi[payload.status] } : {}),
    ...(payload.priority !== undefined
      ? { priority: priorityToApi[payload.priority] }
      : {}),
    ...(payload.owner !== undefined ? { owner: payload.owner.trim() } : {}),
    ...(payload.sponsor !== undefined ? { sponsor: toNullableString(payload.sponsor) } : {}),
    ...(payload.startDate !== undefined
      ? { start_date: toNullableDate(payload.startDate) }
      : {}),
    ...(payload.targetDate !== undefined
      ? { target_date: toNullableDate(payload.targetDate) }
      : {}),
  }
}
