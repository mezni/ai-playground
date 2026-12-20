import type { DocumentCategory } from '../types/document';

const styles: Record<DocumentCategory, string> = {
  Requirements: 'bg-violet-50 text-violet-700',
  Architecture: 'bg-blue-50 text-blue-700',
  Security: 'bg-rose-50 text-rose-700',
  'Cost Estimation': 'bg-amber-50 text-amber-700',
  Governance: 'bg-cyan-50 text-cyan-700',
  Technical: 'bg-indigo-50 text-indigo-700',
};

export default function DocumentCategoryBadge({
  category,
}: {
  category: DocumentCategory;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[category]}`}
    >
      {category}
    </span>
  );
}
