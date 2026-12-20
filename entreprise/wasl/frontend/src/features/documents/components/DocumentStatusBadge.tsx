import type { DocumentStatus } from '../types/document';

const styles: Record<DocumentStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700',
  'In Review': 'bg-amber-100 text-amber-700',
  Approved: 'bg-emerald-100 text-emerald-700',
  Archived: 'bg-gray-100 text-gray-500',
};

export default function DocumentStatusBadge({
  status,
}: {
  status: DocumentStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
