export type ExecutionStatus = "succeeded" | "running" | "failed" | "queued" | "cancelled";
export type ExecutionEnvironment = "DEV" | "TEST" | "PROD";

export interface ExecutionStep {
  id: string;
  name: string;
  status: "completed" | "running" | "failed" | "pending";
  startedAt: string;
  duration: string;
  detail: string;
}

export interface ExecutionRecord {
  id: string;
  agentId: string;
  agentName: string;
  agentVersion: string;
  teamName: string;
  environment: ExecutionEnvironment;
  status: ExecutionStatus;
  trigger: "Copilot" | "Portal" | "API" | "Workflow";
  startedAt: string;
  duration: string;
  initiatedBy: string;
  correlationId: string;
  steps: ExecutionStep[];
  summary: string;
}
