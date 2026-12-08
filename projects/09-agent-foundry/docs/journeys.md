# User Journeys
# Agent Foundry

**Version:** 1.0  
**Purpose:** Define the primary end-to-end user journeys for the Agent Foundry platform.  
**Audience:** Product, UX, Engineering, Architecture

---

# Overview

Agent Foundry supports the complete lifecycle of AI agent engineering.

```text
Define
    ↓
Design
    ↓
Validate
    ↓
Review
    ↓
Generate
    ↓
Deploy
    ↓
Operate
```

The MVP focuses on:

```text
Design
    ↓
Validate
    ↓
Generate
```

---

# User Types

## Agent Builder

Designs and configures agent architectures.

### Goals

- Create agents quickly
- Avoid configuration mistakes
- Generate production-ready projects

---

## Reviewer / Architect

Evaluates architecture quality and risks.

### Goals

- Review controls
- Verify approvals
- Assess readiness

---

## Product Owner

Reviews business behavior and capability.

### Goals

- Understand the architecture
- Understand risks
- Approve intended functionality

---

# Journey 1: Create Agent from Template

## Goal

Create a production-ready agent in minutes.

---

## Trigger

User clicks:

```text
New Agent
```

---

## Flow

```text
Dashboard
    ↓
New Agent
    ↓
Select Profile
    ↓
Select Architecture Pattern
    ↓
Generate Design
    ↓
Canvas Opens
```

---

## Detailed Steps

### Step 1

User opens dashboard.

### Step 2

User clicks:

```text
Create Agent
```

### Step 3

User selects profile:

```text
Prototype
Standard
Regulated
```

### Step 4

User selects architecture:

```text
Single Agent
Router
Orchestrator
```

### Step 5

Agent Foundry creates:

- Specification
- Layout
- Baseline controls

### Step 6

Canvas displays generated design.

### Step 7

Initial readiness evaluation runs.

### Step 8

User begins customization.

---

## Success Criteria

✅ Agent created

✅ No validation blockers

✅ Readiness score displayed

---

# Journey 2: Build an Agent from Scratch

## Goal

Create a fully customized agent architecture.

---

## Flow

```text
New Agent
    ↓
Blank Design
    ↓
Add Nodes
    ↓
Configure Nodes
    ↓
Connect Nodes
    ↓
Validate
```

---

## Detailed Steps

### Step 1

User creates empty design.

### Step 2

Default Agent node appears.

### Step 3

User opens palette.

### Step 4

User adds modules:

```text
Model
Tool
Guardrail
Approval
Memory
```

### Step 5

User connects nodes.

### Step 6

Inspector is used for configuration.

### Step 7

Readiness panel updates continuously.

---

## Success Criteria

✅ Architecture completed

✅ Validation passes

✅ YAML generated automatically

---

# Journey 3: Configure an Agent

## Goal

Configure all architectural components.

---

## Flow

```text
Select Node
    ↓
Open Inspector
    ↓
Edit Configuration
    ↓
Update Specification
```

---

## Example

User selects:

```text
Refund Tool
```

Inspector displays:

```text
Name
Schema
Permissions
Timeout
Retries
```

User changes:

```text
Permission = Irreversible
```

System response:

```text
Approval Required
```

Readiness warning generated.

---

## Success Criteria

✅ Configuration stored

✅ Validation updated

✅ Changes reflected in YAML

---

# Journey 4: Review Production Readiness

## Goal

Understand whether the agent is production-ready.

---

## Flow

```text
Design Changes
    ↓
Validation Engine
    ↓
Readiness Calculation
    ↓
Recommendations
```

---

## Readiness Categories

```text
Safety
Reliability
Evaluation
Observability
Delivery
```

---

## Example

System displays:

```text
Readiness Score: 72/100
```

Issues:

```text
Missing Approval Gate
Missing Fallback Model
Missing Eval Dataset
```

---

## User Actions

User clicks issue.

Canvas focuses affected node.

Suggested fix displayed.

---

## Success Criteria

✅ User understands gaps

✅ User resolves issues

✅ Score improves

---

# Journey 5: Review Architecture

## Goal

Allow architects and stakeholders to review designs.

---

## Flow

```text
Open Design
    ↓
Enter Review Mode
    ↓
Enable Overlays
    ↓
Review Approvals
    ↓
Review Risks
```

---

## Available Views

### Architecture View

Shows:

```text
Agent Flow
Tools
Dependencies
```

---

### Risk View

Highlights:

```text
Read Action
Write Action
Irreversible Action
```

---

### Approval View

Highlights:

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
Primary Model
 ↓
Fallback Model
 ↓
Escalation
```

---

## Success Criteria

✅ Architecture understood

✅ Risks identified

✅ Approvals visible

---

# Journey 6: Edit YAML Directly

## Goal

Support advanced users.

---

## Flow

```text
Open YAML View
    ↓
Modify Specification
    ↓
Validate
    ↓
Update Canvas
```

---

## Example

User adds:

```yaml
approvalRequired: true
```

Canvas updates automatically.

Approval node appears.

---

## Success Criteria

✅ Changes synchronize

✅ Canvas updates

✅ No data loss

---

# Journey 7: Import Existing Agent

## Goal

Visualize existing agent specifications.

---

## Flow

```text
Upload agent.yaml
        ↓
Parse
        ↓
Generate Layout
        ↓
Render Canvas
        ↓
Run Validation
```

---

## Example

Imported:

```yaml
customer-support-agent
```

Agent Foundry generates:

```text
Agent Node
Model Node
Tools
Guardrails
```

---

## Success Criteria

✅ Spec imported

✅ Canvas generated

✅ Validation completed

---

# Journey 8: Generate Project

## Goal

Generate production-ready source code.

---

## Flow

```text
Ready Design
      ↓
Generate
      ↓
Parse
      ↓
Resolve
      ↓
Validate (+ Readiness)
      ↓
Plan
      ↓
Generate
      ↓
Verify
      ↓
Package
```

---

## User Experience

Generation dashboard displays the canonical 7 stages:

```text
[✓] Parse
[✓] Resolve
[✓] Validate
[✓] Plan
[✓] Generate
[ ] Verify
[ ] Package
```

Updates stream live.

---

## Outputs

Generated:

- Source Code
- Documentation
- Reports
- Infrastructure Files

---

## Success Criteria

✅ Generation succeeds

✅ Reports produced

✅ Artifacts downloadable

---

# Journey 9: Version and Compare Designs

## Goal

Track architecture evolution.

---

## Flow

```text
Save Design
      ↓
Version Created
      ↓
Open History
      ↓
Compare Versions
```

---

## Comparison Types

### Visual Diff

Shows:

```text
Added Node
Removed Node
Changed Connection
```

---

### YAML Diff

Shows:

```text
Added Configuration
Removed Setting
```

---

## Success Criteria

✅ Changes understood

✅ Architecture evolution visible

---

# Journey 10: Define a Production Agent

## Goal

Capture business and operational requirements before design.

---

## Flow

```text
Create Agent
      ↓
Define Goal
      ↓
Define Inputs
      ↓
Define Outputs
      ↓
Define Constraints
      ↓
Define KPIs
      ↓
Generate Architecture
```

---

## Example

User enters:

```text
Create a customer support assistant
that can issue refunds up to $500.
```

System captures:

### Goal

Resolve support requests.

### Constraints

Refunds above $500 require approval.

### KPIs

- 95% resolution rate
- 10-second response target

---

## Success Criteria

✅ Requirements documented

✅ Architecture aligned to business needs

---

# Journey 11: Future AI-Assisted Design

## Goal

Generate an architecture from natural language.

---

## Flow

```text
Describe Agent
      ↓
AI Analysis
      ↓
Generate Spec
      ↓
Generate Canvas
      ↓
Generate Controls
      ↓
Validate
```

---

## Example Input

```text
Build a banking assistant
that can transfer funds
with manager approval.
```

---

## Generated Output

Architecture:

```text
Orchestrator
 ↓
Account Specialist
 ↓
Transfer Tool
 ↓
Approval Gate
```

Controls:

```text
Guardrails
Approval
Observability
Eval Suite
```

---

## Success Criteria

✅ Initial architecture generated

✅ Editable design produced

✅ Readiness score calculated

---

# MVP User Journey

The complete MVP journey is:

```text
Dashboard
    ↓
Create Agent
    ↓
Choose Template
    ↓
Canvas
    ↓
Configure Components
    ↓
Continuous Validation
    ↓
Readiness Review
    ↓
Architecture Review (read-only)
    ↓
Generate
    ↓
Download Project
```

> MVP includes read-only architecture review (Journey 5) and silent automatic version snapshots. Multi-user sign-off and version comparison (Journey 9 UI) are deferred to v1.1.

This journey delivers the first end-to-end value of Agent Foundry: enabling users to visually design an AI agent, validate it against production requirements, and generate a deployable project without manually authoring specifications.
