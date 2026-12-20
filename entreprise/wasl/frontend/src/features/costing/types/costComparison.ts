export type CloudProvider = 'AWS' | 'Azure' | 'Google Cloud';

export type DeploymentScenario =
  | 'Development'
  | 'Production'
  | 'Production with AI';

export interface ProviderCost {
  provider: CloudProvider;
  compute: number;
  database: number;
  storage: number;
  networking: number;
  observability: number;
  security: number;
  aiServices: number;
  assumptions: string[];
}

export interface CostComparison {
  id: string;
  projectId: string;
  scenario: DeploymentScenario;
  description: string;
  providers: ProviderCost[];
}
