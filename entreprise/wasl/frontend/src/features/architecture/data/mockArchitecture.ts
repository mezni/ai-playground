import type {
  ArchitectureLayer,
  ArchitectureSummary,
} from '../types/architecture';

export const mockArchitectures: ArchitectureSummary[] = [
  {
    projectId: 'PRJ-001',
    title: 'Customer Portal Architecture',
    description:
      'Architecture for a secure, scalable customer self-service portal.',
    status: 'In Progress',
    version: '1.0',
    lastUpdated: '2026-12-10',
    componentsCount: 8,
    decisionsCount: 4,
    diagramsCount: 3,
  },
  {
    projectId: 'PRJ-002',
    title: 'AI Knowledge Assistant Architecture',
    description:
      'Architecture for an AI-powered knowledge assistant using retrieval-augmented generation.',
    status: 'Draft',
    version: '0.1',
    lastUpdated: '2026-12-08',
    componentsCount: 6,
    decisionsCount: 3,
    diagramsCount: 2,
  },
];

export const mockArchitectureLayers: ArchitectureLayer[] = [
  {
    id: 'presentation',
    name: 'Presentation Layer',
    description: 'User interfaces and client applications.',
    componentCount: 2,
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'application',
    name: 'Application Layer',
    description: 'Business logic and application services.',
    componentCount: 2,
    technologies: ['Python', 'FastAPI'],
  },
  {
    id: 'integration',
    name: 'Integration Layer',
    description: 'APIs and communication between systems.',
    componentCount: 1,
    technologies: ['REST API', 'OpenAPI'],
  },
  {
    id: 'data',
    name: 'Data Layer',
    description: 'Persistence, storage and data management.',
    componentCount: 2,
    technologies: ['PostgreSQL', 'Redis'],
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure Layer',
    description: 'Hosting, networking and operational services.',
    componentCount: 1,
    technologies: ['Docker', 'Cloud Infrastructure'],
  },
];
