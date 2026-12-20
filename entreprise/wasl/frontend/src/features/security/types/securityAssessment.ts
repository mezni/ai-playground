export type AssessmentStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Reviewed'
  | 'Attention Required'

export type SecurityDomain =
  | 'Identity & Access Management'
  | 'Data Protection'
  | 'Network Security'
  | 'Application Security'
  | 'Logging & Monitoring'
  | 'Infrastructure Security'
  | 'Third-Party Security'
  | 'AI Security'

export interface SecurityDomainAssessment {
  id: string
  domain: SecurityDomain
  status: AssessmentStatus
  description: string
  owner: string
  lastReviewed: string | null
  controlCount: number
  completedControlCount: number
}

export interface SecurityAssessment {
  projectId: string
  name: string
  framework: string
  status: 'Not Started' | 'In Progress' | 'Completed'
  owner: string
  startDate: string
  targetDate: string
  domains: SecurityDomainAssessment[]
}
