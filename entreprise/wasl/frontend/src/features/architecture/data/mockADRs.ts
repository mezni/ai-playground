import type { ArchitectureDecision } from '../types/adr'

export const mockADRs: ArchitectureDecision[] = [
  {
    id: 'ADR-001',
    projectId: 'PRJ-001',
    title: 'Use OAuth 2.0 and OpenID Connect for authentication',
    status: 'Accepted',
    category: 'Security',
    date: '2026-12-01',
    deciders: ['Architecture Team', 'Security Team'],
    context:
      'The Customer Portal requires secure user authentication, support for multiple identity providers, and a standard mechanism for delegated authorization.',
    decision:
      'Use OpenID Connect for user authentication and OAuth 2.0 for delegated authorization. The Identity Service will act as the central authentication integration point.',
    alternatives: [
      {
        name: 'Custom authentication',
        description: 'Build and maintain an application-specific authentication mechanism.',
        selected: false,
      },
      {
        name: 'OAuth 2.0 and OpenID Connect',
        description: 'Adopt established standards for authentication and authorization.',
        selected: true,
      },
      {
        name: 'Basic authentication',
        description: 'Use username and password authentication directly for application requests.',
        selected: false,
      },
    ],
    consequences: [
      'Standardized authentication and authorization flows.',
      'Simplified integration with external identity providers.',
      'Additional responsibility for token validation and lifecycle management.',
    ],
    relatedComponentIds: ['CMP-001', 'CMP-002'],
    relatedRequirementIds: ['REQ-001', 'REQ-002'],
  },
  {
    id: 'ADR-002',
    projectId: 'PRJ-001',
    title: 'Adopt an API Gateway for external API access',
    status: 'Accepted',
    category: 'Integration',
    date: '2026-12-03',
    deciders: ['Architecture Team'],
    context:
      'Multiple backend services need to expose APIs to the Customer Portal. A consistent entry point is required for routing, security enforcement, and traffic management.',
    decision:
      'Introduce an API Gateway as the single entry point for external API traffic. Backend services will not be directly exposed to external clients.',
    alternatives: [
      {
        name: 'Direct service access',
        description: 'Allow clients to communicate directly with individual backend services.',
        selected: false,
      },
      {
        name: 'API Gateway',
        description: 'Route external API requests through a centralized gateway.',
        selected: true,
      },
      {
        name: 'Reverse proxy only',
        description: 'Use a basic reverse proxy without API-specific gateway capabilities.',
        selected: false,
      },
    ],
    consequences: [
      'Centralized API security and routing policies.',
      'Consistent request logging and monitoring.',
      'The gateway becomes an important infrastructure dependency.',
    ],
    relatedComponentIds: ['CMP-002'],
    relatedRequirementIds: ['REQ-003'],
  },
  {
    id: 'ADR-003',
    projectId: 'PRJ-001',
    title: 'Use PostgreSQL for customer profile persistence',
    status: 'Proposed',
    category: 'Data Architecture',
    date: '2026-12-05',
    deciders: ['Data Team', 'Architecture Team'],
    context:
      'The Customer Profile Service needs persistent storage for structured customer information and transactional updates.',
    decision:
      'Use PostgreSQL as the primary relational database for customer profile data, subject to final review of operational and availability requirements.',
    alternatives: [
      {
        name: 'PostgreSQL',
        description: 'Use an open-source relational database with transactional support.',
        selected: true,
      },
      {
        name: 'Document database',
        description: 'Use a document-oriented database for flexible JSON-based storage.',
        selected: false,
      },
      {
        name: 'Managed relational database',
        description: 'Use a managed relational database service from the selected cloud provider.',
        selected: false,
      },
    ],
    consequences: [
      'Strong transactional consistency for profile updates.',
      'Relational querying and constraints are available.',
      'Database operations, backups, and scaling need to be planned.',
    ],
    relatedComponentIds: ['CMP-003'],
    relatedRequirementIds: ['REQ-004'],
  },
  {
    id: 'ADR-004',
    projectId: 'PRJ-001',
    title: 'Encrypt customer data at rest and in transit',
    status: 'Accepted',
    category: 'Security',
    date: '2026-12-06',
    deciders: ['Security Team', 'Architecture Team'],
    context:
      'Customer information is sensitive and must be protected when transmitted between services and when stored in persistent systems.',
    decision:
      'Require TLS for network communication and encryption at rest for databases, backups, and other persistent storage containing customer data.',
    alternatives: [
      {
        name: 'Encryption in transit only',
        description: 'Protect network communication but leave persistent data unencrypted.',
        selected: false,
      },
      {
        name: 'Encryption in transit and at rest',
        description: 'Protect data during transmission and while stored.',
        selected: true,
      },
    ],
    consequences: [
      'Improved confidentiality of customer information.',
      'Encryption key management becomes an operational requirement.',
      'Performance and recovery procedures must account for encryption.',
    ],
    relatedComponentIds: ['CMP-003'],
    relatedRequirementIds: ['REQ-005'],
  },
  {
    id: 'ADR-005',
    projectId: 'PRJ-002',
    title: 'Use retrieval-augmented generation for enterprise knowledge',
    status: 'Proposed',
    category: 'AI / ML',
    date: '2026-12-08',
    deciders: ['AI Architecture Team'],
    context:
      'The AI Knowledge Assistant needs to answer questions using enterprise documents while providing traceability to source information.',
    decision:
      'Adopt a retrieval-augmented generation approach that retrieves relevant enterprise content and supplies it as context to the language model.',
    alternatives: [
      {
        name: 'Fine-tuning only',
        description: 'Fine-tune a model using enterprise knowledge without a retrieval layer.',
        selected: false,
      },
      {
        name: 'Retrieval-augmented generation',
        description: 'Retrieve relevant source content at query time and provide it to the model.',
        selected: true,
      },
      {
        name: 'Keyword search only',
        description: 'Return matching documents without generating a synthesized answer.',
        selected: false,
      },
    ],
    consequences: [
      'Answers can be grounded in retrieved enterprise sources.',
      'Document ingestion and retrieval quality require ongoing evaluation.',
      'The solution depends on model, embedding, and retrieval infrastructure.',
    ],
    relatedComponentIds: [],
    relatedRequirementIds: [],
  },
]
