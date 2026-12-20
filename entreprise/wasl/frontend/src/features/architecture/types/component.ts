export type ComponentType =
  | 'Frontend'
  | 'Backend'
  | 'API Gateway'
  | 'Database'
  | 'Messaging'
  | 'External System'
  | 'Infrastructure'
  | 'AI/ML';

export type ComponentStatus =
  | 'Planned'
  | 'In Development'
  | 'Available'
  | 'Deprecated';

export interface ArchitectureComponent {
  id: string;
  projectId: string;
  name: string;
  type: ComponentType;
  technology: string;
  responsibility: string;
  status: ComponentStatus;
  layer: string;
  owner: string;
}
