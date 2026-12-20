export interface TraceabilityLink {
  requirementId: string;
  architectureComponents: string[];
  securityControls: string[];
  architectureDecisions: string[];
}

export type TraceabilityCoverage =
  | 'Complete'
  | 'Partial'
  | 'Not linked';
