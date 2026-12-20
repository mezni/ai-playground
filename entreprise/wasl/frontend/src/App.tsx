import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import DashboardPage from './features/dashboard/pages/DashboardPage'
import ProjectsPage from './features/projects/pages/ProjectsPage'
import ProjectDetailsPage from './features/projects/pages/ProjectDetailsPage'
import RequirementsPage from './features/requirements/pages/RequirementsPage'
import ArchitectureOverviewPage from './features/architecture/pages/ArchitectureOverviewPage'
import ArchitectureComponentsPage from './features/architecture/pages/ArchitectureComponentsPage'
import { ArchitectureDiagramsPage } from './features/architecture/pages/ArchitectureDiagramsPage'
import { ArchitectureDecisionsPage } from './features/architecture/pages/ArchitectureDecisionsPage'
import { SecurityAssessmentPage } from './features/security/pages/SecurityAssessmentPage'
import { SecurityFindingsPage } from './features/security/pages/SecurityFindingsPage'
import CostEstimationPage from './features/costing/pages/CostEstimationPage'
import CostComparisonPage from './features/costing/pages/CostComparisonPage'
import DocumentsPage from './features/documents/pages/DocumentsPage'
import { ProjectsProvider } from './features/projects/context/ProjectsContext'
import { RequirementsProvider } from './features/requirements/context/RequirementsContext'
import {
  ArchitectureComponentsProvider,
} from './features/architecture/context/ArchitectureComponentsContext'

const pages = [
  { path: 'requirements', title: 'Requirements' },
  { path: 'architecture', title: 'Architecture' },
  { path: 'security', title: 'Security' },
  { path: 'cost-estimation', title: 'Cost Estimation' },
  { path: 'documents', title: 'Documents' },
  { path: 'settings', title: 'Settings' },
]

function App() {
  return (
    <BrowserRouter>
      <ProjectsProvider>
        <RequirementsProvider>
          <ArchitectureComponentsProvider>
            <AppShell>
              <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:projectId" element={<ProjectDetailsPage />}>
                <Route path="requirements" element={<RequirementsPage />} />
                <Route
                  path="architecture"
                  element={<ArchitectureOverviewPage />}
                />
                <Route
                  path="architecture/components"
                  element={<ArchitectureComponentsPage />}
                />
                <Route
                  path="architecture/diagrams"
                  element={<ArchitectureDiagramsPage />}
                />
                <Route
                  path="architecture/decisions"
                  element={<ArchitectureDecisionsPage />}
                />
                <Route
                  path="security"
                  element={<SecurityAssessmentPage />}
                />
                <Route
                  path="security/findings"
                  element={<SecurityFindingsPage />}
                />
                <Route path="costing" element={<CostEstimationPage />} />
                <Route path="costing/comparison" element={<CostComparisonPage />} />
                <Route path="documents" element={<DocumentsPage />} />
              </Route>

              {pages.map((page) => (
                <Route
                  key={page.path}
                  path={`/${page.path}`}
                  element={
                    <div>
                      <h1 className="text-2xl font-bold text-[#323338]">
                        {page.title}
                      </h1>
                      <p className="mt-2 text-sm text-[#676879]">
                        The {page.title.toLowerCase()} workspace will be built in
                        a future implementation step.
                      </p>
                    </div>
                  }
                />
              ))}
            </Routes>
            </AppShell>
          </ArchitectureComponentsProvider>
        </RequirementsProvider>
      </ProjectsProvider>
    </BrowserRouter>
  )
}

export default App
