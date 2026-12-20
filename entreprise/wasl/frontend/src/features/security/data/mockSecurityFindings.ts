import type { SecurityFinding } from '../types/securityFinding'

export const mockSecurityFindings: SecurityFinding[] = [
  {
    id: 'SEC-001',
    projectId: 'PRJ-001',
    title: 'Multi-factor authentication is not enforced',
    description:
      'Multi-factor authentication is not consistently enforced for all user accounts accessing the Customer Portal.',
    severity: 'High',
    status: 'In Progress',
    category: 'Authentication',
    affectedComponentId: 'CMP-001',
    affectedComponentName: 'Identity Service',
    assessmentDomain: 'Identity & Access Management',
    owner: 'Security Team',
    targetDate: '2027-01-10',
    identifiedDate: '2026-12-04',
    impact:
      'Compromised credentials could allow unauthorized users to access customer accounts.',
    recommendation:
      'Enforce multi-factor authentication for all users and define stronger authentication policies for privileged accounts.',
  },
  {
    id: 'SEC-002',
    projectId: 'PRJ-001',
    title: 'Insufficient authorization checks on customer APIs',
    description:
      'Some API operations do not consistently validate whether the authenticated user is authorized to access the requested customer resource.',
    severity: 'Critical',
    status: 'Open',
    category: 'Authorization',
    affectedComponentId: 'CMP-002',
    affectedComponentName: 'API Gateway',
    assessmentDomain: 'Application Security',
    owner: 'Backend Team',
    targetDate: '2026-12-20',
    identifiedDate: '2026-12-06',
    impact:
      'A user may access or modify customer information belonging to another account.',
    recommendation:
      'Implement resource-level authorization checks, enforce ownership validation, and add negative authorization tests.',
  },
  {
    id: 'SEC-003',
    projectId: 'PRJ-001',
    title: 'Database backup encryption is not verified',
    description:
      'The encryption configuration for database backups has not been validated against the data protection requirements.',
    severity: 'High',
    status: 'Open',
    category: 'Data Protection',
    affectedComponentId: 'CMP-003',
    affectedComponentName: 'Customer Profile Database',
    assessmentDomain: 'Data Protection',
    owner: 'Database Team',
    targetDate: '2027-01-05',
    identifiedDate: '2026-12-07',
    impact:
      'Unprotected backup files could expose sensitive customer information if accessed by an unauthorized party.',
    recommendation:
      'Verify encryption at rest for backups, define key management procedures, and test backup restoration.',
  },
  {
    id: 'SEC-004',
    projectId: 'PRJ-001',
    title: 'Security events are not centrally monitored',
    description:
      'Authentication failures and suspicious API access events are not consistently forwarded to a centralized monitoring platform.',
    severity: 'Medium',
    status: 'In Progress',
    category: 'Monitoring',
    affectedComponentId: 'CMP-002',
    affectedComponentName: 'API Gateway',
    assessmentDomain: 'Logging & Monitoring',
    owner: 'Operations Team',
    targetDate: '2027-01-15',
    identifiedDate: '2026-12-09',
    impact:
      'Security incidents may not be detected or investigated promptly.',
    recommendation:
      'Define security event requirements, centralize relevant logs, and configure alerts for suspicious activity.',
  },
  {
    id: 'SEC-005',
    projectId: 'PRJ-001',
    title: 'Network segmentation rules require review',
    description:
      'Network access rules between application and data layers have not yet been fully reviewed.',
    severity: 'Medium',
    status: 'Open',
    category: 'Network Security',
    affectedComponentId: 'CMP-003',
    affectedComponentName: 'Customer Profile Database',
    assessmentDomain: 'Network Security',
    owner: 'Infrastructure Team',
    targetDate: '2027-01-18',
    identifiedDate: '2026-12-10',
    impact:
      'Overly permissive network access could increase the impact of a compromised workload.',
    recommendation:
      'Review network flows and restrict communication to explicitly approved source and destination pairs.',
  },
  {
    id: 'SEC-006',
    projectId: 'PRJ-001',
    title: 'Outdated dependency identified',
    description:
      'A third-party application dependency requires an update following a vulnerability review.',
    severity: 'Low',
    status: 'Resolved',
    category: 'Application Security',
    affectedComponentId: 'CMP-001',
    affectedComponentName: 'Identity Service',
    assessmentDomain: 'Application Security',
    owner: 'Development Team',
    targetDate: '2026-12-12',
    identifiedDate: '2026-12-02',
    impact:
      'The outdated dependency could expose the application to a known vulnerability.',
    recommendation:
      'Update the dependency to a supported version and include dependency scanning in the development pipeline.',
  },
  {
    id: 'SEC-007',
    projectId: 'PRJ-002',
    title: 'Prompt injection protections require validation',
    description:
      'The AI assistant requires additional validation against malicious instructions embedded in retrieved documents and user prompts.',
    severity: 'High',
    status: 'In Progress',
    category: 'AI Security',
    affectedComponentId: 'CMP-007',
    affectedComponentName: 'RAG Orchestration Service',
    assessmentDomain: 'AI Security',
    owner: 'AI Security Team',
    targetDate: '2027-01-12',
    identifiedDate: '2026-12-10',
    impact:
      'Malicious input could influence model behavior and cause unintended disclosure or actions.',
    recommendation:
      'Apply input and retrieved-content trust boundaries, enforce authorization outside the model, and evaluate prompt injection resistance.',
  },
  {
    id: 'SEC-008',
    projectId: 'PRJ-002',
    title: 'Retrieved documents require access-control validation',
    description:
      'The retrieval pipeline must verify that users can access each source document before its content is supplied to the model.',
    severity: 'Critical',
    status: 'Open',
    category: 'Authorization',
    affectedComponentId: 'CMP-008',
    affectedComponentName: 'Vector Search Service',
    assessmentDomain: 'Data Protection',
    owner: 'AI Platform Team',
    targetDate: '2026-12-22',
    identifiedDate: '2026-12-11',
    impact:
      'Users could receive information from documents they are not authorized to access.',
    recommendation:
      'Enforce document-level authorization during retrieval and test access boundaries across user roles and tenants.',
  },
]
