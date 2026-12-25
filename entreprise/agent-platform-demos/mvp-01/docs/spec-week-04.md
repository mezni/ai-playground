# Enterprise Agent Platform
# Week 4: Multi-Agent Execution, Execution Management and Audit Specification

**Document ID:** EAP-SPEC-W04  
**Version:** 1.0  
**Status:** Proposed  
**Iteration:** Week 4  
**Scope:** Three independent agents, execution lifecycle and traceability  
**Architecture:** Modular Monolith + Clean Architecture + Hexagonal Architecture

## 1. Objective

Extend the Week 3 working Code Review Agent to a **three-agent, multi-team execution platform**. Deliver a shared Security Agent, a Backend-specialized Python API Agent, a common Agent Executor, persisted execution states, and an Audit Service.

**Expected outcome:** Backend can invoke Code Review, Security and Python API agents; Frontend can invoke the authorized shared agents but is denied access to the Backend-private Python API Agent. Every attempt and execution has a correlated, persisted record.

## 2. Prerequisites and Scope

### 2.1 Prerequisites

- Week 1: Docker Compose, FastAPI, PostgreSQL, Alembic and MCP connectivity.
- Week 2: Agent Registry, Team Registry, Policy Engine and access grants.
- Week 3: versioned Agent SDK, validated `agent.yaml`, Standards Resolver, independent Code Review Agent, initial execution API and audit events.
- A trusted local demonstration environment with fictitious or authorized source code.

### 2.2 Included

| ID | Task | Priority | Owner |
|---|---|---|---|
| W4-01 | Implement Security Agent | P0 | AI Developer |
| W4-02 | Integrate Gitleaks and Semgrep | P1 | AI Developer |
| W4-03 | Implement Python API Agent | P0 | AI Developer |
| W4-04 | Implement Agent Executor | P0 | Backend |
| W4-05 | Implement runtime selection and timeouts | P0 | Backend |
| W4-06 | Implement Execution Manager | P0 | Backend |
| W4-07 | Implement execution status tracking | P0 | Backend |
| W4-08 | Implement execution persistence | P0 | Backend |
| W4-09 | Implement Audit Service | P0 | Backend |
| W4-10 | Test multi-agent execution and team isolation | P0 | QA |

### 2.3 Excluded

- Multi-agent workflow orchestration, DAG execution, approvals and Human-in-the-Loop.
- Production-grade container isolation, Kubernetes, Temporal, RabbitMQ and high availability.
- Durable queue and Transactional Outbox, unless capacity remains after mandatory scope.
- Direct production SI database access, GitHub write operations and external LLM integration.
- Full FinOps cost allocation, SecurityOps dashboards and React portal (Week 5).

## 3. Logical Architecture

```mermaid
flowchart TB
    COP[GitHub Copilot / VS Code] --> MCP[MCP Gateway stdio]
    MCP --> API[Platform API FastAPI]
    API --> POL[Policy Engine]
    API --> CAT[Agent Registry]
    API --> MGR[Execution Manager]
    MGR --> STD[Standards Resolver]
    MGR --> DISP[Execution Dispatcher]
    DISP --> EXEC[Agent Executor]
    EXEC --> CR[Code Review Agent shared]
    EXEC --> SEC[Security Agent shared]
    EXEC --> PY[Python API Agent Backend private]
    MGR --> DB[(PostgreSQL execution records)]
    POL --> AUD[Audit Service]
    MGR --> AUD
    EXEC --> AUD
    AUD --> DB
    EXEC --> ART[Local artifact directory]
```

**Execution rule:** Each invocation resolves exactly one approved agent version and one authorized context. The three agents are independently invocable. Their coordination in a workflow is outside Week 4.

## 4. Agent Catalog and Access Model

| Agent | Ownership | Visibility | Backend | Frontend | Capabilities |
|---|---|---|---|---|---|
| Code Review Agent | Developer Productivity | enterprise | Discover/execute | Discover/execute | `code-review` |
| Security Agent | Developer Productivity | shared | Discover/execute | Discover/execute | `security-scan` |
| Python API Agent | Backend | private | Discover/execute | No access | `python-api-review` |

All grants are environment-specific and resolved by the Week 2 Policy Engine. The team name or identity supplied by an API caller must not be accepted as proof of membership. Permissions to execute an agent do not imply permissions to access arbitrary repositories or SI resources.

## 5. Agent Specifications

### 5.1 Security Agent

**Repository:** `security-agent`  
**Manifest:** `security-agent/agent.yaml`  
**SDK:** `agent-sdk-python` public contracts

Responsibilities:
- Scan prepared code samples or a trusted local repository snapshot.
- Detect hardcoded secrets with Gitleaks.
- Run selected Semgrep rules.
- Normalize scanner output into `AgentFinding` records.
- Report scanner failures as diagnostics, not as a clean scan.

Example manifest:

```yaml
apiVersion: agents.company.io/v1
kind: Agent
metadata:
  name: security-agent
  version: 0.1.0
  owner: developer-productivity
spec:
  runtime:
    type: python-subprocess
  capabilities: [security-scan]
  standards: [SEC-001]
  requestedPermissions: [source.read]
  execution:
    timeoutSeconds: 60
```

**Finding contract:** `ruleId`, `severity`, `file`, `line`, `message`, `source`, and optional `recommendation`/`evidenceReference`. Do not include raw secret values in results, logs or audit events.

**Scanner policy:** Pin Gitleaks/Semgrep versions in the development environment. Scan only trusted local paths resolved by the platform, never an arbitrary path from a user request. For the pilot, prefer an approved snapshot in a temporary workspace with read-only access.

### 5.2 Python API Agent

**Repository:** `python-api-agent`  
**Owner:** Backend  
**Visibility:** private

Responsibilities:
- Validate selected FastAPI/Python API conventions.
- Check route naming, response-model declarations and basic endpoint structure in prepared fixtures.
- Produce structured findings referencing approved standards.
- Operate read-only and without external network calls.

Example manifest:

```yaml
apiVersion: agents.company.io/v1
kind: Agent
metadata:
  name: python-api-agent
  version: 0.1.0
  owner: team-backend
spec:
  runtime:
    type: python-subprocess
  capabilities: [python-api-review]
  standards: [PY-001]
  requestedPermissions: [source.read]
  execution:
    timeoutSeconds: 30
```

Do not claim complete FastAPI correctness from regex-only checks. Where AST parsing is used, document supported syntax and false-positive limitations.

### 5.3 Existing Code Review Agent

Preserve the Week 3 contract and tests. Register a versioned artifact; do not modify its internals to support the other two agents. Confirm backward compatibility with `AgentRequest`, `AgentContext`, `AgentResult`, and `AgentFinding`.

## 6. Execution Domain and Lifecycle

### 6.1 Entities

| Entity | Key fields | Purpose |
|---|---|---|
| `Execution` | `executionId`, `agentId`, `agentVersion`, `subjectId`, `teamId`, `environment`, `status`, `createdAt`, `startedAt`, `finishedAt`, `correlationId` | Logical invocation |
| `ExecutionAttempt` | `attemptId`, `executionId`, `attemptNumber`, `runtimeType`, `startedAt`, `finishedAt`, `exitCode`, `errorCode` | Technical attempt |
| `ExecutionResult` | `executionId`, `findings`, `diagnostics`, `artifactReferences`, `durationMs` | Validated output |
| `StandardsSnapshotRef` | `executionId`, `snapshotId`, `digest` | Applied standards |
| `AuditEvent` | `eventId`, `eventType`, `timestamp`, `actorId`, `teamId`, `environment`, `executionId`, `decision`, `reason` | Evidence |

### 6.2 States

```mermaid
stateDiagram-v2
    [*] --> queued
    queued --> running
    queued --> cancelled
    running --> succeeded
    running --> failed
    running --> timed_out
    running --> cancelled
    succeeded --> [*]
    failed --> [*]
    timed_out --> [*]
    cancelled --> [*]
```

`waiting_approval` is reserved for later workflow/HITL functionality and is not used by Week 4 individual agent executions.

**Transition rules:**
1. Only valid transitions are accepted; terminal states are immutable.
2. A logical execution may have attempts, but Week 4 performs one attempt by default.
3. Timeouts and subprocess failures must persist a terminal status.
4. An agent returning findings is not a failed execution unless the agent itself fails.
5. Cancellation is best-effort for the local runtime and must be reflected accurately; do not report `cancelled` unless termination is confirmed.

### 6.3 Execution request

```json
{
  "agent": "security-agent",
  "version": "0.1.0",
  "teamId": "<authorized-team-uuid>",
  "environment": "DEV",
  "input": {
    "sourceReference": "demo-fixture:security-bad"
  }
}
```

The platform resolves the identity, approved version, permissions, source reference and standards. A `sourceReference` is not an arbitrary filesystem path.

### 6.4 Execution response

```json
{
  "executionId": "<uuid>",
  "agent": "security-agent",
  "agentVersion": "0.1.0",
  "teamId": "<authorized-team-uuid>",
  "environment": "DEV",
  "status": "succeeded",
  "standardsSnapshotId": "<uuid>",
  "result": {
    "findings": [
      {
        "ruleId": "SEC-001",
        "severity": "high",
        "file": "sample.py",
        "line": 1,
        "message": "Potential hardcoded credential",
        "source": "gitleaks"
      }
    ],
    "diagnostics": []
  }
}
```

This illustrates the synchronous local pilot response. An asynchronous execution API may later return `202 Accepted` with a status URL.

## 7. Agent Executor and Runtime Selection

### 7.1 Port

```python
from typing import Protocol

class AgentRuntime(Protocol):
    async def execute(self, request: "AgentRequest") -> "AgentResult":
        ...
```

### 7.2 LocalProcessExecutor

- Executes only registered and approved local entrypoints.
- Uses argument arrays, never `shell=True` with untrusted input.
- Enforces a timeout and bounded input/output sizes.
- Supplies only the minimum environment variables required by the agent.
- Captures stdout for JSON results and stderr for sanitized diagnostics.
- Validates the result against the SDK contract.
- Records runtime exit status and duration.
- Prevents concurrent executions from sharing mutable working directories.

### 7.3 Runtime selection

| Runtime | Week 4 status | Behavior |
|---|---|---|
| `python-subprocess` | Implemented | Trusted local Python agent |
| `oci-container` | Interface only, optional spike | Future isolated execution |
| `kubernetes-job` | Deferred | Not available |
| `container-apps-job` | Deferred | Not available |

The dispatcher must reject unknown runtime types rather than silently fall back to an unsafe runtime.

**Security limitation:** a Python subprocess is not a strong sandbox. Only trusted, reviewed agent code and fictitious/approved data are allowed in the Week 4 local MVP.

## 8. Execution Manager Application Services

Required use cases:

1. `CreateExecution`: validate request, resolve agent/version and authorized team.
2. `AuthorizeExecution`: invoke Policy Engine before side effects.
3. `ResolveStandards`: attach immutable rules snapshot.
4. `StartExecution`: persist state and invoke the runtime adapter.
5. `CompleteExecution`: validate output, persist results and final status.
6. `GetExecution`: return authorized execution details.
7. `ListExecutions`: filter by team, agent, environment, status and time.

### API endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/executions` | Create and execute authorized agent | Execute grant |
| GET | `/executions/{executionId}` | Status, result, diagnostics | Owner/team-authorized |
| GET | `/executions` | Paginated filtered history | Team-authorized |
| GET | `/agents` | Discover authorized agents | Discover grant |

Suggested error handling:
- **403** unauthorized agent/team/resource.
- **404** unknown or hidden execution according to disclosure policy.
- **409** incompatible agent version or invalid state transition.
- **422** invalid input.
- **500/502** runtime/contract failure with sanitized diagnostics and persisted `failed` status.

## 9. PostgreSQL Persistence

### 9.1 Migrations

Add tables or extend Week 3 tables for:

```text
executions
execution_attempts
execution_results
execution_artifacts
audit_events
```

If Week 3 already created `executions` and `audit_events`, **migrate them in place**. Do not recreate tables or discard existing records.

### 9.2 Data constraints

- UUID primary keys and foreign keys to agent/version/team where appropriate.
- `created_at`, `started_at`, `finished_at` in UTC.
- Index `team_id`, `agent_id`, `status`, `created_at`.
- JSONB for bounded structured findings and diagnostics.
- Store large outputs in local artifact storage and persist references, not unbounded database payloads.
- Apply team authorization in application queries; PostgreSQL Row-Level Security may be introduced later after design review.

### 9.3 Reliability

Week 4 must persist an execution before invoking the agent and persist a terminal result afterward. A process crash between those operations can leave `running` records. Add a startup reconciliation procedure that marks stale local executions as failed/unknown after a configurable threshold and records an audit event.

**Do not claim durable exactly-once execution or automatic crash recovery.** Those require a durable dispatcher, idempotency and Outbox/queue mechanisms beyond this week's baseline.

## 10. Audit Service

### 10.1 Events

| Event | Trigger |
|---|---|
| `agent.execution.requested` | Invocation received |
| `policy.execution.allowed` | Policy permits execution |
| `policy.execution.denied` | Policy denies execution |
| `agent.execution.started` | Runtime started |
| `agent.execution.succeeded` | Valid result persisted |
| `agent.execution.failed` | Runtime or validation error |
| `agent.execution.timed_out` | Timeout reached |
| `agent.execution.cancelled` | Cancellation confirmed |
| `agent.result.accessed` | Sensitive result viewed, if required by policy |

### 10.2 Audit contract

```json
{
  "eventId": "<uuid>",
  "eventType": "policy.execution.denied",
  "timestamp": "<utc-timestamp>",
  "correlationId": "<uuid>",
  "executionId": "<uuid-or-null>",
  "actorId": "demo-frontend-user",
  "teamId": "<frontend-team-uuid>",
  "environment": "DEV",
  "agentId": "python-api-agent",
  "action": "execute",
  "decision": "deny",
  "reason": "AGENT_EXECUTION_NOT_GRANTED"
}
```

### 10.3 Rules

- Audit is generated by platform services, not trusted solely to agent logs.
- Denied operations must be recorded without executing the agent.
- Audit data is append-oriented and access-restricted.
- Never store credentials, raw secrets or unnecessary source code in audit events.
- Correlate audit with `executionId` and `correlationId`.
- Use transactional persistence where an event and a state change must remain consistent.

## 11. MCP Integration

Preserve existing tools:

- `list_agents`: dynamic authorized discovery.
- `invoke_agent`: dispatch a single authorized agent through Platform API.
- `get_execution` (if introduced in Week 3): retrieve a permitted execution.

The gateway must not import agent packages or connect directly to PostgreSQL. Demonstration identity remains local-only until proper authentication is implemented.

### Copilot examples

1. “List enterprise agents available to the Backend team.”
2. “Use the Security Agent to scan the approved demo fixture.”
3. “Use the Python API Agent to review the prepared FastAPI sample.”
4. “Show the execution result and findings for this execution ID.”

## 12. Detailed Task Breakdown

### W4-01 — Security Agent
- Create separate repository/package and valid manifest.
- Implement SDK-compatible entrypoint and structured findings.
- **Acceptance:** Security Agent runs independently and returns validated results.

### W4-02 — Gitleaks and Semgrep
- Pin scanner versions and approved rulesets.
- Normalize scanner findings and sanitize secret values.
- **Acceptance:** known fictitious secret and selected Semgrep fixture produce expected findings; scanner failure is not reported as a clean scan.

### W4-03 — Python API Agent
- Create Backend-owned private agent and FastAPI fixture checks.
- **Acceptance:** Backend can invoke; Frontend cannot discover or execute.

### W4-04 — Agent Executor
- Implement `AgentRuntime` port and trusted local process adapter.
- **Acceptance:** all three agents use the same execution interface.

### W4-05 — Runtime selection and timeouts
- Select runtime from approved manifest/deployment configuration.
- Apply timeouts, limits and error normalization.
- **Acceptance:** unknown runtime rejected and timeout recorded.

### W4-06 — Execution Manager
- Implement create/start/complete/get/list use cases.
- **Acceptance:** execution is authorized before starting; results are persisted.

### W4-07 — Status tracking
- Implement validated state machine and attempt tracking.
- **Acceptance:** invalid transitions rejected; terminal states immutable.

### W4-08 — Persistence
- Add migrations, repositories and integration tests.
- **Acceptance:** execution records survive API restart and remain filtered by team.

### W4-09 — Audit Service
- Implement structured event recording and correlation.
- **Acceptance:** both allowed and denied requests are traceable without secrets.

### W4-10 — Multi-agent and isolation tests
- Validate shared/private agent access, statuses, timeouts and results.
- **Acceptance:** all P0 tests pass and the demo is reproducible.

## 13. Test Cases

| ID | Scenario | Expected Result |
|---|---|---|
| W4-T01 | Register Security Agent manifest | Accepted and discoverable by authorized teams |
| W4-T02 | Register Python API Agent manifest | Backend-private visibility enforced |
| W4-T03 | Backend invokes Code Review Agent | Successful structured result |
| W4-T04 | Frontend invokes Security Agent | Authorized and executed |
| W4-T05 | Backend invokes Python API Agent | Authorized and executed |
| W4-T06 | Frontend invokes Python API Agent | 403; no process launched |
| W4-T07 | Fictitious hardcoded secret | Security finding returned without secret value |
| W4-T08 | Semgrep fixture with known issue | Expected rule finding |
| W4-T09 | Scanner unavailable or crashes | Execution diagnostic/failure, not clean result |
| W4-T10 | Valid FastAPI fixture | No findings for enabled checks |
| W4-T11 | Invalid FastAPI fixture | Expected Python API findings |
| W4-T12 | Agent timeout | `timed_out` and attempt details persisted |
| W4-T13 | Invalid JSON agent output | `failed` with sanitized diagnostic |
| W4-T14 | Unknown runtime | Rejected before launch |
| W4-T15 | Invalid state transition | Rejected and not persisted |
| W4-T16 | Restart Platform API | Previous executions retrievable |
| W4-T17 | Cross-team execution history query | Unauthorized records not returned |
| W4-T18 | Authorized execution | Correlated requested/allowed/started/completed audit events |
| W4-T19 | Denied execution | Deny event persisted without runtime start |
| W4-T20 | MCP invocation | Correct agent/version selected and result returned |

Use `pytest` for unit, contract and integration tests, a disposable PostgreSQL database, and approved local fixtures. Copilot integration may be a manual acceptance test. Security testing must verify that the execution process is **not launched** on denied requests.

## 14. Implementation Sequence

| Day | Main Activities | Deliverable |
|---|---|---|
| Day 1 | Security Agent and Python API Agent contracts/fixtures | Two independent agent packages |
| Day 2 | Gitleaks/Semgrep integration and Python API checks | Structured agent findings |
| Day 3 | Agent Executor, runtime selection and timeouts | Common execution path |
| Day 4 | Execution Manager, migrations, status tracking and Audit Service | Persistent executions and events |
| Day 5 | Cross-team tests, MCP demonstration, regression and documentation | Week 4 accepted |

AI agent development and backend execution management should proceed in parallel after the SDK contracts are confirmed.

## 15. Deliverables

| Artifact | Description |
|---|---|
| `security-agent` repository | Shared security agent and tests |
| `python-api-agent` repository | Backend-private specialized agent and tests |
| Agent manifests | Versioned declarations and permissions |
| Scanner configuration | Pinned Gitleaks/Semgrep versions and approved rules |
| `AgentRuntime` port | Runtime-independent execution contract |
| LocalProcessExecutor | Trusted local execution adapter |
| Execution Manager | Create, start, complete, retrieve and list |
| PostgreSQL migrations | Executions, attempts, results and audit |
| Audit Service | Structured correlated events |
| Updated MCP/API contracts | Multi-agent invocation and status retrieval |
| Automated test report | Functional, integration, negative and security tests |
| README and limitations | Local setup, scenarios and security boundaries |

## 16. Acceptance Checklist

### Agents
- [ ] Code Review, Security and Python API agents execute independently.
- [ ] All three use the public Agent SDK contracts.
- [ ] Security scanner failures are not silently ignored.
- [ ] Findings are validated and do not expose secret values.

### Governance
- [ ] Shared agents are accessible to Backend and Frontend as configured.
- [ ] Python API Agent is Backend-private.
- [ ] Unauthorized execution is denied before runtime launch.
- [ ] Effective context is resolved by the platform, not trusted from caller fields.

### Execution
- [ ] Agent Executor supports approved runtime selection.
- [ ] Timeout and invalid output are handled.
- [ ] State transitions are validated.
- [ ] Execution and attempt records persist in PostgreSQL.
- [ ] Execution results are retrievable with team-based filtering.

### Audit and quality
- [ ] Allow and deny decisions are audited.
- [ ] Execution lifecycle events are correlated.
- [ ] No secrets are stored in logs/audit.
- [ ] Tests W4-T01 through W4-T20 pass or have documented blockers.
- [ ] Docker Compose deployment and MCP scenario are reproducible.

## 17. Definition of Done

Week 4 is complete when:

1. Three independent agents are registered and operational through a common execution contract.
2. Backend can use all three authorized agents; Frontend can use shared agents only.
3. Execution requests are authorized before any process is started.
4. Execution statuses, attempts, findings and diagnostics are persisted.
5. Timeout, scanner failure and malformed output produce accurate terminal statuses.
6. Audit events identify actor, team, environment, agent, decision and execution correlation.
7. The API and MCP tools return the correct agent results.
8. Automated regression, contract, integration and isolation tests pass.
9. The local demo can be reproduced from the documented setup.

## 18. Risks and Decisions

- **Runtime security:** local subprocess execution is restricted to trusted, reviewed agents; strong container isolation is a later milestone.
- **Scanner behavior:** Semgrep/Gitleaks may require network access to install or update rules. Pin dependencies and package approved rules for offline/local demonstrations.
- **Execution durability:** synchronous execution and PostgreSQL state tracking do not provide crash-safe scheduling. Reconciliation is a mitigation, not durable orchestration.
- **Identity:** demonstration users are not a replacement for Entra ID/OIDC. Do not expose this MVP publicly.
- **Scope:** Week 4 runs agents independently; do not introduce Workflow Orchestrator or Human-in-the-Loop prematurely.
- **Week 5 dependency:** freeze list/detail execution API response contracts before the React portal implementation.

## Final Recommendation

**Prioritize the common Agent Executor, Execution Manager and audit contracts over agent-specific features.** The main proof of Week 4 is that the same governed platform can execute three independent agents with different team visibility, consistent status handling and complete traceability. This provides stable APIs for the Week 5 monitoring portal.
