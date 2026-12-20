import type { SecurityAssessment } from '../types/securityAssessment'

export const mockSecurityAssessments: SecurityAssessment[] = [
  {
    projectId: 'PRJ-001',
    name: 'Customer Portal Security Assessment',
    framework: 'OWASP ASVS / NIST CSF',
    status: 'In Progress',
    owner: 'Security Team',
    startDate: '2026-12-01',
    targetDate: '2027-01-15',
    domains: [
      {
        id: 'SEC-DOM-001',
        domain: 'Identity & Access Management',
        status: 'Reviewed',
        description:
          'Authentication, authorization, identity lifecycle, and privileged access.',
        owner: 'Security Team',
        lastReviewed: '2026-12-08',
        controlCount: 8,
        completedControlCount: 8,
      },
      {
        id: 'SEC-DOM-002',
        domain: 'Data Protection',
        status: 'Reviewed',
        description:
          'Data classification, encryption, retention, privacy, and key management.',
        owner: 'Data Team',
        lastReviewed: '2026-12-09',
        controlCount: 7,
        completedControlCount: 6,
      },
      {
        id: 'SEC-DOM-003',
        domain: 'Network Security',
        status: 'In Progress',
        description:
          'Network segmentation, secure communication, ingress, and egress controls.',
        owner: 'Infrastructure Team',
        lastReviewed: '2026-12-10',
        controlCount: 6,
        completedControlCount: 3,
      },
      {
        id: 'SEC-DOM-004',
        domain: 'Application Security',
        status: 'Attention Required',
        description:
          'Secure development, API protection, input validation, and vulnerability management.',
        owner: 'Development Team',
        lastReviewed: '2026-12-11',
        controlCount: 9,
        completedControlCount: 5,
      },
      {
        id: 'SEC-DOM-005',
        domain: 'Logging & Monitoring',
        status: 'In Progress',
        description:
          'Audit trails, security event monitoring, alerting, and incident detection.',
        owner: 'Operations Team',
        lastReviewed: '2026-12-11',
        controlCount: 6,
        completedControlCount: 2,
      },
      {
        id: 'SEC-DOM-006',
        domain: 'Infrastructure Security',
        status: 'Not Started',
        description:
          'Infrastructure hardening, configuration management, and resilience.',
        owner: 'Infrastructure Team',
        lastReviewed: null,
        controlCount: 7,
        completedControlCount: 0,
      },
      {
        id: 'SEC-DOM-007',
        domain: 'Third-Party Security',
        status: 'Not Started',
        description:
          'Supplier risk, external dependencies, and third-party integrations.',
        owner: 'Security Team',
        lastReviewed: null,
        controlCount: 5,
        completedControlCount: 0,
      },
    ],
  },
  {
    projectId: 'PRJ-002',
    name: 'AI Knowledge Assistant Security Assessment',
    framework: 'NIST CSF / OWASP Top 10 for LLM Applications',
    status: 'In Progress',
    owner: 'AI Security Team',
    startDate: '2026-12-05',
    targetDate: '2027-01-20',
    domains: [
      {
        id: 'SEC-DOM-008',
        domain: 'Identity & Access Management',
        status: 'Reviewed',
        description:
          'User identity, access boundaries, and authorization for enterprise knowledge.',
        owner: 'Security Team',
        lastReviewed: '2026-12-09',
        controlCount: 8,
        completedControlCount: 8,
      },
      {
        id: 'SEC-DOM-009',
        domain: 'Data Protection',
        status: 'In Progress',
        description:
          'Protection of source documents, embeddings, prompts, and generated responses.',
        owner: 'Data Team',
        lastReviewed: '2026-12-10',
        controlCount: 8,
        completedControlCount: 5,
      },
      {
        id: 'SEC-DOM-010',
        domain: 'Application Security',
        status: 'Attention Required',
        description:
          'Application vulnerabilities, prompt injection, output handling, and input validation.',
        owner: 'AI Security Team',
        lastReviewed: '2026-12-11',
        controlCount: 10,
        completedControlCount: 4,
      },
      {
        id: 'SEC-DOM-011',
        domain: 'AI Security',
        status: 'In Progress',
        description:
          'Model access, prompt injection, sensitive information disclosure, and AI guardrails.',
        owner: 'AI Architecture Team',
        lastReviewed: '2026-12-12',
        controlCount: 10,
        completedControlCount: 6,
      },
      {
        id: 'SEC-DOM-012',
        domain: 'Logging & Monitoring',
        status: 'Not Started',
        description:
          'Model interaction logging, evaluation monitoring, and security event detection.',
        owner: 'Operations Team',
        lastReviewed: null,
        controlCount: 6,
        completedControlCount: 0,
      },
    ],
  },
]
