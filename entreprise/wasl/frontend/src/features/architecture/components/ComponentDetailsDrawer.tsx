import {
  X,
  Boxes,
  GitBranch,
  FileText,
  ArrowDownRight,
  ArrowUpRight,
} from 'lucide-react';

import type { ArchitectureComponent } from '../types/component';
import ComponentStatusBadge from './ComponentStatusBadge';
import { mockComponentRelationships } from '../data/mockComponentRelationships';

interface ComponentDetailsDrawerProps {
  component: ArchitectureComponent;
  onClose: () => void;
  onEdit: (component: ArchitectureComponent) => void;
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 text-sm text-gray-900">{value || 'Not specified'}</p>
    </div>
  );
}

export default function ComponentDetailsDrawer({
  component,
  onClose,
  onEdit,
}: ComponentDetailsDrawerProps) {
  const relationship = mockComponentRelationships.find(
    (item) => item.componentId === component.id,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close component details"
        onClick={onClose}
        className="absolute inset-0 bg-black/30"
      />

      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
              <Boxes size={22} />
            </div>

            <div>
              <p className="text-xs text-gray-500">{component.id}</p>
              <h2 className="text-lg font-semibold text-gray-900">
                Component details
              </h2>
            </div>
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

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-semibold text-gray-900">
                {component.name}
              </h3>
              <ComponentStatusBadge status={component.status} />
            </div>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              {component.responsibility}
            </p>
          </section>

          <section className="rounded-lg border border-gray-200 p-4">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">
              Component information
            </h3>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailItem label="Component ID" value={component.id} />
              <DetailItem label="Component type" value={component.type} />
              <DetailItem label="Technology" value={component.technology} />
              <DetailItem label="Architecture layer" value={component.layer} />
              <DetailItem label="Owner" value={component.owner} />
              <DetailItem label="Project ID" value={component.projectId} />
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <FileText size={17} className="text-gray-500" />
              <h3 className="text-sm font-semibold text-gray-900">
                Related requirements
              </h3>
            </div>

            {relationship?.requirementIds.length ? (
              <div className="space-y-2">
                {relationship.requirementIds.map((id) => (
                  <div
                    key={id}
                    className="rounded-md border border-gray-200 px-3 py-2 text-sm"
                  >
                    <span className="font-medium text-blue-700">{id}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-500">
                No linked requirements.
              </p>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <GitBranch size={17} className="text-gray-500" />
              <h3 className="text-sm font-semibold text-gray-900">
                Component dependencies
              </h3>
            </div>

            <div className="space-y-4 rounded-lg border border-gray-200 p-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <ArrowDownRight size={16} />
                  Upstream dependencies
                </div>

                {relationship?.dependencies.length ? (
                  <div className="flex flex-wrap gap-2">
                    {relationship.dependencies.map((id) => (
                      <span
                        key={id}
                        className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No dependencies</p>
                )}
              </div>

              <div className="border-t border-gray-100 pt-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <ArrowUpRight size={16} />
                  Downstream dependents
                </div>

                {relationship?.dependents.length ? (
                  <div className="flex flex-wrap gap-2">
                    {relationship.dependents.map((id) => (
                      <span
                        key={id}
                        className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No dependents</p>
                )}
              </div>
            </div>
          </section>

          <div className="rounded-md border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">
            Relationships shown here are illustrative mock data and will
            be connected to actual architecture and requirement records
            later.
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => onEdit(component)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit component
          </button>
        </div>
      </aside>
    </div>
  );
}
