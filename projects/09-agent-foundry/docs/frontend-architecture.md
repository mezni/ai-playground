# Frontend Architecture
# Agent Foundry

**Version:** 1.0  
**Frontend Stack:** React + TypeScript + ReactFlow + Zustand + React Query + Tailwind CSS + shadcn/ui  
**Architecture Style:** Feature-Based Modular Architecture  
**Goal:** Build a scalable, maintainable, and extensible frontend platform for agent engineering.

---

# Architecture Principles

## Spec First

The frontend never becomes the source of truth.

```text
Backend Specification
        ⇅
Frontend State
        ⇅
Canvas
Inspector
YAML Editor
```

All UI updates ultimately modify the underlying specification.

---

## Feature-Based Structure

Code is organized by business capability.

Avoid:

```text
components/
pages/
hooks/
utils/
```

organized globally.

Prefer:

```text
features/
  canvas/
  validation/
  generation/
  registry/
```

---

## Separation of Concerns

```text
UI Components
        ↓
Feature Layer
        ↓
Application State
        ↓
API Layer
        ↓
Backend
```

---

## Registry-Driven UI

The frontend must not hardcode:

- Tool types
- Model types
- Validation forms
- Categories

Everything comes from the Registry API.

---

# High-Level Architecture

```text
┌─────────────────────────────────────┐
│             React App               │
└─────────────────────────────────────┘
                │
                ▼

┌─────────────────────────────────────┐
│          Presentation Layer         │
│                                     │
│ Pages                              │
│ Layouts                            │
│ Components                         │
└─────────────────────────────────────┘
                │
                ▼

┌─────────────────────────────────────┐
│           Feature Layer             │
│                                     │
│ Canvas                             │
│ Validation                         │
│ Generation                         │
│ Registry                           │
│ Review                             │
└─────────────────────────────────────┘
                │
                ▼

┌─────────────────────────────────────┐
│           Application State         │
│                                     │
│ Zustand                            │
│ React Query                        │
└─────────────────────────────────────┘
                │
                ▼

┌─────────────────────────────────────┐
│             API Layer               │
└─────────────────────────────────────┘
                │
                ▼

┌─────────────────────────────────────┐
│               Backend               │
└─────────────────────────────────────┘
```

---

# Recommended Folder Structure

```text
src/
│
├── app/
│
├── layouts/
│
├── pages/
│
├── features/
│
├── services/
│
├── stores/
│
├── hooks/
│
├── components/
│
├── types/
│
├── routes/
│
├── utils/
│
├── styles/
│
└── assets/
```

---

# Detailed Structure

```text
src/
│
├── app/
│   ├── App.tsx
│   ├── providers.tsx
│   └── router.tsx
│
├── routes/
│   ├── public-routes.tsx
│   └── protected-routes.tsx
│
├── pages/
│   ├── dashboard/
│   ├── projects/
│   ├── registry/
│   └── settings/
│
├── layouts/
│   ├── main-layout.tsx
│   ├── workspace-layout.tsx
│   └── auth-layout.tsx
│
├── features/
│   ├── design/
│   ├── canvas/
│   ├── inspector/
│   ├── validation/
│   ├── yaml/
│   ├── generation/
│   ├── review/
│   ├── versions/
│   ├── registry/
│   └── define/
│
├── services/
│   ├── api-client.ts
│   ├── websocket.ts
│   └── auth.ts
│
├── stores/
│   ├── design-store.ts
│   ├── canvas-store.ts
│   └── ui-store.ts
│
├── components/
│   ├── ui/
│   ├── forms/
│   ├── tables/
│   └── charts/
│
├── hooks/
├── types/
├── utils/
└── styles/
```

---

# Application Shell

The application shell remains persistent.

```text
┌──────────────────────────────────────────┐
│ Header                                   │
├──────────────┬───────────────────────────┤
│ Sidebar      │ Workspace                 │
│ Navigation   │ Content Area              │
└──────────────┴───────────────────────────┘
```

---

# Routing Architecture

## Public Routes

```text
/login
```

---

## Protected Routes

```text
/dashboard

/projects

/projects/:projectId

/projects/:projectId/design

/projects/:projectId/yaml

/projects/:projectId/validation

/projects/:projectId/review

/projects/:projectId/generate

/registry

/settings
```

---

# Layout Architecture

## Main Layout

Used for:

```text
Dashboard
Projects
Registry
Settings
```

---

## Workspace Layout

Used for:

```text
Design Workspace
```

Contains:

```text
Header
Workspace Tabs
Sidebar
Content Area
```

---

## Auth Layout

Used for:

```text
Login
```

---

# State Management

## Principles

### Server State

Managed with:

```text
React Query
```

Handles:

- Projects
- Runs
- Registry
- Validation
- Generation

---

### Client State

Managed with:

```text
Zustand
```

Handles:

- Selected node
- Open panels
- Current viewport
- UI preferences

---

# Store Architecture

## Design Store

```typescript
DesignStore
```

Responsibilities:

```text
Current Design
Current Version
Unsaved Changes
Readiness
```

---

## Canvas Store

```typescript
CanvasStore
```

Responsibilities:

```text
Selected Node
Nodes
Edges
Viewport
```

---

## UI Store

```typescript
UIStore
```

Responsibilities:

```text
Theme
Dialogs
Notifications
Panel State
```

---

# Feature Architecture

Each feature owns:

```text
Components
Hooks
Types
Services
```

Example:

```text
features/
└── canvas/
    ├── components/
    ├── hooks/
    ├── services/
    ├── types/
    └── index.ts
```

---

# Canvas Feature

## Responsibilities

- ReactFlow integration
- Node rendering
- Edge rendering
- Selection management

### Components

```text
Canvas
CanvasToolbar
NodeRenderer
EdgeRenderer
MiniMap
Controls
```

---

# Palette Feature

## Responsibilities

- Module search
- Drag-and-drop
- Registry integration

### Components

```text
Palette
CategoryGroup
PaletteItem
SearchBar
```

---

# Inspector Feature

## Responsibilities

- Node configuration
- Schema-driven forms

### Components

```text
Inspector
ConfigForm
FieldRenderer
ValidationSummary
```

---

# Validation Feature

## Responsibilities

- Readiness display
- Validation findings
- Recommendations

### Components

```text
ReadinessScore
CategoryBreakdown
IssueList
IssueCard
```

---

# YAML Feature

## Responsibilities

- Specification editing
- Synchronization status

### Components

```text
YamlEditor
ValidationPanel
SyncIndicator
```

---

# Generation Feature

## Responsibilities

- Run generation
- Monitor progress
- Download artifacts

### Components

```text
GenerateForm
RunTimeline
LogsPanel
ArtifactList
```

---

# Review Feature

## Responsibilities

- Architecture review
- Risk overlays
- Approval visualization

### Components

```text
ReviewView
RiskOverlay
ApprovalMap
FailureMap
```

---

# Registry Feature

## Responsibilities

- Module browser
- Module metadata

### Components

```text
ModuleCatalog
ModuleCard
ModuleDetail
SchemaViewer
```

---

# API Layer

All API calls go through a central client.

```typescript
services/api-client.ts
```

Avoid:

```typescript
fetch(...)
```

inside components.

---

# API Services

```text
ProjectService
RegistryService
ValidationService
GenerationService
VersionService
AuthService
```

---

# Example

```typescript
registryService.getModules()
```

instead of:

```typescript
fetch('/api/modules')
```

---

# Type System

Centralized:

```text
types/
```

---

## Core Types

```typescript
AgentSpec
Design
Version
Module
ValidationIssue
GenerationRun
```

---

## Example

```typescript
interface Design {
  id: string;
  name: string;
  spec: AgentSpec;
  layout: Layout;
}
```

---

# ReactFlow Architecture

## Structural Node Types

These represent architecture topology and are not palette categories.

```text
AgentNode        (single-agent)
RouterNode
OrchestratorNode
```

---

## Module Node Types

One node type per canonical registry category.

```text
AgentNode
ModelNode
ToolNode
ContextNode
MemoryNode
GuardrailNode
ApprovalNode
EvalNode
ObservabilityNode
DeliveryNode
GovernanceNode
RuntimeNode
```

> The category → node → icon → color mapping is authoritative in `registry-spec.md`.

---

## Edge Types

```text
ControlFlowEdge
DataFlowEdge
ApprovalEdge
GuardrailEdge
```

---

# Form Architecture

Forms are generated from schemas.

Schema:

```json
{
  "temperature": {
    "type": "number"
  }
}
```

↓

Render:

```text
Slider
Validation
Default Value
Help Text
```

---

# Workspace Tabs

```text
Define
Canvas
Validation
YAML
Versions
Review
Generate
```

Each tab is a feature boundary.

---

# Realtime Architecture

WebSocket used for:

```text
Generation Progress
Validation Updates
Notifications
```

---

# Error Handling

Global Error Boundary

```typescript
ErrorBoundary
```

Handles:

```text
React Errors
Rendering Failures
Unexpected Exceptions
```

---

# Notifications

Single notification system.

```text
Success
Warning
Error
Info
```

Rendered through:

```text
Toast Provider
```

---

# Performance Strategy

## ReactFlow Optimization

Use:

```text
Memoized Nodes
Memoized Edges
Virtual Rendering
```

---

## Query Optimization

Use:

```text
React Query Cache
```

Avoid duplicate API calls.

---

## Lazy Loading

Page-level code splitting.

```typescript
lazy(() => import(...))
```

---

# Security Considerations

Frontend must never:

- Store secrets
- Evaluate arbitrary YAML
- Trust client-side validation

Backend remains authoritative.

---

# Testing Strategy

## Unit Tests

Tool:

```text
Vitest
```

Coverage:

- Components
- Hooks
- Stores

---

## Integration Tests

Tool:

```text
React Testing Library
```

Coverage:

- Forms
- Workspace flows

---

## End-to-End Tests

Tool:

```text
Playwright
```

Coverage:

```text
Create Agent
Edit Design
Validate
Generate
Download
```

---

# MVP Architecture Scope

Included:

✅ Dashboard

✅ Projects

✅ Create Agent Wizard

✅ Canvas

✅ Inspector

✅ Validation

✅ YAML Editor

✅ Generation Workflow

✅ Artifact Downloads

---

# Future Architecture Extensions

### Collaboration

```text
Presence
Comments
Live Editing
```

### AI Assistant

```text
Describe Agent
Generate Architecture
Recommend Improvements
```

### Operations

```text
Trace Replay
Runtime Metrics
Failure Analysis
```

---

# Frontend Architecture Summary

Agent Foundry uses a **feature-based React architecture** where the design workspace is the central experience. ReactFlow powers visual architecture modeling, Zustand manages local interaction state, React Query manages server state, and all business capabilities are organized into independent feature modules. This structure allows the platform to scale from an MVP visual editor into a full enterprise Agent Engineering Platform while remaining maintainable and extensible.
