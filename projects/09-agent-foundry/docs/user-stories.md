# User Stories
# Agent Foundry

**Version:** 1.0  
**Status:** MVP + Future Releases  
**Purpose:** Define functional requirements from the user's perspective.  
**Audience:** Product, UX, Engineering, QA

---

# Epic 1: Create and Design an Agent

## US-001 Create Agent from Template

**As an** Agent Builder  
**I want** to create an agent from a predefined template  
**So that** I can start with a production-ready architecture.

### Acceptance Criteria

- User can create a new agent.
- User can select a profile:
  - Prototype
  - Standard
  - Regulated
- User can select an architecture:
  - Single Agent
  - Router
  - Orchestrator
- System generates:
  - Specification
  - Layout
  - Validation baseline
- Initial readiness score is displayed.

---

## US-002 Create Blank Agent

**As an** Agent Builder  
**I want** to start with a blank canvas  
**So that** I can build a custom architecture.

### Acceptance Criteria

- User can create an empty design.
- Default Agent node exists.
- Canvas is editable.
- Validation starts immediately.

---

## US-003 Save Agent Design

**As an** Agent Builder  
**I want** to save my design  
**So that** I can continue later.

### Acceptance Criteria

- Save action persists design.
- Autosave is supported.
- Save status is visible.

---

## US-004 Load Existing Design

**As an** Agent Builder  
**I want** to reopen previous designs  
**So that** I can continue working.

### Acceptance Criteria

- Designs are listed.
- Canvas is restored.
- Validation reruns automatically.

---

# Epic 2: Visual Design

## US-005 Add Node

**As an** Agent Builder  
**I want** to drag modules onto the canvas  
**So that** I can construct an architecture visually.

### Acceptance Criteria

- Modules are available from a palette.
- Drag-and-drop creates nodes.
- New nodes use default configuration.

---

## US-006 Remove Node

**As an** Agent Builder  
**I want** to remove unnecessary nodes  
**So that** I can simplify my architecture.

### Acceptance Criteria

- User can delete eligible nodes.
- Mandatory nodes cannot be removed.
- Validation updates automatically.

---

## US-007 Connect Nodes

**As an** Agent Builder  
**I want** to connect components together  
**So that** I can define execution flow.

### Acceptance Criteria

- Compatible connections are allowed.
- Invalid connections are blocked.
- Tooltips explain invalid connections.

---

## US-008 Group Nodes

**As an** Agent Builder  
**I want** to group related nodes  
**So that** large architectures remain manageable.

### Acceptance Criteria

- Nodes can be grouped.
- Groups can collapse and expand.
- Group state persists.

---

# Epic 3: Configuration

## US-009 Configure Agent

**As an** Agent Builder  
**I want** to define the agent's role and objectives  
**So that** behavior is clearly defined.

### Acceptance Criteria

User can define:

- Role
- Goal
- Inputs
- Outputs
- Constraints
- Escalation rules

---

## US-010 Configure Modules

**As an** Agent Builder  
**I want** to configure module properties  
**So that** components behave correctly.

### Acceptance Criteria

- Selecting a node opens the Inspector.
- Schema-driven forms are generated automatically.
- Field-level validation is supported.

---

## US-011 Configure Models

**As an** Agent Builder  
**I want** to select model providers and fallback models  
**So that** my agent remains reliable.

### Acceptance Criteria

- Primary model can be selected.
- Fallback model can be selected.
- Routing strategies can be configured.

---

## US-012 Configure Tools

**As an** Agent Builder  
**I want** to control tool behavior and permissions  
**So that** agent actions remain safe.

### Acceptance Criteria

Permissions:

- Read
- Write
- Irreversible

Tool limits:

- Timeout
- Retry count
- Approval requirements

---

# Epic 4: Validation and Readiness

## US-013 Continuous Validation

**As an** Agent Builder  
**I want** validation to run continuously  
**So that** issues are identified early.

### Acceptance Criteria

- Validation runs after changes.
- Findings appear automatically.
- Validation completes within target SLA.

---

## US-014 View Readiness Score

**As an** Agent Builder  
**I want** to see a readiness score  
**So that** I understand production readiness.

### Acceptance Criteria

Score includes:

- Safety
- Reliability
- Evaluation
- Observability
- Delivery

---

## US-015 View Validation Findings

**As an** Agent Builder  
**I want** detailed explanations for issues  
**So that** I understand how to resolve them.

### Acceptance Criteria

Each issue includes:

- Severity
- Description
- Recommendation

---

## US-016 Fix Validation Findings

**As an** Agent Builder  
**I want** recommended fixes  
**So that** I can improve my design quickly.

### Acceptance Criteria

- Clicking an issue focuses the affected node.
- Suggested remediation is displayed.

---

# Epic 5: YAML Synchronization

## US-017 View Specification

**As an** Agent Builder  
**I want** to view the generated specification  
**So that** I understand the underlying configuration.

### Acceptance Criteria

- YAML view is available.
- Specification remains synchronized.

---

## US-018 Edit Specification

**As an** Agent Builder  
**I want** to modify the YAML directly  
**So that** advanced configurations remain possible.

### Acceptance Criteria

- Valid changes update the canvas atomically.
- Invalid YAML shows validation errors and does not update the canvas.
- While YAML is invalid, Save and Generate are disabled and the canvas retains the last valid state.
- Switching tabs with unsaved invalid YAML prompts for confirmation.
- Unknown registry modules and invalid graph edges are reported as errors, not applied.

---

## US-019 Maintain Round-Trip Fidelity

**As an** Agent Builder  
**I want** the canvas and YAML to remain synchronized  
**So that** no configuration data is lost.

### Acceptance Criteria

- Canvas → YAML → Canvas remains identical.
- Automated round-trip validation exists.

---

# Epic 6: Import

## US-020 Import Existing Specification

**As an** Agent Builder  
**I want** to import an existing agent specification  
**So that** I can visualize and modify existing agents.

### Acceptance Criteria

- YAML upload is supported.
- Layout is generated automatically.
- Validation runs after import.

---

## US-021 Import Legacy Designs

**As an** Agent Builder  
**I want** older specifications to be upgraded automatically  
**So that** designs remain usable.

### Acceptance Criteria

- Version compatibility checks exist.
- Upgrade report is generated.

---

# Epic 7: Review Mode

## US-022 Review Architecture

**As a** Reviewer  
**I want** a read-only architecture view  
**So that** I can understand the design safely.

### Acceptance Criteria

- Review mode prevents editing.
- Architecture remains fully navigable.

---

## US-023 Review Risks

**As a** Reviewer  
**I want** risky components highlighted  
**So that** I can focus on important concerns.

### Acceptance Criteria

Risk levels:

- Low
- Medium
- High
- Critical

---

## US-024 Review Approval Paths

**As a** Reviewer  
**I want** to see approval workflows  
**So that** governance controls are visible.

### Acceptance Criteria

Approval paths are highlighted visually.

---

## US-025 Review Failure Paths

**As a** Reviewer  
**I want** to understand failure handling  
**So that** resilience can be assessed.

### Acceptance Criteria

Fallbacks and escalation paths are visible.

---

# Epic 8: Generation

## US-026 Generate Project

**As an** Agent Builder  
**I want** to generate a project from my design  
**So that** I can deploy and extend the agent.

### Acceptance Criteria

Generation pipeline executes the canonical 7-stage enum (readiness is computed inside `validate`):

```text
Parse
Resolve
Validate (includes readiness)
Plan
Generate
Verify
Package
```

---

## US-027 Monitor Generation Progress

**As an** Agent Builder  
**I want** to view generation progress in real time  
**So that** I understand job status.

### Acceptance Criteria

Generation stage updates are streamed.

---

## US-028 Download Artifacts

**As an** Agent Builder  
**I want** to download generated artifacts  
**So that** I can use them locally.

### Acceptance Criteria

Artifacts include:

- Source Code
- Reports
- Documentation

---

# Epic 9: Versioning

## US-029 Create Design Versions

**As an** Agent Builder  
**I want** design versions stored automatically  
**So that** I can track changes.

### Acceptance Criteria

- New versions are created upon save.
- Version history is visible.

---

## US-030 Compare Design Versions

**As an** Agent Builder  
**I want** to compare two versions  
**So that** I understand what changed.

### Acceptance Criteria

Comparison includes:

- Visual diffs
- YAML diffs

---

# Epic 10: Agent Definition

## US-031 Define Agent Goals

**As an** Agent Builder  
**I want** to define business goals  
**So that** architecture aligns with business requirements.

### Acceptance Criteria

User can define:

- Purpose
- Success criteria
- Constraints

---

## US-032 Define KPIs

**As an** Agent Builder  
**I want** measurable outcomes  
**So that** performance can be evaluated.

### Acceptance Criteria

KPIs include:

- Accuracy
- Resolution Rate
- Cost
- Latency

---

## US-033 Define Escalation Rules

**As an** Agent Builder  
**I want** to define escalation criteria  
**So that** uncertain situations are handled safely.

### Acceptance Criteria

Rules can trigger:

- Human review
- Task escalation
- Process termination

---

# Epic 11: Future AI-Assisted Design

## US-034 Generate Design from Natural Language

**As an** Agent Builder  
**I want** to describe an agent in plain language  
**So that** an initial architecture is generated automatically.

### Acceptance Criteria

Input:

```text
Build a support agent that can issue refunds.
```

Output:

- Architecture
- Specification
- Validation
- Readiness Score

---

## US-035 Receive Architecture Recommendations

**As an** Agent Builder  
**I want** AI recommendations
**So that** I can improve my design.

### Acceptance Criteria

Recommendations include:

- Missing guardrails
- Missing approvals
- Missing evaluations
- Reliability improvements

---

# MVP User Stories

The MVP release includes:

- US-001 Create Agent from Template
- US-002 Create Blank Agent
- US-003 Save Agent Design
- US-004 Load Existing Design
- US-005 Add Node
- US-006 Remove Node
- US-007 Connect Nodes
- US-009 Configure Agent
- US-010 Configure Modules
- US-013 Continuous Validation
- US-014 View Readiness Score
- US-015 View Validation Findings
- US-017 View Specification
- US-018 Edit Specification
- US-019 Maintain Round-Trip Fidelity
- US-020 Import Existing Specification
- US-022 Review Architecture
- US-023 Review Risks
- US-024 Review Approval Paths
- US-025 Review Failure Paths
- US-026 Generate Project
- US-027 Monitor Generation Progress
- US-028 Download Artifacts

> **Versioning boundary:** Automatic, silent version snapshots (the `design_versions` table) are written by the backend in MVP. US-029 (Version History UI) and US-030 (Visual/YAML Diff) are deferred to v1.1.
>
> **Review boundary:** US-022–US-025 are MVP read-only inspections of the design. Multi-user review sign-off (create/approve/reject workflows) is deferred to v1.1.

---

# MVP Outcome

The MVP enables users to:

```text
Create Agent
      ↓
Design Architecture
      ↓
Configure Components
      ↓
Validate Continuously
      ↓
Review Readiness
      ↓
Generate Project
      ↓
Download Artifacts
```

without manually authoring or maintaining the underlying specification.
