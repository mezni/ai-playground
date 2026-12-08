# Wireframes
# Agent Foundry

**Version:** 1.0  
**Purpose:** Define low-fidelity screen layouts and key interactions for the Agent Foundry MVP.  
**Audience:** Product, UX, Frontend Engineering, Architecture

---

# Overview

Wireframes describe layout, hierarchy, and interaction intent. They are intentionally low fidelity and focus on structure rather than visual design.

The primary experience is the Design Workspace, which contains:

```text
Define
→ Canvas
→ Validation
→ YAML
→ Versions
→ Review
→ Generate
```

---

# Conventions

```text
[ Button ]        Action control
( )               Radio option
[ ]               Checkbox
< >               Navigation / link
|                 Panel divider
···               Overflow menu
─────             Section divider
```

---

# AUTH-001 Login

```text
┌──────────────────────────────────────────────┐
│                                              │
│                Agent Foundry                 │
│                                              │
│            Design · Validate · Generate      │
│                                              │
│          ┌────────────────────────┐          │
│          │  Sign in with SSO      │          │
│          └────────────────────────┘          │
│                                              │
│          [ Microsoft Entra ID ]              │
│                                              │
│                                              │
│   Privacy      Terms      Support            │
└──────────────────────────────────────────────┘
```

## Interactions

- SSO button initiates authentication.
- Footer links open policy and support pages.
- Unauthorized users route to Access Denied.

---

# DASH-001 Dashboard

```text
┌──────────────────────────────────────────────────────────────┐
│ Agent Foundry        Projects  Registry  Governance   [User] │
├──────────────────────────────────────────────────────────────┤
│ Quick Actions                                                │
│ [ + Create Agent ]  [ Import Agent ]  [ Browse Registry ]   │
├──────────────────────────────────────────────────────────────┤
│ Recent Projects                              < View All >    │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Name                    Owner     Status    Score  Upd. │ │
│ │ Customer Support Agent  A. Patel  Active     89   2h    │ │
│ │ Claims Processing       M. Chen   Draft      64   1d    │ │
│ │ Knowledge Assistant     S. Ortiz  Active     92   3d    │ │
│ └──────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│ Recent Generation Runs                       < View All >    │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Project                 Status      Started   Duration   │ │
│ │ Customer Support Agent  Completed   09:12     38s        │ │
│ │ Claims Processing       Running     09:20     —          │ │
│ └──────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────┤
│ Team Activity                                                │
│ • Design modified · Customer Support Agent · 2h ago          │
│ • New review requested · Claims Processing · 4h ago          │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Quick actions start the corresponding create/import flow.
- Row click opens project or generation run.
- Scores are color-coded by readiness band.

---

# PROJ-001 Projects List

```text
┌──────────────────────────────────────────────────────────────┐
│ Agent Foundry        Projects  Registry  Governance   [User] │
├──────────────────────────────────────────────────────────────┤
│ Projects                            [ + Create Agent ]       │
│ [ Search........................ ]  [ Filters ▾ ]            │
│ Filters: Owner ▾  Profile ▾  Status ▾  Risk ▾                │
├──────────────────────────────────────────────────────────────┤
│ Name                    Profile    Owner    Readiness  Mod.  │
│ ──────────────────────────────────────────────────────────── │
│ Customer Support Agent  Regulated  A. Patel    89      2h    │
│ Claims Processing       Standard   M. Chen     64      1d    │
│ Knowledge Assistant     Prototype  S. Ortiz    92      3d    │
│                                                              │
│ ...                                                          │
├──────────────────────────────────────────────────────────────┤
│ < Prev >   Page 1 of 4   < Next >                            │
└──────────────────────────────────────────────────────────────┘
```

## Row Actions

```text
Open · Duplicate · Archive · Delete  (via ··· menu)
```

## Interactions

- Search filters in real time.
- Opening a row enters the Design Workspace.
- Destructive actions require confirmation.

---

# PROJ-002 Create Agent Wizard

## Step 1: Creation Method

```text
┌────────────────────────────────────────────────────┐
│ Create Agent                                  [X]  │
├────────────────────────────────────────────────────┤
│ How would you like to start?                       │
│                                                    │
│  (•) Start from Template                           │
│  ( ) Blank Agent                                   │
│  ( ) Import Existing Specification                 │
│                                                    │
│                       [ Cancel ]  [ Next ]         │
└────────────────────────────────────────────────────┘
```

## Step 2: Select Profile

```text
┌────────────────────────────────────────────────────┐
│ Create Agent                                  [X]  │
├────────────────────────────────────────────────────┤
│ Choose a profile                                   │
│                                                    │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │ Prototype  │ │ Standard   │ │ Regulated  │      │
│  │            │ │  (•)       │ │            │      │
│  │ Fast       │ │ Balanced   │ │ Strict     │      │
│  └────────────┘ └────────────┘ └────────────┘      │
│                                                    │
│  Baseline controls included: Guardrails, Evals     │
│                                                    │
│                       [ Back ]  [ Next ]           │
└────────────────────────────────────────────────────┘
```

## Step 3: Select Architecture

```text
┌────────────────────────────────────────────────────┐
│ Create Agent                                  [X]  │
├────────────────────────────────────────────────────┤
│ Choose an architecture                             │
│                                                    │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │  ◉         │ │  ◉         │ │  ◉         │      │
│  │  Agent ─→  │ │  Router    │ │ Orchestr.  │      │
│  │            │ │   ├─ ├─    │ │   ├─ ├─    │      │
│  │ Single     │ │ Router     │ │ Orchestr.  │      │
│  └────────────┘ └────────────┘ └────────────┘      │
│                                                    │
│                       [ Back ]  [ Next ]           │
└────────────────────────────────────────────────────┘
```

## Step 4: Review

```text
┌────────────────────────────────────────────────────┐
│ Create Agent                                  [X]  │
├────────────────────────────────────────────────────┤
│ Review                                             │
│                                                    │
│ Profile:        Standard                           │
│ Architecture:   Router                             │
│                                                    │
│ Included Modules                                   │
│  • Agent        • Router                           │
│  • Model        • Guardrail                        │
│  • Eval Suite                                      │
│                                                    │
│ Estimated Readiness:  78 / 100                     │
│ Validation: 0 blockers · 2 warnings                │
│                                                    │
│                       [ Back ]  [ Create Agent ]   │
└────────────────────────────────────────────────────┘
```

---

# PROJ-003 Import Specification

```text
┌────────────────────────────────────────────────────┐
│ Import Agent                                  [X]  │
├────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────┐  │
│  │                                              │  │
│  │        Drag & drop agent.yaml here           │  │
│  │             or [ Choose File ]               │  │
│  │                                              │  │
│  └──────────────────────────────────────────────┘  │
│                                                    │
│ Validation Preview                                 │
│  ✖ 1 error   ⚠ 2 warnings   ℹ 1 info               │
│  ┌──────────────────────────────────────────────┐  │
│  │ approvalRequired missing for refund tool     │  │
│  └──────────────────────────────────────────────┘  │
│                                                    │
│                          [ Cancel ]  [ Import ]    │
└────────────────────────────────────────────────────┘
```

## Interactions

- File parsing produces a validation preview before import.
- Import is blocked when errors are present.

---

# Design Workspace Shell

```text
┌──────────────────────────────────────────────────────────────┐
│ ← Projects   Customer Support Agent        [Save] [···]       │
├────────────┬─────────────────────────────────────────────────┤
│ Define     │                                                 │
│ Canvas     │                                                 │
│ Validation │            Active Workspace Surface             │
│ YAML       │                                                 │
│ Versions   │                                                 │
│ Review     │                                                 │
│ Generate   │                                                 │
├────────────┴─────────────────────────────────────────────────┤
│ Status: Canvas Synced · Readiness 89 · 0 blockers            │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Left rail switches workspace views without leaving the design.
- Status bar reflects synchronization and readiness.
- Save is always available in the header.

---

# WORK-001 Define Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ Define                                                       │
├──────────────────────────────────────────────────────────────┤
│ Agent Overview                                               │
│  Name        [ Customer Support Agent................... ]   │
│  Description [ Handles customer support requests........ ]   │
│  Owner       [ A. Patel ▾ ]     Profile [ Regulated ▾ ]      │
├──────────────────────────────────────────────────────────────┤
│ Business Goal                                                │
│  [ Resolve support requests and issue approved refunds.. ]   │
├──────────────────────────────────────────────────────────────┤
│ Inputs                          Outputs                      │
│  • Customer Request              • Response                  │
│  • Document                      • Decision                  │
│  • Event                         • Action                    │
│  [ + Add ]                       [ + Add ]                    │
├──────────────────────────────────────────────────────────────┤
│ Constraints                                                  │
│  • Refunds above $500 require approval                       │
│  • Escalate unresolved requests                              │
│  [ + Add ]                                                   │
├──────────────────────────────────────────────────────────────┤
│ KPIs                                                         │
│  • Resolution Rate 95%   • Latency 10s   • Cost per request  │
│  [ + Add ]                                                   │
└──────────────────────────────────────────────────────────────┘
```

---

# WORK-002 Canvas Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ [Save] [Undo] [Redo] [Auto Layout] [−] 100% [+] [Validate]   │
│                                          [ Generate → ]      │
├──────────┬──────────────────────────────────┬────────────────┤
│ Palette  │ Canvas                           │ Inspector      │
│          │                                  │                │
│ Agents   │      ┌───────────────┐           │ Refund Tool    │
│  • Agent │      │  Support      │           │ ─────────────  │
│ Models   │      │  Agent        │           │ Name           │
│  • GPT   │      └──────┬────────┘           │ [ Refund.... ] │
│  • Claude│             │                    │ Permission ▾   │
│ Tools    │      ┌──────▼────────┐           │ [ Irreversible]│
│  • Refund│      │ Router        │           │ Timeout        │
│  • Search│      └──┬─────────┬──┘           │ [ 30s ....... ]│
│ Memory   │         │         │              │ Retries        │
│  • Vector│  ┌──────▼───┐ ┌───▼──────┐       │ [ 2 ......... ]│
│ Guardrail│  │ Refund   │ │ Knowledge│       │ Approval       │
│  • PII   │  │ Tool     │ │ Search   │       │ [x] Required   │
│ Approval │  └────┬─────┘ └──────────┘       │                │
│  • Human │       │                          │ ⚠ Approval     │
│ Evals    │  ┌────▼─────┐                    │   warning      │
│  • Suite │  │ Approval │                    │                │
│ Observ.  │  │ Gate     │                    │                │
│ Delivery │  └──────────┘                    │                │
├──────────┴──────────────────────────────────┴────────────────┤
│ Minimap                     │ Readiness 89 · 0 blockers       │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Drag from palette onto canvas to create nodes.
- Selecting a node populates the Inspector.
- Invalid connections are rejected with a tooltip.
- Readiness footer updates continuously.

---

# WORK-003 Validation Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ Validation                                                   │
├──────────────────────────────────────────────────────────────┤
│ Readiness Score                                              │
│                                                              │
│        89 / 100           ████████████████████░░            │
├──────────────────────────────────────────────────────────────┤
│ Breakdown                                                    │
│  Safety          ████████████████░░  82                     │
│  Reliability     ██████████████████  91                     │
│  Evaluation      ███████████████░░░  78                     │
│  Observability   ██████████████████  92                     │
│  Delivery        █████████████████░  88                     │
├──────────────────────────────────────────────────────────────┤
│ Issues                                                       │
│  ✖ Blocker   Approval required for Refund Tool   → Fix       │
│  ⚠ Warning   Fallback model missing              → Fix       │
│  ℹ Info      Optional eval dataset recommended   → View      │
├──────────────────────────────────────────────────────────────┤
│ Recommendations                                              │
│  Add a fallback model to improve reliability.                │
│  Attach an eval dataset to validate refund behavior.         │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Clicking an issue focuses the affected node on the Canvas.
- Fix actions open the relevant Inspector field.

---

# WORK-004 YAML Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ YAML                                    Canvas Synced ●      │
├──────────────────────────────────────────────────────────────┤
│  1  agent:                                                   │
│  2    name: customer-support-agent                           │
│  3    role: support-agent                                    │
│  4    model:                                                 │
│  5      primary: gpt-4                                       │
│  6      fallback: gpt-4-mini                                 │
│  7    tools:                                                 │
│  8      - name: refund                                       │
│  9        permission: irreversible                           │
│ 10        approvalRequired: true                             │
│ 11    guardrails:                                            │
│ 12      - pii-redaction                                      │
├──────────────────────────────────────────────────────────────┤
│ Validation Output                                            │
│  ✔ Schema valid                                              │
│  ⚠ 1 warning                                                 │
├──────────────────────────────────────────────────────────────┤
│ [ Apply Changes ]                                            │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Valid edits apply to the canvas automatically or on Apply.
- Invalid YAML displays inline errors and blocks apply.
- Sync indicator reflects canvas/spec parity.

---

# WORK-005 Versions Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ Versions                                                     │
├──────────────────────┬───────────────────────────────────────┤
│ Timeline             │ Version Details                       │
│                      │                                       │
│ ● v4  Today 09:12    │ v3 → v4                               │
│ │  A. Patel          │  + Added Approval Gate                │
│ ○ v3  Yesterday      │  ~ Changed Refund permission          │
│ │  M. Chen           │  - Removed legacy tool                │
│ ○ v2  3 days ago     │                                       │
│ │  A. Patel          │ [ Compare ]  [ Restore ]  [ View ]    │
│ ○ v1  1 week ago     │                                       │
│    S. Ortiz          │                                       │
└──────────────────────┴───────────────────────────────────────┘
```

## Interactions

- Selecting a version shows details and diff summary.
- Compare opens visual and YAML diff views.
- Restore requires confirmation.

---

# WORK-006 Review Mode

```text
┌──────────────────────────────────────────────────────────────┐
│ Review Mode        Overlays: [Arch] [Risk] [Appr] [Fail]     │
│                                            [ Exit Review ]   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│    ┌───────────────┐                                         │
│    │  Support      │        Colors                               │
│    │  Agent        │        ■ Low   ■ Medium                  │
│    └──────┬────────┘        ■ High  ■ Critical                │
│           │                                                  │
│    ┌──────▼────────┐         Legend: Risk overlay            │
│    │ Router        │                                         │
│    └──┬─────────┬──┘                                         │
│       │         │                                            │
│  ┌────▼────┐ ┌──▼────────┐                                   │
│  │ Refund  │ │ Knowledge │                                   │
│  │  HIGH   │ │  LOW      │                                   │
│  └────┬────┘ └───────────┘                                   │
│       │                                                      │
│  ┌────▼──────┐                                               │
│  │ Approval  │                                               │
│  │ Gate      │                                               │
│  └───────────┘                                               │
├──────────────────────────────────────────────────────────────┤
│ Findings                                                     │
│  • Refund Tool is irreversible → approval chain present ✔    │
│  • Failure path defined via fallback model ✔                 │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Review mode is read-only.
- Overlays toggle risk, approval, and failure highlights.
- Findings link back to nodes.

---

# GEN-001 Generate Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ Generate Agent                                               │
├──────────────────────────────────────────────────────────────┤
│ Validation Summary                                           │
│  ✔ Pass   ⚠ 2 warnings   ✖ 0 blockers                        │
│                                                              │
│  [ View Validation Details ]                                 │
├──────────────────────────────────────────────────────────────┤
│ Generation Settings                                          │
│  Output Language   [ Python ▾ ]                              │
│  Output Framework  [ LangGraph ▾ ]                           │
│  Target            [ Container ▾ ]                           │
├──────────────────────────────────────────────────────────────┤
│                                     [ Cancel ]  [ Generate ] │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Generate is disabled when blockers exist.
- Warnings are surfaced but non-blocking.

---

# GEN-002 Generation Run Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ Generation Run · Customer Support Agent          Running ●    │
├──────────────────────────────────────────────────────────────┤
│ Pipeline                                                     │
│  ✔ Parse      ✔ Resolve    ✔ Validate   ✔ Plan               │
│  ⟳ Generate   ○ Verify     ○ Package                         │
│                                                              │
│  [██████████████████░░░░░░░░░░]  62%                         │
├──────────────────────────────────────────────────────────────┤
│ Logs                                                         │
│  09:12:01  Starting generation                               │
│  09:12:04  Resolving modules (12)                            │
│  09:12:07  Validation passed (2 warnings)                    │
│  09:12:09  Generating source files...                        │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Stage updates stream live.
- Failure state surfaces the failing stage and message.

---

# GEN-003 Artifact Download Screen

```text
┌──────────────────────────────────────────────────────────────┐
│ ✔ Generation Complete                                        │
├──────────────────────────────────────────────────────────────┤
│ Artifacts                                                    │
│  [ ⬇ Source Code Archive (.zip)        ]                     │
│  [ ⬇ Documentation Package (.zip)      ]                     │
│  [ ⬇ Infrastructure Package (.zip)     ]                     │
├──────────────────────────────────────────────────────────────┤
│ Reports                                                      │
│  [ ⬇ Readiness Report      ]  [ ⬇ Validation Report ]        │
│  [ ⬇ Generation Report     ]  [ ⬇ Verification Report ]      │
├──────────────────────────────────────────────────────────────┤
│ [ Back to Project ]                       [ New Generation ] │
└──────────────────────────────────────────────────────────────┘
```

## Interactions

- Each artifact and report downloads individually.
- Back returns to the design workspace.

---

# REG-001 Registry Catalog

```text
┌──────────────────────────────────────────────────────────────┐
│ Registry                                                     │
│ [ Search modules........................ ]                   │
├──────────────┬───────────────────────────────────────────────┤
│ Categories   │ Modules                                       │
│              │  ┌─────────────────────────────────────────┐  │
│ Models       │  │ Refund Tool       · Tool · v1.2         │  │
│ Tools    (12)│  │ Knowledge Search  · Tool · v2.0         │  │
│ Memory       │  │ PII Redaction     · Guardrail · v1.0    │  │
│ Guardrails   │  │ Human Approval    · Approval · v1.1     │  │
│ Approvals    │  │ Refund Eval Suite · Eval · v1.0         │  │
│ Evals        │  └─────────────────────────────────────────┘  │
│ Observability│                                               │
│ Delivery     │                                               │
└──────────────┴───────────────────────────────────────────────┘
```

---

# REG-002 Module Details

```text
┌──────────────────────────────────────────────────────────────┐
│ ← Registry     Refund Tool                           ···     │
├──────────────────────────────────────────────────────────────┤
│ Overview                                                     │
│  Category: Tool        Version: 1.2                          │
│  Issues refunds against a customer order.                    │
├──────────────────────────────────────────────────────────────┤
│ Configuration Schema                                         │
│  Name          [ Refund Tool.......... ]                     │
│  Permission    [ Irreversible ▾ ]                            │
│  Timeout       [ 30s ............... ]                       │
│  Retries       [ 2 ................. ]                       │
│  Approval      [x] Required                                  │
├──────────────────────────────────────────────────────────────┤
│ Dependencies                                                 │
│  Requires: Auth Context · Order Service                      │
│  Optional: Refund Eval Suite                                 │
├──────────────────────────────────────────────────────────────┤
│ Conflicts                                                    │
│  None                                                        │
└──────────────────────────────────────────────────────────────┘
```

---

# SET-001 Settings

```text
┌──────────────────────────────────────────────────────────────┐
│ Settings                                                     │
├──────────────┬───────────────────────────────────────────────┤
│ Profile      │ Profile                                       │
│ Preferences  │  Name    [ A. Patel ................ ]        │
│ API Access   │  Email   [ a.patel@example.com .... ]        │
│              │  Org     [ Acme Corp ............. ]         │
│              │                                               │
│              │ Preferences                                   │
│              │  Theme          [ System ▾ ]                  │
│              │  Notifications  [x] Email  [x] In-App         │
│              │  Editor         [ Vim ▾ ]                     │
│              │                                               │
│              │ API Access                                    │
│              │  [ Generate Token ]   [ Integrations ]        │
└──────────────┴───────────────────────────────────────────────┘
```

---

# MVP Wireframe Set

```text
AUTH-001  Login
DASH-001  Dashboard
PROJ-001  Projects List
PROJ-002  Create Agent Wizard
PROJ-003  Import Specification
WORK-001  Define
WORK-002  Canvas
WORK-003  Validation
WORK-004  YAML
GEN-001   Generate
GEN-002   Generation Run
GEN-003   Artifact Download
```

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
Generate
  ↓
Generation Run
  ↓
Artifact Download
```

These wireframes establish the layout and interaction baseline for the Agent Foundry MVP while remaining consistent with the specification-first, registry-driven, and progressive-disclosure principles.
