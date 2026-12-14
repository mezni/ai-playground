# ArchFlow — Non-Functional Requirements

**Version:** 1.0  
**Date:** 2026-12-09  
**Status:** Draft  
**Source:** [`product.md`](./product.md) v1.2 (PRD §8), [`functional-requirements.md`](./functional-requirements.md)

---

## 1. Purpose and Conventions

This document elaborates the non-functional requirements in PRD §8 into measurable targets and verification methods. Functional behavior is specified in `functional-requirements.md`; it is referenced, not repeated.

Each requirement has an ID (`NFR-<CATEGORY>-NNN`), a priority, a measurable target, and a verification method.

### Verification methods

| Code | Method |
|---|---|
| **T** | Automated test (unit, integration, property, or contract) |
| **L** | Load or performance test with a defined profile |
| **S** | Security scan, review, or penetration test |
| **M** | Runtime monitoring, metrics, or alert rules |
| **R** | Manual review, audit, or checklist |
| **X** | External verification (provider SLA, third-party audit) |

### Baseline load profile

Unless a requirement states otherwise, performance targets are verified with:

- 50 concurrent authenticated users across 200 projects (MVP scale: one owner per project).
- Projects containing up to 50 artifacts and up to 100 versions per artifact.
- A p95 measurement over a 10-minute steady-state run, excluding external AI provider time.

Targets are initial engineering goals, not contractual service levels. They are re-baselined when real usage data is available.

**Priority:** `Must` requirements gate the MVP; `Should` requirements are planned but may be deferred with a recorded decision.

---

## 2. Performance

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-PERF-001** | API responsiveness for non-AI requests | p95 < 500 ms, p99 < 1 s at baseline load | L | Must |
| **NFR-PERF-002** | Dashboard time to interactive | p95 < 2 s on desktop broadband (LCP < 2 s) | L, M | Must |
| **NFR-PERF-003** | Project workspace navigation (cached metadata) | p95 < 1 s to render the shell with artifact list | L | Must |
| **NFR-PERF-004** | Artifact list and version history queries | p95 < 300 ms for 100 versions | L | Must |
| **NFR-PERF-005** | PRD generation, end to end | p95 ≤ 60 s | L, M | Must |
| **NFR-PERF-006** | Diagram generation, end to end | p95 ≤ 30 s | L, M | Must |
| **NFR-PERF-007** | Server-side diagram export | p95 ≤ 5 s per diagram | L, M | Must |
| **NFR-PERF-008** | Generation status freshness | Status change visible to the client within 2 s (2 s polling interval) | T, M | Must |
| **NFR-PERF-009** | Job enqueue latency | Job accepted and visible as `queued` within 1 s of the request | L | Must |
| **NFR-PERF-010** | Queue wait under configured concurrency | Jobs beyond the per-user concurrency limit remain `queued` and start in FIFO order | T, M | Should |
| **NFR-PERF-011** | Input size enforcement | Requests over the configured token limit are rejected before enqueue (initially 20,000 tokens) | T | Must |
| **NFR-PERF-012** | Export determinism | Identical version + renderer version produces byte-identical SVG for repeated exports | T | Should |
| **NFR-PERF-013** | Memory and response size | Artifact list and history responses remain under 1 MB and are paginated (max 100 items) | T, L | Must |

## 3. Security

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-SEC-001** | Transport security | TLS 1.2+ for all traffic; HTTP redirects to HTTPS | S, M | Must |
| **NFR-SEC-002** | Password storage | Modern adaptive hashing (Argon2id or bcrypt) with per-user salt; never log passwords | T, S | Must |
| **NFR-SEC-003** | Token handling | Short-lived access tokens, rotating refresh tokens, revocation on logout and password change | T, S | Must |
| **NFR-SEC-004** | Authentication rate limiting | Limit failed logins per account and per IP; lockout or backoff after repeated failures | T, M | Must |
| **NFR-SEC-005** | Authorization | Server-side ownership checks on every project-scoped endpoint; foreign resources return 404 | T, S | Must |
| **NFR-SEC-006** | Input validation | Allowlist validation and output encoding; reject malformed payloads with 400 | T, S | Must |
| **NFR-SEC-007** | Prompt injection resistance | Untrusted input is delimited, output is schema/template-constrained, and generated content is never executed as instructions or tools | S, T | Must |
| **NFR-SEC-008** | LLM data handling | Only the minimum required project content is sent to the provider; provider retention/training settings are documented and configured | S, X | Must |
| **NFR-SEC-009** | Secret management | Provider credentials and signing keys loaded from a secret store or environment, never committed or returned by the API | S | Must |
| **NFR-SEC-010** | Security headers | CSP, HSTS, `X-Content-Type-Options`, and frame-ancestors configured; no inline script in production | S, T | Must |
| **NFR-SEC-011** | Audit logging | Authentication, generation, approval, proposal, export, and deletion events logged with actor, action, resource, and timestamp; retained 90 days | T, R | Must |
| **NFR-SEC-012** | Audit log integrity | Append-only; application users cannot modify or delete entries | S | Must |
| **NFR-SEC-013** | Account deletion | Deletion is confirmed, re-authenticated, audited, and removes all owned data | T | Must |
| **NFR-SEC-014** | Dependency and image scanning | Automated vulnerability scan in CI; high/critical findings block release | S | Must |
| **NFR-SEC-015** | Rate limiting and quotas | Generation endpoints enforce per-user quotas (initially 50 jobs/day) and return 429 with `Retry-After` | T, M | Must |
| **NFR-SEC-016** | CORS and CSRF | Explicit CORS allowlist; state-changing requests require CSRF protection or a non-cookie token scheme | S, T | Must |
| **NFR-SEC-017** | Log hygiene | No tokens, passwords, secrets, or full prompts containing sensitive data in logs | R, S | Must |
| **NFR-SEC-018** | Data isolation | Queries are scoped by owner at the data layer, not only in application filters | T, R | Must |

## 4. Reliability, Integrity, and Durability

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-REL-001** | Immutable version history | Versions cannot be updated or deleted except by account deletion; enforced by constraints/tests | T | Must |
| **NFR-REL-002** | Traceability completeness | 100% of generated versions have at least one source reference or an explicit "manual" marker | T, M | Must |
| **NFR-REL-003** | Zero silent loss | No level of regeneration, retry, or failure discards a user edit; enforced as a property test | T | Must |
| **NFR-REL-004** | Job idempotency | Duplicate submissions with the same idempotency key create exactly one job | T | Must |
| **NFR-REL-005** | Bounded retries | Transient provider failures retry with backoff up to a configured limit; non-transient failures do not retry | T, M | Must |
| **NFR-REL-006** | Failure isolation | A failed, timed-out, or cancelled job leaves no partial version or proposal | T | Must |
| **NFR-REL-007** | Worker crash recovery | Jobs interrupted by a worker crash are re-queued or failed per policy; no job is silently lost | T, M | Must |
| **NFR-REL-008** | Transactional writes | Accepting a proposal, approving a version, and advancing a current pointer occur in one transaction | T | Must |
| **NFR-REL-009** | Optimistic concurrency | Conflicting saves return 409 with the current version; no lost update | T | Must |
| **NFR-REL-010** | Data integrity | Foreign keys, uniqueness, and check constraints enforce ownership, approval, and source-reference integrity | T | Must |
| **NFR-REL-011** | Service availability | Proposed: 99.5% monthly availability for the API, excluding planned maintenance | M | Should |
| **NFR-REL-012** | Backup and recovery | Proposed: RPO ≤ 24 h, RTO ≤ 4 h; restore is rehearsed before launch | R | Should |
| **NFR-REL-013** | Graceful degradation | If the AI provider is unavailable, generation fails cleanly with a readable error; all read, edit, and export paths remain functional | T, M | Must |
| **NFR-REL-014** | Clock and ordering | Server timestamps are UTC and monotonic per artifact version sequence | T | Must |

## 5. Scalability and Capacity

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-SCALE-001** | Stateless API tier | API instances hold no session state and scale horizontally | R, L | Must |
| **NFR-SCALE-002** | Independent worker scaling | Generation workers scale independently of the API | L | Must |
| **NFR-SCALE-003** | Queue-backed generation | All generation is queued; no in-process long-running work | T | Must |
| **NFR-SCALE-004** | MVP data capacity | Support the baseline profile (200 projects, 50 artifacts each, 100 versions each) with the stated latency targets | L | Must |
| **NFR-SCALE-005** | Growth headroom | 10× baseline data with no architectural change; only indexing/tuning | R, L | Should |
| **NFR-SCALE-006** | Query efficiency | List and history endpoints use indexed queries; no unbounded scans | R, L | Must |
| **NFR-SCALE-007** | Provider abstraction | Business logic depends on an internal interface, not a provider SDK type | R | Must |
| **NFR-SCALE-008** | Pagination everywhere | All collection endpoints are paginated with stable ordering | T | Must |

## 6. Maintainability and Delivery

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-MAINT-001** | Architecture boundaries | Domain logic isolated from transport, persistence, and provider SDKs (Clean/hexagonal boundaries) | R | Must |
| **NFR-MAINT-002** | Type safety | Frontend compiles under strict TypeScript; no untyped API payloads at boundaries | T | Must |
| **NFR-MAINT-003** | Automated tests | Domain and application logic covered by unit tests; critical flows by integration/E2E tests | T, R | Must |
| **NFR-MAINT-004** | Coverage floor | ≥ 80% line coverage for domain/application layers; coverage may not decrease per change | T | Should |
| **NFR-MAINT-005** | API contract | OpenAPI 3 document generated and validated in CI; breaking changes require versioning | T | Must |
| **NFR-MAINT-006** | Database migrations | Forward-only, versioned, reviewable, and reversible or documented as irreversible | R | Must |
| **NFR-MAINT-007** | Structured logging | JSON logs with correlation ID, user ID (when authenticated), and job ID | T, R | Must |
| **NFR-MAINT-008** | CI/CD gates | Lint, typecheck, tests, and security scan required before merge/deploy | R | Must |
| **NFR-MAINT-009** | Dependency and toolchain pinning | Mermaid renderer, runtime, and database versions pinned; upgrades are deliberate | R | Must |
| **NFR-MAINT-010** | Documentation | Architecture decisions and public API behavior documented alongside code | R | Should |

## 7. Accessibility and Usability

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-A11Y-001** | Accessibility conformance | WCAG 2.1 AA across the workspace | R, T | Must |
| **NFR-A11Y-002** | Keyboard operation | All interactive flows (navigation, forms, approval, comparison) operable by keyboard | T, R | Must |
| **NFR-A11Y-003** | Color contrast | Text contrast ≥ 4.5:1; large text ≥ 3:1; status never conveyed by color alone | R | Must |
| **NFR-A11Y-004** | Screen reader semantics | Landmarks, labels, and live-region announcements for async job status and errors | R, T | Must |
| **NFR-A11Y-005** | Diagram accessibility | Every rendered diagram exposes a text description or equivalent table | R | Must |
| **NFR-A11Y-006** | Focus management | Visible focus indicators; focus trapped in modals and restored on close | T, R | Must |
| **NFR-A11Y-007** | Viewport support | Minimum 1280×720; usable at 1024 px width; no horizontal scroll on core flows | R | Must |
| **NFR-A11Y-008** | Error communication | Errors are announced, associated with fields, and actionable; no dead ends | R, T | Must |
| **NFR-A11Y-009** | Reduced motion | Respect `prefers-reduced-motion` for non-essential animation | R | Should |

## 8. Observability and Analytics

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-OBS-001** | Correlation IDs | Every request, job, and LLM call carries a correlation ID propagated across services | T | Must |
| **NFR-OBS-002** | Job metrics | Track job count, duration, success/failure rate, queue wait, tokens, and cost per project | M | Must |
| **NFR-OBS-003** | API metrics | Track request rate, error rate, and latency percentiles per endpoint | M | Must |
| **NFR-OBS-004** | Provider metrics | Track provider latency, error rate, and timeout count | M | Must |
| **NFR-OBS-005** | Product events | Emit events sufficient to compute PRD §10 metrics (creation, approval, generation, proposal, export) | T, M | Must |
| **NFR-OBS-006** | Alerting | Alerts for error-rate spikes, job failure rate above threshold, provider latency, and queue backlog | M | Must |
| **NFR-OBS-007** | Log retention | Application logs retained 30 days; audit logs retained 90 days | R | Must |
| **NFR-OBS-008** | Dashboard | Operator observability dashboard for health, generation throughput, cost, and quota consumption (distinct from the excluded purpose-built admin UI, PRD §9.8) | R | Should |
| **NFR-OBS-009** | Privacy in telemetry | Analytics events contain no document content or personal data beyond identifiers | R, S | Must |

## 9. Compatibility and Operability

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| **NFR-COMP-001** | Browser support | Current and previous major versions of Chrome, Firefox, Safari, and Edge | R | Must |
| **NFR-COMP-002** | Time zones and locale | UTC storage; user-facing dates localized; no timezone-dependent logic | T | Must |
| **NFR-COMP-003** | Database version | Pinned supported PostgreSQL major version; extensions documented | R | Must |
| **NFR-COMP-004** | Configuration | All environment-dependent values are externalized; production requires no code changes | R | Must |
| **NFR-COMP-005** | Health endpoints | Liveness and readiness endpoints for API and workers | T, M | Must |
| **NFR-COMP-006** | Graceful shutdown | In-flight requests complete or fail cleanly; workers release jobs safely | T | Must |

---

## 10. Verification Matrix

| Category | Requirements | Primary methods | Evidence |
|---|---|---|---|
| Performance | NFR-PERF-001…013 | Load tests, telemetry | Load reports, dashboards |
| Security | NFR-SEC-001…018 | Scans, tests, review | Scan reports, pentest summary |
| Reliability | NFR-REL-001…014 | Property/integration tests, drills | Test reports, restore rehearsal |
| Scalability | NFR-SCALE-001…008 | Load tests, review | Capacity report |
| Maintainability | NFR-MAINT-001…010 | CI, review | Pipeline config, API spec |
| Accessibility | NFR-A11Y-001…009 | Automated + manual audit | Audit checklist, a11y scan |
| Observability | NFR-OBS-001…009 | Telemetry, alert tests | Dashboard and alert config |
| Compatibility | NFR-COMP-001…006 | Cross-browser tests | Test matrix results |

## 11. Open Items

1. Confirm availability (NFR-REL-011) and backup targets (NFR-REL-012); these are proposed, not yet product decisions.
2. Confirm the exact browser support matrix and minimum OS versions.
3. Define the LLM provider's data-retention and training terms; mirror them in NFR-SEC-008.
4. Set the daily quota reset boundary (fixed UTC vs. rolling window) to align with FR-038.
5. Choose concrete load-test tooling and publish the profile used for NFR-PERF measurements.
6. Decide whether application logs and audit logs require external archival beyond 30/90 days.
