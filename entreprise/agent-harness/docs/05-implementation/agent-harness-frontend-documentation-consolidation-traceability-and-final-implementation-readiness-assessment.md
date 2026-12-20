# DOC-149 — Agent Harness Frontend Documentation Consolidation, Traceability Matrix & Final Implementation Readiness Assessment

**Document ID:** DOC-149  
**Category:** Frontend Architecture Governance  
**Status:** Proposed — Baseline consolidation  
**Priority:** P0  
**Scope:** Agent Harness Frontend MVP  
**Related documents:** DOC-121 through DOC-148, where applicable

---

## 1. Purpose

The Agent Harness frontend has accumulated a substantial set of architecture, UX, security, implementation, operational, and quality specifications.

The purpose of this document is to establish a consolidated frontend documentation baseline before implementation begins.

It will:

1. Inventory the frontend documentation.
2. Define the authoritative source for each architectural concern.
3. Identify dependencies between documents.
4. Establish traceability from product capabilities to implementation and tests.
5. Identify duplicated, conflicting, or incomplete specifications.
6. Confirm MVP scope and deferred capabilities.
7. Establish frontend implementation readiness criteria.
8. Define the controlled process for changes during implementation.

This document does not replace detailed specifications. It defines how they work together.

## 2. Documentation governance principles

The frontend documentation must follow these principles.

### 2.1 Single source of truth

Each architectural concern must have one authoritative document.

Other documents may reference that specification but must not independently redefine it.

For example:

- DOC-124 is authoritative for frontend security.
- DOC-132 is authoritative for frontend API contracts and data models.
- DOC-148 is authoritative for frontend design tokens and shared UI components.
- DOC-147 is authoritative for the application shell and navigation.

### 2.2 Requirements traceability

Every important frontend requirement must be traceable to:

1. A product or platform capability.
2. A frontend specification.
3. An implementation backlog item.
4. One or more tests.
5. An acceptance criterion.

### 2.3 Backend contract alignment

The frontend is a client of the Agent Harness platform APIs.

It must not independently define:

- Execution lifecycle semantics.
- Authorization decisions.
- Tenant ownership.
- Approval validity.
- Policy evaluation.
- Cost calculations.
- Agent execution behavior.

The backend remains authoritative for these concerns.

### 2.4 Controlled evolution

When implementation exposes a missing requirement or architectural problem:

1. Record the issue.
2. Identify affected documents.
3. Determine whether an existing decision must change.
4. Update the authoritative document.
5. Update dependent specifications.
6. Record the decision and rationale.
7. Update implementation and tests.

Do not silently introduce architectural changes through individual components.

---

## 3. Frontend documentation inventory

The following inventory establishes the known documentation baseline.

The repository must be checked against this register before final approval. Document numbers with unavailable or incomplete titles must not be assigned invented names.

### 3.1 Architecture and UX foundation

| Document | Subject | Authority |
|---|---|---|
| DOC-121 | Frontend UX/UI design system and application shell | UX foundation |
| DOC-122 | Frontend implementation roadmap and delivery plan | Delivery sequencing |
| DOC-123 | Frontend API integration and backend contracts | API integration |
| DOC-124 | Frontend security and secure coding standards | Frontend security |
| DOC-125 | Frontend testing strategy and quality engineering | Testing |
| DOC-126 | Frontend performance, accessibility and browser compatibility | Quality and compatibility |
| DOC-127 | Frontend architecture governance and coding standards | Engineering governance |
| DOC-128 | Frontend implementation backlog, epics and user stories | Frontend backlog |
| DOC-129 | Frontend MVP screen inventory and user journeys | Screen scope |
| DOC-130 | Frontend wireframes and interaction specifications | UX interactions |
| DOC-131 | Frontend component architecture and React implementation blueprint | React architecture |
| DOC-132 | Frontend API contract and TypeScript data models | API and data contracts |
| DOC-133 | Frontend authentication, authorization and multi-tenant context | Identity and tenant context |

### 3.2 Feature specifications

| Document | Subject | Authority |
|---|---|---|
| DOC-134 | Dashboard, agent and workflow management | Agent/workflow screens |
| DOC-135 | Execution console, trace explorer and human approval | Execution and approval UX |
| DOC-137 | Evaluation, continuous improvement and FinOps | Advanced evaluation and cost UX |
| DOC-138 | Knowledge, artifact and configuration release management | Advanced resource management UX |

### 3.3 Integration, operations and implementation

| Document | Subject | Authority |
|---|---|---|
| DOC-141 | Backend API readiness matrix and dependency register | API readiness |
| DOC-142 | Frontend release, deployment and environment configuration | Deployment |
| DOC-143 | Frontend production operations and incident response | Operations |
| DOC-144 | Frontend MVP architecture review and implementation readiness | Architecture review |
| DOC-145 | Frontend project initialization and engineering toolchain | Toolchain |
| DOC-146 | Frontend initialization checklist and bootstrap commit | Bootstrap execution |
| DOC-147 | Frontend application shell and navigation implementation | Shell implementation |
| DOC-148 | Design tokens, theme architecture and shared UI components | Design system implementation |

**Register note:** DOC-136, DOC-139, and DOC-140 are not assigned titles in this consolidated inventory. Their existence, status, and relevance must be verified against the repository's actual documentation files. Do not create duplicate documents solely to fill numbering gaps.

## 4. Documentation authority matrix

The following matrix identifies the authoritative source for each concern.

| Concern | Authoritative document | Supporting documents |
|---|---|---|
| Product-facing frontend scope | DOC-128 | DOC-129, DOC-144 |
| Screen inventory | DOC-129 | DOC-130 |
| Wireframes and interactions | DOC-130 | DOC-134, DOC-135 |
| UX and design direction | DOC-121 | DOC-130, DOC-148 |
| React architecture | DOC-131 | DOC-127, DOC-145 |
| Coding conventions | DOC-127 | DOC-131 |
| API contracts and TypeScript models | DOC-132 | DOC-123, DOC-141 |
| API integration | DOC-123 | DOC-132 |
| Authentication and tenancy | DOC-133 | DOC-124 |
| Security | DOC-124 | DOC-133, DOC-135 |
| Testing | DOC-125 | DOC-126, DOC-127 |
| Performance and accessibility | DOC-126 | DOC-148 |
| Agent and workflow screens | DOC-134 | DOC-129, DOC-130 |
| Execution and approval screens | DOC-135 | DOC-133, DOC-124 |
| Evaluation and FinOps screens | DOC-137 | DOC-132, DOC-141 |
| Knowledge and artifact screens | DOC-138 | DOC-124, DOC-132 |
| Backend API readiness | DOC-141 | DOC-123, DOC-132 |
| Deployment | DOC-142 | DOC-124, DOC-145 |
| Production operations | DOC-143 | DOC-142 |
| Frontend initialization | DOC-145 | DOC-146 |
| Bootstrap execution | DOC-146 | DOC-145 |
| Application shell | DOC-147 | DOC-121, DOC-129 |
| Design tokens and shared UI | DOC-148 | DOC-121, DOC-130 |

Where documents overlap, the authority matrix takes precedence unless a formally approved architecture decision changes it.

## 5. Consolidated frontend MVP scope

The frontend MVP must provide a usable interface for defining, managing, executing, and governing agents and workflows.

### 5.1 P0 capabilities

| Capability | MVP requirement |
|---|---|
| Application shell | Navigation, header, tenant and environment context |
| Authentication | Secure login, logout, session handling |
| Authorization | Permission-aware navigation and actions |
| Dashboard | Basic platform operational overview |
| Agent management | Catalogue, create, edit, inspect, validate and publish |
| Workflow management | Catalogue, create, edit, validate and publish |
| Workflow designer | Visual workflow composition and inspection |
| Execution console | Submit, list, inspect and monitor executions |
| Execution events | Real-time updates through SSE |
| Trace explorer | Execution timeline, spans and structured evidence |
| Human approval | Approval inbox, details, decision and status |
| Error handling | Consistent loading, error and recovery behavior |
| Audit visibility | Show authorized audit information where supported |
| Design system | Shared tokens and reusable components |
| Security | Tenant isolation, secure sessions and backend-enforced permissions |

### 5.2 P1 capabilities

These capabilities may follow the initial MVP depending on backend readiness:

- Advanced dashboard analytics.
- Advanced execution filtering.
- Detailed trace analytics.
- Expanded audit exploration.
- Advanced workflow visualization.
- Advanced administration.
- More extensive reporting.

### 5.3 P2 capabilities

The following modules are not required to launch the initial MVP:

- Evaluation Center.
- Continuous Improvement Center.
- Advanced FinOps.
- Knowledge Management.
- Artifact Management.
- Configuration Release Management.
- Advanced governance analytics.
- Advanced adaptive optimization.

Their architecture and specifications should remain available for later implementation.

### 5.4 MVP exclusions

The frontend MVP must not attempt to implement:

- Agent execution inside the browser.
- Direct browser connections to LLM providers.
- Direct browser connections to enterprise connectors.
- Backend authorization logic.
- Policy enforcement as a frontend-only feature.
- Autonomous production configuration changes.
- Uncontrolled workflow execution from the visual designer.
- Autonomous approval or merge of protected operations.

The frontend initiates and presents operations. The backend and execution infrastructure enforce and perform them.

## 6. Consolidated architecture baseline

### 6.1 Technology decisions

| Area | Approved baseline |
|---|---|
| Language | TypeScript |
| UI framework | React |
| Build tool | Vite |
| Package manager | pnpm |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Icons | Lucide |
| Routing | React Router |
| Server state | TanStack Query |
| Client state | Zustand, selectively |
| Forms | React Hook Form |
| Validation | Zod |
| Tables | TanStack Table |
| Workflow diagrams | React Flow |
| Charts | Recharts |
| Unit/component tests | Vitest and React Testing Library |
| API mocking | MSW |
| E2E tests | Playwright |
| Accessibility testing | axe-core or equivalent |

### 6.2 State ownership

The following rules must be applied consistently.

| State type | Owner |
|---|---|
| Remote API data | TanStack Query |
| Authentication session | Approved authentication/BFF integration |
| Tenant and environment context | Application-level state |
| Temporary UI state | React state |
| Cross-feature UI state | Zustand only when justified |
| Form state | React Hook Form |
| Validation schemas | Zod |
| Workflow draft editing | Feature-local state with controlled persistence |
| Execution event stream | Feature service and query reconciliation |
| Durable execution state | Backend |

Do not duplicate server data in Zustand without a documented reason.

### 6.3 Application communication

The frontend communicates with the platform through approved APIs.

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]
    FE --> ROUTER[Application Router]
    ROUTER --> FEATURES[Feature Modules]

    FEATURES --> QUERY[TanStack Query]
    FEATURES --> API[Shared API Client]

    API --> BFF[BFF or API Gateway]
    BFF --> CP[FastAPI Control Plane]

    CP --> AUTH[Identity and Authorization]
    CP --> SERVICES[Platform APIs]

    SERVICES --> DB[(Platform Data)]
    SERVICES --> EXEC[Execution Infrastructure]

    EXEC --> EVENTS[SSE Event API]
    EVENTS --> API
```

The frontend must not bypass the control plane to access execution workers, databases, brokers, LLM providers, or enterprise connectors.

## 7. Frontend requirements traceability matrix

This matrix connects major capabilities to specifications and verification.

| Requirement ID | Capability | Specification | Verification |
|---|---|---|---|
| FE-001 | Application shell | DOC-147 | Shell component tests and E2E |
| FE-002 | Navigation | DOC-129, DOC-147 | Route and permission tests |
| FE-003 | Authentication | DOC-133 | Authentication E2E |
| FE-004 | Tenant isolation | DOC-133, DOC-124 | Tenant isolation tests |
| FE-005 | API integration | DOC-123, DOC-132 | API contract tests |
| FE-006 | Dashboard | DOC-134 | Component and integration tests |
| FE-007 | Agent management | DOC-134 | Agent lifecycle E2E |
| FE-008 | Workflow management | DOC-134 | Workflow lifecycle E2E |
| FE-009 | Workflow designer | DOC-134 | Designer interaction tests |
| FE-010 | Execution submission | DOC-135 | Execution submission E2E |
| FE-011 | Execution monitoring | DOC-135 | SSE and reconciliation tests |
| FE-012 | Trace exploration | DOC-135 | Trace rendering tests |
| FE-013 | Human approval | DOC-135 | Approval security and E2E tests |
| FE-014 | Secure frontend behavior | DOC-124 | Security tests |
| FE-015 | Accessibility | DOC-126, DOC-148 | Accessibility tests |
| FE-016 | Performance | DOC-126 | Performance tests |
| FE-017 | Frontend testing | DOC-125 | CI quality gates |
| FE-018 | Deployment | DOC-142 | Deployment validation |
| FE-019 | Production operations | DOC-143 | Operational readiness tests |
| FE-020 | Design system | DOC-148 | Component and visual tests |

These identifiers provide a consolidated traceability scheme. Existing requirement IDs in detailed documents remain valid and must not be overwritten without an explicit mapping.

## 8. Critical end-to-end journey traceability

### 8.1 Create and publish an agent

| Step | Frontend capability | Backend dependency | Test |
|---|---|---|---|
| 1 | Open agent catalogue | Agent list API | Catalogue load |
| 2 | Start agent creation | Agent draft API | Create draft |
| 3 | Complete definition | Agent validation API | Schema validation |
| 4 | Save changes | Agent update API | Persistence |
| 5 | Validate agent | Validation service | Validation result |
| 6 | Publish version | Publication API | Immutable version |

Acceptance criteria:

- User cannot publish without the required permission.
- Validation errors are actionable.
- Published versions are immutable.
- Failed requests preserve recoverable user input.
- Duplicate publication requests are handled safely.

### 8.2 Create and publish a workflow

| Step | Frontend capability | Backend dependency | Test |
|---|---|---|---|
| 1 | Open workflow catalogue | Workflow list API | Catalogue load |
| 2 | Create workflow | Workflow draft API | Create draft |
| 3 | Add and configure nodes | Workflow schema API | Designer tests |
| 4 | Validate workflow | Workflow validation API | Validation |
| 5 | Save workflow | Workflow update API | Persistence |
| 6 | Publish workflow | Publication API | Immutable version |

Acceptance criteria:

- Workflow editing does not execute nodes.
- Invalid transitions and missing configuration are identified.
- Published versions cannot be modified in place.
- Referenced agent versions are explicit or follow a documented version policy.

### 8.3 Execute and monitor a workflow

| Step | Frontend capability | Backend dependency | Test |
|---|---|---|---|
| 1 | Select workflow version | Workflow API | Version selection |
| 2 | Enter execution input | Input schema API | Input validation |
| 3 | Submit execution | Execution API | Submission |
| 4 | Display execution ID | Execution response | Confirmation |
| 5 | Receive execution events | SSE API | Streaming |
| 6 | Reconcile execution state | Execution status API | Recovery |
| 7 | Inspect trace | Trace API | Trace detail |

Acceptance criteria:

- Execution uses the selected workflow version.
- Submission uses an idempotency key where required.
- Timeout does not automatically imply failure.
- Reconnection reconciles missing events.
- The UI never claims execution succeeded without authoritative backend evidence.

### 8.4 Review a human approval

| Step | Frontend capability | Backend dependency | Test |
|---|---|---|---|
| 1 | Open approval inbox | Approval list API | Inbox load |
| 2 | Inspect approval | Approval detail API | Detail load |
| 3 | Review operation | Evidence and resource APIs | Detail integrity |
| 4 | Approve or reject | Decision API | Decision submission |
| 5 | Refresh approval state | Approval API | State reconciliation |

Acceptance criteria:

- Approval is bound to the exact operation and resource version.
- The backend validates the approver's current permissions.
- Expired or stale approvals cannot be accepted.
- The frontend does not execute the approved operation.
- An approval decision does not imply successful downstream execution.

## 9. Backend API readiness requirements

Frontend implementation depends on stable API contracts.

The following capabilities are mandatory for the P0 journeys.

| API domain | Required capability | Priority |
|---|---|---|
| Authentication | Session and identity context | P0 |
| Tenant | Tenant discovery and selection | P0 |
| Authorization | Permission context and backend enforcement | P0 |
| Agents | CRUD, validation, versioning, publication | P0 |
| Workflows | CRUD, validation, versioning, publication | P0 |
| Executions | Submission, list, detail, cancellation | P0 |
| Execution events | SSE, replay or reconciliation | P0 |
| Traces | Trace and span retrieval | P0 |
| Approvals | Inbox, details, decision and state | P0 |
| Audit | Authorized audit information | P1 |
| Evaluation | Evaluation runs and reports | P2 |
| FinOps | Usage, allocation and budgets | P2 |
| Knowledge | Source and ingestion management | P2 |
| Artifacts | Catalogue, details and downloads | P2 |

### 9.1 API contract requirements

Before a frontend feature is implemented, its API must define:

- Endpoint and HTTP method.
- Request schema.
- Response schema.
- Error schema.
- Authentication requirements.
- Authorization requirements.
- Tenant scope.
- Pagination and filtering behavior.
- Idempotency requirements.
- Concurrency behavior.
- Event behavior, where applicable.

OpenAPI is the source of truth for HTTP API contracts.

Generated TypeScript types should be used where practical.

### 9.2 API readiness status

Use the following status model:

- **Ready:** Contract is defined, reviewed, implemented, and testable.
- **Contract Ready:** Contract is approved, implementation remains incomplete.
- **Blocked:** Required contract or dependency is missing.
- **Deferred:** Not required for the current release.
- **At Risk:** Contract exists but has unresolved compatibility or security concerns.

Do not begin feature integration against undocumented assumptions.

## 10. Cross-cutting security validation

The following controls are release blockers.

| Control | Required evidence |
|---|---|
| Authentication | Verified secure session flow |
| Authorization | Backend enforcement and negative tests |
| Tenant isolation | Cross-tenant access tests |
| Session security | Secure cookie/session configuration |
| CSRF | Appropriate protection for cookie-based mutations |
| XSS | Safe rendering and security tests |
| API errors | Sensitive details are not exposed |
| Secrets | No credentials embedded in frontend assets |
| Execution actions | Idempotency and unknown-outcome handling |
| Approvals | Resource and operation binding |
| Trace access | Backend-enforced access to sensitive telemetry |
| File access | Authorized artifact retrieval |
| Audit | Appropriate records for sensitive actions |

Frontend permission checks are presentation controls only. They never replace backend authorization.

## 11. Cross-cutting quality validation

### 11.1 Testing

The initial quality strategy must include:

- Unit tests.
- Component tests.
- API integration tests.
- Contract tests.
- End-to-end tests.
- Accessibility tests.
- Security tests.
- Performance tests.

### 11.2 Performance

The proposed performance targets in DOC-126 should be used as initial engineering goals, not contractual guarantees.

Validate:

- Core Web Vitals.
- Initial application load.
- Route-level bundle sizes.
- Large data table behavior.
- Workflow designer responsiveness.
- SSE event processing.
- Trace explorer performance.

### 11.3 Accessibility

WCAG 2.2 AA is the target.

Critical journeys must be tested with keyboard navigation and appropriate screen-reader behavior.

### 11.4 Browser compatibility

Use the browser support matrix defined in DOC-126.

Avoid introducing browser-specific features without compatibility testing or appropriate fallback behavior.

## 12. Documentation gaps and risks

The following items must be reviewed before implementation approval.

| ID | Potential gap | Required action | Priority |
|---|---|---|---|
| GAP-001 | DOC-136, DOC-139 and DOC-140 register entries | Verify repository inventory | P1 |
| GAP-002 | Backend API implementation readiness | Confirm against DOC-141 | P0 |
| GAP-003 | Authentication/BFF decision | Confirm final deployment model | P0 |
| GAP-004 | Canonical backend enums | Define and generate shared types | P0 |
| GAP-005 | SSE replay and reconciliation contract | Validate API behavior | P0 |
| GAP-006 | Approval operation binding | Validate backend contract and tests | P0 |
| GAP-007 | Audit API scope | Confirm minimum MVP requirements | P1 |
| GAP-008 | Visual regression tooling | Confirm implementation timing | P1 |
| GAP-009 | Dark theme scope | Keep deferred unless approved | P2 |
| GAP-010 | Advanced feature dependencies | Keep outside MVP critical path | P2 |

A gap is not considered closed merely because a document mentions the topic. It must have an owner, decision, and verifiable evidence.

## 13. Implementation readiness gates

### Gate 1 — Documentation baseline

Required:

- Frontend document inventory verified.
- Authority matrix accepted.
- MVP scope agreed.
- No unresolved conflicting architectural decisions.
- Requirement traceability established.

### Gate 2 — Toolchain readiness

Required:

- Node.js LTS version pinned.
- pnpm version pinned.
- Vite project initialized.
- TypeScript strict mode enabled.
- Tailwind and shadcn/ui integrated.
- ESLint and Prettier configured.
- Vitest configured.
- Playwright configured.
- CI checks operational.

### Gate 3 — Backend integration readiness

Required:

- Authentication contract available.
- Tenant context contract available.
- Agent API contract available.
- Workflow API contract available.
- Execution API contract available.
- SSE or reconciliation contract available.
- Trace API contract available.
- Approval API contract available.
- API error model defined.

### Gate 4 — Security readiness

Required:

- Authentication architecture approved.
- Authorization model documented.
- Tenant isolation strategy validated.
- Session and CSRF behavior defined.
- Sensitive data handling defined.
- Security tests planned.

### Gate 5 — UX and design readiness

Required:

- Screen inventory approved.
- Wireframes approved.
- Application shell specified.
- Design tokens established.
- Shared component inventory established.
- Accessibility standards defined.

### Gate 6 — Delivery readiness

Required:

- P0 backlog prioritized.
- Dependencies identified.
- Acceptance criteria defined.
- CI quality gates configured.
- Deployment environments available.
- Operational ownership assigned.

## 14. Recommended implementation sequence

The recommended delivery sequence is:

| Phase | Scope | Main documents |
|---|---|---|
| 1 | Frontend bootstrap | DOC-145, DOC-146 |
| 2 | Design system and shell | DOC-147, DOC-148 |
| 3 | Authentication and tenant context | DOC-133 |
| 4 | API client and contracts | DOC-123, DOC-132 |
| 5 | Dashboard and agent management | DOC-134 |
| 6 | Workflow management and designer | DOC-134 |
| 7 | Execution console and SSE | DOC-135 |
| 8 | Trace explorer | DOC-135 |
| 9 | Human approval | DOC-135 |
| 10 | Security and quality hardening | DOC-124, DOC-125, DOC-126 |
| 11 | Deployment and operations | DOC-142, DOC-143 |

Phases may overlap where dependencies allow, but security, API contract, and tenant isolation requirements must not be postponed until the end.

## 15. Definition of Ready for a frontend story

A story is ready for implementation when:

- [ ] Its business purpose is clear.
- [ ] It belongs to the approved MVP scope or has explicit approval.
- [ ] The relevant screen and interaction are specified.
- [ ] The API contract is available or a clearly isolated mock contract is approved.
- [ ] Authorization requirements are understood.
- [ ] Tenant and environment behavior are defined.
- [ ] Loading, empty, and error states are defined.
- [ ] Acceptance criteria are testable.
- [ ] Dependencies are identified.
- [ ] Security and accessibility impacts are considered.

## 16. Definition of Done for a frontend story

A story is complete when:

- [ ] Implementation follows the approved architecture.
- [ ] TypeScript strict checks pass.
- [ ] Linting and formatting checks pass.
- [ ] Relevant unit and component tests pass.
- [ ] Relevant integration or E2E tests pass.
- [ ] Accessibility requirements are validated.
- [ ] Error and recovery behavior is implemented.
- [ ] Backend authorization remains authoritative.
- [ ] No secrets or sensitive data are exposed.
- [ ] Documentation is updated.
- [ ] Code review is approved.
- [ ] Changes are committed with an appropriate Git message.

## 17. Architecture change management

Any change to the approved baseline must be classified.

### 17.1 Minor change

Examples:

- Adjusting spacing.
- Refining a label.
- Adding a reusable component variant.

Record in the relevant document or implementation notes.

### 17.2 Significant change

Examples:

- Replacing the state management approach.
- Changing authentication integration.
- Changing the API communication architecture.
- Introducing a new UI framework.
- Changing tenant context ownership.

Requires an Architecture Decision Record (ADR).

### 17.3 Security-sensitive change

Examples:

- Changing token or session handling.
- Changing authorization behavior.
- Changing approval semantics.
- Changing sensitive trace access.
- Changing file download behavior.

Requires security review and appropriate negative tests before approval.

### 17.4 ADR format

Each significant decision should include:

- Decision ID.
- Context.
- Problem.
- Options considered.
- Decision.
- Rationale.
- Consequences.
- Security implications.
- Related documents.
- Status.

## 18. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| API contracts change during implementation | Rework | OpenAPI-first integration and contract tests |
| Frontend duplicates backend rules | Security inconsistency | Keep backend authoritative |
| Excessive MVP scope | Delivery delays | Enforce P0/P1/P2 boundaries |
| Shared components become business-specific | Tight coupling | Enforce component dependency rules |
| Tenant context leaks through cached data | Data exposure | Reset or isolate caches and streams on tenant changes |
| SSE events are lost | Incorrect execution display | Reconnect and reconcile with backend state |
| Unknown mutation outcomes are retried blindly | Duplicate side effects | Idempotency and operation reconciliation |
| Documentation becomes stale | Architecture drift | Change-control and review process |
| Accessibility is postponed | Expensive remediation | Include accessibility in acceptance criteria |
| Feature modules introduce inconsistent UI | Poor usability | Enforce shared tokens and components |

## 19. Final implementation readiness assessment

The frontend architecture has a substantial specification baseline.

However, documentation completeness alone does not prove implementation readiness.

The project should be considered ready to start frontend foundation work once the following conditions are met:

1. DOC-145 and DOC-146 are used to initialize and validate the frontend toolchain.
2. DOC-147 and DOC-148 provide the shell and design-system implementation baseline.
3. DOC-133 defines the authentication and tenant integration behavior.
4. DOC-123 and DOC-132 provide stable API integration and data contracts.
5. DOC-141 confirms the backend dependencies for P0 journeys.
6. DOC-124 and DOC-125 provide security and testing gates.
7. The P0 scope is accepted and deferred capabilities are excluded from the initial delivery.

### Readiness status

| Area | Assessment |
|---|---|
| UX and screen specifications | Documented |
| React architecture | Documented |
| Toolchain | Specified |
| Design system | Specified |
| Application shell | Specified |
| Security standards | Documented |
| API contract strategy | Documented |
| Feature specifications | Documented |
| Testing strategy | Documented |
| Deployment strategy | Documented |
| Backend API implementation | Requires verification |
| Authentication integration | Requires implementation and validation |
| End-to-end MVP journeys | Require implementation and testing |

**Overall assessment:** The frontend documentation baseline is sufficiently defined to begin controlled implementation. Production readiness remains unproven until the implementation gates and end-to-end acceptance criteria are satisfied.

## 20. Final architecture decision

The Agent Harness frontend will be implemented using the consolidated architecture and authority model established in this document.

The delivery strategy will prioritize:

1. Foundation and engineering toolchain.
2. Design system and application shell.
3. Authentication and tenant isolation.
4. API integration.
5. Agent and workflow management.
6. Execution monitoring and trace exploration.
7. Human approval.
8. Security, quality, deployment, and operational validation.

Advanced evaluation, continuous improvement, FinOps, knowledge, artifact, and release-management capabilities remain outside the initial MVP delivery scope.

The frontend must remain a secure presentation and interaction layer over the Agent Harness platform APIs. It must never become an alternative execution engine or security enforcement boundary.

**Decision:** Adopt DOC-149 as the consolidated frontend documentation governance and implementation readiness baseline. Start implementation only through the defined readiness gates and maintain traceability from requirements through tests and production acceptance.
