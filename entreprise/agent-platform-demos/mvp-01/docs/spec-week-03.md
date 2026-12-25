# Enterprise Agent Platform
# Week 3: Agent SDK, Standards Resolver and Code Review Agent Specification

**Document ID:** EAP-SPEC-W03  
**Version:** 1.0  
**Status:** Proposed  
**Iteration:** Week 3  
**Scope:** First end-to-end independent agent  
**Architecture:** Modular Monolith + Clean Architecture + Hexagonal Architecture

## 1. Objective

Deliver the first functional vertical slice: **GitHub Copilot → MCP Gateway → Platform API → authorization → Standards Resolver → Code Review Agent → structured findings → execution record**.

Week 3 must demonstrate that an agent can be implemented outside the Platform Core, registered using a declarative manifest, invoked through the existing MCP tools, and updated without modifying core business logic.

**Expected outcome:** A developer submits a local Python code sample from Copilot and receives findings referencing the enterprise rules used. The execution is persisted and can be consulted afterward.

## 2. Prerequisites and Scope

### 2.1 Prerequisites from Weeks 1 and 2

- FastAPI, PostgreSQL, Alembic and local Docker Compose operational.
- MCP `list_agents` and `invoke_agent` integrated with Platform API.
- Agent and Team registries, visibility and execute grants operational.
- Local demo identity fixture configured in a trusted environment.
- Authorization decisions persisted; unauthorized calls rejected before execution.

### 2.2 Included

| ID | Task | Priority | Owner |
|---|---|---|---|
| W3-01 | Initialize `agent-sdk-python` repository | P0 | AI Developer |
| W3-02 | Define AgentContext and AgentRequest contracts | P0 | AI Developer |
| W3-03 | Define AgentResult and AgentFinding contracts | P0 | AI Developer |
| W3-04 | Implement `agent.yaml` schema validation | P0 | AI Developer |
| W3-05 | Implement Standards Resolver | P0 | Backend |
| W3-06 | Configure enterprise standards repository | P0 | Architect |
| W3-07 | Implement Code Review Agent | P0 | AI Developer |
| W3-08 | Integrate Ruff and architecture checks | P1 | AI Developer |
| W3-09 | Connect Code Review Agent to Platform API | P0 | Backend |
| W3-10 | Test complete Copilot → MCP → Agent flow | P0 | QA |

### 2.3 Excluded

- Full asynchronous durable execution, distributed queues, Transactional Outbox and retries (Week 4 or later).
- Kubernetes/Container Apps and production-grade runtime isolation.
- Security Agent and Python API Agent (Week 4).
- Multi-agent workflows, approvals, React portal and FinOps dashboards.
- Live GitHub Pull Request access or publication; the Week 3 input is local demonstration code passed as text.
- LLM-based semantic review, Model Gateway and Copilot SDK runtime.

## 3. Logical Architecture

```mermaid
flowchart TB
    USER[Developer in VS Code] --> COP[GitHub Copilot]
    COP --> MCP[MCP Gateway stdio]
    MCP --> API[Platform API FastAPI]
    API --> POLICY[Policy Engine]
    API --> REG[Agent Registry]
    API --> EXEC[Execution Application Service]
    EXEC --> STD[Standards Resolver]
    STD --> RULES[enterprise-ai-standards Git/YAML]
    EXEC --> RUN[LocalProcessExecutor adapter]
    RUN --> AGENT[Independent Code Review Agent]
    AGENT --> RESULT[AgentResult and Findings]
    RESULT --> EXEC
    EXEC --> DB[(PostgreSQL execution records)]
    EXEC --> AUD[(Audit events)]
    EXEC --> API
    API --> MCP
```

**Boundary rules:** The agent imports only public SDK contracts, never Platform Core internals. The MCP Gateway delegates all business decisions to the API. The execution adapter runs only a preapproved agent entrypoint. Standards are resolved before execution and frozen in an execution snapshot.

## 4. Repositories and Structure

```text
agent-sdk-python/
  pyproject.toml
  src/enterprise_agents/
    contracts/
      context.py
      request.py
      result.py
      finding.py
      manifest.py
    runtime/
      protocol.py
  tests/

code-review-agent/
  agent.yaml
  pyproject.toml
  src/code_review_agent/
    main.py
    checks/
      hardcoded_secret.py
      architecture.py
      python_quality.py
  tests/
    fixtures/
    test_review.py

enterprise-ai-standards/
  standards/
    security/SEC-001.yaml
    architecture/ARCH-001.yaml
    python/PY-001.yaml
  tests/

agent-platform/src/agent_platform/
  standards/{domain,application,adapters}/
  executions/{domain,application,adapters}/
  entrypoints/{api,mcp}/
```

The four logical products remain independently versioned: `agent-platform`, `agent-sdk-python`, `code-review-agent`, and `enterprise-ai-standards`.

## 5. SDK Contract Specification

### 5.1 AgentRequest

| Field | Type | Requirement |
|---|---|---|
| `executionId` | UUID | Assigned by platform |
| `agentId` | string/UUID | Resolved registered agent |
| `agentVersion` | semver | Exact approved version |
| `input` | object | Validated agent-specific input |
| `context` | AgentContext | Authorized execution context |

### 5.2 AgentContext

| Field | Type | Requirement |
|---|---|---|
| `teamId` | string/UUID | Server-resolved team |
| `environment` | enum | `LOCAL`, `DEV`, `TEST`, `PROD` |
| `subjectId` | string | Demonstration identity, not agent-supplied |
| `correlationId` | UUID | End-to-end trace identifier |
| `standardsSnapshot` | object | Rules and versions resolved by platform |
| `permissions` | array | Approved effective capabilities only |
| `deadline` | ISO-8601 UTC | Execution deadline |

The context is immutable from the agent's perspective. Do not include credentials or database connection strings.

### 5.3 AgentFinding

```json
{
  "ruleId": "SEC-001",
  "severity": "high",
  "file": "sample.py",
  "line": 1,
  "message": "Potential hardcoded API key",
  "recommendation": "Read the key from an approved secret source",
  "source": "deterministic-check"
}
```

Required fields: `ruleId`, `severity`, `message`. Optional: `file`, `line`, `column`, `recommendation`, `source`, `evidenceReference`. Severity values: `critical`, `high`, `medium`, `low`, `info`.

### 5.4 AgentResult

```json
{
  "executionId": "<uuid>",
  "status": "succeeded",
  "findings": [],
  "artifacts": [],
  "diagnostics": [],
  "metrics": {"durationMs": 120}
}
```

Valid terminal statuses for Week 3: `succeeded`, `failed`, `timed_out`. Validate the result with Pydantic before persisting or returning it to MCP. Do not use `succeeded` to mean that the reviewed code has no issues; findings and execution success are separate concepts.

### 5.5 Agent protocol

The MVP agent executable reads a single JSON `AgentRequest` from stdin and writes a single JSON `AgentResult` to stdout. Diagnostics go to stderr. This simple transport is an implementation adapter, not a permanent SDK requirement. A future OCI runtime can reuse the same public contracts.

## 6. Agent Manifest (`agent.yaml`)

```yaml
apiVersion: agents.company.io/v1
kind: Agent
metadata:
  name: code-review-agent
  version: 0.1.0
  owner: developer-productivity
spec:
  runtime:
    type: python-subprocess
  capabilities:
    - code-review
  standards:
    - SEC-001
    - ARCH-001
    - PY-001
  requestedPermissions:
    - source.read
  execution:
    timeoutSeconds: 30
```

Validation rules:

1. Required fields are present and correctly typed.
2. `metadata.name` follows a stable slug convention; version follows SemVer.
3. Runtime type is on an allowlist.
4. Requested permissions are known; approval is checked separately.
5. Referenced standards exist or cause an explicit validation error.
6. A published manifest/version cannot be silently overwritten.
7. The runtime entrypoint is resolved from a trusted deployment configuration, not an arbitrary user-provided path.

## 7. Standards Resolver Specification

### 7.1 Responsibilities

- Read approved YAML rules from `enterprise-ai-standards`.
- Select rules applicable to agent, team, language and environment.
- Enforce precedence: mandatory security → mandatory architecture → platform → agent → repository → request.
- Reject attempts to disable mandatory rules.
- Produce an immutable `StandardsSnapshot` with rule IDs, versions and content digest.
- Attach the snapshot reference to the execution record.

### 7.2 Rule example

```yaml
id: SEC-001
version: 1.0.0
name: No hardcoded API keys
severity: high
mandatory: true
enabled: true
appliesTo:
  languages: [python]
validation:
  type: deterministic
  check: hardcoded-api-key
```

This is a proposed platform rule format. `validation.check` must resolve to an implemented checker; a YAML declaration alone does not enforce a rule.

### 7.3 Resolver output

```json
{
  "snapshotId": "<uuid>",
  "sourceRevision": "<git-commit-sha>",
  "rules": [
    {"id": "SEC-001", "version": "1.0.0", "mandatory": true},
    {"id": "ARCH-001", "version": "1.0.0", "mandatory": true}
  ],
  "digest": "sha256:<computed-digest>"
}
```

For the local MVP, the Git revision can be read from the checked-out standards repository. Use a deterministic serialization before calculating the digest. The snapshot must remain associated with the execution even if standards change afterward.

## 8. Code Review Agent Specification

### 8.1 Inputs

```json
{
  "fileName": "sample.py",
  "language": "python",
  "code": "API_KEY = \"demo-secret-123\""
}
```

Limits proposed for the local pilot: one Python file, UTF-8 text, maximum 100 KB, no network access, no repository write permissions.

### 8.2 Checks

| Rule | Check | MVP implementation | Expected finding |
|---|---|---|---|
| SEC-001 | Hardcoded API key | Deterministic demonstration checker | `high` finding |
| ARCH-001 | Forbidden dependency | import-linter on a prepared fixture | `high` finding |
| PY-001 | Python quality | Ruff with approved rules | Severity mapped from tool output |

For SEC-001, use only fictitious secrets. The demonstration checker is not a substitute for Gitleaks, which is planned for Week 4. For ARCH-001, document a reproducible package fixture and import-linter contract; do not claim architectural validation on an arbitrary single-file snippet without the required project context.

### 8.3 Output requirements

- Findings have stable rule identifiers.
- Each finding includes severity, message and available location.
- Raw tool errors are normalized into diagnostics.
- Agent process exit code and JSON status are consistent.
- An analysis with zero findings returns `status: succeeded` and `findings: []`.
- The agent never writes to GitHub or modifies the input source.

## 9. Execution Integration

### 9.1 Platform API

Proposed endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/executions` | Authorize, resolve rules and execute pilot agent |
| GET | `/executions/{executionId}` | Retrieve persisted status and result |
| GET | `/agents` | Existing authorized discovery |

`POST /executions` request:

```json
{
  "agent": "code-review-agent",
  "version": "0.1.0",
  "teamId": "<authorized-team-uuid>",
  "environment": "DEV",
  "input": {
    "fileName": "sample.py",
    "language": "python",
    "code": "API_KEY = \"demo-secret-123\""
  }
}
```

`teamId` is context selection only. Membership and permissions are resolved server-side using the Week 2 demo identity. The platform must not trust a supplied `subjectId`.

### 9.2 Execution sequence

1. Validate input and resolve registered agent/version.
2. Check team membership, visibility and execute grant.
3. Resolve and persist the standards snapshot.
4. Create an execution ID and record with `running` state.
5. Invoke the approved subprocess adapter with a bounded timeout.
6. Validate returned `AgentResult`; persist findings, status and timing.
7. Write audit events for authorization, start and completion/failure.
8. Return result and `executionId` to MCP.

Week 3 execution is **synchronous for the demonstration**; the public response shape must allow a future asynchronous implementation. Do not introduce a queue or pretend crash-safe durable execution exists yet.

### 9.3 LocalProcessExecutor

- Launch only an approved executable from a trusted local mapping.
- Use `subprocess.run` or `asyncio.create_subprocess_exec`, never `shell=True` with user input.
- Apply timeout, input size limit and controlled working directory.
- Capture stdout/stderr with bounded size and redact sensitive values.
- Do not pass platform database credentials or broad environment secrets to the agent.
- Treat subprocess isolation as **insufficient for untrusted code**; execute only trusted, reviewed agents on local infrastructure.

### 9.4 Error responses

| Condition | Expected API response |
|---|---|
| Invalid input | 422 |
| Agent unknown or disabled | 404 or controlled denial policy |
| Unauthorized execution | 403, audited |
| Standards invalid/mandatory rule disabled | 409 or 422 with clear reason |
| Agent timeout | Persist `timed_out`; return structured failure |
| Invalid agent output | Persist `failed`; return structured failure |
| Successful analysis | 200 with execution ID and findings |

## 10. MCP Integration

- Preserve Week 1/2 tool names: `list_agents`, `invoke_agent`.
- `invoke_agent` calls Platform API; it never imports or executes the Code Review Agent directly.
- Optionally expose `get_execution` for result retrieval; document this as a Week 3 extension.
- Copilot must pass code text from the selected local demonstration file. Do not transmit confidential client code during the pilot.

**Copilot prompt:** “Use the enterprise Code Review Agent to review the content of `samples/sample_bad.py` and list findings with rule IDs and line numbers.”

## 11. Detailed Task Breakdown

### W3-01 — Initialize Agent SDK
- Create independent package with `pyproject.toml`, public namespace and semantic version.
- Add unit tests and README.
- **Acceptance:** platform and agent install the same SDK package without importing each other's internals.

### W3-02 — Request and context contracts
- Implement Pydantic models and JSON Schema exports.
- Validate identifiers, context, input limits and timestamps.
- **Acceptance:** invalid context rejected; SDK models serialize consistently.

### W3-03 — Result and finding contracts
- Implement result, finding, diagnostic and artifact-reference models.
- Validate severity and status enums.
- **Acceptance:** invalid findings are rejected before API persistence.

### W3-04 — Manifest validation
- Implement `agent.yaml` schema validation and semantic checks.
- **Acceptance:** missing version, invalid permission or unsupported runtime produces a clear error.

### W3-05 — Standards Resolver
- Implement source adapter, precedence, mandatory-rule protection and snapshot generation.
- **Acceptance:** optional rule changes affect new executions; mandatory rule cannot be disabled.

### W3-06 — Standards repository
- Create versioned SEC-001, ARCH-001 and PY-001 fixtures.
- Add ownership, approval status and test cases.
- **Acceptance:** resolver can identify exact source revision and rules.

### W3-07 — Code Review Agent
- Implement independent stdin/stdout entrypoint and deterministic checks.
- **Acceptance:** bad sample produces findings; corrected sample produces none for enabled checks.

### W3-08 — Ruff and architecture checks
- Integrate Ruff and import-linter through controlled adapters.
- **Acceptance:** tool output normalized into findings; missing tool is diagnosed rather than silently ignored.

### W3-09 — Platform integration
- Implement execution use case, local adapter, persistence and audit.
- **Acceptance:** authorized invocation succeeds; denied invocation never launches subprocess.

### W3-10 — End-to-end testing
- Test SDK, standards, agent, API, MCP and Copilot scenario.
- **Acceptance:** repeatable demo from a clean checkout, with execution record retrievable.

## 12. Test Cases

| ID | Scenario | Expected Result |
|---|---|---|
| W3-T01 | Install SDK independently | Package imports and tests pass |
| W3-T02 | Validate correct manifest | Accepted |
| W3-T03 | Missing/invalid manifest fields | Rejected with explicit error |
| W3-T04 | Valid AgentRequest and AgentContext | Schema validation passes |
| W3-T05 | Invalid finding severity/status | Rejected |
| W3-T06 | Hardcoded fictitious API key | SEC-001 high finding |
| W3-T07 | Corrected code using environment variable | No SEC-001 finding |
| W3-T08 | Prepared forbidden architecture import | ARCH-001 finding |
| W3-T09 | Ruff violation in fixture | PY-001 finding or mapped diagnostic |
| W3-T10 | Optional rule disabled | New execution omits that rule's findings |
| W3-T11 | Mandatory rule disabled | Resolver rejects execution |
| W3-T12 | Frontend attempts Backend-private agent | 403; no process launched |
| W3-T13 | Agent times out | `timed_out` recorded |
| W3-T14 | Agent returns malformed JSON | `failed` recorded |
| W3-T15 | Successful execution | Execution ID, findings, snapshot and audit persisted |
| W3-T16 | MCP `invoke_agent` | Calls API and returns structured result |
| W3-T17 | Copilot invokes agent | Findings displayed in Copilot Chat |
| W3-T18 | Modify agent code independently | Platform Core unchanged; new approved version usable |

Use `pytest` for unit/integration tests, a disposable PostgreSQL test database, and `lint-imports` for architecture boundaries. Copilot E2E is a manual acceptance test unless the enterprise environment supports an approved automation harness.

## 13. Implementation Sequence

| Day | Main Activities | Deliverable |
|---|---|---|
| Day 1 | SDK repository and request/result contracts | SDK 0.1.0 |
| Day 2 | Manifest validation and standards repository | Agent as Code and Rules as Code |
| Day 3 | Standards Resolver and Code Review Agent | Standalone agent works |
| Day 4 | Ruff/import-linter, API execution adapter and persistence | Authorized E2E backend |
| Day 5 | MCP/Copilot test, regression tests, documentation and demo | Week 3 accepted |

Backend and agent development can proceed in parallel after the SDK schema is frozen.

## 14. Deliverables

| Artifact | Description |
|---|---|
| `agent-sdk-python` | Public contracts and tests |
| `code-review-agent` | Independent executable agent |
| `code-review-agent/agent.yaml` | Declarative manifest |
| `enterprise-ai-standards` | Versioned rules and fixtures |
| Standards Resolver | Selection and immutable snapshot |
| LocalProcessExecutor adapter | Approved local execution |
| Execution API | Authorized invocation and result retrieval |
| PostgreSQL migrations | Execution and snapshot records |
| JSON findings and audit | Structured, correlated outputs |
| Automated test report | Unit, integration, contract and architecture tests |
| README/demo guide | Installation, commands, prompts and known limitations |

## 15. Acceptance Checklist

### SDK and agent
- [ ] SDK is an independent package with versioned contracts.
- [ ] Manifest schema is validated.
- [ ] Code Review Agent does not import Platform Core.
- [ ] Findings are structured and validated.

### Standards and governance
- [ ] Rules are resolved from a versioned repository.
- [ ] Standards snapshot is persisted per execution.
- [ ] Mandatory rules cannot be disabled by configuration or prompt.
- [ ] Unauthorized execution is denied before subprocess launch.

### Execution and integration
- [ ] LocalProcessExecutor runs an approved agent with a timeout.
- [ ] Execution status and result persist in PostgreSQL.
- [ ] MCP invokes Platform API rather than the agent directly.
- [ ] Copilot displays real findings from the sample code.

### Quality
- [ ] Tests W3-T01 through W3-T18 are executed with documented results.
- [ ] Ruff/import-linter failures are reported accurately.
- [ ] No real credentials or client-confidential code are used in the demo.
- [ ] The workflow is reproducible from the README.

## 16. Definition of Done

Week 3 is complete when:

1. An independent Code Review Agent is installed and registered with a valid manifest.
2. A Backend demo user can invoke it from GitHub Copilot through MCP and Platform API.
3. The Policy Engine denies unauthorized requests before execution.
4. The Standards Resolver applies the correct approved rules and saves their snapshot.
5. The agent returns real, deterministic findings for the prepared test code.
6. Findings, status and audit events are persisted and retrievable by execution ID.
7. A corrected sample produces no findings for the resolved checks.
8. SDK, contract, architecture and integration tests pass.
9. The agent can evolve independently of Platform Core.

## 17. Risks and Decisions

- **Runtime isolation:** subprocess execution is a local trusted-agent proof of concept, not a security boundary for arbitrary third-party agents.
- **Input trust:** use only fictitious samples; no direct filesystem or network access from untrusted input.
- **Scope of architecture checks:** import-linter requires a project/package context; document fixture requirements.
- **Standards consistency:** freeze rule versions for every execution, even when the source changes.
- **API evolution:** preserve Week 2 authorization behavior and existing MCP tool names.
- **Async migration:** design the execution record for future queued/running states without claiming durability in Week 3.

## Final Recommendation

**Deliver one fully working Code Review Agent rather than several incomplete agents.** Week 3 should prove the most important platform property: GitHub Copilot can invoke a governed, independently developed agent that applies versioned enterprise standards and returns traceable findings. Week 4 can then reuse the SDK and execution contract for the Security Agent, Python API Agent and broader audit coverage.
