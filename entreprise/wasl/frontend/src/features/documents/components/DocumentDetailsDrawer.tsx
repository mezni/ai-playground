import {
  X,
  FileText,
  CalendarDays,
  User,
  HardDrive,
  Tag,
  ArrowRight,
  History,
  Archive,
} from 'lucide-react';

import DocumentStatusBadge from './DocumentStatusBadge';
import DocumentCategoryBadge from './DocumentCategoryBadge';

import type { ProjectDocument, DocumentStatus } from '../types/document';
import type { DocumentVersion } from '../types/documentVersion';

interface DocumentDetailsDrawerProps {
  document: ProjectDocument;
  versions: DocumentVersion[];
  onClose: () => void;
  onStatusChange: (status: DocumentStatus) => void;
}

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString();

export default function DocumentDetailsDrawer({
  document,
  versions,
  onClose,
  onStatusChange,
}: DocumentDetailsDrawerProps) {
  const sortedVersions = [...versions].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt),
  );

  const actions: {
    label: string;
    status: DocumentStatus;
    description: string;
    className: string;
  }[] = [];

  if (document.status === 'Draft') {
    actions.push({
      label: 'Submit for review',
      status: 'In Review',
      description: 'Submit this document for review.',
      className: 'bg-blue-600 text-white hover:bg-blue-700',
    });
  }

  if (document.status === 'In Review') {
    actions.push(
      {
        label: 'Approve document',
        status: 'Approved',
        description: 'Mark this document as approved.',
        className: 'bg-emerald-600 text-white hover:bg-emerald-700',
      },
      {
        label: 'Return to draft',
        status: 'Draft',
        description: 'Return this document to draft status.',
        className: 'border border-slate-300 text-slate-700 hover:bg-slate-50',
      },
    );
  }

  if (document.status === 'Approved') {
    actions.push({
      label: 'Archive document',
      status: 'Archived',
      description: 'Move this document to the archive.',
      className: 'border border-slate-300 text-slate-700 hover:bg-slate-50',
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close document details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-900/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-details-title"
        className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <FileText size={21} />
            </span>
            <div>
              <h2
                id="document-details-title"
                className="font-semibold text-slate-900"
              >
                Document details
              </h2>
              <p className="mt-1 text-xs text-slate-500">{document.id}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <section>
            <h3 className="text-lg font-semibold text-slate-900">
              {document.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {document.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <DocumentCategoryBadge category={document.category} />
              <DocumentStatusBadge status={document.status} />
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {document.format}
              </span>
            </div>
          </section>

          {/* Metadata */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Document information
            </h3>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <History size={16} />
                  Current version
                </span>
                <span className="text-sm font-medium text-slate-800">
                  v{document.version}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <User size={16} />
                  Owner
                </span>
                <span className="text-sm font-medium text-slate-800">
                  {document.owner}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <CalendarDays size={16} />
                  Last updated
                </span>
                <span className="text-sm font-medium text-slate-800">
                  {formatDate(document.updatedAt)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <HardDrive size={16} />
                  File size
                </span>
                <span className="text-sm font-medium text-slate-800">
                  {document.size}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  <Tag size={16} />
                  Source
                </span>
                <span className="text-right text-sm font-medium text-slate-800">
                  {document.source}
                </span>
              </div>
            </div>
          </section>

          {/* Version history */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800">
                Version history
              </h3>
              <span className="text-xs text-slate-500">
                {sortedVersions.length} version(s)
              </span>
            </div>

            {sortedVersions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                No version history available.
              </p>
            ) : (
              <div className="space-y-4">
                {sortedVersions.map((version, index) => (
                  <div key={version.id} className="relative flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`mt-1 h-3 w-3 rounded-full ${
                          version.version === document.version
                            ? 'bg-blue-600 ring-4 ring-blue-50'
                            : 'bg-slate-300'
                        }`}
                      />
                      {index !== sortedVersions.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-slate-200" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-800">
                            Version {version.version}
                          </span>
                          {version.version === document.version && (
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                              Current
                            </span>
                          )}
                        </div>
                        <DocumentStatusBadge status={version.status} />
                      </div>

                      <p className="mt-1 text-sm text-slate-600">
                        {version.description}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {version.createdBy} · {formatDate(version.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Lifecycle actions */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          {actions.length > 0 ? (
            <>
              <p className="mb-3 text-xs text-slate-500">
                Document lifecycle actions
              </p>
              <div className="flex flex-wrap gap-2">
                {actions.map((action) => (
                  <button
                    key={action.status}
                    type="button"
                    title={action.description}
                    onClick={() => onStatusChange(action.status)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${action.className}`}
                  >
                    {action.status === 'Archived' ? (
                      <Archive size={15} />
                    ) : (
                      <ArrowRight size={15} />
                    )}
                    {action.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              This document is archived. No further lifecycle actions are available.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
