export interface ComponentRelationship {
  componentId: string;
  requirementIds: string[];
  dependencies: string[];
  dependents: string[];
}

export const mockComponentRelationships: ComponentRelationship[] = [
  {
    componentId: 'CMP-001',
    requirementIds: ['REQ-001'],
    dependencies: [],
    dependents: ['CMP-002'],
  },
  {
    componentId: 'CMP-002',
    requirementIds: ['REQ-003'],
    dependencies: ['CMP-001'],
    dependents: ['CMP-003', 'CMP-004'],
  },
  {
    componentId: 'CMP-003',
    requirementIds: ['REQ-001', 'REQ-002'],
    dependencies: ['CMP-002'],
    dependents: ['CMP-005'],
  },
  {
    componentId: 'CMP-004',
    requirementIds: ['REQ-004'],
    dependencies: ['CMP-002'],
    dependents: ['CMP-005'],
  },
  {
    componentId: 'CMP-005',
    requirementIds: ['REQ-004', 'REQ-005'],
    dependencies: ['CMP-003', 'CMP-004'],
    dependents: [],
  },
  {
    componentId: 'CMP-006',
    requirementIds: [],
    dependencies: ['CMP-002'],
    dependents: [],
  },
  {
    componentId: 'CMP-007',
    requirementIds: [],
    dependencies: ['CMP-002'],
    dependents: [],
  },
  {
    componentId: 'CMP-008',
    requirementIds: [],
    dependencies: [],
    dependents: [],
  },
];
