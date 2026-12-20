export type ArchitectureStatus =
  | 'Draft'
  | 'In Progress'
  | 'Under Review'
  | 'Approved';

export interface ArchitectureSummary {
  projectId: string;
  title: string;
  description: string;
  status: ArchitectureStatus;
  version: string;
  lastUpdated: string;
  componentsCount: number;
  decisionsCount: number;
  diagramsCount: number;
}

export interface ArchitectureLayer {
  id: string;
  name: string;
  description: string;
  componentCount: number;
  technologies: string[];
}
