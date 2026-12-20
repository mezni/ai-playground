import apiClient from '../../../lib/api/client'
import type {
  CreateProjectPayload,
  Project,
  UpdateProjectPayload,
} from '../types/project'
import {
  mapProjectFromApi,
  mapProjectsFromApi,
  toProjectCreateRequest,
  toProjectUpdateRequest,
  type PaginatedProjectsResponse,
  type ProjectApiResponse,
} from '../mappers/projectMapper'

const PROJECTS_ENDPOINT = '/projects'

export const projectsApi = {
  async getAll(): Promise<Project[]> {
    const response = await apiClient.get<PaginatedProjectsResponse>(PROJECTS_ENDPOINT, {
      params: { skip: 0, limit: 100 },
    })
    return mapProjectsFromApi(response.data.items)
  },

  async getById(id: string): Promise<Project> {
    const response = await apiClient.get<ProjectApiResponse>(`${PROJECTS_ENDPOINT}/${id}`)
    return mapProjectFromApi(response.data)
  },

  async create(payload: CreateProjectPayload): Promise<Project> {
    const response = await apiClient.post<ProjectApiResponse>(
      PROJECTS_ENDPOINT,
      toProjectCreateRequest(payload),
    )

    return mapProjectFromApi(response.data)
  },

  async update(id: string, payload: UpdateProjectPayload): Promise<Project> {
    const response = await apiClient.patch<ProjectApiResponse>(
      `${PROJECTS_ENDPOINT}/${id}`,
      toProjectUpdateRequest(payload),
    )

    return mapProjectFromApi(response.data)
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`${PROJECTS_ENDPOINT}/${id}`)
  },
}
