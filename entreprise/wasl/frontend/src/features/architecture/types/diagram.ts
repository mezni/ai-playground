export type DiagramType =
  | 'Context'
  | 'Container'
  | 'Component'
  | 'Deployment'
  | 'Sequence'
  | 'Data Flow'

export type DiagramStatus = 'Draft' | 'In Review' | 'Approved'

export interface ArchitectureDiagram {
  id: string
  projectId: string
  name: string
  description: string
  type: DiagramType
  status: DiagramStatus
  version: string
  updatedAt: string
  owner: string
}
