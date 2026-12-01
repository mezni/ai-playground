# Assumptions and Open Questions

**Project:** llm-gateway  
**Stage:** 01 — Discovery  
**Step:** 03 — Requirements Elicitation & Analysis  
**Status:** Draft  
**Version:** 1.0

## 1. Purpose

Maintain a centralized record of unvalidated assumptions, unresolved decisions, and questions requiring investigation.

## 2. Assumptions

| ID | Assumption | Impact | Validation Method | Status |
|---|---|---|---|---|
| ASM-001 | Initial providers are OpenAI and Anthropic | Provider architecture | Provider integration review | Unvalidated |
| ASM-002 | The gateway exposes an OpenAI-compatible API | API architecture | Contract review | Unvalidated |
| ASM-003 | Organizations can contain multiple projects | Domain model | Product validation | Unvalidated |
| ASM-004 | Projects have independent API keys | Security model | Security review | Unvalidated |
| ASM-005 | Streaming is required | Gateway architecture | Use-case validation | Unvalidated |
| ASM-006 | Provider fallback is required | Routing architecture | Reliability review | Unvalidated |
| ASM-007 | Usage is attributed to projects and API keys | Usage architecture | Reporting requirements | Unvalidated |
| ASM-008 | Provider secrets require encryption at rest | Security architecture | Security review | Unvalidated |
| ASM-009 | The administration application is a separate frontend | Deployment architecture | Product architecture review | Unvalidated |
| ASM-010 | The platform requires RBAC | Authorization architecture | Stakeholder validation | Unvalidated |
| ASM-011 | Distributed rate limiting is required | Infrastructure architecture | Scalability analysis | Unvalidated |
| ASM-012 | PostgreSQL is a candidate for persistent storage | Persistence architecture | Data and workload analysis | Unvalidated |
| ASM-013 | Redis-compatible storage is a candidate for distributed coordination | Infrastructure architecture | Load and consistency analysis | Unvalidated |

## 3. Open Questions

### OQ-001: Tenancy Model

Should the platform initially support:
- Single organization.
- Multiple organizations.
- Both.

Impact: Domain model, authorization, persistence, and isolation.

### OQ-002: Authentication

Which authentication mechanism should protect the Admin API?

Candidates:
- Email and password.
- OAuth 2.0 / OpenID Connect.
- External identity provider.

Impact: Identity and access management.

### OQ-003: Authorization

Should authorization use:
- Fixed roles.
- Configurable roles.
- Role-based and resource-level permissions.

Impact: Authorization domain model.

### OQ-004: Routing Strategy

Which routing strategies are mandatory in the first release?

Candidates:
- Explicit provider selection.
- Model-based routing.
- Priority-based routing.
- Weighted routing.
- Cost-aware routing.
- Latency-aware routing.

Impact: Routing domain and application services.

### OQ-005: Fallback Policy

Which errors should trigger fallback?

Candidates:
- Connection failures.
- Provider timeouts.
- HTTP 429.
- HTTP 5xx.
- Provider-specific availability errors.

Impact: Reliability and routing.

### OQ-006: Rate Limiting

Which algorithm should be used?

Candidates:
- Fixed window.
- Sliding window.
- Token bucket.
- Leaky bucket.

Impact: Infrastructure and distributed coordination.

### OQ-007: Database

Which database should be selected?

Candidates:
- PostgreSQL.
- Other relational databases.

Impact: Persistence and operational architecture.

### OQ-008: Distributed Coordination

Is Redis required for:
- Rate limiting.
- Distributed concurrency control.
- Caching.
- Provider health state.

Impact: Infrastructure complexity.

### OQ-009: Deployment

Which deployment environments must be supported?

Candidates:
- Local Docker Compose.
- Single-server Docker.
- Kubernetes.

Impact: Deployment and operations.

### OQ-010: Performance

What are the expected:
- Requests per second.
- Concurrent requests.
- Number of organizations.
- Number of projects.
- Number of API keys.
- Monthly token consumption.

Impact: Capacity planning.

### OQ-011: Availability

What availability target is required?

Candidate: 99.9%.

Impact: Reliability and deployment architecture.

### OQ-012: Usage Accuracy

Should token usage be:
- Reported only when providers return usage.
- Estimated when usage is unavailable.
- Reconciled using provider billing information.

Impact: Usage and cost accounting.

### OQ-013: Budget Enforcement

Should budgets:
- Generate warnings.
- Block new requests.
- Support both behaviors.

Impact: Request authorization and usage management.

### OQ-014: Data Retention

How long should the platform retain:
- Request metadata.
- Usage records.
- Audit logs.
- Operational logs.
- Traces.

Impact: Storage, compliance, and cost.

### OQ-015: Data Privacy

Should the gateway store prompts and completions?

If yes:
- Which content?
- For how long?
- Who can access it?
- Can storage be disabled per project?

Impact: Privacy, security, and observability.

### OQ-016: Provider Pricing

How should provider pricing be updated?

Candidates:
- Manual administration.
- Versioned pricing catalog.
- Automated provider pricing synchronization.

Impact: Cost calculation accuracy.

## 4. Decision Tracking

Every resolved question must record:

| Field | Description |
|---|---|
| Question ID | Original OQ identifier |
| Decision | Selected solution |
| Reason | Why the decision was selected |
| Alternatives | Other options considered |
| Consequences | Technical and business impact |
| Owner | Decision owner |
| Date | Decision date |
| ADR | Related architecture decision record |

## 5. Definition of Done

- [ ] Assumptions documented.
- [ ] Open questions documented.
- [ ] Every item has a unique identifier.
- [ ] Architectural impact identified.
- [ ] Validation methods identified.
- [ ] Decision tracking established.
- [ ] No assumption is incorrectly presented as confirmed.
