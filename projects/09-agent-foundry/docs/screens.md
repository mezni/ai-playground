# Screens
# Agent Foundry

**Version:** 1.0  
**Purpose:** Define all application screens, layouts, and key interactions.  
**Audience:** Product, UX, Frontend Engineering, Architecture

---

# Overview

The MVP focuses on a simple workflow:

```text
Dashboard
    ↓
Projects
    ↓
Create Agent
    ↓
Design Workspace
    ↓
Validation
    ↓
Generate
    ↓
Download
```

The Design Workspace serves as the primary application experience.

---

# Screen Hierarchy

```text
Agent Foundry
│
├── Authentication
│   ├── Login
│   └── Access Denied
│
├── Dashboard
│
├── Projects
│   ├── Project List
│   ├── Create Agent Wizard
│   └── Import Agent
│
├── Design Workspace
│   ├── Define
│   ├── Canvas
│   ├── Validation
│   ├── YAML
│   ├── Versions
│   ├── Review
│   └── Generate
│
├── Generation
│   ├── Run Details
│   └── Artifacts
│
├── Registry
│   ├── Module Catalog
│   └── Module Details
│
└── Settings
```

---

# AUTH-001 Login

## Purpose

Authenticate users.

---

## Layout

```text
+------------------------------------+
|           Agent Foundry            |
|                                    |
|     Sign in with SSO               |
|                                    |
|    [ Microsoft Entra ID ]          |
|                                    |
+------------------------------------+
```

---

## Components

### Branding

- Product Logo
- Product Name

### Authentication

- Sign in button

### Footer

- Privacy
- Terms
- Support

---

## Actions

```text
Login
Forgot Access
```

## Identity Provider Scope

MVP v1 supports **Microsoft Entra ID only**. GitHub Enterprise and Google Workspace are listed in the backend architecture as planned providers and are enabled in v1.1. The login screen shows a single provider button in MVP.

---

# DASH-001 Dashboard

## Purpose

Application landing page.

---

## Layout

```text
+------------------------------------------------------+
| Header                                               |
+------------------------------------------------------+
| Quick Actions                                        |
+------------------------------------------------------+
| Recent Projects                                      |
+------------------------------------------------------+
| Recent Generation Runs                               |
+------------------------------------------------------+
| Team Activity                                        |
+------------------------------------------------------+
```

---

## Components

### Quick Actions

```text
Create Agent
Import Agent
Browse Registry
```

---

### Recent Projects

Columns:

```text
Name
Owner
Status
Updated
Readiness Score
```

---

### Recent Runs

Columns:

```text
Project
Status
Started
Duration
```

---

# PROJ-001 Projects List

## Purpose

View all designs.

---

## Layout

```text
+------------------------------------------------------+
| Search                                                |
+------------------------------------------------------+
| Filters                                                |
+------------------------------------------------------+
| Projects Table                                        |
+------------------------------------------------------+
```

---

## Filters

```text
Owner
Profile
Status
Risk Level
```

---

## Columns

```text
Name
Profile
Owner
Readiness
Modified Date
```

---

## Actions

```text
Open
Duplicate
Archive
Delete
```

---

# PROJ-002 Create Agent Wizard

## Purpose

Create a new agent.

---

## Step 1: Choose Creation Method

```text
○ Start from Template
○ Blank Agent
○ Import Existing Spec
```

---

## Step 2: Select Profile

```text
+--------------------+
| Prototype          |
+--------------------+

+--------------------+
| Standard           |
+--------------------+

+--------------------+
| Regulated          |
+--------------------+
```

---

## Step 3: Select Architecture

```text
+----------------------+
| Single Agent         |
+----------------------+

+----------------------+
| Router               |
+----------------------+

+----------------------+
| Orchestrator         |
+----------------------+
```

---

## Step 4: Review

Display:

```text
Included Modules
Estimated Readiness
Validation Summary
```

---

## Actions

```text
Back
Create Agent
Cancel
```

---

# PROJ-003 Import Specification

## Purpose

Import an existing agent specification.

---

## Layout

```text
+-------------------------------------+
| Upload agent.yaml                   |
+-------------------------------------+

| Validation Preview                  |

| Import                              |
+-------------------------------------+
```

---

## Components

### Upload Area

Drag-and-drop support.

### Validation Results

Display:

```text
Errors
Warnings
Info
```

---

# WORK-001 Define Screen

## Purpose

Capture business requirements.

---

## Layout

```text
+---------------------------------------------------+
| Agent Overview                                    |
+---------------------------------------------------+

| Goal                                              |
| Inputs                                            |
| Outputs                                           |
| Constraints                                       |
| KPIs                                              |
+---------------------------------------------------+
```

---

## Sections

### Overview

Fields:

```text
Name
Description
Owner
Profile
```

---

### Business Goal

```text
What should this agent accomplish?
```

---

### Inputs

List:

```text
Customer Request
Document
Event
```

---

### Outputs

List:

```text
Response
Decision
Action
```

---

### Constraints

Examples:

```text
Refund Limit
Escalation Rules
Compliance Requirements
```

---

# WORK-002 Canvas Screen

## Purpose

Design architecture visually.

---

## Layout

```text
+--------------------------------------------------------------+
| Toolbar                                                      |
+--------------------------------------------------------------+
| Palette | Canvas                         | Inspector         |
|         |                                |                   |
|         |          ReactFlow             |                   |
|         |                                |                   |
+--------------------------------------------------------------+
```

---

# Components

## Toolbar

Actions:

```text
Save
Undo
Redo
Auto Layout
Zoom
Validate
Generate
```

---

## Palette

Categories (canonical, from `registry-spec.md`):

```text
Agents
Models
Tools
Context
Memory
Guardrails
Approvals
Evaluations
Observability
Delivery
Governance
Runtime
```

---

## Canvas

Displays:

```text
Nodes
Edges
Groups
Annotations
```

---

## Inspector

Displays selected node configuration.

---

## In-Canvas Validation

Validation is not limited to WORK-003. The Canvas always shows:

- A persistent **Readiness badge** in the status bar (`89 · 0 blockers`) that updates live.
- A collapsible **Findings drawer** anchored to the bottom-right, listing the top blockers/warnings.
- Per-node severity indicators (healthy/warning/error) on each ReactFlow node.
- Clicking a finding selects and centers the affected node.

This keeps continuous validation visible during editing without forcing a tab switch.

---

# WORK-003 Validation Screen

## Purpose

Display design quality and readiness.

---

## Layout

```text
+-----------------------------------------------------+
| Readiness Score                                     |
+-----------------------------------------------------+
| Breakdown                                            |
+-----------------------------------------------------+
| Issues                                                |
+-----------------------------------------------------+
| Recommendations                                      |
+-----------------------------------------------------+
```

---

## Readiness Widget

```text
89 / 100
```

---

## Categories

```text
Safety
Reliability
Evaluation
Observability
Delivery
```

---

## Issues List

### Blocker

```text
Approval Required for Refund Tool
```

---

### Warning

```text
Fallback Model Missing
```

---

### Info

```text
Optional Eval Dataset Recommended
```

---

# WORK-004 YAML Screen

## Purpose

Advanced specification editing.

---

## Layout

```text
+------------------------------------------------------+
| YAML Editor                                          |
+------------------------------------------------------+
| Validation Output                                    |
+------------------------------------------------------+
```

---

## Components

### YAML Editor

- Syntax highlighting
- Schema validation

### Validation

Displays:

```text
Errors
Warnings
```

---

### Synchronization Status

```text
Canvas Synced
Canvas Out of Sync
```

## Sync & Dirty-State Rules

- The canvas always retains the **last valid** specification and layout.
- YAML edits are parsed and schema-validated on every change (debounced).
- While YAML has parse errors, unknown registry modules, or invalid graph edges:
  - The canvas is frozen and displays a `YAML Unsynced` banner.
  - **Save** and **Generate** are disabled.
  - Switching away from the YAML tab prompts: `Discard invalid changes?` / `Stay`.
- Applying valid YAML updates the canvas atomically; there is no partial application.
- Autosave never persists an invalid specification. The last valid snapshot remains the saved state.
- A manual **Apply Changes** action is required when the editor is in explicit-apply mode; otherwise valid YAML auto-applies after debounce.

---

# WORK-005 Versions Screen

> **Out of MVP scope (v1.1).** Automatic snapshots still occur silently; this screen and the diff viewer are deferred.

## Purpose

View and compare design history.

---

## Layout

```text
+-------------------------------+
| Version Timeline              |
+-------------------------------+

| Selected Version Details      |

| Compare Versions              |
+-------------------------------+
```

---

## Timeline

```text
V1
V2
V3
V4
```

---

## Actions

```text
Restore
Compare
View
```

---

# WORK-006 Review Mode

## Purpose

Architecture review and governance.

---

## Layout

```text
+------------------------------------------------------+
| Review Toolbar                                       |
+------------------------------------------------------+
| Review Canvas                                        |
+------------------------------------------------------+
| Findings Panel                                       |
+------------------------------------------------------+
```

---

## Overlays

### Architecture

Shows:

```text
Flows
Tools
Dependencies
```

---

### Risk

Color-coded:

```text
Green
Yellow
Orange
Red
```

---

### Approvals

Highlights:

```text
Approval Chains
```

---

### Failure Paths

Highlights:

```text
Fallbacks
Escalations
Retries
```

---

# GEN-001 Generate Screen

## Purpose

Generate deployable agent projects.

---

## Layout

```text
+---------------------------------------------------+
| Generate Agent                                    |
+---------------------------------------------------+

| Validation Summary                                |

| Generation Configuration                          |

| Generate Button                                   |
+---------------------------------------------------+
```

---

## Sections

### Validation Summary

Display:

```text
Pass
Warning
Blocker
```

---

### Generation Settings

MVP v1 supported matrix:

```text
Output Language   : python
Output Framework  : langgraph
Target Environment: local | docker | kubernetes
```

Additional languages, frameworks, and deployment targets are v1.1+. The selector only offers values present in the registry's generation catalog.

### Custom Directory Protection

- Generated code is written to managed directories only.
- `custom/` is user-owned: it is created on first generation if missing and is **never overwritten or deleted** by regeneration.
- Regeneration writes a manifest (`foundry.lock.json`) of managed files and refuses to overwrite files modified outside the manifest unless the user confirms.
- `custom/` is excluded from Verify checks and preserved in packaged artifacts.

---

## Actions

```text
Generate
```

---

# GEN-002 Generation Run Screen

## Purpose

Display live generation activity.

---

## Layout

```text
+---------------------------------------------------+
| Run Status                                        |
+---------------------------------------------------+

| Stages                                            |

| Logs                                              |
+---------------------------------------------------+
```

---

## Pipeline

```text
Parse
Resolve
Validate
Plan
Generate
Verify
Package
```

---

## Status Indicators

```text
Waiting
Running
Completed
Failed
```

---

# GEN-003 Artifact Download Screen

## Purpose

Download generated outputs.

---

## Layout

```text
+------------------------------------------------+
| Generation Complete                            |
+------------------------------------------------+

| Artifacts                                      |

| Reports                                        |
+------------------------------------------------+
```

---

## Artifacts

```text
Source Code Archive
Documentation Package
Infrastructure Package
```

---

## Reports

```text
Readiness Report
Validation Report
Generation Report
Verification Report
```

---

# REG-001 Registry Catalog

## Purpose

Browse available modules.

---

## Layout

```text
+----------------------------------------------------+
| Search                                              |
+----------------------------------------------------+

| Categories                                          |

| Module List                                         |
+----------------------------------------------------+
```

---

## Categories

```text
Models
Tools
Memory
Guardrails
Approvals
Evals
Observability
Delivery
```

---

# REG-002 Module Details

## Purpose

Display module metadata.

---

## Sections

### Overview

```text
Name
Description
Category
```

---

### Configuration Schema

Display generated configuration form.

---

### Dependencies

Display:

```text
Required Modules
Optional Modules
```

---

### Conflicts

Display:

```text
Incompatible Modules
```

---

# SET-001 Settings Screen

## Purpose

User preferences and account settings.

---

## Sections

### Profile

```text
Name
Email
Organization
```

---

### Preferences

```text
Theme
Notifications
Editor Settings
```

---

### API Access

```text
Tokens
Integrations
```

---

# MVP Screens

The MVP release includes the following screens:

```text
AUTH-001 Login

DASH-001 Dashboard

PROJ-001 Projects List
PROJ-002 Create Agent Wizard
PROJ-003 Import Specification

WORK-002 Canvas
WORK-003 Validation
WORK-004 YAML
WORK-006 Review Mode (read-only)

GEN-001 Generate Screen
GEN-002 Generation Run Screen
GEN-003 Artifact Download Screen
```

> WORK-005 Versions and the Visual/YAML Diff viewer are deferred to v1.1. Automatic version snapshots are created silently by the backend in MVP. Multi-user review sign-off is also deferred; WORK-006 is read-only in MVP.

---

# Primary MVP Flow

```text
Login
    ↓
Dashboard
    ↓
Create Agent Wizard
    ↓
Canvas
    ↓
Validation
    ↓
Review (read-only)
    ↓
Generate
    ↓
Generation Run
    ↓
Artifact Download
```

This flow enables users to create, design, validate, and generate production-ready AI agents using Agent Foundry while maintaining full synchronization with the underlying specification.
