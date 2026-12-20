import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectRoutes } from '../../projects/utils/projectRoutes';
import {
  Boxes,
  GitBranch,
  Workflow,
  CalendarDays,
  Layers3,
  ArrowRight,
  Plus,
} from 'lucide-react';

import { mockArchitectures, mockArchitectureLayers } from '../data/mockArchitecture';
import ArchitectureStatusBadge from '../components/ArchitectureStatusBadge';

import PageHeader from '../../../components/common/PageHeader';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';

export default function ArchitectureOverviewPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const architecture = useMemo(
    () => mockArchitectures.find((item) => item.projectId === projectId),
    [projectId],
  );

  if (!architecture) {
    return (
      <div className="p-6">
        <PageHeader
          title="Architecture"
          description="Solution architecture workspace."
        />
        <EmptyState
          title="No architecture defined"
          description="Start by defining the architecture for this project."
        />
        <div className="mt-4">
          <Button onClick={() => {}}>
            <Plus size={16} />
            Create architecture
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Architecture"
        description="Design, document and manage your solution architecture."
        actions={
          <Button variant="primary" onClick={() => {}}>
            <Plus size={16} />
            Add component
          </Button>
        }
      />

      <Card className="space-y-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-semibold text-gray-900">
                {architecture.title}
              </h2>
              <ArchitectureStatusBadge status={architecture.status} />
            </div>

            <p className="max-w-3xl text-sm text-gray-600">
              {architecture.description}
            </p>
          </div>

          <div className="text-sm text-gray-500">
            Version {architecture.version}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs text-gray-500">Components</p>
            <p className="mt-1 text-xl font-semibold">
              {architecture.componentsCount}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Architecture decisions</p>
            <p className="mt-1 text-xl font-semibold">
              {architecture.decisionsCount}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Diagrams</p>
            <p className="mt-1 text-xl font-semibold">
              {architecture.diagramsCount}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Last updated</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-medium">
              <CalendarDays size={15} />
              {architecture.lastUpdated}
            </p>
          </div>
        </div>
      </Card>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Architecture layers
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              High-level organization of the solution.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {mockArchitectureLayers.map((layer) => (
            <Card key={layer.id} className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                    <Layers3 size={19} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {layer.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {layer.componentCount} components
                    </p>
                  </div>
                </div>
                <ArrowRight size={17} className="text-gray-400" />
              </div>

              <p className="text-sm text-gray-600">{layer.description}</p>

              <div className="flex flex-wrap gap-2">
                {layer.technologies.map((technology) => (
                  <span
                    key={technology}
                    className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700"
                  >
                    {technology}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-base font-semibold text-gray-900">
          Architecture workspace
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link to={projectRoutes.components(projectId ?? '')} className="block">
            <Card className="h-full space-y-3 transition hover:border-blue-300 hover:shadow-sm">
              <Boxes className="text-blue-600" size={22} />
              <h3 className="font-semibold">Components</h3>
              <p className="text-sm text-gray-500">
                Manage application services, databases, APIs and infrastructure.
              </p>
              <p className="text-sm font-medium text-blue-700">
                {architecture.componentsCount} components
              </p>
            </Card>
          </Link>

          <Link to={projectRoutes.decisions(projectId ?? '')} className="block">
            <Card className="h-full space-y-3 transition hover:border-blue-300 hover:shadow-sm">
              <GitBranch className="text-blue-600" size={22} />
              <h3 className="font-semibold">Architecture decisions</h3>
              <p className="text-sm text-gray-500">
                Record architecture decisions, alternatives and rationale.
              </p>
              <p className="text-sm font-medium text-blue-700">
                {architecture.decisionsCount} decisions
              </p>
            </Card>
          </Link>

          <Link to={projectRoutes.diagrams(projectId ?? '')} className="block">
            <Card className="h-full space-y-3 transition hover:border-blue-300 hover:shadow-sm">
              <Workflow className="text-blue-600" size={22} />
              <h3 className="font-semibold">Diagrams</h3>
              <p className="text-sm text-gray-500">
                Visualize the system structure and component relationships.
              </p>
              <p className="text-sm font-medium text-blue-700">
                {architecture.diagramsCount} diagrams
              </p>
            </Card>
          </Link>
        </div>
      </section>
    </div>
  );
}
