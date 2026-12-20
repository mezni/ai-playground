# Agent Harness Frontend Testing Strategy & Quality Engineering Implementation

**Document ID:** DOC-124  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Quality Engineering

---

# 1. Purpose

This document establishes the frontend testing strategy for Agent Harness.

The objective is to ensure that the frontend is:

- Functionally correct.
- Secure.
- Accessible.
- Reliable under failure conditions.
- Consistent with backend API contracts.
- Compatible with supported browsers.
- Maintainable as the platform evolves.
- Ready for enterprise production environments.

Testing must be integrated into the development lifecycle rather than treated as a final validation activity.

# 2. Testing Principles

The frontend testing strategy follows these principles:

1. Test behavior, not implementation details.
2. Automate repeatable validation.
3. Test security boundaries explicitly.
4. Validate API contracts independently.
5. Test failure and recovery scenarios.
6. Prioritize critical user journeys.
7. Maintain deterministic tests.
8. Avoid dependencies on live external services.
9. Keep test execution fast enough for regular development.
10. Require automated quality gates before merging and releasing.

# 3. Testing Architecture

```mermaid
flowchart TD
    A[Developer Changes] --> B[Static Analysis]
    B --> C[Unit Tests]
    C --> D[Component Tests]
    D --> E[API Contract Tests]
    E --> F[Integration Tests]
    F --> G[E2E Tests]
    G --> H[Accessibility Tests]
    H --> I[Security Tests]
    I --> J[Build and Bundle Validation]
    J --> K[Release Quality Gate]
    K --> L[Deployment]

    M[Visual Regression] --> K
    N[Performance Tests] --> K
```

The testing pipeline should execute progressively:

- Fast checks on every local change.
- Comprehensive checks on pull requests.
- Environment-level tests before release.
- Production smoke tests after deployment.

# 4. Testing Technology Stack

| Area | Technology |
|---|---|
| Unit testing | Vitest |
| Component testing | React Testing Library |
| DOM environment | jsdom |
| E2E testing | Playwright |
| API mocking | MSW |
| Schema validation | Zod |
| Accessibility testing | axe-core |
| Visual regression | Playwright screenshots |
| Static analysis | ESLint |
| Type checking | TypeScript |
| Dependency scanning | npm audit / SCA |
| Security testing | OWASP ZAP |
| Performance testing | Lighthouse |
| Coverage | Vitest coverage |
| CI/CD | Existing platform pipeline |

Use the tooling consistently across frontend packages.

# 5. Testing Pyramid

The testing strategy follows a testing pyramid.

```mermaid
flowchart TD
    A["E2E Tests<br/>Critical user journeys"] 
    B["Integration Tests<br/>API and module behavior"]
    C["Component Tests<br/>UI behavior and interactions"]
    D["Unit Tests<br/>Pure logic and utilities"]

    A --> B
    B --> C
    C --> D
```

## 5.1 Unit tests

Test:

- Utility functions.
- Validation schemas.
- Permission calculations.
- Formatting functions.
- State transitions.
- Data transformation.
- Error normalization.
- URL validation.
- Tenant context logic.

Unit tests must be fast and deterministic.

## 5.2 Component tests

Test:

- Form behavior.
- Dialogs.
- Tables.
- Filters.
- Navigation.
- Permission-aware actions.
- Loading states.
- Empty states.
- Error states.
- Confirmation workflows.

Use React Testing Library to test components from the user's perspective.

## 5.3 Integration tests

Test interactions between frontend modules and API boundaries.

Examples:

- Agent management and agent APIs.
- Workflow designer and workflow APIs.
- Execution console and execution APIs.
- Approval inbox and approval APIs.
- FinOps dashboard and cost APIs.
- Configuration management and release APIs.

Use MSW to simulate backend responses without requiring live backend services.

## 5.4 End-to-end tests

Test complete user journeys in a browser.

Use Playwright.

E2E testing should focus on business-critical flows rather than every possible UI variation.

# 6. Frontend Test Project Structure

Recommended structure:

```text
frontend/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── agents/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── __tests__/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   └── integrations/
│   └── test/
│       ├── setup.ts
│       ├── mocks/
│       ├── fixtures/
│       ├── factories/
│       └── helpers/
│
├── tests/
│   ├── e2e/
│   │   ├── authentication/
│   │   ├── agents/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   ├── security/
│   │   └── administration/
│   ├── visual/
│   └── accessibility/
│
├── playwright.config.ts
├── vitest.config.ts
└── package.json
```

Feature-level tests should be colocated with the feature they validate.

Cross-module user journeys should live in the central E2E test directory.

# 7. Unit Testing Standards

Unit tests should cover business-critical frontend logic.

Example:

```typescript
import { describe, expect, it } from "vitest";
import { canPublishAgent } from "./permissions";

describe("canPublishAgent", () => {
  it("allows authorized users", () => {
    expect(
      canPublishAgent(["agent:publish"])
    ).toBe(true);
  });

  it("denies users without permission", () => {
    expect(
      canPublishAgent(["agent:read"])
    ).toBe(false);
  });
});
```

Required practices:

- Test normal behavior.
- Test boundary values.
- Test invalid inputs.
- Test error conditions.
- Avoid testing private implementation details.
- Avoid excessive mocking of the code under test.

# 8. Component Testing Standards

Component tests must validate user-visible behavior.

Example:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";

import { AgentSearch } from "./AgentSearch";

describe("AgentSearch", () => {
  it("allows searching for an agent", async () => {
    const user = userEvent.setup();

    render(<AgentSearch onSearch={() => {}} />);

    await user.type(
      screen.getByRole("textbox", { name: /search agents/i }),
      "developer"
    );

    expect(
      screen.getByDisplayValue("developer")
    ).toBeInTheDocument();
  });
});
```

Validate:

- Accessible labels.
- Keyboard interaction.
- User input.
- Validation feedback.
- Loading behavior.
- Error behavior.
- Disabled and enabled states.
- Dialog and confirmation behavior.

# 9. API Contract Testing

The frontend must remain aligned with backend API contracts.

Use OpenAPI as the authoritative API contract.

Recommended workflow:

1. Backend publishes OpenAPI specification.
2. Frontend generates TypeScript types.
3. Frontend implements API adapters.
4. Contract validation runs in CI.
5. Integration tests validate actual request and response behavior.

Test:

- Request schemas.
- Response schemas.
- Required fields.
- Nullable fields.
- Pagination.
- Error responses.
- Authentication behavior.
- Authorization failures.
- API version compatibility.

Do not maintain independent, manually duplicated API definitions where generated contracts can be used.

# 10. API Mocking Strategy

Use MSW for frontend integration and component tests.

Mock scenarios must include:

- Successful response.
- Empty response.
- Validation failure.
- Unauthorized response.
- Forbidden response.
- Not found.
- Conflict.
- Rate limit.
- Server error.
- Network failure.
- Timeout.
- Partial response where applicable.

Mocks must reflect real API contracts.

Mocks must not silently invent behavior unsupported by the backend.

# 11. End-to-End Testing

## 11.1 Authentication

Validate:

- Login.
- Logout.
- Session expiration.
- Protected route access.
- Unauthorized access.
- Tenant switching.

## 11.2 Agent management

Validate:

- Create agent.
- Edit draft.
- Validate configuration.
- Publish version.
- View version history.
- Compare versions.
- Reject invalid configuration.

## 11.3 Workflow management

Validate:

- Create workflow.
- Add nodes.
- Connect nodes.
- Configure node properties.
- Validate workflow.
- Save draft.
- Publish version.

## 11.4 Execution management

Validate:

- Submit execution.
- Display execution status.
- Display execution timeline.
- View trace.
- Cancel eligible execution.
- Recover status after browser refresh.
- Handle an unknown submission outcome.

## 11.5 Human approval

Validate:

- Display pending approvals.
- Open approval details.
- Review evidence.
- Approve.
- Reject.
- Handle expired approval.
- Handle stale operation version.
- Prevent duplicate approval submission.

## 11.6 Administration

Validate:

- Tenant administration.
- User and role management.
- Integration management.
- Policy administration.
- Audit history.
- Privileged operations.

# 12. Critical Execution Recovery Tests

Agent Harness supports long-running asynchronous workflows.

The frontend must not assume that browser state represents execution state.

Test these scenarios:

1. User submits an execution.
2. Backend accepts the execution.
3. Browser loses network connectivity.
4. Submission response is not received.
5. User reconnects.
6. Frontend reconciles the operation using its idempotency key or operation reference.
7. Existing execution is displayed rather than submitting a duplicate.

Also test:

- Browser refresh during execution.
- Browser closure and reopening.
- SSE disconnection.
- SSE reconnection.
- Event sequence gaps.
- Delayed status updates.
- Cancellation while execution is active.
- Backend service unavailable.

The backend remains authoritative for execution state.

# 13. Real-Time Event Testing

Test Server-Sent Events (SSE) behavior.

Scenarios:

- Successful connection.
- Authentication failure.
- Connection closure.
- Reconnection.
- Duplicate event.
- Out-of-order event.
- Missing sequence.
- Invalid event payload.
- Tenant mismatch.
- Execution completion.
- Execution failure.

The frontend must reconcile current state after detecting event gaps.

Do not assume every event will be delivered exactly once.

# 14. Accessibility Testing

Target WCAG 2.2 AA.

Automated and manual accessibility testing must cover:

- Keyboard navigation.
- Focus management.
- Screen reader labels.
- Color contrast.
- Form labels.
- Error announcements.
- Dialog focus trapping.
- Table semantics.
- Responsive behavior.
- Workflow designer keyboard accessibility.

Use axe-core for automated checks.

Automated accessibility tests do not replace manual assistive-technology testing.

# 15. Visual Regression Testing

Visual regression tests should protect shared design-system components and critical screens.

Recommended targets:

- Application shell.
- Dashboard.
- Agent catalogue.
- Workflow designer.
- Execution details.
- Trace explorer.
- Approval inbox.
- FinOps dashboard.
- Administration screens.

Capture screenshots under controlled conditions:

- Fixed viewport.
- Stable test data.
- Predictable fonts.
- Disabled or controlled animations.
- Consistent theme.

Review visual differences before accepting baseline changes.

Do not automatically approve all screenshot changes.

# 16. Security Testing

Frontend security tests must cover DOC-123 requirements.

Test:

- XSS payload rendering.
- Malicious Markdown.
- Unsafe URL schemes.
- Open redirects.
- CSRF protection.
- Tenant isolation.
- Unauthorized UI operations.
- Session expiry.
- Sensitive data exposure.
- File upload and preview behavior.
- Dependency vulnerabilities.
- CSP violations.

Backend authorization tests must independently verify that hidden or disabled frontend controls cannot be bypassed through direct API requests.

# 17. Performance Testing

Measure frontend performance for critical pages.

Metrics:

- Largest Contentful Paint (LCP).
- Interaction to Next Paint (INP).
- Cumulative Layout Shift (CLS).
- JavaScript bundle size.
- API response time.
- Rendering performance.
- Workflow designer responsiveness.
- Large table performance.

Use Lighthouse and browser performance tooling.

Suggested initial targets:

| Metric | Proposed target |
|---|---:|
| LCP | ≤ 2.5 seconds |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| Initial compressed JS | ≤ 250 KB |
| Route-level JS | ≤ 150 KB |

These are initial engineering targets, not contractual SLOs. Validate them against the actual application, browser support matrix, and deployment environment.

# 18. Test Data Management

Test data must be deterministic and isolated.

Use:

- Data factories.
- Fixtures.
- Seed scripts.
- Dedicated test tenants.
- Synthetic users.
- Synthetic agents.
- Synthetic workflows.
- Mocked integrations.

Never use production secrets or unrestricted production business data in automated tests.

Production-derived evaluation data must be sanitized and authorized before use.

Test cases should include multiple tenants to verify isolation.

# 19. Test Environment Strategy

| Environment | Purpose |
|---|---|
| Local | Developer feedback |
| CI | Automated validation |
| Test | Integration and E2E |
| Staging | Release validation |
| Production | Smoke and synthetic monitoring |

Environment requirements:

- Isolated test identities.
- Controlled test integrations.
- No uncontrolled external side effects.
- Reproducible test data.
- Secure test credentials.
- Separate tenant contexts.

Production tests must be read-only or use explicitly approved synthetic resources.

# 20. CI Quality Gates

## 20.1 Pull request gates

Every pull request must pass:

1. TypeScript compilation.
2. ESLint.
3. Unit tests.
4. Component tests.
5. Coverage checks.
6. API contract validation.
7. Production build.
8. Dependency vulnerability scan.
9. Secret scanning.
10. Critical accessibility tests.

## 20.2 Release gates

Before release:

- Full E2E suite.
- Critical security tests.
- Accessibility validation.
- Visual regression review.
- Performance validation.
- Browser compatibility tests.
- API compatibility verification.
- Production build verification.
- Release artifact integrity checks.

Critical security failures must block release.

# 21. Coverage Strategy

Coverage is a diagnostic indicator, not proof of quality.

Suggested initial targets:

| Test category | Target |
|---|---:|
| Overall unit test coverage | ≥ 80% |
| Critical domain logic | ≥ 90% |
| Security-sensitive logic | ≥ 95% |
| Component tests | Based on risk |
| Critical user journeys | 100% of defined journeys |

Coverage should be measured using meaningful branches and behavior, not only executed lines.

# 22. Browser Compatibility

Define and test the supported browser matrix.

Initial recommendation:

- Latest stable Chrome.
- Latest stable Edge.
- Latest stable Firefox.
- Latest stable Safari.

Validate:

- Authentication redirects.
- Cookie behavior.
- SSE behavior.
- File upload and download.
- Keyboard interaction.
- Workflow designer.
- Responsive layouts.

The supported matrix must be finalized according to enterprise customer requirements.

# 23. Test Reporting

CI should publish:

- Test results.
- Coverage reports.
- E2E execution reports.
- Accessibility findings.
- Visual regression results.
- Security scan results.
- Dependency scan results.
- Build metrics.

Failed tests must include enough information to reproduce the issue.

Avoid including credentials, tokens, or sensitive business data in test reports.

# 24. Quality Engineering Requirements

| ID | Requirement |
|---|---|
| FE-QE-001 | Establish Vitest unit testing |
| FE-QE-002 | Establish React Testing Library |
| FE-QE-003 | Establish Playwright E2E testing |
| FE-QE-004 | Establish MSW API mocking |
| FE-QE-005 | Validate OpenAPI contracts |
| FE-QE-006 | Test API error scenarios |
| FE-QE-007 | Test authentication flows |
| FE-QE-008 | Test tenant switching and isolation |
| FE-QE-009 | Test agent management |
| FE-QE-010 | Test workflow management |
| FE-QE-011 | Test execution lifecycle |
| FE-QE-012 | Test execution recovery |
| FE-QE-013 | Test SSE reconnection |
| FE-QE-014 | Test human approval |
| FE-QE-015 | Test platform administration |
| FE-QE-016 | Automate accessibility checks |
| FE-QE-017 | Establish visual regression testing |
| FE-QE-018 | Establish frontend security testing |
| FE-QE-019 | Establish performance monitoring |
| FE-QE-020 | Establish deterministic test data |
| FE-QE-021 | Establish isolated test environments |
| FE-QE-022 | Establish CI quality gates |
| FE-QE-023 | Establish coverage reporting |
| FE-QE-024 | Validate browser compatibility |
| FE-QE-025 | Protect sensitive test information |

# 25. Implementation Roadmap

| Phase | Scope | Deliverable |
|---|---|---|
| FE-QE-01 | Testing foundation | Vitest and RTL |
| FE-QE-02 | Test utilities | Fixtures, factories, setup |
| FE-QE-03 | API mocking | MSW |
| FE-QE-04 | Unit and component tests | Critical component coverage |
| FE-QE-05 | Contract tests | OpenAPI validation |
| FE-QE-06 | E2E foundation | Playwright |
| FE-QE-07 | Critical journeys | Auth, agents, workflows, executions |
| FE-QE-08 | Recovery tests | SSE and unknown outcomes |
| FE-QE-09 | Accessibility | Automated and manual checks |
| FE-QE-10 | Visual regression | Baseline and review workflow |
| FE-QE-11 | Security | XSS, CSRF, tenant isolation |
| FE-QE-12 | Performance | Lighthouse and browser metrics |
| FE-QE-13 | CI/CD | Quality gates |
| FE-QE-14 | Reporting | Consolidated test reporting |

# 26. Definition of Done

Frontend quality engineering is considered established when:

- Vitest is configured.
- React Testing Library is configured.
- Playwright is configured.
- MSW is configured.
- OpenAPI contract validation is automated.
- Critical features have unit and component tests.
- Critical user journeys have E2E coverage.
- Authentication and tenant isolation are tested.
- Execution recovery is tested.
- SSE behavior is tested.
- Accessibility checks are automated.
- Visual regression is operational.
- Security tests are included in CI.
- Performance targets are measured.
- Test data is isolated.
- Quality gates are enforced.
- Test reports are retained securely.

# 27. Architecture Decisions

1. **ADR-FE-QE-01:** Use Vitest as the frontend unit testing framework.
2. **ADR-FE-QE-02:** Use React Testing Library for component tests.
3. **ADR-FE-QE-03:** Use Playwright for browser-based E2E tests.
4. **ADR-FE-QE-04:** Use MSW for deterministic API mocking.
5. **ADR-FE-QE-05:** Use OpenAPI as the authoritative API contract.
6. **ADR-FE-QE-06:** Use axe-core for automated accessibility checks.
7. **ADR-FE-QE-07:** Use visual regression for critical interfaces.
8. **ADR-FE-QE-08:** Make security and critical user journeys mandatory release gates.

# 28. Final Architecture Decision

Agent Harness will adopt an automated, risk-based frontend quality engineering strategy.

Unit tests, component tests, API contract tests, integration tests, E2E tests, accessibility tests, security tests, and performance validation will be integrated into the development and release lifecycle.

The platform will prioritize critical business journeys and security boundaries over superficial code coverage.

**A frontend release must demonstrate functional correctness, security, accessibility, resilience, and API compatibility before production deployment.**
