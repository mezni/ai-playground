export type FindingSeverity = 'Critical' | 'High' | 'Medium' | 'Low'

export type FindingStatus =
  | 'Open'
  | 'In Progress'
  | 'Resolved'
  | 'Accepted Risk'

export type FindingCategory =
  | 'Authentication'
  | 'Authorization'
  | 'Data Protection'
  | 'Network Security'
  | 'Application Security'
  | 'Configuration'
  | 'AI Security'
  | 'Monitoring'

export interface SecurityFinding {
  id: string
  projectId: string
  title: string
  description: string
  severity: FindingSeverity
  status: FindingStatus
  category: FindingCategory
  affectedComponentId: string
  affectedComponentName: string
  assessmentDomain: string
  owner: string
  targetDate: string
  identifiedDate: string
  impact: string
  recommendation: string
}
