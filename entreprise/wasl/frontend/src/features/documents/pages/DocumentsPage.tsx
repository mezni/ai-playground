import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  FileText,
  Search,
  CheckCircle2,
  Clock3,
  FileEdit,
  Archive,
  Eye,
} from 'lucide-react';

import PageHeader from '../../../components/common/PageHeader';
import EmptyState from '../../../components/common/EmptyState';

import { mockDocuments } from '../data/mockDocuments';
import { mockDocumentVersions } from '../data/mockDocumentVersions';
import DocumentStatusBadge from '../components/DocumentStatusBadge';
import DocumentCategoryBadge from '../components/DocumentCategoryBadge';
import DocumentDetailsDrawer from '../components/DocumentDetailsDrawer';

import type {
  ProjectDocument,
  DocumentCategory,
  DocumentStatus,
} from '../types/document';
import type { DocumentVersion } from '../types/documentVersion';

const categories: DocumentCategory[] = [
  'Requirements',
  'Architecture',
  'Security',
  'Cost Estimation',
  'Governance',
  'Technical',
];

const statuses: DocumentStatus[] = [
  'Draft',
  'In Review',
  'Approved',
  'Archived',
];

export default function DocumentsPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [allDocuments, setAllDocuments] = useState<ProjectDocument[]>(
    mockDocuments,
  );

  const [allVersions, setAllVersions] = useState<DocumentVersion[]>(
    mockDocumentVersions,
  );

  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null,
  );

  const documents = useMemo(
    () => allDocuments.filter((document) => document.projectId === projectId),
    [allDocuments, projectId],
  );

  const selectedDocument = allDocuments.find(
    (document) => document.id === selectedDocumentId,
  );

  const selectedVersions = allVersions.filter(
    (version) => version.documentId === selectedDocumentId,
  );

  const filteredDocuments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return documents.filter((document) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          document.id,
          document.title,
          document.description,
          document.owner,
        ].some((value) => value.toLowerCase().includes(normalizedSearch));

      const matchesCategory =
        categoryFilter === 'All' || document.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'All' || document.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [documents, search, categoryFilter, statusFilter]);

  const handleStatusChange = (newStatus: DocumentStatus) => {
    if (!selectedDocument) return;

    const documentId = selectedDocument.id;
    const currentDate = new Date().toISOString().slice(0, 10);

    setAllDocuments((current) =>
      current.map((document) =>
        document.id === documentId
          ? {
              ...document,
              status: newStatus,
              updatedAt: currentDate,
            }
          : document,
      ),
    );

    setAllVersions((current) =>
      current.map((version) =>
        version.documentId === documentId &&
        version.version === selectedDocument.version
          ? { ...version, status: newStatus }
          : version,
      ),
    );
  };

  const stats = [
    {
      label: 'Total documents',
      value: documents.length,
      icon: FileText,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Approved',
      value: documents.filter((item) => item.status === 'Approved').length,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'In review',
      value: documents.filter((item) => item.status === 'In Review').length,
      icon: Clock3,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Drafts',
      value: documents.filter((item) => item.status === 'Draft').length,
      icon: FileEdit,
      color: 'text-violet-600 bg-violet-50',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents"
        description="Browse and manage project architecture documents and deliverables."
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <span className={`rounded-lg p-2 ${stat.color}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold text-slate-800">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by document name, ID or owner..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="All">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="All">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('All');
              setStatusFilter('All');
            }}
            className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Clear filters
          </button>
        </div>
      </section>

      {/* Documents table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-800">
              Project documents
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredDocuments.length} of {documents.length} documents
            </p>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            <Archive size={15} />
            Document inventory
          </div>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title={
                documents.length === 0
                  ? 'No documents yet'
                  : 'No matching documents'
              }
              description={
                documents.length === 0
                  ? 'Project deliverables will appear here when they are created.'
                  : 'Try changing your search terms or filters.'
              }
              icon={<FileText size={22} />}
            />
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Document</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Version</th>
                  <th className="px-5 py-3 font-medium">Owner</th>
                  <th className="px-5 py-3 font-medium">Last updated</th>
                  <th className="px-5 py-3 font-medium">Format</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.map((document) => (
                  <tr
                    key={document.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 rounded-lg bg-blue-50 p-2 text-blue-600">
                          <FileText size={17} />
                        </span>
                        <div>
                          <p className="font-medium text-slate-800">
                            {document.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {document.id} · {document.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <DocumentCategoryBadge category={document.category} />
                    </td>

                    <td className="px-5 py-4">
                      <DocumentStatusBadge status={document.status} />
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      v{document.version}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {document.owner}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {new Date(
                        `${document.updatedAt}T00:00:00`,
                      ).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {document.format}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedDocumentId(document.id)}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedDocument && (
        <DocumentDetailsDrawer
          document={selectedDocument}
          versions={selectedVersions}
          onClose={() => setSelectedDocumentId(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
