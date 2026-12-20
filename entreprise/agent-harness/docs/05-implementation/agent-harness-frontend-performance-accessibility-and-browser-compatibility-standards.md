# Agent Harness Frontend Performance, Accessibility & Browser Compatibility Standards

**Document ID:** DOC-125  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Non-Functional Requirements

---

# 1. Purpose

This document defines the non-functional engineering standards for the Agent Harness frontend.

The objective is to ensure that the application remains responsive, accessible, reliable, and usable across supported devices and browsers as the platform grows.

The standards cover:

- Application loading and rendering performance.
- Runtime responsiveness.
- API interaction performance.
- Large datasets and complex tables.
- Workflow designer performance.
- Accessibility and inclusive design.
- Responsive layouts.
- Browser compatibility.
- Performance monitoring.
- Performance budgets and release gates.

These standards complement DOC-120 (UX/UI Design System), DOC-123 (Frontend Security), and DOC-124 (Frontend Testing Strategy).

# 2. Engineering Principles

The frontend must follow these principles:

1. Performance is a product requirement.
2. Accessibility is part of the design and implementation process.
3. Responsive behavior is designed, not added as an afterthought.
4. Expensive components must be optimized based on measurement.
5. Large datasets must not be rendered without appropriate pagination or virtualization.
6. Browser compatibility must be explicitly defined.
7. Performance regressions must be detected automatically.
8. Accessibility must be validated through automated and manual testing.
9. User interaction must remain responsive during background operations.
10. Optimization must not compromise security or correctness.

# 3. Performance Architecture

```mermaid
flowchart TD
    A[Browser] --> B[Application Shell]
    B --> C[Route Loading]
    C --> D[Feature Modules]
    D --> E[API Client]
    E --> F[Backend APIs]

    D --> G[Rendering Layer]
    G --> H[Virtualized Tables]
    G --> I[Workflow Designer]
    G --> J[Charts and Visualizations]

    K[Performance Instrumentation] --> B
    K --> C
    K --> D
    K --> E

    K --> L[Browser Metrics]
    K --> M[Frontend Telemetry]
    M --> N[Observability Platform]
```

The frontend must separate:

- Initial application loading.
- Route-level loading.
- Data fetching.
- Component rendering.
- Background event processing.
- Large-data visualization.

# 4. Core Web Vitals

Use Google's Core Web Vitals as the primary browser experience indicators.

Initial targets:

| Metric | Good target |
|---|---:|
| Largest Contentful Paint (LCP) | ≤ 2.5 seconds |
| Interaction to Next Paint (INP) | ≤ 200 ms |
| Cumulative Layout Shift (CLS) | ≤ 0.1 |

These targets should be evaluated at the 75th percentile (p75), segmented by device class and supported browser where sample volume permits.

## 4.1 LCP

LCP measures when the main content becomes visible.

Optimization:

- Minimize initial JavaScript.
- Lazy-load non-critical modules.
- Optimize fonts and images.
- Avoid blocking requests.
- Prioritize application shell resources.
- Use route-level code splitting.

## 4.2 INP

INP measures interaction responsiveness.

Optimization:

- Avoid expensive synchronous operations.
- Break up long-running JavaScript tasks.
- Defer non-critical computations.
- Use Web Workers for appropriate CPU-intensive operations.
- Avoid unnecessary React re-renders.
- Virtualize large collections.
- Debounce expensive search operations where appropriate.

## 4.3 CLS

CLS measures unexpected layout movement.

Optimization:

- Reserve image dimensions.
- Reserve space for loading components.
- Avoid inserting banners above existing content unexpectedly.
- Use stable skeleton layouts.
- Load fonts predictably.

# 5. Frontend Performance Budgets

Performance budgets must be established and monitored.

Initial proposed budgets:

| Area | Budget |
|---|---:|
| Initial compressed JavaScript | ≤ 250 KB |
| Initial compressed CSS | ≤ 100 KB |
| Individual route chunk | ≤ 150 KB |
| Initial application shell | ≤ 1 MB transferred |
| LCP | ≤ 2.5 seconds |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| Long tasks | Investigate tasks exceeding 50 ms |
| Initial API calls | Minimize to essential requests |

Bundle budgets must specify whether they measure raw, gzip, or Brotli size. The values above refer to compressed transfer size for JavaScript and CSS.

These are initial engineering targets, not guaranteed performance outcomes. They must be validated against the deployment environment and representative enterprise workloads.

# 6. Application Loading Strategy

## 6.1 Application shell

The application shell must load independently of non-critical feature modules.

Include:

- Main navigation.
- Tenant context.
- Environment context.
- User menu.
- Global notifications.
- Route content container.

Avoid loading all platform modules during initial application startup.

## 6.2 Code splitting

Use route-level lazy loading.

Example:

```tsx
import { lazy, Suspense } from "react";

const AgentManagement = lazy(
  () => import("./features/agents/AgentManagement")
);

export function AgentManagementRoute() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AgentManagement />
    </Suspense>
  );
}
```

Split large features such as:

- Workflow Designer.
- Trace Explorer.
- Evaluation Center.
- Cost Explorer.
- Artifact Preview.

## 6.3 Preloading

Preload modules only when there is a reasonable expectation that the user will need them.

Do not preload every feature.

# 7. React Rendering Performance

## 7.1 Component design

Components should:

- Have clear responsibilities.
- Avoid unnecessary state.
- Avoid unnecessary context subscriptions.
- Use stable keys.
- Avoid unnecessary re-renders.
- Separate expensive visualization from surrounding layout.

## 7.2 Memoization

Use:

- `React.memo`.
- `useMemo`.
- `useCallback`.

Only when profiling identifies a meaningful rendering cost or stable references are required to prevent expensive downstream work.

Avoid indiscriminate memoization because it adds complexity and does not automatically improve performance.

## 7.3 State management

Use TanStack Query for server state.

Use Zustand for appropriate client-side state.

Avoid duplicating server data across multiple stores.

Server-state cache configuration must respect:

- Tenant context.
- User permissions.
- Environment.
- Resource version.
- Data sensitivity.

Tenant switching must invalidate or isolate relevant caches.

# 8. API and Network Performance

The frontend must use the shared API client defined in DOC-122.

Requirements:

- Avoid unnecessary requests.
- Use pagination for large collections.
- Use server-side filtering and sorting where appropriate.
- Debounce expensive search requests.
- Cancel obsolete requests.
- Avoid duplicate requests.
- Use caching where safe.
- Handle slow requests gracefully.
- Apply request timeouts.
- Support conditional requests where appropriate.

Do not retry non-idempotent mutations automatically without an explicit safe retry strategy.

A timeout does not prove that an operation failed. Reconcile unknown outcomes before retrying.

# 9. Large Data and Table Performance

Agent Harness will display potentially large datasets:

- Executions.
- Trace spans.
- Logs.
- Agents.
- Workflows.
- Artifacts.
- Evaluation results.
- Usage records.
- Audit events.

## 9.1 Pagination

Use server-side pagination for large datasets.

The API should support:

- Page or cursor navigation.
- Filtering.
- Sorting.
- Search.
- Stable ordering.

Cursor pagination is preferred for large or frequently changing collections where offset pagination becomes inefficient or unstable.

## 9.2 Virtualization

Use virtualization for large rendered collections.

Examples:

- Trace spans.
- Execution events.
- Audit records.
- Large tables.
- Workflow node lists.

Virtualization reduces DOM size but does not replace backend pagination.

## 9.3 Table requirements

Tables must support:

- Loading state.
- Empty state.
- Error state.
- Pagination.
- Sorting.
- Filtering.
- Keyboard navigation.
- Accessible column headers.
- Responsive behavior.

# 10. Workflow Designer Performance

The workflow designer is one of the most computationally demanding frontend features.

It must support:

- Node rendering.
- Edge rendering.
- Selection.
- Drag and drop.
- Zoom and pan.
- Properties panels.
- Validation feedback.
- Large workflow visualization.

## 10.1 Optimization

- Avoid unnecessary node re-renders.
- Memoize custom node components when profiling justifies it.
- Keep node data minimal.
- Avoid expensive synchronous validation on every keystroke.
- Use debounced validation where appropriate.
- Separate graph state from unrelated application state.
- Avoid rendering hidden properties panels unnecessarily.
- Use incremental validation for large graphs.

## 10.2 Initial capacity targets

Proposed design targets:

| Scenario | Initial target |
|---|---:|
| Small workflow | 25 nodes |
| Medium workflow | 100 nodes |
| Large workflow | 250 nodes |
| Interactive editing | Responsive under representative test hardware |
| Validation | No blocking main-thread work for large graphs |

These are validation scenarios, not guaranteed limits.

If workflows grow beyond these sizes, benchmark the actual rendering and editing experience before increasing supported complexity.

# 11. Charts and Data Visualization

Charts must be optimized for readability and rendering performance.

Requirements:

- Limit unnecessary data points.
- Aggregate data on the backend where appropriate.
- Use server-side filtering.
- Avoid rendering huge time series directly.
- Support responsive layouts.
- Provide accessible descriptions or tabular alternatives.
- Avoid excessive animation.
- Keep visualization interactions responsive.

Do not use charts as the only representation of critical operational information.

# 12. Real-Time Event Performance

Execution monitoring uses SSE as defined in DOC-109 and DOC-122.

Requirements:

- Process events efficiently.
- Avoid unnecessary state updates.
- Batch non-critical UI updates when appropriate.
- Limit retained event history in browser memory.
- Use pagination for historical events.
- Reconcile state after reconnecting.
- Detect event sequence gaps.
- Stop subscriptions when no longer required.

The frontend must not retain an unbounded execution event stream in memory.

# 13. Accessibility Standards

Target WCAG 2.2 Level AA.

Accessibility is mandatory for core application functionality.

## 13.1 Perceivable

Requirements:

- Text alternatives for meaningful images.
- Sufficient color contrast.
- Clear visual hierarchy.
- Captions or alternatives for relevant media.
- Do not use color as the only indicator.
- Support text resizing.
- Avoid unnecessary motion.

## 13.2 Operable

Requirements:

- Full keyboard navigation.
- Visible focus indicators.
- Logical focus order.
- Accessible dialogs.
- Keyboard-operable controls.
- No keyboard traps.
- Accessible form validation.
- Adequate target sizes.

## 13.3 Understandable

Requirements:

- Consistent navigation.
- Clear labels.
- Predictable interactions.
- Understandable error messages.
- Instructions for complex forms.
- Clear status information.

## 13.4 Robust

Requirements:

- Semantic HTML.
- Accessible names and roles.
- Correct ARIA usage.
- Compatibility with assistive technologies.
- Valid and predictable interaction patterns.

Prefer native HTML semantics over unnecessary ARIA attributes.

# 14. Complex Component Accessibility

## 14.1 Workflow designer

The workflow designer must not depend exclusively on drag and drop.

Provide:

- Keyboard-accessible node selection.
- Keyboard-accessible connection alternatives.
- Accessible node labels.
- Clear focus indicators.
- Node and edge descriptions.
- Properties panel accessible without pointer interaction.
- Alternative list or structured representation of workflow nodes and relationships.

## 14.2 Trace explorer

Provide:

- Accessible hierarchy navigation.
- Expand and collapse controls.
- Keyboard navigation.
- Readable operation names.
- Clear status labels.
- Tabular alternatives where useful.

## 14.3 Charts

Provide:

- Text summaries.
- Accessible labels.
- Data table alternatives for important information.
- Distinct status indicators beyond color.

## 14.4 Dialogs

Dialogs must:

- Have accessible titles.
- Manage focus.
- Support Escape when appropriate.
- Return focus to the invoking control.
- Prevent interaction with the background when modal.

# 15. Responsive Design Standards

The frontend must support desktop, tablet, and mobile layouts.

Proposed viewport categories:

| Category | Width |
|---|---:|
| Small mobile | 320–479 px |
| Large mobile | 480–767 px |
| Tablet | 768–1023 px |
| Desktop | 1024–1439 px |
| Large desktop | ≥ 1440 px |

Use content-driven breakpoints where possible rather than relying only on device categories.

## 15.1 Desktop

Optimize for:

- Multi-panel layouts.
- Dense operational information.
- Workflow editing.
- Trace exploration.
- Large tables.

## 15.2 Tablet

Optimize for:

- Navigation adaptation.
- Collapsible sidebars.
- Responsive tables.
- Simplified multi-panel layouts.
- Approval workflows.

## 15.3 Mobile

Prioritize:

- Execution status.
- Approval inbox.
- Notifications.
- Dashboard summaries.
- Basic resource inspection.
- Administrative visibility where appropriate.

The full workflow designer may remain desktop-optimized initially, but the application must communicate limitations clearly and preserve access to essential workflow information.

# 16. Browser Compatibility

The supported browser matrix must be explicitly documented.

Initial support:

| Browser | Support |
|---|---|
| Chrome | Latest two stable major versions |
| Edge | Latest two stable major versions |
| Firefox | Latest two stable major versions |
| Safari | Latest two supported major versions |

Additional requirements:

- Support current browser security mechanisms.
- Avoid relying on non-standard APIs without fallback.
- Validate cookie behavior.
- Validate SSE support.
- Test file upload and download.
- Test keyboard interaction.
- Test responsive layouts.
- Validate authentication redirects.

Internet Explorer is not supported.

Browser support must be reviewed periodically and adjusted based on enterprise customer requirements.

# 17. Internationalization Readiness

Although the initial application may launch in English, it must be designed for internationalization.

Requirements:

- Avoid hardcoded user-facing strings.
- Use a translation-ready architecture.
- Support locale-aware date and time formatting.
- Support locale-aware numbers and currency.
- Avoid assumptions about text length.
- Support right-to-left layouts where required.
- Avoid encoding assumptions.

Use the user's locale and timezone for presentation where appropriate, while preserving canonical timestamps in backend contracts.

# 18. Performance Monitoring

Performance must be measured in real user sessions.

Capture:

- LCP.
- INP.
- CLS.
- Route load duration.
- API request duration.
- JavaScript errors.
- Failed resource loads.
- Long tasks.
- Application startup time.
- Feature-specific interaction latency.

Telemetry must be privacy-aware and follow DOC-123.

Do not collect sensitive user content merely to measure performance.

## 18.1 Performance segmentation

Where sample size permits, segment metrics by:

- Browser.
- Device class.
- Application version.
- Route.
- Tenant tier or workload class, without exposing tenant-sensitive data.
- Network conditions.

# 19. Performance Testing

Use:

- Lighthouse.
- Playwright.
- Browser performance APIs.
- Chrome DevTools.
- Representative load datasets.

Test scenarios:

1. Cold application startup.
2. Warm application startup.
3. Navigation between modules.
4. Large execution table.
5. Trace explorer with many spans.
6. Workflow designer with 100–250 nodes.
7. High-frequency SSE updates.
8. Large artifact list.
9. Dashboard with multiple charts.
10. Slow network conditions.

Performance tests should use stable environments and representative datasets.

# 20. Performance Regression Management

A performance regression must be treated as a quality issue.

When a budget is exceeded:

1. Identify the affected route or component.
2. Capture a reproducible measurement.
3. Inspect bundle and runtime behavior.
4. Identify the regression source.
5. Implement an optimization.
6. Re-run the benchmark.
7. Document the result.
8. Update the baseline only with justified approval.

Do not silently increase performance budgets to accommodate regressions.

# 21. CI/CD Quality Gates

Every pull request should validate:

- TypeScript compilation.
- Linting.
- Unit and component tests.
- Production build.
- Bundle size budgets.
- Critical accessibility checks.
- Dependency security checks.

Release validation should include:

- Critical E2E journeys.
- Browser compatibility.
- Performance benchmarks.
- Visual regression review.
- Accessibility regression tests.
- Production smoke tests.

Critical accessibility and security failures must block production release.

Performance budget exceptions require documented justification and an owner.

# 22. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-FE-001 | Meet agreed Core Web Vitals targets |
| NFR-FE-002 | Maintain defined JavaScript bundle budgets |
| NFR-FE-003 | Maintain defined CSS bundle budgets |
| NFR-FE-004 | Support route-level code splitting |
| NFR-FE-005 | Avoid unnecessary component re-rendering |
| NFR-FE-006 | Support server-side pagination |
| NFR-FE-007 | Support virtualization for large collections |
| NFR-FE-008 | Optimize workflow designer rendering |
| NFR-FE-009 | Optimize large trace visualization |
| NFR-FE-010 | Prevent unbounded real-time event accumulation |
| NFR-FE-011 | Target WCAG 2.2 AA |
| NFR-FE-012 | Support keyboard navigation |
| NFR-FE-013 | Support screen-reader-compatible controls |
| NFR-FE-014 | Provide accessible alternatives to complex visualizations |
| NFR-FE-015 | Support responsive desktop layouts |
| NFR-FE-016 | Support responsive tablet layouts |
| NFR-FE-017 | Support essential mobile workflows |
| NFR-FE-018 | Maintain documented browser compatibility |
| NFR-FE-019 | Support locale-aware presentation |
| NFR-FE-020 | Instrument frontend performance |
| NFR-FE-021 | Monitor performance regressions |
| NFR-FE-022 | Enforce bundle size budgets |
| NFR-FE-023 | Validate performance under representative datasets |
| NFR-FE-024 | Protect performance telemetry from sensitive data exposure |
| NFR-FE-025 | Enforce non-functional quality gates in CI/CD |

# 23. Implementation Roadmap

| Phase | Workstream | Deliverable |
|---|---|---|
| FE-NFR-01 | Performance baseline | Lighthouse and bundle analysis |
| FE-NFR-02 | Application loading | Code splitting and lazy loading |
| FE-NFR-03 | React optimization | Rendering and state optimization |
| FE-NFR-04 | API performance | Caching and request optimization |
| FE-NFR-05 | Large datasets | Pagination and virtualization |
| FE-NFR-06 | Workflow designer | Graph performance optimization |
| FE-NFR-07 | Real-time performance | SSE event processing |
| FE-NFR-08 | Accessibility foundation | WCAG-oriented component standards |
| FE-NFR-09 | Complex component accessibility | Workflow and trace alternatives |
| FE-NFR-10 | Responsive design | Desktop, tablet, and mobile |
| FE-NFR-11 | Browser compatibility | Automated browser matrix |
| FE-NFR-12 | Internationalization | Locale-ready architecture |
| FE-NFR-13 | Runtime monitoring | Real-user performance metrics |
| FE-NFR-14 | Quality gates | Automated NFR validation |

# 24. Definition of Done

The frontend NFR implementation is complete when:

- Performance budgets are documented.
- Core Web Vitals are measured.
- Initial application loading is optimized.
- Route-level code splitting is implemented.
- Large collections use appropriate pagination and virtualization.
- Workflow designer performance is benchmarked.
- SSE processing is bounded and efficient.
- WCAG 2.2 AA is the accessibility target.
- Core journeys are keyboard accessible.
- Complex visualizations have accessible alternatives.
- Responsive layouts are validated.
- Browser support is documented and tested.
- Internationalization readiness is established.
- Runtime performance telemetry is available.
- Performance regressions are detected in CI.
- Critical accessibility failures block release.

# 25. Architecture Decisions

1. **ADR-NFR-FE-01:** Use Core Web Vitals as primary user-experience indicators.
2. **ADR-NFR-FE-02:** Use route-level code splitting for major frontend modules.
3. **ADR-NFR-FE-03:** Use server-side pagination for large datasets.
4. **ADR-NFR-FE-04:** Use virtualization for large rendered collections.
5. **ADR-NFR-FE-05:** Target WCAG 2.2 AA.
6. **ADR-NFR-FE-06:** Require keyboard alternatives for complex interactions.
7. **ADR-NFR-FE-07:** Support the latest two stable major versions of selected browsers.
8. **ADR-NFR-FE-08:** Enforce performance budgets through CI/CD.
9. **ADR-NFR-FE-09:** Monitor real-user performance with privacy-aware telemetry.

# 26. Final Architecture Decision

The Agent Harness frontend will adopt measurable performance, accessibility, responsive design, and browser compatibility standards.

The platform will optimize the application shell, large data views, workflow designer, execution monitoring, and other computationally intensive interfaces.

Accessibility will be treated as a core product requirement, with WCAG 2.2 AA as the target.

**Frontend quality is not defined only by whether a feature works. It must also work efficiently, predictably, accessibly, and consistently across supported environments.**
