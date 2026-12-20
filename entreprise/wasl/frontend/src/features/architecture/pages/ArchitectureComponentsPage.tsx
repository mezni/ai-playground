import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Boxes, Eye, Pencil, Trash2 } from 'lucide-react';

import PageHeader from '../../../components/common/PageHeader';
import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';
import EmptyState from '../../../components/common/EmptyState';
import ComponentStatusBadge from '../components/ComponentStatusBadge';
import ComponentFormDrawer from '../components/ComponentFormDrawer';
import ComponentDetailsDrawer from '../components/ComponentDetailsDrawer';
import ConfirmDialog from '../../../components/common/ConfirmDialog';

import { useArchitectureComponents } from '../context/useArchitectureComponents';
import type { ArchitectureComponent, ComponentType } from '../types/component';

const componentTypes: ComponentType[] = [
  'Frontend',
  'Backend',
  'API Gateway',
  'Database',
  'Messaging',
  'External System',
  'Infrastructure',
  'AI/ML',
];

export default function ArchitectureComponentsPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  const [isLoading] = useState(false);

  const {
    components: allComponents,
    addComponent,
    updateComponent,
    deleteComponent,
    canDeleteComponent,
  } = useArchitectureComponents();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingComponent, setEditingComponent] =
    useState<ArchitectureComponent | null>(null);
  const [viewingComponent, setViewingComponent] =
    useState<ArchitectureComponent | null>(null);
  const [deletingComponent, setDeletingComponent] =
    useState<ArchitectureComponent | null>(null);

  const [deleteError, setDeleteError] = useState('');

  const components = useMemo(
    () => allComponents.filter((item) => item.projectId === projectId),
    [allComponents, projectId],
  );

  const filteredComponents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return components.filter((component) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        component.name.toLowerCase().includes(normalizedSearch) ||
        component.technology.toLowerCase().includes(normalizedSearch) ||
        component.id.toLowerCase().includes(normalizedSearch);

      const matchesType =
        selectedType === 'All' || component.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [components, search, selectedType]);

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Architecture Components"
        description="Manage the building blocks of your solution architecture."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditingComponent(null);
              setIsDrawerOpen(true);
            }}
          >
            <Plus size={16} />
            Add component
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Total components</p>
          <p className="mt-1 text-2xl font-semibold">
            {components.length}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Available</p>
          <p className="mt-1 text-2xl font-semibold text-green-700">
            {components.filter((item) => item.status === 'Available').length}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">In development</p>
          <p className="mt-1 text-2xl font-semibold text-blue-700">
            {
              components.filter(
                (item) => item.status === 'In Development',
              ).length
            }
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 md:flex-row md:items-center">
        <div className="w-full md:max-w-sm">
          <Input
            id="component-search"
            label="Search"
            placeholder="Search by name, technology or ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="w-full md:max-w-xs">
          <label
            htmlFor="component-type"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Component type
          </label>

          <select
            id="component-type"
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="All">All types</option>
            {componentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="md:ml-auto">
          <p className="text-sm text-gray-500">
            {filteredComponents.length} components found
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          Loading components...
        </div>
      ) : filteredComponents.length === 0 ? (
        <EmptyState
          title={
            components.length === 0
              ? 'No architecture components yet'
              : 'No matching components'
          }
          description={
            components.length === 0
              ? 'Add your first component to start documenting the architecture.'
              : 'Try changing your search or component type filter.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Component</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Technology</th>
                  <th className="px-4 py-3 font-semibold">Responsibility</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredComponents.map((component) => (
                  <tr
                    key={component.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-md bg-blue-50 p-2 text-blue-700">
                          <Boxes size={18} />
                        </div>

                        <div>
                          <p className="font-medium text-gray-900">
                            {component.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {component.id} · {component.layer}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {component.type}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {component.technology}
                    </td>

                    <td className="max-w-xs px-4 py-4 text-gray-600">
                      {component.responsibility}
                    </td>

                    <td className="px-4 py-4">
                      <ComponentStatusBadge status={component.status} />
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="View component"
                          aria-label={`View ${component.name}`}
                          onClick={() => setViewingComponent(component)}
                          className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-blue-700"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit component"
                          aria-label={`Edit ${component.name}`}
                          onClick={() => {
                            setEditingComponent(component);
                            setIsDrawerOpen(true);
                          }}
                          className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-blue-700"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete component"
                          aria-label={`Delete ${component.name}`}
                          onClick={() => {
                            setDeletingComponent(component);
                            setDeleteError('');
                          }}
                          className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isDrawerOpen && projectId && (
        <ComponentFormDrawer
          projectId={projectId}
          component={editingComponent}
          onClose={() => {
            setIsDrawerOpen(false);
            setEditingComponent(null);
          }}
          onSave={(values) => {
            if (editingComponent) {
              updateComponent(editingComponent.id, values);
            } else {
              addComponent(values);
            }

            setIsDrawerOpen(false);
            setEditingComponent(null);
          }}
        />
      )}

      {viewingComponent && (
        <ComponentDetailsDrawer
          component={viewingComponent}
          onClose={() => setViewingComponent(null)}
          onEdit={(component) => {
            setViewingComponent(null);
            setEditingComponent(component);
            setIsDrawerOpen(true);
          }}
        />
      )}

      {deletingComponent && (
        <ConfirmDialog
          title="Delete architecture component?"
          description={`Are you sure you want to delete "${deletingComponent.name}" (${deletingComponent.id})? This action cannot be undone.`}
          confirmLabel="Delete component"
          isDangerous
          onCancel={() => {
            setDeletingComponent(null);
            setDeleteError('');
          }}
          onConfirm={() => {
            const result = canDeleteComponent(deletingComponent.id);

            if (!result.allowed) {
              setDeleteError(
                `This component is used by: ${result.dependents
                  .map((item) => item.name)
                  .join(', ')}. Remove those dependencies before deleting it.`,
              );
              return;
            }

            deleteComponent(deletingComponent.id);
            setDeletingComponent(null);
            setDeleteError('');
          }}
        />
      )}

      {deleteError && (
        <div
          role="alert"
          className="fixed bottom-5 right-5 z-[70] max-w-md rounded-lg border border-red-200 bg-white p-4 text-sm text-red-700 shadow-lg"
        >
          <p className="font-semibold">Component cannot be deleted</p>
          <p className="mt-1">{deleteError}</p>

          <button
            type="button"
            onClick={() => setDeleteError('')}
            className="mt-2 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
