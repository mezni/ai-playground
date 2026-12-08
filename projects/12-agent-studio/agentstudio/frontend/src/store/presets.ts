import type {
  AgentProjectSpec,
  EvalSuiteSpec,
  GitHubConfig,
  RuntimeConfig,
} from "@/types/spec";
import type { StudioEdge, StudioNode } from "@/types/graph";

export const DEFAULT_GITHUB_CONFIG: GitHubConfig = {
  owner: "mezni",
  repo: "billing-support-agent",
  defaultBranch: "main",
  privateRepo: true,
};

export const DEFAULT_RUNTIME_CONFIG: RuntimeConfig = {
  python: "3.12",
  packageManager: "uv",
  entrypoint: "src/main.py",
};

export const DEFAULT_EVALS: EvalSuiteSpec[] = [
  {
    id: "eval_refund_routing",
    name: "Refund Routing & PII Guardrail Suite",
    datasetPath: "evals/datasets/billing_cases.jsonl",
    metrics: ["exact_route_match", "guardrail_compliance"],
    threshold: 0.95,
  },
];

export const INITIAL_NODES: StudioNode[] = [
  {
    id: "start_1",
    type: "start",
    position: { x: 60, y: 200 },
    data: {
      label: "CSR Request Trigger",
      kind: "start",
    },
  },
  {
    id: "router_1",
    type: "router",
    position: { x: 300, y: 190 },
    data: {
      label: "Intent Router",
      kind: "router",
    },
  },
  {
    id: "parallel_1",
    type: "parallel",
    position: { x: 560, y: 90 },
    data: {
      label: "Refund Verification Fork",
      kind: "parallel",
      branches: ["agent_fraud", "agent_eligibility"],
      joinNodeId: "hitl_1",
      joinPolicy: "wait_all",
    },
  },
  {
    id: "agent_fraud",
    type: "agent",
    position: { x: 820, y: 20 },
    data: {
      label: "Fraud Risk Agent",
      kind: "agent",
      model: "gpt-4o-mini",
      systemPrompt:
        "Assess account anomaly and dispute history for refund requests.",
      tools: ["get_account_risk_score", "list_recent_disputes"],
      guardrails: [
        {
          id: "gr_pii_1",
          type: "pii_masker",
          phase: "input",
          onFail: "block",
          params: { redactPhone: true, redactEmail: true },
        },
        {
          id: "gr_schema_1",
          type: "schema_strict",
          phase: "output",
          onFail: "retry",
          params: { maxRetries: 2 },
        },
      ],
    },
  },
  {
    id: "agent_eligibility",
    type: "agent",
    position: { x: 820, y: 185 },
    data: {
      label: "Refund Eligibility Agent",
      kind: "agent",
      model: "gpt-4o-mini",
      systemPrompt:
        "Verify invoice status, billing cycle window, and refundable balance.",
      tools: ["get_invoice_details", "calculate_refund_cap"],
      guardrails: [
        {
          id: "gr_injection_1",
          type: "prompt_injection",
          phase: "input",
          onFail: "block",
          params: { strictMode: true },
        },
      ],
    },
  },
  {
    id: "hitl_1",
    type: "human_approval",
    position: { x: 1110, y: 100 },
    data: {
      label: "High-Value Refund Approval",
      kind: "human_approval",
      approval: {
        required: true,
        triggerWhen: "eligibility.refund_amount > 100",
        timeoutMinutes: 60,
        onTimeout: "reject",
        escalationChannel: "#billing-approvals",
      },
    },
  },
  {
    id: "agent_faq",
    type: "agent",
    position: { x: 560, y: 310 },
    data: {
      label: "General Billing FAQ Agent",
      kind: "agent",
      model: "gpt-4o-mini",
      systemPrompt:
        "Answer standard billing cycle, credit, and payment extension questions.",
      tools: ["lookup_billing_policy"],
      guardrails: [],
    },
  },
];

export const INITIAL_EDGES: StudioEdge[] = [
  {
    id: "e_start_router",
    source: "start_1",
    target: "router_1",
    data: { isDefault: true },
  },
  {
    id: "e_router_parallel",
    source: "router_1",
    target: "parallel_1",
    sourceHandle: "route_refund",
    data: { condition: "intent == 'REFUND'", isDefault: false },
  },
  {
    id: "e_router_faq",
    source: "router_1",
    target: "agent_faq",
    sourceHandle: "route_default",
    data: { condition: "default", isDefault: true },
  },
  {
    id: "e_parallel_fraud",
    source: "parallel_1",
    target: "agent_fraud",
    sourceHandle: "branch_0",
    data: { isDefault: true },
  },
  {
    id: "e_parallel_elig",
    source: "parallel_1",
    target: "agent_eligibility",
    sourceHandle: "branch_1",
    data: { isDefault: true },
  },
  {
    id: "e_fraud_hitl",
    source: "agent_fraud",
    target: "hitl_1",
    data: { isDefault: true },
  },
  {
    id: "e_elig_hitl",
    source: "agent_eligibility",
    target: "hitl_1",
    data: { isDefault: true },
  },
];

export const INITIAL_SPEC_METADATA: {
  name: string;
  description: string;
} = {
  name: "billing-support-agent",
  description:
    "Telecom CSR billing workflow with intent routing, parallel fraud/eligibility checks, guardrails, and HITL approval.",
};

export function buildDefaultSpec(): AgentProjectSpec {
  return {
    apiVersion: "agentstudio.io/v1",
    kind: "AgentProject",
    metadata: {
      name: INITIAL_SPEC_METADATA.name,
      description: INITIAL_SPEC_METADATA.description,
      github: { ...DEFAULT_GITHUB_CONFIG },
    },
    spec: {
      runtime: { ...DEFAULT_RUNTIME_CONFIG },
      nodes: [],
      edges: [],
      evals: [...DEFAULT_EVALS],
    },
  };
}
