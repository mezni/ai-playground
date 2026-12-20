export interface DocumentVersion {
  id: string;
  documentId: string;
  version: string;
  status: 'Draft' | 'In Review' | 'Approved' | 'Archived';
  createdAt: string;
  createdBy: string;
  description: string;
  isCurrent: boolean;
}
