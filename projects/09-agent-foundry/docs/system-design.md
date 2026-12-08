# Design System
# Agent Foundry

**Version:** 1.0  
**Design Philosophy:** Enterprise · Modern · Technical · Productive  
**Framework:** React + TypeScript + Tailwind CSS + shadcn/ui  
**Theme:** Light First, Dark Mode Ready

---

# Design Principles

## Clarity Over Decoration

Agent Foundry is an engineering platform.

The UI should prioritize:

- Readability
- Information density
- Discoverability
- Productivity

over visual embellishment.

---

## Visual Hierarchy

Users should immediately identify:

1. Current project
2. Readiness status
3. Active workspace
4. Validation issues
5. Primary action

---

## Consistency

The same concepts should always look the same.

Examples:

| Concept | Color |
|----------|--------|
| Success | Green |
| Warning | Amber |
| Error | Red |
| Info | Blue |
| Draft | Gray |

---

## Progressive Disclosure

Advanced options remain hidden until needed.

Example:

```text
Basic Tool Settings
↓
Show Advanced Settings
```

---

# Layout System

## Grid

```text
12 Column Grid
```

Desktop:

```text
1440px
```

Max Content Width:

```text
1600px
```

Canvas Pages:

```text
Full Width
```

---

# Spacing System

| Token | Value |
|---------|---------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |
| 3xl | 64px |

---

# Color Palette

---

## Brand Colors

### Primary

```css
Primary-50   #EFF6FF
Primary-100  #DBEAFE
Primary-500  #3B82F6
Primary-600  #2563EB
Primary-700  #1D4ED8
```

Used for:

- Primary actions
- Links
- Interactive elements

---

## Neutral Colors

```css
Gray-50   #F9FAFB
Gray-100  #F3F4F6
Gray-200  #E5E7EB
Gray-300  #D1D5DB
Gray-500  #6B7280
Gray-700  #374151
Gray-900  #111827
```

Used for:

- Text
- Backgrounds
- Borders

---

## Semantic Colors

### Success

```css
Green-500 #22C55E
Green-600 #16A34A
```

Used for:

- Passed validation
- Successful generation

---

### Warning

```css
Amber-500 #F59E0B
Amber-600 #D97706
```

Used for:

- Warnings
- Incomplete configurations

---

### Error

```css
Red-500 #EF4444
Red-600 #DC2626
```

Used for:

- Validation blockers
- Failed jobs

---

### Info

```css
Blue-500 #3B82F6
Blue-600 #2563EB
```

Used for:

- Recommendations
- Guidance

---

# Risk Colors

Used in Review Mode.

| Risk Level | Color |
|-----------|--------|
| Low | Green |
| Medium | Yellow |
| High | Orange |
| Critical | Red |

---

## Risk Palette

```css
Risk-Low      #22C55E
Risk-Medium   #EAB308
Risk-High     #F97316
Risk-Critical #DC2626
```

---

# Typography

## Font Family

```css
Inter
```

Fallback:

```css
system-ui
sans-serif
```

---

# Type Scale

## Display

```css
48px
Weight: 700
```

Used for:

- Landing pages

---

## H1

```css
32px
Weight: 700
```

Used for:

- Page titles

---

## H2

```css
24px
Weight: 600
```

Used for:

- Section titles

---

## H3

```css
20px
Weight: 600
```

Used for:

- Subsections

---

## Body

```css
14px
Weight: 400
```

Default content.

---

## Small

```css
12px
Weight: 400
```

Validation messages.

---

## Code

```css
JetBrains Mono
13px
```

Used for:

- YAML
- JSON
- Logs

---

# Shadows

## Small

```css
0 1px 2px rgba(0,0,0,0.05)
```

Cards

---

## Medium

```css
0 4px 6px rgba(0,0,0,0.1)
```

Panels

---

## Large

```css
0 10px 15px rgba(0,0,0,0.15)
```

Dialogs

---

# Border Radius

| Token | Value |
|--------|--------|
| sm | 4px |
| md | 8px |
| lg | 12px |
| xl | 16px |

---

# Application Layout

## Top Navigation

Height:

```css
64px
```

Contains:

```text
Logo
Navigation
Search
User Menu
```

---

## Left Navigation

Width:

```css
240px
```

Contains:

```text
Dashboard
Projects
Registry
Governance
Settings
```

---

## Canvas Layout

```text
Palette
   │
Canvas
   │
Inspector
```

---

### Palette

```css
280px
```

---

### Inspector

```css
360px
```

---

### Canvas

```css
Flexible
```

---

# Core Components

---

# Button

## Primary

```text
Generate
Create Agent
Save
```

Style:

```css
Background: Primary-600
Text: White
```

---

## Secondary

```text
Cancel
Back
Export
```

Style:

```css
Border
Transparent Background
```

---

## Destructive

```text
Delete
Archive
Remove
```

Style:

```css
Background: Red-600
```

---

# Card

Used for:

- Templates
- Projects
- Modules

Structure:

```text
Title
Description
Metadata
Actions
```

---

# Badge

Used for:

```text
Status
Profile
Risk
Validation
```

Examples:

```text
Draft
Ready
Warning
Critical
```

---

# Tabs

Used throughout workspace.

Example:

```text
Define
Canvas
Validation
YAML
Review
Generate
```

---

# Dialog

Used for:

```text
Confirm Delete
Generate Agent
Import Design
```

---

# Toast Notifications

Position:

```text
Top Right
```

Duration:

```text
4 seconds
```

Types:

```text
Success
Warning
Error
Info
```

---

# Form Controls

---

## Input

Used for:

```text
Name
Description
Owner
```

---

## Text Area

Used for:

```text
Prompt
Goal
Instructions
```

---

## Select

Used for:

```text
Provider
Model
Permission
Profile
```

---

## Toggle

Used for:

```text
Tracing
Observability
Approvals
```

---

# Readiness Components

---

## Readiness Score

```text
87 / 100
```

Size:

```css
72px
```

Displayed prominently.

---

## Category Score

```text
Safety        95
Reliability   80
```

Progress bar.

---

## Validation Item

Structure:

```text
Icon
Severity
Message
Fix Recommendation
```

---

### Blocker

```css
Red
```

---

### Warning

```css
Amber
```

---

### Info

```css
Blue
```

---

# Canvas Components

---

## Agent Node

```text
Agent
```

Color:

```css
Blue
```

---

## Tool Node

```text
Tool
```

Color:

```css
Purple
```

---

## Guardrail Node

```text
Guardrail
```

Color:

```css
Green
```

---

## Approval Node

```text
Approval
```

Color:

```css
Orange
```

---

## Eval Node

```text
Evaluation
```

Color:

```css
Teal
```

---

## Delivery Node

```text
Deployment
```

Color:

```css
Gray
```

---

# Node Status Indicators

## Healthy

```text
✓
Green
```

---

## Warning

```text
!
Amber
```

---

## Error

```text
✕
Red
```

---

## Locked

```text
🔒
Gray
```

Profile-required nodes.

---

# Review Mode Visuals

---

## Approval Flow

```css
Orange Border
```

---

## Failure Path

```css
Red Dashed Line
```

---

## Fallback Path

```css
Blue Dashed Line
```

---

## Risk Overlay

### Low Risk

```css
Green Glow
```

### Medium Risk

```css
Yellow Glow
```

### High Risk

```css
Orange Glow
```

### Critical

```css
Red Glow
```

---

# Icons

Recommended:

```text
Lucide React
```

Examples:

| Entity | Icon |
|----------|---------|
| Agent | Bot |
| Model | Brain |
| Tool | Wrench |
| Guardrail | Shield |
| Approval | User Check |
| Memory | Database |
| Eval | CheckCircle |
| Delivery | Rocket |
| Validation | Triangle Alert |
| Success | Check |
| Error | X |
| Generate | Sparkles |

---

# Empty States

Every screen must include helpful empty states.

---

## Projects

```text
No projects yet.

Create your first agent.
```

Button:

```text
Create Agent
```

---

## Canvas

```text
Start by adding a model
or selecting a template.
```

---

## Runs

```text
No generation runs found.
```

---

# Loading States

Use:

```text
Skeleton Components
```

Avoid:

```text
Spinners for entire pages
```

---

# Dark Mode (Future)

Support planned.

Colors should use design tokens.

Never hardcode:

```css
#ffffff
#000000
```

inside components.

---

# Accessibility

Target:

```text
WCAG 2.1 AA
```

Requirements:

- Keyboard navigation
- Screen reader support
- Focus states
- Color contrast compliance

---

# Design Tokens Summary

```text
Colors
Typography
Spacing
Radius
Shadows
Icons
```

must be implemented as reusable tokens and consumed throughout the application.

---

# MVP Component Library

## Priority 1

- Button
- Card
- Input
- Select
- Dialog
- Tabs
- Badge

---

## Priority 2

- Readiness Score
- Validation Item
- ReactFlow Node Components
- Inspector Forms

---

## Priority 3

- Diff Viewer
- Risk Overlay
- Review Panel
- Generation Timeline

The design system should ensure Agent Foundry feels like a modern enterprise engineering platform, combining the usability of Figma with the operational rigor of GitHub, Azure AI Foundry, and Visual Studio.
