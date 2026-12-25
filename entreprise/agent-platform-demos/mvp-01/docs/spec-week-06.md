# Enterprise Agent Platform
# Week 6: Integration, Security Validation and MVP Acceptance Specification

**Document ID:** EAP-SPEC-W06  
**Version:** 1.0  
**Status:** Proposed  
**Iteration:** Week 6  
**Scope:** End-to-end validation, local deployment reproducibility, documentation and acceptance  
**Architecture:** Local Docker Compose MVP; Modular Monolith + independent agents

## 1. Objective

Validate the complete six-week Enterprise Agent Platform MVP and provide objective evidence for stakeholder acceptance. The release must demonstrate that **GitHub Copilot can invoke governed independent agents**, with team-based access control, versioned standards, structured findings, persisted execution history and a read-only React portal.

Week 6 is a **stabilization and acceptance iteration**. No new major platform capabilities should be introduced unless necessary to correct a blocking defect.

**Expected outcome:** A reproducible local MVP deployment, executed test report, documented security limitations, a 15-minute demonstration and a recorded go/no-go decision.

## 2. Prerequisites and Scope

### 2.1 Prerequisites from Weeks 1–5

- Week 1: FastAPI, PostgreSQL, Alembic, Docker Compose, MCP and health endpoints.
- Week 2: Agent Registry, Team Registry, Policy Engine, discover/execute grants.
- Week 3: Agent SDK, Standards Resolver, Code Review Agent and initial execution records.
- Week 4: Security Agent, Python API Agent, common Agent Executor, Execution Manager and Audit Service.
- Week 5: React portal with Dashboard, Agent Catalog/Details and Execution Monitor/Details.

The team must first verify actual completion of these prerequisites. A planned deliverable is not treated as implemented without evidence.

### 2.2 Included

| ID | Task | Priority | Owner |
|---|---|---|---|
| W6-01 | Execute end-to-end integration tests | P0 | QA |
| W6-02 | Validate MCP and Copilot integration | P0 | AI Developer |
| W6-03 | Validate shared and specialized agent access | P0 | QA |
| W6-04 | Validate standards resolution | P0 | QA |
| W6-05 | Validate execution and audit persistence | P0 | QA |
| W6-06 | Perform security configuration review | P0 | Architect / DevOps |
| W6-07 | Validate Docker Compose deployment | P0 | DevOps |
| W6-08 | Finalize technical documentation | P1 | Architect |
| W6-09 | Prepare 15-minute demonstration | P0 | Team |
| W6-10 | Conduct MVP acceptance review | P0 | Product Owner |

### 2.3 Excluded

- Temporal, LangGraph and durable multi-agent orchestration.
- Human-in-the-Loop approval workflows and Approval Center.
- Production SI connectors, database write access and GitHub comment publication.
- Advanced FinOps, SecurityOps, RAG, Model Gateway and multi-cloud deployment.
- High availability, disaster recovery and production SSO rollout.
- Unapproved production data, secrets or external network exposure.

## 3. Validation Architecture

```mermaid
flowchart TB
    USER[Developer in VS Code] --> COP[GitHub Copilot]
    COP --> MCP[MCP Gateway stdio]
    MCP --> API[Platform API FastAPI]
    PORTAL[React Portal] --> API
    API --> POLICY[Policy Engine]
    API --> CATALOG[Agent / Team Registry]
    API --> EXEC[Execution Manager]
    EXEC --> STD[Standards Resolver]
    STD --> RULES[Enterprise Standards Git]
    EXEC --> RUN[Agent Executor]
    RUN --> CR[Code Review Agent]
    RUN --> SEC[Security Agent]
    RUN --> PY[Python API Agent]
    EXEC --> PG[(PostgreSQL)]
    POLICY --> AUD[Audit Service]
    EXEC --> AUD
    AUD --> PG
    TESTS[Automated Test Suite] --> API
    TESTS --> PORTAL
    TESTS --> RUN
    REPORT[Acceptance Report] --> GATE{Go / No-Go}
    TESTS --> REPORT
```

All acceptance results must be based on observed execution, not mock UI data. Demonstration fixtures are allowed when explicitly labeled as fictitious.

## 4. Acceptance Baseline

### 4.1 Functional baseline

| Capability | Required evidence |
|---|---|
| MCP integration | Copilot discovers and invokes `list_agents` and `invoke_agent` |
| Catalog | Agent metadata and versions persist in PostgreSQL |
| Multi-team governance | Backend and Frontend see only authorized agents |
| Agent independence | Three agents run through the common SDK/Executor without Platform Core changes |
| Standards | Applicable rules and snapshot are attached to each execution |
| Execution | Valid status, findings, diagnostics and timestamps persisted |
| Audit | Authorization and execution lifecycle events correlated |
| Portal | Dashboard, Catalog, Details and Execution Monitor display real authorized data |
| Local deployment | Docker Compose starts from documented configuration |

### 4.2 MVP acceptance scenarios

1. Backend user discovers Code Review, Security and Python API agents.
2. Frontend user discovers shared agents but not the Backend-private Python API Agent.
3. Backend invokes Code Review Agent on a prepared Python sample containing a fictitious secret.
4. The agent returns `SEC-001` with severity and location; the execution is persisted.
5. The developer corrects the sample and repeats the review; the relevant finding disappears.
6. A permitted optional standard is changed; a new execution uses the updated approved rule without changing agent code.
7. A mandatory rule cannot be disabled by configuration or prompt.
8. Frontend attempts Python API Agent invocation and receives a denial before runtime launch.
9. Security Agent and Python API Agent execute independently for authorized Backend context.
10. Portal displays the actual agent list, execution records, statuses and findings.

## 5. Test Strategy

### 5.1 Test levels

| Level | Tool / Method | Scope |
|---|---|---|
| Unit | pytest, Vitest | Domain rules, SDK contracts, UI components |
| Architecture | import-linter | Forbidden dependencies |
| Contract | Pydantic/JSON Schema, OpenAPI tests | Agent, API and MCP compatibility |
| Integration | pytest + PostgreSQL test database | Persistence, Policy Engine, execution |
| Agent evaluation | Golden fixtures | Findings and false positives on known samples |
| UI integration | React Testing Library / Playwright | Portal navigation and authorization |
| End-to-end | Copilot manual test + API verification | Developer-to-agent path |
| Security | Negative tests and configuration review | Access, secrets, network, isolation limitations |
| Deployment | Docker Compose smoke tests | Clean install and restart |

### 5.2 Golden fixtures

Use only fictitious or explicitly authorized samples:

| Fixture | Purpose | Expected outcome |
|---|---|---|
| `sample_bad.py` | Hardcoded fictitious API key | SEC-001 finding |
| `sample_fixed.py` | Corrected configuration | No SEC-001 finding |
| `architecture_violation/` | Forbidden package dependency | ARCH-001 finding |
| `fastapi_valid/` | Conforming FastAPI fixture | No enabled Python API findings |
| `fastapi_invalid/` | Known convention violation | Python API finding |
| `security_bad/` | Gitleaks/Semgrep test fixture | Expected security findings |

A scanner failure must be reported as a diagnostic/failure, not as zero findings.

## 6. Detailed Task Specifications

### W6-01 — End-to-end integration tests

**Owner:** QA  
**Priority:** P0

- Execute a full path from Platform API through authorization, standards, agent runtime and persistence.
- Verify the same execution via MCP and portal APIs.
- Re-run critical Week 1–5 regression tests.
- Produce a machine-readable test report (JUnit XML or JSON) and a human-readable summary.

**Acceptance:** All critical E2E scenarios pass, with evidence linked to test IDs and execution IDs.

### W6-02 — MCP and Copilot validation

**Owner:** AI Developer  
**Priority:** P0

- Verify tool discovery in the installed VS Code/Copilot configuration.
- Invoke `list_agents` and `invoke_agent` using the approved local MCP setup.
- Confirm MCP calls Platform API rather than executing agent code directly.
- Capture version/configuration details and sanitized logs.

**Acceptance:** Copilot displays actual findings returned by the independent agent; no MCP protocol errors occur.

### W6-03 — Shared and specialized agent access

**Owner:** QA  
**Priority:** P0

- Verify enterprise/shared/private visibility.
- Verify discover and execute grants independently.
- Attempt unauthorized access by direct API call, MCP invocation and portal URL.
- Verify denied requests never launch the agent.

**Acceptance:** Every unauthorized scenario is blocked and audited; no cross-team metadata or results are disclosed.

### W6-04 — Standards resolution

**Owner:** QA  
**Priority:** P0

- Verify rule selection by agent/team/environment.
- Verify mandatory rule precedence and optional rule changes.
- Verify each execution stores the standards snapshot, source revision and digest.
- Verify prior execution snapshots remain unchanged after standards updates.

**Acceptance:** Rules are reproducible and mandatory controls cannot be bypassed by prompts or team configuration.

### W6-05 — Execution and audit persistence

**Owner:** QA  
**Priority:** P0

- Validate execution states, attempts, results and diagnostics.
- Restart API/PostgreSQL and verify persisted records.
- Validate correlation IDs and allow/deny audit events.
- Confirm logs and audit records do not contain raw secrets.

**Acceptance:** All persisted execution and audit data remains queryable within the authorized scope after restart.

### W6-06 — Security configuration review

**Owner:** Architect / DevOps  
**Priority:** P0

- Review Docker Compose port exposure, container users, volumes and network boundaries.
- Verify PostgreSQL is not publicly exposed.
- Verify `.env` and secrets are excluded from version control.
- Confirm subprocess agents are trusted/approved and receive minimal environment variables.
- Review API input validation, authorization, error handling and portal output escaping.
- Document residual risks and production blockers.

**Acceptance:** No unresolved critical security finding for the approved local demo scope; all residual limitations documented.

### W6-07 — Docker Compose deployment validation

**Owner:** DevOps  
**Priority:** P0

- Test a clean checkout and configuration using `.env.example`.
- Build and start services with Docker Compose.
- Run database migrations and seed approved demo data.
- Validate health/readiness, portal access and MCP connectivity.
- Test service restart and volume persistence.

**Acceptance:** A second developer can reproduce the deployment using only the documented instructions.

### W6-08 — Finalize technical documentation

**Owner:** Architect  
**Priority:** P1

Update:
- `product.md`, `architecture.md`, `build-plan.md`, `user-stories.md` as needed.
- `spec-week-01.md` through `spec-week-06.md` with any approved deviations.
- OpenAPI contracts, Agent SDK reference, manifest schema and standards guide.
- Local installation guide, troubleshooting, known limitations and rollback instructions.

**Acceptance:** Documentation matches the delivered implementation and explicitly distinguishes implemented features from target architecture.

### W6-09 — Prepare 15-minute demonstration

**Owner:** Team  
**Priority:** P0

- Prepare deterministic fixtures and a reset procedure.
- Rehearse Copilot prompts, API checks and portal navigation.
- Capture fallback API demonstration steps if Copilot is temporarily unavailable.
- Prepare a one-page outcome summary and known limitations.

**Acceptance:** The scenario can be repeated within 15 minutes using the approved local environment.

### W6-10 — MVP acceptance review

**Owner:** Product Owner  
**Priority:** P0

- Review completed deliverables, test results, security findings and demonstration.
- Compare outcomes against MVP acceptance criteria.
- Record open defects, deferred features and ownership.
- Make a documented Go / Conditional Go / No-Go decision for the **local demonstration**, not production deployment.

**Acceptance:** Decision, rationale, evidence references and follow-up actions are recorded.

## 7. Test Cases

| ID | Scenario | Expected Result |
|---|---|---|
| W6-T01 | Clean Docker Compose deployment | Services start and health checks pass |
| W6-T02 | PostgreSQL unavailable | Readiness returns 503; liveness remains independent |
| W6-T03 | MCP tool discovery | Copilot sees expected tools |
| W6-T04 | Backend agent discovery | Authorized shared and private agents listed |
| W6-T05 | Frontend agent discovery | Backend-private agent not listed |
| W6-T06 | Frontend invokes Python API Agent | 403; no agent process started |
| W6-T07 | Code Review Agent analyzes bad sample | Expected SEC-001 finding |
| W6-T08 | Code Review Agent analyzes fixed sample | SEC-001 finding absent |
| W6-T09 | Security Agent scans prepared fixture | Expected Gitleaks/Semgrep findings |
| W6-T10 | Python API Agent checks invalid fixture | Expected convention finding |
| W6-T11 | Optional rule updated | New execution reflects approved update |
| W6-T12 | Mandatory rule disabled | Execution rejected |
| W6-T13 | Agent timeout | `timed_out` persisted with diagnostic |
| W6-T14 | Agent malformed output | `failed` persisted with diagnostic |
| W6-T15 | Restart API | Previous executions retrievable |
| W6-T16 | Restart PostgreSQL container | Data persists |
| W6-T17 | Portal dashboard | Metrics match authorized persisted data |
| W6-T18 | Portal execution details | Correct findings, status and standards shown |
| W6-T19 | Unauthorized execution URL | No data disclosure |
| W6-T20 | Audit allow/deny events | Actor, team, environment and correlation recorded |
| W6-T21 | Inspect logs and audit for secrets | No raw secret or credential disclosure |
| W6-T22 | Agent registration without core code change | New approved metadata/agent available as designed |
| W6-T23 | Architecture import rules | No forbidden dependencies |
| W6-T24 | Portal UI regression | Navigation, filters and accessibility checks pass |
| W6-T25 | 15-minute demonstration | Complete scenario executed within timebox |

## 8. Security Review Checklist

### Identity and authorization
- [ ] Local demo identity is clearly marked non-production.
- [ ] API and MCP authorization decisions are enforced server-side.
- [ ] Direct URL and manipulated team/environment filters cannot bypass permissions.
- [ ] Agent requested permissions are distinct from approved effective permissions.

### Runtime and network
- [ ] Only approved local agent executables can run.
- [ ] Agent subprocesses have timeouts and bounded inputs/outputs.
- [ ] No privileged containers or unrestricted Docker socket mounts.
- [ ] PostgreSQL is on internal Docker networking.
- [ ] Exposed ports are bound to loopback unless explicitly approved.

### Data protection
- [ ] Test samples contain only fictitious/authorized data.
- [ ] No real secrets are committed, logged or returned in findings.
- [ ] Findings are escaped in the portal.
- [ ] Execution and audit records are filtered by team.
- [ ] Known limitations are documented before any shared deployment.

## 9. Deployment Verification

### 9.1 Example commands

```bash
docker compose config
docker compose build
docker compose up -d
docker compose ps
```

Run migrations using the project's documented command (for example, `alembic upgrade head` inside the API container). Then execute the automated test suite and smoke-test:

```bash
curl -f http://127.0.0.1:8000/health/live
curl -f http://127.0.0.1:8000/health/ready
```

Open the local portal on the configured port (proposed `http://127.0.0.1:3000`) and verify that agent and execution data are loaded through the Platform API.

### 9.2 Reproducibility evidence

Record:
- Git commit IDs of platform, SDK, agents, standards and portal.
- Container image tags/digests where available.
- Python/Node/Docker Compose versions.
- Applied Alembic revision.
- Test report and sanitized deployment logs.
- Known environment-specific configuration requirements.

## 10. Demonstration Script (15 Minutes)

| Time | Step | Evidence |
|---|---|---|
| 0:00–2:00 | Explain local architecture and services | Docker Compose and portal overview |
| 2:00–4:00 | Discover agents in Copilot as Backend | Shared and private agent catalog |
| 4:00–7:00 | Run Code Review on bad sample | Structured SEC-001 finding and execution ID |
| 7:00–9:00 | Correct code and rerun | Finding removed, new execution recorded |
| 9:00–11:00 | Demonstrate Frontend access denial | 403 and deny audit event |
| 11:00–13:00 | Demonstrate standards version/snapshot | Approved rule and execution reference |
| 13:00–15:00 | Show portal history and conclude | Execution Monitor, findings and status |

Security Agent and Python API Agent can be shown through prepared results or a short supplementary run if time permits. Do not misrepresent prerecorded or seeded results as live executions.

## 11. Implementation Sequence

| Day | Activities | Deliverable |
|---|---|---|
| Day 1 | Verify prerequisites, freeze scope and run baseline regression | Defect list and test baseline |
| Day 2 | E2E tests for MCP, agents, governance and standards | Functional test report |
| Day 3 | Persistence, audit, portal and security validation | Integration/security evidence |
| Day 4 | Clean deployment, documentation, defect fixes and demo rehearsal | Release candidate |
| Day 5 | Final regression, 15-minute demo and acceptance review | Signed-off MVP decision |

Prioritize P0 defects that block the end-to-end path. Defer new feature requests to the post-MVP backlog.

## 12. Deliverables

| Artifact | Description |
|---|---|
| MVP release candidate | Versioned platform, SDK, agents and portal |
| Docker Compose configuration | Reproducible local deployment |
| Database migration history | Applied schema and revision |
| Automated test report | Unit, integration, contract, E2E and regression results |
| Security review report | Findings, mitigations and residual risks |
| Execution and audit evidence | Correlated records for demo scenarios |
| Updated technical documentation | Architecture, API, SDK, setup and limitations |
| Demo script and fixtures | Repeatable 15-minute walkthrough |
| Acceptance report | Go/Conditional Go/No-Go decision and follow-ups |
| Post-MVP backlog | Deferred features and defects |

## 13. Acceptance Criteria

The MVP is accepted for the **local demonstration scope** only if:

1. GitHub Copilot invokes an independent agent through MCP and Platform API.
2. The platform supports three registered independent agents with the agreed shared/private visibility.
3. Unauthorized team access is denied before execution.
4. Approved standards are resolved and associated with each execution.
5. Findings, statuses and audit events are persisted and retrievable.
6. The read-only React portal displays real authorized data.
7. The local deployment is reproducible from documentation.
8. Critical tests pass and no unresolved critical security issue remains within the approved demo scope.
9. All known limitations and deferred capabilities are documented.
10. The Product Owner records an acceptance decision.

## 14. Go / No-Go Decision Model

| Decision | Conditions |
|---|---|
| **Go (local MVP)** | All P0 acceptance criteria pass; no critical unresolved security issue; documentation and demo complete |
| **Conditional Go** | Only noncritical issues remain, with approved mitigations, owners and deadlines; no unauthorized data exposure |
| **No-Go** | Copilot/MCP path fails, authorization bypass exists, data isolation fails, critical security issue remains, or deployment is not reproducible |

A **Go for local MVP does not authorize production use**. Production requires real IAM, stronger runtime isolation, secrets management, approved SI integration, operational monitoring and production security review.

## 15. Definition of Done

Week 6 is complete when:

- [ ] All W6-01 through W6-10 tasks have documented outcomes.
- [ ] Tests W6-T01 through W6-T25 have results and evidence.
- [ ] All critical regressions are fixed or result in No-Go.
- [ ] Security review is completed and residual risks are recorded.
- [ ] Docker Compose deployment is reproducible by another developer.
- [ ] MCP/Copilot invocation, multi-team governance and agent findings work end to end.
- [ ] Portal displays real execution data with correct access restrictions.
- [ ] Technical documentation reflects the delivered implementation.
- [ ] The 15-minute demonstration is rehearsed and executed.
- [ ] The Product Owner signs off the local MVP decision.

## 16. Risks and Decisions

- **Identity:** Demo identity fixtures are not suitable for shared or production access.
- **Runtime:** Local subprocess execution is limited to trusted agents; it is not a sandbox for untrusted code.
- **Durability:** Persisted records do not imply crash-safe distributed scheduling or exactly-once execution.
- **Security tools:** Scanner findings depend on pinned rulesets and approved fixtures; no guarantee of comprehensive vulnerability detection.
- **Copilot:** MCP availability depends on the deployed VS Code/Copilot configuration and enterprise policy.
- **Scope:** Human approvals, workflows, advanced FinOps and SI connectors remain outside this six-week release.
- **Evidence:** Do not declare acceptance solely from a successful scripted demo; automated and negative security tests are mandatory.

## Final Recommendation

**Treat Week 6 as an evidence-driven release gate, not a feature-development sprint.** The MVP succeeds when a second developer can reproduce the local deployment and demonstrate the full governed Copilot-to-agent flow, while the team can prove access restrictions, standards application, persisted results and auditability. Any production rollout must be planned as a separate hardening phase.
