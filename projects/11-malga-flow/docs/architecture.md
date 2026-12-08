Status: Draft v0.1 | Based on: `product.md` v0.2, `user-stories.md` v0.2, `roadmap.md` v0.1, `glossary.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

System architecture for malga-flow before scaffolding the repository skeleton. It aligns with glossary.md terminology (workflow, workflow_version, trigger, node, run, node_execution, agent, crew, credential via credential_ref, and approval via approval_request) and uses the target stack: React + React Flow (@xyflow/react) UI, Python + FastAPI control and query APIs, PostgreSQL (with tenant_id and Row-Level Security ready from day one), a durable execution engine/queue, a vector store for external index queries, an LLM gateway, and sandboxed workers for code and tools.

---

## 1. Component Architecture

```plaintext
+-------------------------------------------------------------------------+
|                           Client Layer (Web)                            |
|  +---------------------------+  +------------------------------------+  |
|  | Visual Canvas & Inspector |  | Runs, Traces, Approvals Inbox &    |  |
|  | (React, Vite, Tailwind,   |  | Admin Console (RBAC, Budgets,      |  |
|  |  shadcn, @xyflow/react)   |  |  Credential Refs, Audit Log)       |  |
|  +-------------+-------------+  +-----------------+------------------+  |
+----------------|----------------------------------|--------------------+
                 | HTTPS / REST & SSE/WebSocket    |
                 v                                   v
+-------------------------------------------------------------------------+
|                     Control & Query Plane (FastAPI)                     |
|  +-----------------------+  +---------------------+  +---------------+  |
|  | Auth, RBAC & Tenant   |  | Workflow Spec &     |  | Run Control,  |  |
|  | Context Middleware    |  | Validator Service   |  | Approvals &   |  |
|  | (JWT/OIDC, RLS ctx)   |  | (YAML/JSON, DAG,   |  | Replay API    |  |
|  +-----------+-----------+  |  versioning)        |  +-------+-------+  |
|              |              +----------+----------+          |          |
+--------------|-------------------------|---------------------|----------+
               |                         |                     |
               v                         v                     v
+-------------------------------------------------------------------------+
|                  Durable Execution & Worker Plane                       |
|  +-------------------------------------------------------------------+  |
|  | Durable Execution Engine (Temporal, ADR-001)                      |  |
|  | - Pin workflow_version  - Parallel branches & loops  - Timers     |  |
|  | - Crash-resume state    - Suspend/resume on approval_request      |  |
|  +----------------+-------------------------+----------------------+  |
|                   |                         |                         |
|     +-------------+-------------+     +-----+-------------------------+  |
|     | Deterministic & AI Worker |     | Sandboxed Tool / Code Worker  |  |
|     | - HTTP, DB, Slack, Email  |     | (gVisor / Firecracker /       |  |
|     | - Agent & sequential crew |     |  isolated container, no net)  |  |
|     | - Budget & PII guardrails |     | - Ephemeral credential_ref    |  |
|     +------+-------+-----+------+     +---------------+---------------+  |
+------------|-------|-----|----------------------------|----------------+
             |       |     |                            |
             |       |     +-----------+                |
             |       |                 |                |
             v       v                 v                v
+-----------------------+ +-----------------------+ +-----------------------+
|   PostgreSQL (Primary)| |  Internal LLM Gateway | | Vector Store & External|
| - workflows &         | | - Routing & fallbacks | | APIs / Databases      |
|   workflow_versions   | | - Token & cost caps   | | - Existing indexes    |
| - runs, node_execs    | | - PII redaction hook  | | - Read/write tools    |
| - approval_requests   | | - Provider telemetry  | |   (idempotency keys)  |
| - credentials (enc)   | +-----------------------+ +-----------------------+
| - audit_log (append)  |
+-----------------------+
```

### Core Services and Responsibilities

| Layer | Service | Responsibilities |
|---|---|---|
| **Control & Query API (FastAPI)** | Auth, RBAC & Tenant Context Middleware (JWT/OIDC, RLS ctx) | Validates auth/RBAC or webhook signature/replay window, checks tenant/workflow concurrency and budget limits, resolves the target workflow_version, creates immutable workflow_version records, verifies and deduplicates incoming webhooks (HMAC signature + delivery ID replay window), serves run history and traces, records approval_request decisions, writes immutable audit_log entries. |
| | Workflow Spec & Validator Service | Validates workflow-spec.md documents, creates immutable workflow_version records, YAML/JSON import/export with schema validation. |
| | Run Control & Replay API | Run lifecycle: init, schedule, resume, cancel, replay from failed node, pin to workflow_version. |
| **Durable Execution & Worker Plane** | Durable Execution Engine (Temporal, ADR-001) | Owns run state transitions, retries with backoff, timers/approvals, sub-workflow nesting limits (default 3), cycle detection at crash-resume, so workers can die mid-run without losing completed node_execution results. |
| | Deterministic & AI Workers | Evaluate expressions (`{{ node.field }}`), enforce per-node timeouts and idempotency keys for side effects, execute agent and sequential crew loops within step and cost caps, emit per-step traces, respect budget enforcement (FR-43 pre-flight/post-call). |
| | Sandboxed Code / Tool Workers | Execute untrusted code nodes or restricted tools under strict CPU, memory, wall-clock, filesystem, and network isolation. Default-deny network egress; explicit allowlists. |
| **Internal LLM Gateway** | Centralize model routing, primary-to-fallback failover, max_tokens enforcement, pre-flight and post-call cost accounting, PII redaction hook before provider calls. | |
| **PostgreSQL** | Canonical store | Stores workflow and workflow_version definitions, run and node_execution state/traces, approval_request records, encrypted credential blobs, audit_log events (append-only), budget ledgers. tenant_id column on every table; RLS policies for multi-tenant isolation. |
| **Vector Store & External APIs** | Existing index queries, read/write tools | Vector query node reads existing index; no built-in RAG ingestion (post-v1). |

---

## 2. Primary Data Flows

### Flow A: Triggering and Executing a Run

| Phase | Details |
|---|---|
| **Ingress & Auth** | A webhook, schedule, manual trigger, or chat message hits the API (or scheduler). The API validates auth/RBAC or webhook signature/replay window, checks tenant/workflow concurrency and budget limits, and resolves the target workflow_version. |
| **Run Initialization** | The API creates a run row pinned to workflow_version and enqueues execution on the durable engine. |
| **Graph Scheduling** | The engine schedules ready nodes as node_execution records, running independent branches in parallel and respecting merge, loop, and sub-workflow depth limits. |
| **Deterministic vs. Agent Execution** | • **Deterministic nodes**: execute with declared input/output schema validation, idempotency keys for side effects, and retry/error-handler policies.<br>• **Agent/crew nodes**: check remaining step and cost budgets, optionally apply PII redaction, route through the LLM Gateway, validate tool inputs against tool permissions, and schema-validate final outputs. |
| **Persistence & Streaming** | Every node_execution state change, token/cost metric, and log event is persisted and streamed to the UI (live run view) while stripping secret values. |

### Flow B: Human Approval Suspend & Resume

| Phase | Details |
|---|---|
| **Approval Request Creation** | A control approval node or a write tool requiring approval creates an `approval_request` with payload context, approver target, and expiry timer, then transitions the run to `waiting_approval` without holding a worker slot. |
| **Notifications** | Outgoing (in-app, email, or Slack) with single-use, short-lived, identity-bound tokens for external channels. |
| **Decision Resolution** | When an approver approves (optionally edits allowed fields, with original + edited values recorded in audit_log), or rejects—or when the expiry timer fires (reject, fail_run, or escalate)—the engine records the decision in audit_log and resumes or routes the run. |

### Flow C: Replay from a Failed Node

| Phase | Details |
|---|---|
| **Operator Initiation** | An operator selects a failed `node_execution` in a past run. |
| **Replay Run Creation** | The API creates a linked replay run pinned to the original run's `workflow_version` (unless explicitly forked), reuses completed upstream `node_execution` outputs without re-running completed side-effect nodes, and resumes execution from the target node. |
| **Version Pinning** | The replay is pinned to the original workflow_version; running against the latest version is an explicit "fork and rerun" action that warns when upstream outputs no longer match the new schemas. |

---

## 3. Deployment Topology

### Launch Topology (v1 Default)

- **Single-tenant deployment** (or isolated organization instance) running in containers (Docker) on a single cloud region or VPC.
- **Tenant readiness from day one**: `tenant_id` columns and Row-Level Security (RLS) policies in PostgreSQL schemas are present from the start, making multi-tenant SaaS a schema/policy rollout rather than a rewrite.

### Network & Trust Zones

| Zone | Purpose | Outbound Access |
|---|---|---|
| **Public / Edge Zone** | Reverse proxy / ingress terminating TLS, enforcing rate limits and webhook signature verification, routing to Web UI and FastAPI. | — |
| **Application Zone** | FastAPI API service, durable engine/queue service, and workflow/agent workers. | PostgreSQL, LLM Gateway, approved vector stores/APIs, notification/webhook endpoints. |
| **Sandbox Zone** | Isolated runtime (gVisor, Firecracker microVM, or locked-down container with read-only rootfs, dropped capabilities, cgroup limits, default-deny egress) for user code nodes and untrusted/write tools. | No host or cross-tenant mount access. |
| **Data Zone** | Managed PostgreSQL (with automated backups and point-in-time recovery) and optional external vector store. | — |

---

## 4. Scaling Model

| Layer | Bottleneck Risk | Scaling Mechanism | Guardrail / Invariant |
|---|---|---|---|
| **FastAPI API** | Burst webhook traffic, SSE/log tailing, spec validation | Stateless horizontal scaling behind load balancer; offload heavy execution to queue/engine | Per-webhook rate limits (429) and signature/replay checks before queueing |
| **Durable Engine & Queue** | State transitions, timers, long-lived approval waits | Scale engine partitions/workers horizontally; persist timers/approvals in DB/engine state rather than worker memory | No worker held open during wait or approval states; crash recovery resumes from last completed node_execution |
| **Deterministic & Agent Workers** | Long LLM calls, high for-each fan-out, slow external APIs | Horizontal worker autoscaling by queue depth and active runs; separate pools for fast I/O vs. heavy agent/crew tasks | Per-workflow and per-tenant concurrency caps; agent step/cost limits; bounded budget overshoot (US-S3) |
| **Sandbox Workers** | CPU/memory spikes, noisy neighbors, untrusted code execution | Dedicated isolated worker pool with strict cgroup/VM quotas and ephemeral lifecycle per execution | Default-deny network egress; explicit allowlists; no host or cross-tenant mount access |
| **PostgreSQL** | Write amplification from node_execution updates and audit logs | Connection pooling, indexed tenant_id + run_id tables, partitioning high-volume node_execution/audit tables over time, read replicas for history/dashboards | tenant_id enforced on every table; immutable audit_log inserts; secret values never persisted in plaintext |
| **LLM Gateway** | Provider rate limits (429), regional outages, token cost spikes | Connection pooling, model fallback routing, response/prompt caching where safe, per-run/workflow/tenant spend caps | Pre-flight worst-case token check before calls; post-call spend update; automatic fallback on provider failure |

---

## 5. Key Architectural Trade-Offs (Pre-ADR Summary)

| Trade-Off | Options | Recommendation / Risk |
|---|---|---|
| **Managed/Adopted Durable Engine vs. Custom Queue Table** | Temporal (accepted, ADR-001) vs. Inngest vs. custom PG + queue | **Adopt Temporal:** it provides state, timers, crash recovery, and human-approval suspension natively. Inngest and the custom PG + queue were evaluated and rejected in ADR-001. |
| **Schema-First Spec vs. UI-First Development** | workflow-spec.md as single source of truth vs. UI-driven spec | **Schema-first**: Validating both UI canvas mutations and YAML/JSON imports against one schema prevents drift between visual editing, Git/CI checks, and engine execution. |
| **Multi-Tenant Schema Readiness vs. Single-Tenant Launch Speed** | Add tenant_id/RLS now vs. add later | **Add from day one**: Minor schema discipline now avoids a painful data migration in US-D5 (tenant isolation). The v1 launch can be single-tenant while keeping multi-tenant path open. |
| **Sandbox Isolation Level vs. Developer Experience** | gVisor/Firecracker containers vs. lighter cgroup limits | **gVisor (runsc)** is the proposed target (ADR-003) for code nodes and untrusted/write tools. Lighter container-level isolation is not acceptable once code nodes or write tools are exposed; ADR-003 must be confirmed in M0. |
| **LLM Gateway Centralization vs. Provider Flexibility** | Single gateway with fallback vs. per-node provider selection | Centralized gateway simplifies budget enforcement (FR-43), PII redaction, and fallback routing. Per-node provider selection adds flexibility but complicates cost tracking. v1 uses single gateway with fallback. |

---

## Revision Notes (v0.1)

- Initial architecture draft aligning with glossary.md core terms.
- All component boundaries, data flows, and deployment zones reference the canonical terminology from glossary.md.
- Stack choices (React + React Flow, FastAPI, PostgreSQL, Temporal, LLM Gateway) documented for repository scaffolding.
- Trade-offs captured as pre-ADR items; ADR-001 (durable execution) is accepted with Temporal, and ADR-003 (sandbox) remains proposed pending M0 confirmation.
- Multi-tenant schema readiness (tenant_id + RLS) baked in from day one per product.md §13 constraint.