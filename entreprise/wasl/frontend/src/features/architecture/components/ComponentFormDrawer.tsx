import { useState } from 'react';
import { X } from 'lucide-react';

import Button from '../../../components/common/Button';
import Input from '../../../components/common/Input';

import type {
  ArchitectureComponent,
  ComponentStatus,
  ComponentType,
} from '../types/component';

interface ComponentFormDrawerProps {
  projectId: string;
  component?: ArchitectureComponent | null;
  onClose: () => void;
  onSave: (
    component: Omit<ArchitectureComponent, 'id'>,
  ) => void;
}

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

const componentStatuses: ComponentStatus[] = [
  'Planned',
  'In Development',
  'Available',
  'Deprecated',
];

const architectureLayers = [
  'Presentation',
  'Application',
  'Integration',
  'Data',
  'Infrastructure',
];

function getInitialForm(component?: ArchitectureComponent | null) {
  return {
    name: component?.name ?? '',
    type: component?.type ?? ('Backend' as ComponentType),
    technology: component?.technology ?? '',
    responsibility: component?.responsibility ?? '',
    status: component?.status ?? ('Planned' as ComponentStatus),
    layer: component?.layer ?? 'Application',
    owner: component?.owner ?? '',
  };
}

export default function ComponentFormDrawer({
  projectId,
  component,
  onClose,
  onSave,
}: ComponentFormDrawerProps) {
  const [form, setForm] = useState(() => getInitialForm(component));
  const [error, setError] = useState('');

  const isEditing = Boolean(component);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError('Component name is required.');
      return;
    }

    if (!form.technology.trim()) {
      setError('Technology is required.');
      return;
    }

    if (!form.responsibility.trim()) {
      setError('Responsibility is required.');
      return;
    }

    if (!form.owner.trim()) {
      setError('Owner is required.');
      return;
    }

    setError('');

    onSave({
      projectId,
      name: form.name.trim(),
      type: form.type,
      technology: form.technology.trim(),
      responsibility: form.responsibility.trim(),
      status: form.status,
      layer: form.layer,
      owner: form.owner.trim(),
    });
  };

  const selectClass =
    'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close component form"
        onClick={onClose}
        className="absolute inset-0 bg-black/30"
      />

      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {isEditing ? 'Edit component' : 'Add component'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Define the component properties.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {error && (
              <div
                role="alert"
                className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <Input
              id="component-name"
              label="Component name"
              placeholder="e.g. Customer Profile Service"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
            />

            <div>
              <label
                htmlFor="component-type"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Component type
              </label>
              <select
                id="component-type"
                value={form.type}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    type: event.target.value as ComponentType,
                  }))
                }
                className={selectClass}
              >
                {componentTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <Input
              id="component-technology"
              label="Technology"
              placeholder="e.g. Python, FastAPI"
              value={form.technology}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  technology: event.target.value,
                }))
              }
            />

            <div>
              <label
                htmlFor="component-responsibility"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Responsibility
              </label>
              <textarea
                id="component-responsibility"
                rows={3}
                value={form.responsibility}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    responsibility: event.target.value,
                  }))
                }
                placeholder="Describe the component's responsibility..."
                className={selectClass}
              />
            </div>

            <div>
              <label
                htmlFor="component-status"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Status
              </label>
              <select
                id="component-status"
                value={form.status}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    status: event.target.value as ComponentStatus,
                  }))
                }
                className={selectClass}
              >
                {componentStatuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="component-layer"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Architecture layer
              </label>
              <select
                id="component-layer"
                value={form.layer}
                onChange={(event) =>
                  setForm((current) => ({ ...current, layer: event.target.value }))
                }
                className={selectClass}
              >
                {architectureLayers.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <Input
              id="component-owner"
              label="Owner"
              placeholder="e.g. Backend Team"
              value={form.owner}
              onChange={(event) =>
                setForm((current) => ({ ...current, owner: event.target.value }))
              }
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button type="submit" variant="primary">
              {isEditing ? 'Save changes' : 'Create component'}
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}
