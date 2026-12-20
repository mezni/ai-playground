export type DocumentCategory =
  | 'Requirements'
  | 'Architecture'
  | 'Security'
  | 'Cost Estimation'
  | 'Governance'
  | 'Technical';

export type DocumentStatus =
  | 'Draft'
  | 'In Review'
  | 'Approved'
  | 'Archived';

export type DocumentFormat = 'PDF' | 'DOCX' | 'Markdown' | 'HTML';

export interface ProjectDocument {
  id: string;
  projectId: string;
  title: string;
  description: string;
  category: DocumentCategory;
  status: DocumentStatus;
  format: DocumentFormat;
  version: string;
  owner: string;
  updatedAt: string;
  size: string;
  source: string;
}
