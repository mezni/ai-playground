export type CostCategory =
  | 'Compute'
  | 'Storage'
  | 'Database'
  | 'Networking'
  | 'AI / ML'
  | 'Observability'
  | 'Security'
  | 'Licensing';

export type CostEstimateStatus = 'Draft' | 'Reviewed' | 'Approved';

export interface CostLineItem {
  id: string;
  projectId: string;
  service: string;
  category: CostCategory;
  provider: string;
  description: string;
  monthlyCost: number;
  assumptions: string;
}

export interface ProjectCostEstimate {
  projectId: string;
  currency: 'USD';
  monthlyBudget: number;
  annualBudget: number;
  status: CostEstimateStatus;
  owner: string;
  updatedAt: string;
  lineItems: CostLineItem[];
}
