import type { TraceabilityLink } from '../types/traceability';

export const mockTraceability: TraceabilityLink[] = [
  {
    requirementId: 'REQ-001',
    architectureComponents: ['CMP-001 Identity Service'],
    securityControls: ['SEC-001 MFA'],
    architectureDecisions: ['ADR-001 Authentication Strategy'],
  },
  {
    requirementId: 'REQ-002',
    architectureComponents: ['CMP-001 Identity Service'],
    securityControls: ['SEC-001 MFA', 'SEC-002 Access Control'],
    architectureDecisions: ['ADR-001 Authentication Strategy'],
  },
  {
    requirementId: 'REQ-003',
    architectureComponents: ['CMP-002 API Gateway'],
    securityControls: ['SEC-003 API Protection'],
    architectureDecisions: ['ADR-002 API Gateway Strategy'],
  },
  {
    requirementId: 'REQ-004',
    architectureComponents: ['CMP-003 Customer Profile Service'],
    securityControls: [],
    architectureDecisions: ['ADR-003 Customer Data Strategy'],
  },
  {
    requirementId: 'REQ-005',
    architectureComponents: [],
    securityControls: ['SEC-004 Data Encryption'],
    architectureDecisions: [],
  },
  {
    requirementId: 'REQ-006',
    architectureComponents: [],
    securityControls: [],
    architectureDecisions: [],
  },
];
