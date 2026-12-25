import type { ExecutionRecord } from "./executions.types";

// Static fixtures for the UI milestone. They are not live execution records.
export const demoExecutions: ExecutionRecord[] = [
  {
    id: "EX-2048", agentId: "AG-001", agentName: "Code Review Agent", agentVersion: "1.4.0",
    teamName: "Platform Engineering", environment: "DEV", status: "succeeded", trigger: "Copilot",
    startedAt: "Dec 24, 2026 · 10:42 AM", duration: "18s", initiatedBy: "m.ali",
    correlationId: "cor-8f2a-2048",
    summary: "Review completed. Three findings were identified: one medium-priority maintainability issue and two low-priority suggestions.",
    steps: [
      { id: "ST-01", name: "Resolve agent and version", status: "completed", startedAt: "10:42:01", duration: "0.2s", detail: "Agent AG-001 version 1.4.0 resolved." },
      { id: "ST-02", name: "Authorize execution", status: "completed", startedAt: "10:42:01", duration: "0.1s", detail: "Execution permission granted for the requesting principal and resource scope." },
      { id: "ST-03", name: "Execute review", status: "completed", startedAt: "10:42:02", duration: "16.9s", detail: "Review completed with three findings." },
      { id: "ST-04", name: "Validate and persist result", status: "completed", startedAt: "10:42:19", duration: "0.8s", detail: "Result schema validated and execution record persisted." },
    ],
  },
  {
    id: "EX-2047", agentId: "AG-004", agentName: "Security Assessment", agentVersion: "1.0.2",
    teamName: "Security", environment: "TEST", status: "running", trigger: "Portal",
    startedAt: "Dec 24, 2026 · 10:39 AM", duration: "Running · 2m 14s", initiatedBy: "s.chen",
    correlationId: "cor-5b1c-2047",
    summary: "Security assessment is currently processing the submitted architecture package.",
    steps: [
      { id: "ST-11", name: "Resolve agent and version", status: "completed", startedAt: "10:39:01", duration: "0.2s", detail: "Agent version resolved." },
      { id: "ST-12", name: "Authorize execution", status: "completed", startedAt: "10:39:01", duration: "0.1s", detail: "Execution permission granted." },
      { id: "ST-13", name: "Assess security controls", status: "running", startedAt: "10:39:02", duration: "2m 13s", detail: "Assessment is in progress." },
      { id: "ST-14", name: "Validate and persist result", status: "pending", startedAt: "—", duration: "—", detail: "Waiting for assessment completion." },
    ],
  },
  {
    id: "EX-2046", agentId: "AG-003", agentName: "SQL Assistant", agentVersion: "1.2.3",
    teamName: "Data & Analytics", environment: "PROD", status: "failed", trigger: "API",
    startedAt: "Dec 24, 2026 · 10:32 AM", duration: "42s", initiatedBy: "a.patel",
    correlationId: "cor-7d9e-2046",
    summary: "Execution failed during query validation. The requested operation did not satisfy the configured read-only policy.",
    steps: [
      { id: "ST-21", name: "Resolve agent and version", status: "completed", startedAt: "10:32:01", duration: "0.2s", detail: "Agent version resolved." },
      { id: "ST-22", name: "Authorize execution", status: "completed", startedAt: "10:32:01", duration: "0.1s", detail: "Agent invocation was authorized." },
      { id: "ST-23", name: "Validate SQL operation", status: "failed", startedAt: "10:32:02", duration: "41.7s", detail: "Policy validation rejected the operation. No database write was performed." },
      { id: "ST-24", name: "Persist execution result", status: "pending", startedAt: "—", duration: "—", detail: "Failure record persisted by the execution service." },
    ],
  },
  {
    id: "EX-2045", agentId: "AG-002", agentName: "Documentation Agent", agentVersion: "2.1.0",
    teamName: "Platform Engineering", environment: "DEV", status: "succeeded", trigger: "Workflow",
    startedAt: "Dec 24, 2026 · 10:18 AM", duration: "31s", initiatedBy: "m.ali",
    correlationId: "cor-1a4c-2045",
    summary: "Documentation draft generated and stored as an execution artifact.",
    steps: [
      { id: "ST-31", name: "Resolve agent and version", status: "completed", startedAt: "10:18:01", duration: "0.2s", detail: "Agent version resolved." },
      { id: "ST-32", name: "Authorize execution", status: "completed", startedAt: "10:18:01", duration: "0.1s", detail: "Execution permission granted." },
      { id: "ST-33", name: "Generate documentation", status: "completed", startedAt: "10:18:02", duration: "29.8s", detail: "Draft generated from approved source context." },
      { id: "ST-34", name: "Persist artifact", status: "completed", startedAt: "10:18:31", duration: "0.9s", detail: "Artifact metadata persisted." },
    ],
  },
  {
    id: "EX-2044", agentId: "AG-005", agentName: "Requirements Analyst", agentVersion: "0.8.0",
    teamName: "Enterprise Apps", environment: "TEST", status: "queued", trigger: "Portal",
    startedAt: "Dec 24, 2026 · 10:15 AM", duration: "Queued", initiatedBy: "j.martin",
    correlationId: "cor-4e8a-2044",
    summary: "Execution is waiting for an available runtime slot.",
    steps: [
      { id: "ST-41", name: "Resolve agent and version", status: "completed", startedAt: "10:15:00", duration: "0.2s", detail: "Agent version resolved." },
      { id: "ST-42", name: "Authorize execution", status: "completed", startedAt: "10:15:00", duration: "0.1s", detail: "Execution permission granted." },
      { id: "ST-43", name: "Dispatch to runtime", status: "pending", startedAt: "—", duration: "—", detail: "Waiting for runtime capacity." },
    ],
  },
  {
    id: "EX-2043", agentId: "AG-008", agentName: "Incident Triage Agent", agentVersion: "1.1.0",
    teamName: "Cloud Operations", environment: "PROD", status: "cancelled", trigger: "API",
    startedAt: "Dec 24, 2026 · 09:58 AM", duration: "8s", initiatedBy: "ops.service",
    correlationId: "cor-2c9b-2043",
    summary: "Execution was cancelled by the orchestration service before agent processing began.",
    steps: [
      { id: "ST-51", name: "Resolve agent and version", status: "completed", startedAt: "09:58:01", duration: "0.2s", detail: "Agent version resolved." },
      { id: "ST-52", name: "Authorize execution", status: "completed", startedAt: "09:58:01", duration: "0.1s", detail: "Execution permission granted." },
      { id: "ST-53", name: "Dispatch to runtime", status: "pending", startedAt: "—", duration: "—", detail: "Cancelled before dispatch." },
    ],
  },
];
