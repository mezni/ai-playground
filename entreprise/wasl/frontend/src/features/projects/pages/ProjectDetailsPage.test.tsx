import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { createContext, useContext, type ReactNode } from 'react'
import ProjectDetailsPage from './ProjectDetailsPage'
import { projectsApi } from '../api/projectsApi'

// Create a mock context
const ProjectsContext = createContext<{ getProject: any } | undefined>(undefined)

function ProjectsProvider({ children }: { children: ReactNode }) {
  return (
    <ProjectsContext.Provider value={{ getProject: vi.fn() }}>
      {children}
    </ProjectsContext.Provider>
  )
}

describe('ProjectDetailsPage', () => {
  // Mock the projectsApi.getById method
  const mockProject = {
    id: '1',
    code: 'PRJ-001',
    name: 'Customer Portal',
    description: 'Customer-facing digital platform',
    status: 'draft',
    owner: 'Acme Corp',
    sponsor: 'PMO',
    priority: 'Medium',
    startDate: '2026-01-01',
    targetDate: '2026-06-30',
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-15T10:00:00Z',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays project information', async () => {
    // Mock projectsApi.getById() with a valid project
    vi.spyOn(projectsApi, 'getById').mockResolvedValue(mockProject as any)

    render(
      <MemoryRouter initialEntries={['/projects/1']}>
        <ProjectDetailsPage />
      </MemoryRouter>
    )

    // Wait for the API call to complete
    await vi.runAllTicks()

    // Assert that the project name is displayed
    expect(screen.getByRole('heading', { name: 'Customer Portal' })).toBeInTheDocument()
    expect(screen.getByText('Customer-facing digital platform')).toBeInTheDocument()
    expect(screen.getByText('Status: draft')).toBeInTheDocument()
  })

  it('displays Project Not Found when API returns 404', async () => {
    // Mock projectsApi.getById() to return 404
    vi.spyOn(projectsApi, 'getById').mockRejectedValue({
      response: { status: 404 },
    })

    render(
      <MemoryRouter initialEntries={['/projects/999']}>
        <ProjectDetailsPage />
      </MemoryRouter>
    )

    await vi.runAllTicks()

    // Assert that Project Not Found is displayed
    expect(screen.getByText('Project not found')).toBeInTheDocument()
  })

  it('displays Invalid ID when API returns 422', async () => {
    // Mock projectsApi.getById() to return 422
    vi.spyOn(projectsApi, 'getById').mockRejectedValue({
      response: { status: 422 },
    })

    render(
      <MemoryRouter initialEntries={['/projects/not-a-uuid']}>
        <ProjectDetailsPage />
      </MemoryRouter>
    )

    await vi.runAllTicks()

    // Assert that Invalid ID is displayed
    expect(screen.getByText('Invalid project ID')).toBeInTheDocument()
  })

  it('displays error message when API returns 500', async () => {
    // Mock projectsApi.getById() to return 500
    vi.spyOn(projectsApi, 'getById').mockRejectedValue({
      response: { status: 500, data: { detail: 'Internal Server Error' } },
    })

    render(
      <MemoryRouter initialEntries={['/projects/1']}>
        <ProjectDetailsPage />
      </MemoryRouter>
    )

    await vi.runAllTicks()

    // Assert that error message is displayed
    expect(screen.getByText('Unable to load project details')).toBeInTheDocument()
  })

  it('displays loading indicator when API is pending', async () => {
    // Mock projectsApi.getById() to pending (no rejection)
    vi.spyOn(projectsApi, 'getById').mockResolvedValue(undefined)

    render(
      <MemoryRouter initialEntries={['/projects/1']}>
        <ProjectDetailsPage />
      </MemoryRouter>
    )

    // Initial render should show loading state
    const loadingText = screen.getByText('Loading project details...')
    expect(loadingText).toBeInTheDocument()
  })

  it('retrieves project after retry', async () => {
    // First call fails, second succeeds
    const failedError = new Error('Network error')

    ;(projectsApi.getById as any).mockRejectedValueOnce(failedError)
    ;(projectsApi.getById as any).mockResolvedValueOnce(mockProject as any)

    render(
      <MemoryRouter initialEntries={['/projects/1']}>
        <ProjectDetailsPage />
      </MemoryRouter>
    )

    await vi.runAllTicks()

    // After retry, project should be displayed
    expect(screen.getByRole('heading', { name: 'Customer Portal' })).toBeInTheDocument()
  })
})
