export type ApiVersion = "agentstudio.io/v1";

export type NodeKind =
  | "start"
  | "agent"
  | "router"
  | "parallel"
  | "human_approval";

export type GuardrailHookType =
  | "pii_masker"
  | "prompt_injection"
  | "schema_strict"
  | "max_tokens";

export type GuardrailFailureAction = "block" | "retry" | "fallback";

export type JoinPolicy = "wait_all" | "fail_fast";

export type TimeoutAction = "reject" | "escalate";

export type ViewMode = "canvas" | "split" | "yaml";

export interface GitHubConfig {
  owner: string;
  repo: string;
  defaultBranch: string;
  privateRepo: boolean;
}

export interface RuntimeConfig {
  python: string;
  packageManager: "uv";
  entrypoint: string;
}

export interface GuardrailRule {
  id: string;
  type: GuardrailHookType;
  phase: "input" | "output";
  onFail: GuardrailFailureAction;
  params: Record<string, string | number | boolean>;
}

export interface HitlApprovalConfig {
  required: boolean;
  triggerWhen: string;
  timeoutMinutes: number;
  onTimeout: TimeoutAction;
  escalationChannel: string;
}

export interface ParallelConfig {
  branches: string[];
  joinNodeId: string;
  joinPolicy: JoinPolicy;
}

export interface WorkflowNodeSpec {
  id: string;
  name: string;
  type: NodeKind;
  model?: string;
  systemPrompt?: string;
  tools?: string[];
  guardrails?: GuardrailRule[];
  parallel?: ParallelConfig;
  approval?: HitlApprovalConfig;
}

export interface WorkflowEdgeSpec {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  condition?: string;
  isDefault?: boolean;
}

export interface EvalSuiteSpec {
  id: string;
  name: string;
  datasetPath: string;
  metrics: string[];
  threshold: number;
}

export interface AgentProjectSpec {
  apiVersion: ApiVersion;
  kind: "AgentProject";
  metadata: {
    name: string;
    description?: string;
    github: GitHubConfig;
  };
  spec: {
    runtime: RuntimeConfig;
    nodes: WorkflowNodeSpec[];
    edges: WorkflowEdgeSpec[];
    evals: EvalSuiteSpec[];
  };
}
