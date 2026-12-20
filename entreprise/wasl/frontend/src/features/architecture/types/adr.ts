export type ADRStatus =
  | 'Proposed'
  | 'Accepted'
  | 'Rejected'
  | 'Deprecated'
  | 'Superseded'

export type ADRCategory =
  | 'Application Architecture'
  | 'Data Architecture'
  | 'Integration'
  | 'Security'
  | 'Infrastructure'
  | 'AI / ML'

export interface ArchitectureDecision {
  id: string
  projectId: string
  title: string
  status: ADRStatus
  category: ADRCategory
  date: string
  deciders: string[]
  context: string
  decision: string
  alternatives: {
    name: string
    description: string
    selected: boolean
  }[]
  consequences: string[]
  relatedComponentIds: string[]
  relatedRequirementIds: string[]
}
