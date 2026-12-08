export type ValidationSeverity = "error" | "warning";

export interface ValidationIssue {
  id: string;
  severity: ValidationSeverity;
  code:
    | "MISSING_START_NODE"
    | "DISCONNECTED_NODE"
    | "ROUTER_MISSING_DEFAULT"
    | "PARALLEL_EMPTY_BRANCHES"
    | "PARALLEL_MISSING_JOIN"
    | "HITL_MISSING_TRIGGER"
    | "INVALID_YAML";
  message: string;
  nodeId?: string;
}
