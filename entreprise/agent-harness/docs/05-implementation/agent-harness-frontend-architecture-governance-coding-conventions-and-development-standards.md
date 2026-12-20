# Agent Harness Frontend Architecture Governance, Coding Conventions & Development Standards

**Document ID:** DOC-126  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Architecture Governance

---

# 1. Purpose

This document defines the frontend architecture governance model and development standards for Agent Harness.

The objectives are to:

- Establish a consistent frontend architecture.
- Prevent uncontrolled coupling between modules.
- Define clear component and feature boundaries.
- Standardize TypeScript and React development practices.
- Establish consistent API integration patterns.
- Control state management.
- Improve code readability and maintainability.
- Define dependency management rules.
- Establish code review and architectural governance.
- Prevent architectural degradation as the platform grows.

These standards apply to all frontend developers, contributors, and teams working on Agent Harness.

# 2. Architecture Principles

The frontend must follow these principles:

1. Feature-oriented architecture.
2. Separation of concerns.
3. Explicit module boundaries.
4. Composition over inheritance.
5. Strong typing.
6. Reusable components without premature abstraction.
7. Single responsibility.
8. API-driven integration.
9. Backend-authoritative business rules.
10. Minimal shared global state.
11. Dependency direction must be explicit.
12. Security and accessibility by default.
13. Testability as a design requirement.
14. Consistency over unnecessary technical diversity.

# 3. Frontend Technology Baseline

| Area | Technology |
|---|---|
| Language | TypeScript |
| Framework | React |
| Build tool | Vite |
| Styling | Tailwind CSS |
| UI primitives | shadcn/ui |
| Icons | Lucide |
| Routing | React Router |
| Server state | TanStack Query |
| Client state | Zustand |
| Forms | React Hook Form |
| Validation | Zod |
| Workflow diagrams | React Flow |
| Charts | Recharts |
| Tables | TanStack Table |
| Unit tests | Vitest |
| Component tests | React Testing Library |
| E2E tests | Playwright |
| API mocking | MSW |

Technology changes require an architecture review.

# 4. Recommended Project Structure

The frontend must use a feature-oriented structure.

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── router/
│   │   ├── providers/
│   │   ├── layouts/
│   │   └── bootstrap/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── common/
│   │   ├── forms/
│   │   ├── feedback/
│   │   └── navigation/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── agents/
│   │   ├── workflows/
│   │   ├── executions/
│   │   ├── approvals/
│   │   ├── observability/
│   │   ├── integrations/
│   │   ├── security/
│   │   ├── evaluations/
│   │   ├── finops/
│   │   ├── knowledge/
│   │   ├── artifacts/
│   │   ├── configuration/
│   │   └── administration/
│   │
│   ├── lib/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── permissions/
│   │   ├── errors/
│   │   ├── telemetry/
│   │   └── utils/
│   │
│   ├── hooks/
│   ├── types/
│   ├── config/
│   ├── styles/
│   └── test/
│
├── tests/
│   ├── e2e/
│   ├── visual/
│   └── accessibility/
│
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
└── playwright.config.ts
```

This is a logical structure. It should be introduced incrementally rather than creating empty directories for every future module.

# 5. Feature Module Structure

Each significant feature should own its implementation.

Example:

```text
features/
└── agents/
    ├── api/
    │   ├── agent-api.ts
    │   └── agent-queries.ts
    │
    ├── components/
    │   ├── AgentList.tsx
    │   ├── AgentCard.tsx
    │   ├── AgentForm.tsx
    │   └── AgentStatusBadge.tsx
    │
    ├── hooks/
    │   ├── useAgents.ts
    │   └── useAgent.ts
    │
    ├── schemas/
    │   └── agent-schema.ts
    │
    ├── pages/
    │   ├── AgentListPage.tsx
    │   ├── AgentDetailsPage.tsx
    │   └── AgentEditorPage.tsx
    │
    ├── types/
    │   └── agent.ts
    │
    ├── utils/
    ├── __tests__/
    └── index.ts
```

A feature should expose a deliberate public API through its `index.ts`.

Other features must not import arbitrary internal implementation files.

# 6. Module Dependency Rules

Use the following dependency direction:

```mermaid id="c2v5ak"
flowchart TD
    A[Application Layer] --> B[Feature Modules]
    B --> C[Shared Components]
    B --> D[Shared Libraries]
    B --> E[API Client]
    C --> D
    E --> D
```

Rules:

- Application routing may reference feature entry points.
- Features may use shared components and libraries.
- Shared components must not depend on business features.
- Shared libraries must not import feature modules.
- Feature modules must not create circular dependencies.
- Cross-feature communication must use defined public interfaces.

Avoid direct imports into another feature's internal folders.

Example of preferred import:

```typescript
import { AgentStatusBadge } from "@/features/agents";
```

Avoid:

```typescript
import { AgentStatusBadge } from "@/features/agents/components/internal/AgentStatusBadge";
```

# 7. TypeScript Standards

TypeScript must be used consistently.

## 7.1 Compiler configuration

Enable strict mode.

Recommended settings:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

Review compatibility with the selected Vite and TypeScript versions before applying the configuration.

## 7.2 Type definitions

Prefer explicit interfaces for stable object contracts.

Use type aliases for unions and compositions.

Example:

```typescript
export type AgentStatus =
  | "draft"
  | "published"
  | "archived";

export interface AgentSummary {
  id: string;
  name: string;
  description: string;
  status: AgentStatus;
  version: string;
}
```

## 7.3 Avoid

- Excessive `any`.
- Unnecessary type assertions.
- Non-null assertions without justification.
- Duplicate API response types.
- Implicitly typed public interfaces.
- Broad generic types that hide domain meaning.

Use `unknown` when the type is not known and validate it before use.

# 8. Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Components | PascalCase | `AgentCard.tsx` |
| Hooks | camelCase with use | `useAgents.ts` |
| Utilities | camelCase | `formatDuration.ts` |
| Types | PascalCase | `AgentSummary` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRIES` |
| Directories | kebab-case or consistent feature naming | `agent-details/` |
| API modules | domain-oriented kebab-case | `agent-api.ts` |
| Test files | descriptive suffix | `AgentCard.test.tsx` |

Use one consistent convention throughout the repository.

# 9. React Component Standards

Components must have clear responsibilities.

Prefer:

- Small components.
- Explicit props.
- Composition.
- Accessible HTML elements.
- Predictable state behavior.
- Reusable presentation components.

Avoid:

- Very large components.
- Business logic mixed into presentation.
- Direct API requests inside deeply nested components.
- Excessive prop drilling.
- Hidden side effects.
- Unnecessary global state.

Example:

```tsx
interface AgentCardProps {
  agent: AgentSummary;
  onOpen: (agentId: string) => void;
}

export function AgentCard({
  agent,
  onOpen,
}: AgentCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(agent.id)}
      className="text-left"
    >
      <span>{agent.name}</span>
      <span>{agent.status}</span>
    </button>
  );
}
```

For more complex interactions, use appropriately named buttons and semantic controls rather than making an entire card clickable by default.

# 10. Component Classification

Components must be classified according to responsibility.

## 10.1 UI components

Generic presentation components:

- Button.
- Input.
- Dialog.
- Table.
- Badge.
- Dropdown.
- Tooltip.

They must not contain platform-specific business logic.

## 10.2 Shared business components

Reusable platform-level components:

- Permission-aware action.
- Execution status indicator.
- Tenant selector.
- Resource version indicator.
- Policy decision summary.

These may understand shared platform concepts but must not own a feature's full lifecycle.

## 10.3 Feature components

Feature-specific components:

- Agent editor.
- Workflow node properties.
- Execution timeline.
- Approval details.
- Trace span viewer.

They belong inside their respective feature modules.

# 11. State Management Standards

State must be classified before selecting a storage mechanism.

| State category | Preferred approach |
|---|---|
| Server data | TanStack Query |
| Local component state | React useState |
| Complex local transitions | useReducer |
| Shared client state | Zustand |
| Form state | React Hook Form |
| URL navigation state | React Router |
| Transient interaction state | Component state |

## 11.1 Server state

TanStack Query owns:

- API data.
- Cache.
- Loading and error states.
- Refetching.
- Mutation lifecycle.
- Cache invalidation.

Do not duplicate the same server data in Zustand without a documented reason.

## 11.2 Global state

Zustand should be reserved for genuinely shared client state such as:

- Sidebar state.
- Active tenant context.
- Global UI preferences.
- Cross-feature transient interaction state.

Do not create a global store for every feature.

## 11.3 Sensitive state

Avoid persisting:

- Authentication tokens.
- Secrets.
- Sensitive prompts.
- Execution payloads.
- Private artifacts.

Tenant changes must isolate or clear tenant-specific state.

# 12. API Integration Standards

All backend communication must use the shared API client.

Features must not create independent `fetch` or Axios configurations.

Recommended structure:

```text
lib/api/
├── client.ts
├── errors.ts
├── interceptors.ts
├── request-context.ts
└── generated/
```

Feature APIs:

```text
features/agents/api/
├── agent-api.ts
└── agent-queries.ts
```

Rules:

- Use generated API types where available.
- Normalize API errors centrally.
- Propagate cancellation signals.
- Handle authentication centrally.
- Include correlation context.
- Apply tenant context safely.
- Use idempotency keys for eligible mutations.
- Respect ETags and concurrency controls.
- Never retry unknown mutation outcomes blindly.

The frontend must not bypass the API contract.

# 13. Forms and Validation

Use:

- React Hook Form.
- Zod.
- Backend schema validation.

Requirements:

- Centralized validation schemas where reuse is justified.
- Accessible error messages.
- Explicit required fields.
- Clear validation boundaries.
- Server error integration.
- Safe handling of unsaved changes.
- Protection against accidental duplicate submissions.

Complex configuration forms should separate:

- Data model.
- Validation schema.
- Form state.
- Submission adapter.
- Presentation components.

# 14. Styling Standards

Use Tailwind CSS and the approved design system.

Rules:

- Reuse design tokens.
- Avoid arbitrary one-off styling.
- Avoid duplicate component implementations.
- Keep responsive behavior explicit.
- Maintain theme consistency.
- Support accessible contrast.
- Avoid excessive CSS overrides.

Use shadcn/ui as a foundation for shared primitives, not as a reason to bypass the application's design system.

# 15. Error Handling Standards

Use centralized error normalization.

Features must support:

- Loading.
- Success.
- Empty.
- Validation error.
- Unauthorized.
- Forbidden.
- Not found.
- Conflict.
- Rate limited.
- Network failure.
- Timeout.
- Partial availability.

Use the standardized error contract from DOC-108 and DOC-122.

Do not expose backend stack traces or internal details.

# 16. Logging and Telemetry Standards

Use centralized telemetry utilities.

Requirements:

- Include correlation IDs where available.
- Capture actionable errors.
- Avoid sensitive payload logging.
- Redact credentials and tokens.
- Avoid unnecessary high-volume events.
- Keep tenant-sensitive telemetry isolated.
- Use structured event names.

Do not use `console.log` as a production observability strategy.

Development-only diagnostics must be removed or appropriately gated before production.

# 17. Testing Standards

Every feature must include tests proportionate to its risk and complexity.

Required categories:

- Unit tests.
- Component tests.
- API integration tests.
- E2E tests for critical journeys.
- Accessibility tests.
- Security tests for security-sensitive functionality.

Test files should be colocated where practical.

Critical platform journeys must have Playwright coverage.

See DOC-124 for the complete testing strategy.

# 18. Dependency Management

Dependencies must be controlled.

Rules:

- Use the repository's approved package manager.
- Commit the lockfile.
- Avoid duplicate libraries with overlapping responsibilities.
- Review security and maintenance status.
- Remove unused dependencies.
- Review licenses.
- Scan for known vulnerabilities.
- Avoid introducing large dependencies for small utilities.
- Pin or constrain versions according to repository policy.

New dependencies must be justified in pull requests.

# 19. Configuration Management

Frontend configuration must distinguish public build-time settings from server-side secrets.

Allowed examples:

- API base URL.
- Public application identifier.
- Public feature flags.
- Public environment label.

Prohibited examples:

- API secrets.
- Database credentials.
- Connector credentials.
- Private signing keys.
- Provider API keys.

Vite variables exposed through `VITE_` are browser-visible.

Configuration must follow DOC-118 and DOC-123.

# 20. Security Development Standards

All frontend code must follow DOC-123.

Mandatory practices:

- Safe React rendering.
- Sanitized Markdown.
- Strict URL validation.
- No secret storage in the browser.
- Permission-aware interfaces.
- Tenant-aware cache isolation.
- Secure file preview.
- CSRF protection where required.
- Dependency scanning.
- Privacy-aware telemetry.

Frontend permission checks must never replace backend authorization.

# 21. Code Review Standards

Every pull request must be reviewed before merging.

Reviewers must validate:

## Architecture

- Correct module placement.
- Clear responsibilities.
- No circular dependencies.
- No unauthorized cross-feature imports.
- No unnecessary abstractions.

## Code quality

- Readability.
- Naming.
- Type safety.
- Error handling.
- State management.
- Reusability.

## Security

- No exposed secrets.
- Safe rendering.
- Authorization assumptions.
- Tenant isolation.
- Sensitive data handling.

## Quality

- Tests added or updated.
- Accessibility considered.
- Performance impact assessed.
- Documentation updated.

# 22. Architectural Fitness Functions

Architectural rules should be enforced automatically where practical.

Examples:

- Prevent circular imports.
- Prevent feature-to-feature internal imports.
- Prevent shared components from importing feature modules.
- Enforce TypeScript strictness.
- Enforce lint rules.
- Enforce bundle budgets.
- Enforce test requirements.
- Detect unused dependencies.

Possible tools:

- ESLint.
- TypeScript compiler.
- Dependency Cruiser.
- Madge.
- Knip.
- Vitest.
- Playwright.

Do not introduce every tool immediately. Select the smallest toolset that enforces the required rules reliably.

# 23. Pull Request Template

Every pull request should contain:

```markdown
## Summary

What changed and why?

## Scope

Which frontend modules are affected?

## Architecture

Does this introduce a new dependency or boundary?

## Security

Were security implications reviewed?

## Testing

- [ ] Unit tests
- [ ] Component tests
- [ ] API integration tests
- [ ] E2E tests where required
- [ ] Accessibility validation

## Performance

Were performance implications considered?

## Documentation

Were relevant documents updated?

## Screenshots

Attach screenshots for significant UI changes.
```

# 24. Frontend Governance Requirements

| ID | Requirement |
|---|---|
| GOV-FE-001 | Maintain feature-oriented architecture |
| GOV-FE-002 | Enforce explicit module boundaries |
| GOV-FE-003 | Enforce strict TypeScript |
| GOV-FE-004 | Apply consistent naming conventions |
| GOV-FE-005 | Establish component classification |
| GOV-FE-006 | Enforce shared component reuse |
| GOV-FE-007 | Standardize state management |
| GOV-FE-008 | Standardize API integration |
| GOV-FE-009 | Standardize forms and validation |
| GOV-FE-010 | Enforce design-system consistency |
| GOV-FE-011 | Standardize error handling |
| GOV-FE-012 | Standardize telemetry |
| GOV-FE-013 | Enforce testing standards |
| GOV-FE-014 | Govern dependency introduction |
| GOV-FE-015 | Protect frontend configuration |
| GOV-FE-016 | Enforce secure coding practices |
| GOV-FE-017 | Require code review |
| GOV-FE-018 | Enforce architectural fitness functions |
| GOV-FE-019 | Maintain pull request standards |
| GOV-FE-020 | Review architectural changes |

# 25. Implementation Roadmap

| Phase | Workstream | Deliverable |
|---|---|---|
| FE-GOV-01 | Architecture foundation | Feature-oriented structure |
| FE-GOV-02 | TypeScript | Strict compiler configuration |
| FE-GOV-03 | Naming | Repository naming standards |
| FE-GOV-04 | Components | Shared and feature component rules |
| FE-GOV-05 | State | State management conventions |
| FE-GOV-06 | API | Shared API client |
| FE-GOV-07 | Forms | Validation conventions |
| FE-GOV-08 | Styling | Design-system enforcement |
| FE-GOV-09 | Errors | Centralized error handling |
| FE-GOV-10 | Telemetry | Standardized instrumentation |
| FE-GOV-11 | Testing | Feature testing standards |
| FE-GOV-12 | Dependencies | Dependency review process |
| FE-GOV-13 | Code review | Pull request governance |
| FE-GOV-14 | Fitness functions | Automated architectural checks |

# 26. Definition of Done

Frontend architecture governance is established when:

- Feature-oriented structure is adopted.
- Module boundaries are documented.
- TypeScript strict mode is enabled.
- Naming conventions are applied.
- Shared component classification is defined.
- State management responsibilities are clear.
- API access uses the shared client.
- Forms use standardized validation.
- Styling follows the design system.
- Error handling is centralized.
- Telemetry follows privacy requirements.
- Testing standards are applied.
- Dependency review is operational.
- Security standards are enforced.
- Pull request reviews follow a standard checklist.
- Architectural fitness checks run in CI.

# 27. Architecture Decisions

1. **ADR-GOV-FE-01:** Adopt feature-oriented frontend architecture.
2. **ADR-GOV-FE-02:** Enforce strict TypeScript.
3. **ADR-GOV-FE-03:** Use explicit feature public interfaces.
4. **ADR-GOV-FE-04:** Use TanStack Query for server state.
5. **ADR-GOV-FE-05:** Use Zustand selectively for shared client state.
6. **ADR-GOV-FE-06:** Centralize API communication.
7. **ADR-GOV-FE-07:** Use React Hook Form and Zod for forms and validation.
8. **ADR-GOV-FE-08:** Enforce architecture boundaries through automated checks.
9. **ADR-GOV-FE-09:** Require peer review for production changes.

# 28. Final Architecture Decision

Agent Harness will adopt a governed, feature-oriented frontend architecture based on React and TypeScript.

The architecture will establish explicit module boundaries, centralized API integration, controlled state management, reusable design-system components, strict typing, automated testing, and architectural fitness checks.

The objective is not to maximize abstraction or create an unnecessarily complex frontend framework.

**The objective is to make the frontend predictable to develop, easy to maintain, secure by design, and capable of growing without uncontrolled architectural coupling.**
