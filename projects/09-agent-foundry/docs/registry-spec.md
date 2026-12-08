# Registry Specification
# Agent Foundry

**Version:** 1.0  
**Purpose:** Define the module registry architecture, metadata model, lifecycle, validation rules, and extensibility model used by Agent Foundry.  
**Audience:** Product, Platform Engineering, Generator Team, Module Authors

---

# Overview

The Registry is the central catalog of reusable agent components.

Agent Foundry is fully registry-driven.

The Registry provides:

- Module definitions
- Configuration schemas
- Dependencies
- Compatibility rules
- Validation rules
- Templates
- Documentation

The UI, validation engine, generator, and review experience all consume the Registry.

---

# Design Principles

## Single Source of Truth

Agents reference modules.

Modules are defined only once.

```text
Registry
      ↓
Templates
      ↓
Designs
      ↓
Generation
```

---

## Self-Describing

A module contains everything needed for:

- Discovery
- Configuration
- Validation
- Generation

---

## UI-Driven by Metadata

The frontend should dynamically generate:

```text
Palette
Forms
Tooltips
Validation
Documentation
```

without custom coding.

---

## Generator-Aware

A module defines how it participates in generation.

---

# Registry Architecture

```text
Registry
│
├── Categories
│
├── Modules
│
├── Templates
│
├── Validation Rules
│
├── Profiles
│
└── Policies
```

---

# Registry Object Model

```yaml
module:
  id:
  category:
  version:
  lifecycle:
  metadata:
  schema:
  capabilities:
  dependencies:
  conflicts:
  generation:
```

---

# Categories

Categories organize modules in the palette.

## Canonical Module Taxonomy

The following **12 categories** are canonical. `context` and `memory` are distinct: `context` covers static/supplied context sources (documents, knowledge bases), while `memory` covers runtime state (session, task, long-term, retrieval configuration).

Architectural topologies (`single-agent`, `router`, `orchestrator`) are **not** module categories. They are selected at project creation and rendered as dedicated structural nodes.

```yaml
agent
model
tool
context
memory
guardrail
approval
evaluation
observability
delivery
governance
runtime
```

> `interface` is not a canonical category. Add it only via an explicit schema-version extension.

---

## Category → Canvas Node → Icon → Color

Every registry category maps to exactly one ReactFlow node type and design token.

| Category | Node Type | Icon (Lucide) | Color Token |
|----------|-----------|---------------|-------------|
| agent | `AgentNode` | `Bot` | Blue (`Primary-600`) |
| model | `ModelNode` | `Brain` | Indigo |
| tool | `ToolNode` | `Wrench` | Purple |
| context | `ContextNode` | `Library` | Cyan |
| memory | `MemoryNode` | `Database` | Sky |
| guardrail | `GuardrailNode` | `Shield` | Green |
| approval | `ApprovalNode` | `UserCheck` | Orange |
| evaluation | `EvalNode` | `CheckCircle` | Teal |
| observability | `ObservabilityNode` | `Activity` | Slate |
| delivery | `DeliveryNode` | `Rocket` | Gray |
| governance | `GovernanceNode` | `Scale` | Rose |
| runtime | `RuntimeNode` | `Gauge` | Amber |

### Structural (Non-Category) Nodes

These represent architecture topology, not registry modules:

| Topology | Node Type | Icon | Color Token |
|----------|-----------|------|-------------|
| single-agent | `AgentNode` | `Bot` | Blue |
| router | `RouterNode` | `GitBranch` | Blue |
| orchestrator | `OrchestratorNode` | `Network` | Blue |

## Canonical Edge Types

```text
control-flow
data-flow
approval-flow
guardrail-flow
```

---

## Example

```yaml
category: tool
```

---

# Module Definition

Every module must have a unique identifier.

```yaml
module:
  id:
```

---

## Example

```yaml
module:
  id: refund_tool
```

---

# Module Metadata

Metadata is displayed in the UI.

```yaml
metadata:

  name:

  description:

  icon:

  tags:

  owner:
```

---

## Example

```yaml
metadata:

  name: Refund Tool

  description: Issues customer refunds

  icon: credit-card

  tags:
- billing
- refunds

  owner: billing-team
```

---

# Versioning

Registry modules are versioned.

```yaml
version:
```

---

## Example

```yaml
version: 2.1.0
```

---

# Lifecycle

Defines module maturity.

```yaml
lifecycle:
```

---

## Supported Values

```yaml
experimental
preview
stable
deprecated
retired
```

---

## Example

```yaml
lifecycle: stable
```

---

# Configuration Schema

Defines Inspector forms.

Uses JSON Schema.

```yaml
schema:
```

---

## Example

```yaml
schema:

  type: object

  properties:

    maxRefundAmount:

      type: integer

      minimum: 0

      maximum: 5000
```

---

# Default Configuration

Provides initial values.

```yaml
defaults:
```

---

## Example

```yaml
defaults:

  maxRefundAmount: 500

  requireApproval: true
```

---

# Capabilities

Describes behavior.

```yaml
capabilities:
```

---

## Example

```yaml
capabilities:

  readData: true

  writeData: true

  requiresApproval: true

  externalAccess: true
```

---

# Risk Classification

Defines operational risk.

```yaml
risk:
```

---

## Supported Values

```yaml
low
medium
high
critical
```

---

## Example

```yaml
risk: high
```

---

# Permissions

Defines access level.

```yaml
permissions:
```

---

## Supported Values

```yaml
read
write
irreversible
```

---

## Example

```yaml
permissions:

- irreversible
```

---

# Dependencies

Required modules.

```yaml
dependencies:
```

---

## Example

```yaml
dependencies:

  required:

- approval_gate

- audit_trail

  optional:

- notification_service
```

---

# Conflicts

Incompatible modules.

```yaml
conflicts:
```

---

## Example

```yaml
conflicts:

- legacy_refund_tool
```

---

# Requirements

Spec requirements.

```yaml
requirements:
```

---

## Example

```yaml
requirements:

  profile:

- regulated

  observability:

    required: true
```

---

# Validation Rules

Module-specific validation.

```yaml
validation:
```

---

## Example

```yaml
validation:

  rules:

- REFUND-001

- APPROVAL-002
```

---

# Generation Metadata

Defines how code generation works.

```yaml
generation:
```

---

## Example

```yaml
generation:

  template:

    python/langgraph/refund-tool

  outputs:

- src/tools/refund_tool.py
```

---

# Documentation

Provides user-facing guidance.

```yaml
documentation:
```

---

## Example

```yaml
documentation:

  summary:

  examples:

  bestPractices:

  limitations:
```

---

# Complete Module Example

```yaml
module:

  id: refund_tool

  category: tool

  version: 2.1.0

  lifecycle: stable

  risk: high

  metadata:

    name: Refund Tool

    description: Issues customer refunds

  schema:

    type: object

    properties:

      maxRefundAmount:

        type: integer

  defaults:

    maxRefundAmount: 500

  permissions:

- irreversible

  dependencies:

    required:

- approval_gate

  validation:

    rules:

- REFUND-001

  generation:

    template:

      python/langgraph/refund-tool
```

---

# Template Definitions

Templates are predefined architectures.

---

## Structure

```yaml
template:
```

---

## Example

```yaml
template:

  id: customer-support

  category: support

  profile: standard

  architecture: router

  modules:

- support_tool
- ticket_tool
- retrieval
- observability
```

---

# Profiles

Profiles enforce baseline controls.

---

## Prototype

Mandatory:

```yaml
agent
model
```

---

## Standard

Mandatory:

```yaml
agent
model
guardrail
observability
evals
```

---

## Regulated

Mandatory:

```yaml
agent
model
guardrail
approval
observability
evals
delivery
```

---

# Validation Rule Catalog

Rules are stored independently.

---

## Structure

```yaml
rule:
```

---

## Example

```yaml
rule:

  id: APPROVAL-001

  severity: blocker

  title: Approval Required

  description: Irreversible tools require approval

  recommendation: Add Approval Gate
```

---

# Registry APIs

---

## List Modules

```http
GET /api/v1/registry/modules
```

---

## Get Module

```http
GET /api/v1/registry/modules/{id}
```

---

## List Templates

```http
GET /api/v1/registry/templates
```

---

## List Rules

```http
GET /api/v1/registry/rules
```

---

# Frontend Usage

Registry drives:

| Feature | Source |
|----------|-----------|
| Palette | Categories + Modules |
| Inspector | Schema |
| Validation | Validation Rules |
| Tooltips | Documentation |
| Templates | Templates |
| Readiness | Risk + Requirements |

---

# Registry Lifecycle

---

## Create

```text
Module Author
      ↓
Submit Module
```

---

## Review

```text
Architecture Review
Security Review
Validation Review
```

---

## Publish

```text
Registry
```

---

## Deprecate

```text
New Usage Blocked
```

---

## Retire

```text
Generation Blocked
```

---

# Governance Rules

Every module must define:

✅ ID

✅ Category

✅ Version

✅ Schema

✅ Documentation

✅ Risk Classification

✅ Validation Rules

---

# Security Requirements

High-risk modules must define:

✅ Risk Level

✅ Approval Requirements

✅ Auditability

✅ Owner

---

# Registry Readiness Requirements

Before a module can be marked Stable:

✅ Documentation complete

✅ Validation rules implemented

✅ Generator template implemented

✅ Example usage provided

✅ Security reviewed

---

# Registry Growth Strategy

As the platform expands:

```text
Registry
├── Core Modules
├── Organization Modules
├── Marketplace Modules
└── Partner Modules
```

The registry remains the foundation of Agent Foundry, enabling the platform to scale from a small visual editor into a fully extensible Agent Engineering Platform.
