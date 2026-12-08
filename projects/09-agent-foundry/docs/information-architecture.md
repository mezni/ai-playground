# Information Architecture
# Agent Foundry

**Version:** 1.0  
**Purpose:** Define the navigation structure, screen hierarchy, and information organization for Agent Foundry.  
**Audience:** Product, UX, Engineering, Architecture

---

# Information Architecture Principles

## Spec First

All experiences revolve around a design and its specification.

```text
Design
├── Canvas
├── Inspector
├── Validation
├── YAML
├── Versions
└── Generation
```

---

## Progressive Disclosure

Users should only see complexity when needed.

```text
Beginner
→ Templates
→ Guided Flows

Advanced
→ YAML
→ Registry
→ Custom Modules
```

---

## Lifecycle-Oriented Navigation

The navigation follows the agent engineering lifecycle.

```text
Define
→ Design
→ Validate
→ Review
→ Generate
→ Operate
```

---

## Context-Aware Workspace

Once inside a design, users remain within a unified workspace instead of constantly navigating between pages.

---

# Site Map

```text
Agent Foundry
│
├── Dashboard
│
├── Projects
│   ├── Project List
│   ├── Create Project
│   └── Project Details
│
├── Design Workspace
│   ├── Define
│   ├── Canvas
│   ├── Inspector
│   ├── Validation
│   ├── YAML
│   ├── Versions
│   └── Review Mode
│
├── Generation
│   ├── Runs
│   ├── Reports
│   └── Artifacts
│
├── Registry
│   ├── Modules
│   ├── Templates
│   ├── Categories
│   └── Validation Rules
│
├── Governance
│   ├── Reviews
│   ├── Risks
│   ├── Policies
│   └── Approvals
│
├── Administration
│   ├── Users
│   ├── Roles
│   ├── Teams
│   └── Audit Logs
│
└── Settings
    ├── Preferences
    ├── Notifications
    └── API Access
```

---

# Global Navigation

## Primary Navigation

```text
Dashboard
Projects
Registry
Governance
Administration
Settings
```

---

## Design Workspace Navigation

When a user opens a design:

```text
Design Workspace
│
├── Define
├── Canvas
├── Validation
├── YAML
├── Versions
├── Review
└── Generate
```

This becomes the user's primary navigation context.

---

# Dashboard

## Purpose

Landing page after login.

---

## Sections

### Recent Projects

```text
Customer Support Agent
Claims Processing Agent
Knowledge Assistant
```

---

### Recent Runs

```text
Successful
Failed
Running
```

---

### Team Activity

```text
Modified Designs
New Reviews
Policy Changes
```

---

### Quick Actions

```text
Create Agent
Import Agent
Browse Templates
```

---

# Projects

## Purpose

Manage all agent designs.

---

## Project List

Displays:

```text
Name
Owner
Profile
Status
Last Modified
Readiness Score
```

---

## Filters

```text
Owner
Team
Profile
Status
Risk Level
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

# Create Project Wizard

## Step 1

Choose:

```text
Template
Blank Design
Import Specification
```

---

## Step 2

Choose Profile:

```text
Prototype
Standard
Regulated
```

---

## Step 3

Choose Architecture:

```text
Single Agent
Router
Orchestrator
```

---

## Step 4

Generate Design

---

# Design Workspace

## Purpose

Primary working environment.

---

# Workspace Layout

```text
┌───────────────────────────────────────────┐
│ Header                                    │
├──────────────┬────────────────────────────┤
│ Navigation   │ Main Workspace             │
│              │                            │
│ Define       │                            │
│ Canvas       │                            │
│ Validation   │                            │
│ YAML         │                            │
│ Versions     │                            │
│ Review       │                            │
└──────────────┴────────────────────────────┘
```

---

# Define View

## Purpose

Capture business requirements.

---

## Sections

### Agent Purpose

```text
Name
Description
Goal
```

---

### Inputs

```text
Requests
Documents
Events
```

---

### Outputs

```text
Response
Decision
Action
```

---

### Constraints

```text
Business Rules
Escalation Rules
```

---

### KPIs

```text
Accuracy
Resolution Rate
Latency
Cost
```

---

# Canvas View

## Purpose

Visual architecture design.

---

# Layout

```text
┌──────────────────────────────────────────────┐
│ Toolbar                                      │
├───────┬───────────────────────┬──────────────┤
│Palette│ Canvas                │ Inspector    │
│       │                       │              │
│       │ ReactFlow             │ Node Config  │
│       │                       │              │
└───────┴───────────────────────┴──────────────┘
```

---

## Components

### Toolbar

Actions:

```text
Save
Validate
Generate
Auto Layout
Zoom
```

---

### Palette

Categories (canonical):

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

### Canvas

Displays:

```text
Nodes
Edges
Groups
Annotations
```

---

### Inspector

Displays selected node configuration.

---

# Validation View

## Purpose

Display production readiness.

---

## Sections

### Readiness Score

```text
0 - 100
```

---

### Breakdown

```text
Safety
Reliability
Evaluation
Observability
Delivery
```

---

### Findings

Types:

```text
Blocker
Warning
Info
```

---

### Recommendations

Suggested fixes.

---

# YAML View

## Purpose

Advanced specification editing.

---

## Sections

### Editor

```yaml
agent:
  role: support-agent
```

---

### Validation Results

Inline schema validation.

---

### Synchronization Status

```text
Canvas Synced
Canvas Unsynced
```

---

# Versions View

## Purpose

Track change history.

---

## Sections

### Version Timeline

```text
v1
v2
v3
```

---

### Compare

```text
Canvas Diff
YAML Diff
```

---

### Restore

```text
Restore Version
```

---

# Review Mode

## Purpose

Architecture review and governance.

---

## Review Views

### Architecture View

Shows:

```text
System Structure
Dependencies
Modules
```

---

### Risk View

Shows:

```text
Low Risk
Medium Risk
High Risk
Critical Risk
```

---

### Approval View

Shows:

```text
Tool
 ↓
Approval
 ↓
Execution
```

---

### Failure View

Shows:

```text
Failures
Fallbacks
Escalations
```

---

# Generation Area

## Purpose

Generate production-ready projects.

---

# Runs

Displays:

```text
Current Runs
Completed Runs
Failed Runs
```

---

# Run Details

Pipeline:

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

# Reports

Types:

```text
Validation Report
Readiness Report
Generation Report
Verification Report
```

---

# Artifacts

Downloads:

```text
ZIP Package
Generated Source
Documentation
```

---

# Registry

## Purpose

Manage reusable modules.

---

# Modules

Categories (canonical):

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

## Module Details

Displays:

```text
Metadata
Configuration Schema
Dependencies
Conflicts
Examples
```

---

# Templates

Displays:

```text
Single Agent
Router
Orchestrator
```

and organization-specific templates.

---

# Governance

## Purpose

Manage policies and reviews.

---

# Reviews

Displays:

```text
Pending Reviews
Completed Reviews
```

---

# Risks

Displays:

```text
Critical Designs
Compliance Gaps
Policy Violations
```

---

# Policies

Displays:

```text
Approval Policies
Validation Rules
Safety Policies
```

---

# Administration

## Users

```text
Directory
Assignments
```

---

## Roles

Canonical 5-role RBAC model (authoritative across all docs):

```text
Viewer
Reviewer
Builder
Administrator
Registry Maintainer
```

| Role | Read | Edit Design | Validate | Generate | Approve | Manage Registry | Admin |
|------|------|-------------|----------|----------|---------|-----------------|-------|
| Viewer | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Reviewer | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Builder | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Registry Maintainer | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Administrator | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

Enforcement is server-side; the UI only hides or disables controls according to this matrix.

---

## Teams

```text
Team Membership
Ownership
```

---

## Audit Logs

Tracks:

```text
Login
Save
Version
Generate
Download
Approve
```

---

# Settings

## User Preferences

```text
Theme
Layout
Notifications
```

---

## Notifications

```text
Email
In-App
Webhook
```

---

## API Access

```text
Tokens
Integrations
```

---

# MVP Navigation Structure

```text
Dashboard
│
├── Projects
│   ├── Create (Template, Blank, Import)
│   ├── Open
│   └── Import
│
└── Design Workspace
    ├── Canvas
    ├── Validation
    ├── YAML
    ├── Review (read-only, WORK-006)
    └── Generate
```

> Versions (WORK-005), Visual/YAML Diff, and multi-user review sign-off are **not** part of the MVP navigation; automatic version snapshots are created silently by the backend.

This simplified structure delivers the complete MVP workflow:

```text
Create Agent
      ↓
Design
      ↓
Validate
      ↓
Generate
      ↓
Download
```

while providing a scalable information architecture that supports future capabilities such as governance, collaboration, operations, and AI-assisted design.
