export type RequirementType =
  | 'Business'
  | 'Functional'
  | 'Non-Functional'
  | 'Technical'
  | 'Security'

export type RequirementStatus =
  | 'Draft'
  | 'Under Review'
  | 'Approved'
  | 'Implemented'

export type RequirementPriority =
  | 'Low'
  | 'Medium'
  | 'High'
  | 'Critical'

export interface Requirement {
  id: string
  projectId: string
  title: string
  description: string
  type: RequirementType
  status: RequirementStatus
  priority: RequirementPriority
  owner: string
  createdAt: string
}
