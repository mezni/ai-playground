# Research: Frontend & UX - Agent Foundry

**Created**: 2026-12-03
**Feature**: specs/001-frontend-ux
**Status**: Complete (all NEEDS CLARIFICATION resolved)

## Research Tasks & Findings

### 1. UI Component Patterns for Dashboard & Agent Flows
- **Decision**: Use React functional components with Hooks; Tailwind CSS for styling
- **Rationale**: Consistent with project design system (system-design.md tokens, spacing, typography); enables rapid prototyping; aligns with "shared engine" constitution principle
- **Alternatives considered**: 
  - Pure CSS without framework — rejected: insufficient component reuse, harder maintenance
  - Vue.js — rejected: framework switch inconsistent with project context; React already established in architecture.md

### 2. Tailwind CSS Configuration & Design Tokens
- **Decision**: Use Tailwind CSS with project design system tokens (color palette: Primary-500 #3B82F6, Neutral-500 #6B7280, Success-500 #22C55E, Warning-500 #F59E0B, Error-500 #EF4444); spacing scale: xs-4px, sm-8px, md-16px, lg-24xl-32px; typography: Inter font family; risk palette: Green-Low #22C55E, Medium-Yellow #EAB308, High-Orange #F97316, Critical-Red #DC2626
- **Rationale**: Directly references system-design.md color tokens, spacing, and radius specifications; enables responsive design via `@apply` directives and Tailwind breakpoints (sm, md, lg, xl); consistent with "Shared Engine" constitution principle of consistent UI across interfaces
- **Alternatives considered**:
  - Emotion CSS-in-JS — rejected: additional dependency; project already standardized on Tailwind per design system
  - Custom CSS — rejected: lacks responsive utilities; inconsistent with project standards

### 3. LocalStorage Data Model for 30-Day Retention
- **Decision**: Structure preferences in localStorage under key `agentfoundry:prefs` as JSON object with fields: `theme` (light/dark), `layout` (dashboard configuration), `lastVisit` (ISO timestamp), `retentionExpiry` (ISO timestamp 30 days from creation), `viewport` (current breakpoint)
- **Rationale**: Enables FR-005 (preserve user preferences across sessions); 30-day expiry aligns with user clarification Q2 Option B; simple JSON structure avoids complex migration; `retentionExpiry` enables automatic cleanup
- **Alternatives considered**:
  - IndexedDB — rejected: overkill for preference storage; larger API surface; browser compatibility concerns for simple key-value needs
  - Cookies — rejected: HTTP-only constraint; size limitations; not ideal for client-side preference data
  - No persistence (reconfigure on each visit) — rejected: poor UX; contradicts FR-005 and user expectation

### 4. Playwright Test Patterns for Acceptance Scenarios
- **Decision**: Use Playwright test framework with the following test structure:
  - Dashboard viewport tests (375px, 768px, 1440px)
  - Agent creation flow tests (happy path, abandoned flow, validation errors)
  - Accessibility tests (WCAG 2.1 AA color contrast)
  - Keyboard navigation tests (Tab/Enter/Escape navigation through wizard)
- **Rationale**: Matches testing setup from plan.md (Jest + Playwright); covers all 4 acceptance scenarios across 3 user stories; enables CI/CD integration; technology-agnostic per constitution success criteria
- **Alternatives considered**:
  - Cypress — rejected: already configured for Jest; Playwright offers better multi-browser testing and viewport emulation
  - Manual testing only — rejected: not verifiable per success criteria SC-003 (90% user satisfaction surveys) and SC-004 (WCAG audit); doesn't satisfy "testable and unambiguous" checklist requirement

### 5. Email/Password Authentication Integration Pattern
- **Decision**: Implement simple email/password form with client-side validation; integrate with agentfoundry.io/v1 `metadata.owner` field for user identification; no backend auth service required for prototype prototype profile; use local state management for session
- **Rationale**: Selected per user clarification Q1 Option A; aligns with prototype profile baseline; minimal setup for MVP; can be enhanced to OAuth2/SSO for standard/regulated profiles later
- **Alternatives considered**:
  - Full OAuth2/SSO implementation — rejected: inconsistent with prototype profile; requires backend service; deferred to standard profile enhancement
  - Magic link authentication — rejected: additional complexity; not aligned with "Simple by Default" principle for MVP

## Consolidation

All research tasks completed. No unresolved unknowns remain. All decisions align with:
- Constitution Principles I-V (Spec First, Registry Driven, Safe by Default, Immutable Versioning, Shared Engine)
- Feature specification requirements (FR-001 through FR-005, SC-001 through SC-004)
- User clarifications (Q1: email/password auth, Q2: 30-day retention)
- Project context from README, system-design.md, database-design.md, readyness-rules.md, canonical-specification.md, and agent-schema.md