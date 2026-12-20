# Agent Harness Frontend Design System & UI Standards

**Document ID:** DOC-103  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / UI Design

---

# 1. Purpose

This document defines the design system and UI standards for the Agent Harness platform.

It establishes:

- Visual design principles.
- Brand and visual identity.
- Design tokens.
- Color system.
- Typography.
- Spacing and sizing.
- Responsive layouts.
- Application shell.
- Navigation.
- Component standards.
- Data tables.
- Forms.
- Dialogs and notifications.
- Status indicators.
- Dashboard visualizations.
- Execution timeline and trace visualization.
- Workflow designer conventions.
- Accessibility.
- Light and dark themes.
- Design implementation standards.
- UI quality assurance.

The design system must provide a consistent experience across all platform modules.

# 2. Design Philosophy

Agent Harness is an enterprise agent execution and governance platform.

The interface should communicate:

- Reliability.
- Control.
- Transparency.
- Security.
- Operational maturity.
- Technical precision.
- Clarity.

The interface must not resemble a consumer chatbot.

The product is an operational platform for managing agents, workflows, executions, integrations, governance, observability, and cost.

## 2.1 Design principles

1. Clarity over decoration.
2. Information hierarchy over visual complexity.
3. Consistent interaction patterns.
4. Operational information must be easy to scan.
5. Security and execution status must be visible.
6. Complex information should be progressively disclosed.
7. Avoid unnecessary animations.
8. Prioritize accessibility.
9. Support both light and dark themes.
10. Preserve visual consistency across modules.

# 3. Visual Identity

## 3.1 Brand direction

Recommended visual direction:

**Modern Enterprise Operations Platform**

Visual characteristics:

- Clean layouts.
- Neutral backgrounds.
- Strong typography.
- Restrained accent colors.
- Subtle borders.
- Consistent spacing.
- Minimal shadows.
- High-quality data visualization.

Avoid:

- Excessive gradients.
- Large decorative illustrations.
- Unnecessary glassmorphism.
- Excessive rounded cards.
- Overuse of bright colors.
- Chat-oriented visual patterns.

## 3.2 Brand identity elements

The visual identity should include:

| Element | Direction |
|---|---|
| Logo | Simple geometric symbol |
| Product name | Agent Harness |
| Primary accent | Blue |
| Secondary accent | Violet |
| Main background | Neutral |
| Typography | Modern sans-serif |
| Iconography | Lucide |
| Illustration style | Minimal and technical |

The final logo and brand palette can be refined after the first frontend prototype.

# 4. Design Tokens

Use centralized design tokens.

Avoid hardcoding colors, spacing, and typography values inside individual components.

## 4.1 Color tokens

Suggested initial palette:

| Token | Light theme | Purpose |
|---|---|---|
| Background | `#F8FAFC` | Application background |
| Surface | `#FFFFFF` | Cards and panels |
| Surface Secondary | `#F1F5F9` | Secondary surfaces |
| Foreground | `#0F172A` | Primary text |
| Muted | `#64748B` | Secondary text |
| Border | `#E2E8F0` | Borders and separators |
| Primary | `#2563EB` | Primary actions |
| Primary Hover | `#1D4ED8` | Hover state |
| Secondary | `#7C3AED` | Secondary accent |
| Success | `#16A34A` | Successful operations |
| Warning | `#D97706` | Warnings |
| Danger | `#DC2626` | Errors and destructive actions |
| Info | `#0284C7` | Informational messages |

These are initial design values and must be validated for accessibility contrast.

## 4.2 Dark theme

| Token | Dark theme |
|---|---|
| Background | `#0B1120` |
| Surface | `#111827` |
| Surface Secondary | `#1E293B` |
| Foreground | `#F8FAFC` |
| Muted | `#94A3B8` |
| Border | `#334155` |
| Primary | `#60A5FA` |
| Secondary | `#A78BFA` |
| Success | `#4ADE80` |
| Warning | `#FBBF24` |
| Danger | `#F87171` |
| Info | `#38BDF8` |

Do not use color alone to communicate state.

# 5. Typography

Use a modern, readable sans-serif font.

Recommended initial font:

- Inter.

Typography hierarchy:

| Style | Size | Weight | Usage |
|---|---:|---:|---|
| Display | 32px | 700 | Landing and overview |
| H1 | 28px | 650 | Main page title |
| H2 | 22px | 600 | Section title |
| H3 | 18px | 600 | Card or panel title |
| Body | 14px | 400 | Main content |
| Body Small | 13px | 400 | Secondary content |
| Caption | 12px | 400 | Metadata |
| Label | 13px | 500 | Form labels |
| Code | 13px | 400 | Technical values |

Use a consistent line-height system.

Avoid excessively small text in operational dashboards.

# 6. Spacing and Sizing

Use a consistent spacing scale based on 4px.

| Token | Value |
|---|---:|
| spacing-1 | 4px |
| spacing-2 | 8px |
| spacing-3 | 12px |
| spacing-4 | 16px |
| spacing-5 | 20px |
| spacing-6 | 24px |
| spacing-8 | 32px |
| spacing-10 | 40px |
| spacing-12 | 48px |
| spacing-16 | 64px |

Use:

- 16–24px internal card padding.
- 24–32px section spacing.
- 8–12px control spacing.
- Consistent table row heights.
- Consistent button heights.

Avoid arbitrary spacing values.

# 7. Layout System

## 7.1 Desktop application layout

```text
┌───────────────────────────────────────────────────────────────┐
│ Header                                                        │
│ Logo | Tenant | Search | Notifications | User                 │
├────────────────┬──────────────────────────────────────────────┤
│                │                                              │
│ Sidebar        │ Main Content                                 │
│                │                                              │
│ Navigation     │ Page Header                                  │
│                │ Breadcrumbs                                  │
│                │                                              │
│                │ Main Workspace                               │
│                │                                              │
│                │                                              │
└────────────────┴──────────────────────────────────────────────┘
```

Recommended initial dimensions:

| Element | Size |
|---|---|
| Header height | 64px |
| Sidebar expanded | 248px |
| Sidebar collapsed | 72px |
| Main content padding | 24px |
| Main content max width | 1600px |

The application should support wider layouts for complex workflow and trace screens.

## 7.2 Responsive breakpoints

| Breakpoint | Width | Behavior |
|---|---:|---|
| Small | 640px | Mobile layout |
| Medium | 768px | Compact navigation |
| Large | 1024px | Desktop layout |
| Extra large | 1280px | Full workspace |
| Wide | 1536px | Expanded data views |

These breakpoints are initial conventions. Components should respond to available space rather than relying exclusively on device categories.

## 7.3 Responsive behavior

On mobile:

- Sidebar becomes a drawer.
- Tables support horizontal scrolling or alternative compact layouts.
- Multi-column dashboards collapse.
- Workflow designer supports simplified navigation.
- Dialogs adapt to viewport size.
- Important actions remain accessible.

# 8. Application Shell

The application shell must provide consistent global navigation.

## 8.1 Header

Components:

- Brand logo.
- Tenant selector.
- Global search.
- Notifications.
- Help.
- User profile.

## 8.2 Sidebar

Recommended navigation:

```text
Overview
  Dashboard

Build
  Agents
  Workflows
  Knowledge

Operate
  Executions
  Approvals
  Integrations
  Artifacts

Govern
  Security & Policies
  Observability
  Evaluation

Optimize
  Cost & FinOps

Administration
  Users & Roles
  Tenants
  Configuration
  Audit
  Platform Settings
```

Navigation must be permission-aware, but backend authorization remains authoritative.

# 9. Component Design Standards

## 9.1 Buttons

Button variants:

- Primary.
- Secondary.
- Outline.
- Ghost.
- Destructive.
- Link.

Sizes:

- Small.
- Medium.
- Large.

Rules:

- One primary action per major section where practical.
- Destructive actions require clear confirmation when consequential.
- Disabled buttons must explain why when the reason is not obvious.
- Loading state must prevent duplicate submission.

## 9.2 Cards

Use cards for related information.

Card structure:

```text
┌──────────────────────────────┐
│ Title              Actions   │
│                              │
│ Main content                 │
│                              │
│ Metadata / Footer            │
└──────────────────────────────┘
```

Avoid wrapping every piece of content in a card.

Use cards for:

- Summary metrics.
- Agent overview.
- Workflow information.
- Integration status.
- Evaluation summaries.

## 9.3 Badges

Use semantic badges for:

- Lifecycle status.
- Risk classification.
- Environment.
- Severity.
- Approval state.

Status must also be represented by text.

## 9.4 Tooltips

Use tooltips for:

- Technical metadata.
- Icon-only controls.
- Abbreviations.
- Secondary explanations.

Critical security or approval information must not exist only in tooltips.

# 10. Data Tables

Tables are a core interface pattern.

Use consistent features:

- Column headers.
- Sorting.
- Filtering.
- Search.
- Pagination.
- Row selection when necessary.
- Contextual actions.
- Empty state.
- Loading state.
- Error state.

Recommended table structure:

```text
┌──────────────────────────────────────────────────────────────┐
│ Title                              Search     Filter  Create │
├──────────────────────────────────────────────────────────────┤
│ Name          Type       Status       Updated       Actions  │
├──────────────────────────────────────────────────────────────┤
│ Agent A       Assistant  Active       Today         ...      │
│ Agent B       Reviewer   Draft        Yesterday     ...      │
│ Agent C       Analyst    Active       Today         ...      │
├──────────────────────────────────────────────────────────────┤
│ Showing 1–20 of 120                         Pagination       │
└──────────────────────────────────────────────────────────────┘
```

Do not load large collections without pagination.

# 11. Forms and Dialogs

## 11.1 Forms

Form standards:

- Labels above inputs.
- Required fields clearly marked.
- Inline validation.
- Group related fields.
- Use appropriate field descriptions.
- Preserve entered values after recoverable errors.
- Warn about unsaved changes.

## 11.2 Dialogs

Use dialogs for:

- Confirmations.
- Short forms.
- Contextual details.
- Approval actions.

Avoid using large dialogs for complex multi-step workflows.

Use dedicated pages for substantial configuration tasks.

## 11.3 Destructive actions

For consequential operations:

- Explain the impact.
- Identify the affected resource.
- Require explicit confirmation.
- Display irreversible consequences.
- Record the resulting operation in the backend audit trail.

# 12. Status and Lifecycle Visualization

The platform must use consistent status representations.

## 12.1 Execution statuses

| Status | Visual treatment |
|---|---|
| QUEUED | Neutral |
| SCHEDULED | Informational |
| RUNNING | Blue |
| WAITING_FOR_APPROVAL | Amber |
| COMPLETED | Green |
| FAILED | Red |
| CANCELLED | Neutral |
| TIMED_OUT | Red |
| CANCELLING | Amber |

## 12.2 Risk classifications

| Risk | Visual treatment |
|---|---|
| LOW | Neutral or green |
| MEDIUM | Amber |
| HIGH | Orange |
| CRITICAL | Red |

Always show the textual classification.

Do not rely on color alone.

# 13. Dashboard Design Standards

The dashboard should answer:

- What is running?
- What failed?
- What requires attention?
- What is consuming resources?
- What is the current platform health?

Recommended sections:

1. Platform overview.
2. Execution metrics.
3. Pending approvals.
4. Recent executions.
5. Agent and workflow activity.
6. Cost overview.
7. Operational alerts.

Avoid excessive decorative charts.

Every dashboard visualization should answer a defined operational or business question.

# 14. Execution Console Design

The execution console is one of the most important screens.

Recommended layout:

```text
┌─────────────────────────────────────────────────────────────┐
│ Execution ID                         Status: RUNNING         │
│ Agent / Workflow | Start time | Duration | Cost              │
├─────────────────────────────────────────────────────────────┤
│ Progress Timeline                                           │
├──────────────────────┬──────────────────────────────────────┤
│ Execution Steps      │ Selected Step Details                │
│                      │                                      │
│ Agent Invocation     │ Agent: Developer Agent               │
│ LLM Request          │ Model: Approved Model Profile        │
│ Tool Call            │ Tool: repository.read                │
│ Approval             │ Policy result: ALLOWED               │
│ Completion           │ Duration, usage, evidence             │
├──────────────────────┴──────────────────────────────────────┤
│ Logs / Events / Artifacts / Cost                             │
└─────────────────────────────────────────────────────────────┘
```

Use separate tabs or panels for:

- Timeline.
- Events.
- Agent activity.
- Tool operations.
- Artifacts.
- Cost.
- Audit.

Sensitive content must be redacted according to permissions.

# 15. Observability and Trace Explorer

Trace visualization must support hierarchical spans.

Example:

```text
Workflow Execution
├── Developer Agent
│   ├── LLM Call
│   ├── Repository Read
│   ├── LLM Call
│   └── Pull Request Creation
├── Code Review Agent
│   ├── LLM Call
│   └── Review Tool
└── Human Approval
```

Display:

- Duration.
- Status.
- Parent and child spans.
- Tool operations.
- Model metadata.
- Token usage.
- Cost.
- Policy decisions.
- Evidence references.

Do not expose hidden chain-of-thought.

# 16. Workflow Designer Standards

Use React Flow.

Visual standards:

- Consistent node sizes.
- Clear node types.
- Visible connections.
- Distinct selected state.
- Clear validation errors.
- Explicit branch labels.
- Zoom and pan.
- Minimap for complex workflows.
- Undo and redo where supported.

Recommended node visual categories:

| Node | Visual identity |
|---|---|
| Agent | Blue |
| Tool | Violet |
| Condition | Amber |
| Approval | Orange |
| Knowledge | Teal |
| Parallel | Neutral |
| End | Green |

Color is supplemented by iconography and text labels.

The designer must distinguish:

- Draft.
- Validated.
- Published.
- Running version.

Do not allow editing a published version in place.

# 17. Notifications and Alerts

Use notifications for:

- Execution completed.
- Execution failed.
- Approval requested.
- Approval expired.
- Integration unavailable.
- Budget threshold reached.
- Policy violation.
- Evaluation regression.
- Platform incident.

Separate:

- Informational notifications.
- Action-required notifications.
- Security alerts.
- Operational alerts.

Critical alerts must not disappear automatically without an appropriate acknowledgement or escalation process.

# 18. Charts and Data Visualization

Use Recharts for standard visualizations.

Supported chart patterns:

- Line charts for trends.
- Bar charts for comparisons.
- Stacked bars for composition.
- Donut charts for proportions.
- Area charts for usage over time.

Rules:

- Label axes.
- Include units.
- Show date ranges.
- Provide accessible summaries.
- Avoid misleading scales.
- Provide data tables or equivalent accessible representations.
- Distinguish estimated from reconciled financial values.

Do not use charts where a simple number or table communicates the information more clearly.

# 19. Dark and Light Themes

Support:

- Light.
- Dark.
- System preference.

Use semantic tokens rather than hardcoded theme-specific colors.

Theme changes must preserve:

- Status visibility.
- Chart readability.
- Focus indicators.
- Text contrast.
- Selected states.

Do not use a dark theme as a reason to reduce contrast.

# 20. Accessibility Standards

Target WCAG 2.2 AA.

Requirements:

- Keyboard-accessible navigation.
- Visible focus states.
- Proper heading hierarchy.
- Semantic controls.
- Accessible labels.
- Form error announcements.
- Color contrast compliance.
- Screen-reader-compatible status changes.
- Reduced-motion support.
- Accessible modal behavior.

Complex tables and diagrams must have practical keyboard and assistive-technology alternatives.

# 21. Motion and Interaction

Use motion only when it helps explain state changes or improve usability.

Examples:

- Sidebar transitions.
- Dialog transitions.
- Loading indicators.
- Workflow node state changes.

Avoid:

- Continuous decorative animation.
- Excessive transitions.
- Motion that delays user actions.
- Rapid flashing.

Respect the user's reduced-motion preference.

# 22. Design Token Implementation

Implement tokens through CSS variables.

Example:

```css
:root {
  --background: #f8fafc;
  --surface: #ffffff;
  --foreground: #0f172a;
  --muted: #64748b;
  --border: #e2e8f0;

  --primary: #2563eb;
  --secondary: #7c3aed;

  --success: #16a34a;
  --warning: #d97706;
  --danger: #dc2626;
}

.dark {
  --background: #0b1120;
  --surface: #111827;
  --foreground: #f8fafc;
  --muted: #94a3b8;
  --border: #334155;

  --primary: #60a5fa;
  --secondary: #a78bfa;

  --success: #4ade80;
  --warning: #fbbf24;
  --danger: #f87171;
}
```

All shared UI components must consume semantic tokens.

# 23. Design Quality Assurance

Every feature should be reviewed against:

- Visual consistency.
- Typography.
- Spacing.
- Responsive behavior.
- Accessibility.
- Loading state.
- Empty state.
- Error state.
- Permission state.
- Keyboard interaction.
- Theme compatibility.
- Data visualization accuracy.

Conduct visual regression testing for critical screens where practical.

# 24. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| DS-01 | Brand foundation | Visual identity |
| DS-02 | Color tokens | Light and dark themes |
| DS-03 | Typography | Font and hierarchy |
| DS-04 | Spacing | Layout tokens |
| DS-05 | Application shell | Header and sidebar |
| DS-06 | Core components | Buttons, inputs, cards |
| DS-07 | Data components | Tables and filters |
| DS-08 | Feedback components | Status, alerts, empty states |
| DS-09 | Dashboard standards | Metrics and charts |
| DS-10 | Execution visualization | Timeline and trace patterns |
| DS-11 | Workflow designer | Node and edge standards |
| DS-12 | Accessibility | WCAG validation |
| DS-13 | Responsive behavior | Mobile and tablet support |
| DS-14 | Visual QA | Regression checks |

# 25. Definition of Done

The design system is ready when:

- Visual identity is documented.
- Design tokens are implemented.
- Light and dark themes are supported.
- Typography and spacing are standardized.
- Application shell is implemented.
- Navigation patterns are consistent.
- Core UI components are available.
- Tables and forms follow shared standards.
- Status and risk indicators are consistent.
- Dashboard patterns are defined.
- Execution and trace visualization patterns are defined.
- Workflow designer conventions are documented.
- Accessibility requirements are validated.
- Responsive layouts are tested.
- Visual QA is integrated into the frontend workflow.

# 26. Final Design Decision

The Agent Harness frontend will use a modern enterprise operations design system.

The visual language will prioritize clarity, consistency, security visibility, operational transparency, and information density.

A centralized token system will govern color, typography, spacing, and theme behavior.

Reusable components will be implemented using React, Tailwind CSS, and shadcn/ui.

**The interface must make complex agent operations understandable and governable without hiding important technical or security information.**
