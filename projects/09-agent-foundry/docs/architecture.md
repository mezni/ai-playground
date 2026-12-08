# Architecture
# Agent Foundry

**Version:** 1.0  
**Architecture Style:** Spec-First, Registry-Driven Agent Engineering Platform  
**Frontend:** React + ReactFlow + TypeScript  
**Backend:** API Platform + Shared Generator Core  
**Deployment:** Cloud Native / Self-Hosted  
**Primary Principle:** Specification is the Single Source of Truth

---

# Executive Summary

Agent Foundry is an enterprise platform for designing, validating, governing, and generating production-ready AI agents.

The architecture is built around three foundational principles:

1. **Spec First** – The agent specification (`agent.yaml`) is the canonical representation.
2. **Shared Engine** – Validation and generation logic are shared across UI, CLI, CI/CD, and APIs.
3. **Registry Driven** – New modules become available automatically without UI changes.

The platform separates:

- Design
- Validation
- Governance
- Generation

while ensuring all experiences operate against the same specification.

---

# Architecture Principles

## Spec First

The specification is the single source of truth.

```text
agent.yaml
      │
      ▼
┌──────────────┐
│ Generator    │
│ Core         │
└──────┬───────┘
       │
       ▼

Canvas
Inspector
Validation
YAML
Generation
```

The canvas never contains state that cannot be represented in the specification.

---

## Shared Validation Engine

Validation logic exists once.

```text
CLI
 │
 ▼

Validation Engine

 ▲
 │

API
 │

UI
 │

CI/CD
```

This ensures:

```text
Validate Once
Use Everywhere
```

---

## Registry Driven

The platform discovers capabilities dynamically.

```text
Registry
│
├── Models
├── Tools
├── Memory
├── Guardrails
├── Evaluations
├── Delivery
└── Governance
```

Outputs:

```text
Palette
Forms
Validation Rules
Documentation
Generation Templates
```

---

## Production First

The architecture optimizes for:

- Governance
- Reliability
- Security
- Observability
- Operability

rather than experimentation.

---

# System Context

```text
┌──────────────────────────────┐
│ Agent Builders               │
│ Architects                   │
│ Reviewers                    │
└──────────────┬───────────────┘
               │
               ▼

┌──────────────────────────────┐
│ Agent Foundry Web App        │
└──────────────┬───────────────┘
               │
               ▼

┌──────────────────────────────┐
│ Agent Foundry API Platform   │
└──────────────┬───────────────┘
               │
               ▼

┌──────────────────────────────┐
│ Shared Generator Core        │
└──────────────┬───────────────┘
               │
               ▼

Generated Agent Project
```

---

# High-Level Architecture

```text
┌────────────────────────────────────────────────────┐
│                Agent Foundry UI                    │
│                                                    │
│ Canvas                                             │
│ Inspector                                          │
│ Validation                                         │
│ Review                                             │
│ Generation Dashboard                               │
└───────────────────┬────────────────────────────────┘
                    │
                    │ HTTPS / WebSocket
                    ▼

┌────────────────────────────────────────────────────┐
│                    API Layer                       │
│                                                    │
│ Authentication                                     │
│ Design Management                                  │
│ Registry Service                                   │
│ Validation Service                                 │
│ Generation Service                                 │
│ Version Service                                    │
└────────┬──────────────┬──────────────┬─────────────┘
         │              │              │

         ▼              ▼              ▼

  PostgreSQL      Generator Core    Job Runner

         │              │              │
         └──────────────┴──────────────┘
                        │
                        ▼

               Artifact Storage
```

---

# Frontend Architecture

## Technology Stack

| Layer | Technology |
|---------|------------|
| Frontend | React |
| Language | TypeScript |
| Canvas | ReactFlow |
| State | Zustand |
| Data Fetching | React Query |
| Forms | React Hook Form |
| Validation | JSON Schema |
| Styling | Tailwind CSS |
| Components | shadcn/ui |

---

# Workspace Architecture

The design workspace is the primary experience.

```text
┌──────────────────────────────────────┐
│ Workspace Tabs                       │
├──────────────────────────────────────┤
│ Define                               │
│ Canvas                               │
│ Validation                           │
│ YAML                                 │
│ Versions                             │
│ Review                               │
│ Generate                             │
└──────────────────────────────────────┘
```

---

# Canvas Architecture

Built on ReactFlow.

```text
Palette
   │
Canvas
   │
Inspector
```

---

## Node Types

```text
Agent
Router
Orchestrator
Model
Tool
Memory
Guardrail
Approval
Evaluation
Observability
Delivery
Governance
```

---

## Edge Types

```text
Control Flow
Data Flow
Approval Flow
Guardrail Flow
```

---

# Backend Architecture

The backend follows a modular service architecture.

---

# API Layer

Responsibilities:

```text
Authentication
Authorization
Design Management
Validation
Generation
Versioning
```

---

## Core Endpoints

All routes are under `/api/v1` (see `api-spec.md` for the authoritative contract).

```http
GET  /api/v1/health

GET  /api/v1/projects
POST /api/v1/projects

GET  /api/v1/projects/{projectId}/design
PUT  /api/v1/projects/{projectId}/design

POST /api/v1/projects/{projectId}/validate
POST /api/v1/projects/{projectId}/generate

GET  /api/v1/runs
GET  /api/v1/registry/modules
GET  /api/v1/registry/templates
```

---

# Service Architecture

```text
API
│
├── Auth Service
├── Design Service
├── Registry Service
├── Validation Service
├── Generation Service
├── Version Service
└── Governance Service
```

---

# Design Service

Responsible for:

```text
Design Storage
Save
Load
Versioning
Metadata
```

Stores:

```text
Specification
Layout
Versions
```

---

# Registry Service

Responsible for:

```text
Modules
Templates
Schemas
Policies
Validation Rules
```

Provides runtime metadata for:

- UI
- Generator
- Readiness Engine

---

# Validation Service

Executes production-readiness validation.

Inputs:

```text
Specification
Registry Metadata
Rules
```

Outputs:

```text
Blockers
Warnings
Recommendations
Readiness Score
```

---

# Generation Service

Responsible for:

```text
Generation Requests
Job Management
Artifact Creation
Report Generation
```

---

# Generator Core

The Generator Core is shared across:

```text
UI
CLI
API
CI/CD
```

---

# Core Responsibilities

Canonical stage enum (7 stages). Readiness scoring is calculated **inside** the `validate` stage, not as a separate stage.

```text
Parse
Resolve
Validate (includes readiness scoring)
Plan
Generate
Verify
Package
```

---

# Generator Architecture

```text
generator-core/
│
├── parser/
├── registry/
├── resolver/
├── validator/
├── readiness/
├── planner/
├── generator/
├── verifier/
└── packaging/
```

---

# Processing Pipeline

The canonical pipeline has **7 stages**. Readiness scoring is computed within `validate`.

```text
Specification
      │
      ▼

Parse
      │
      ▼

Resolve Dependencies
      │
      ▼

Validate + Calculate Readiness
      │
      ▼

Plan Generation
      │
      ▼

Generate Assets
      │
      ▼

Verify
      │
      ▼

Package
```

---

# Registry Architecture

The Registry is the heart of the platform.

---

## Registry Structure

```text
Registry
│
├── Categories
├── Modules
├── Templates
├── Readiness Rules
├── Profiles
└── Policies
```

---

## Supported Categories

```text
Agent
Model
Tool
Memory
Context
Guardrail
Approval
Evaluation
Observability
Delivery
Governance
Runtime
```

---

# Data Architecture

---

# Canonical Objects

## Design

```yaml
specification
layout
metadata
```

---

## Layout

Contains only:

```yaml
positions
groups
viewport
```

Layout changes must not alter specifications.

---

## Version

Immutable snapshot:

```yaml
specification
layout
registryVersion
timestamp
```

---

## Generation Run

```yaml
status
artifacts
reports
logs
```

---

# Persistence Architecture

---

## PostgreSQL

Stores:

```text
Users
Projects
Designs
Versions
Registry Metadata
Generation Runs
```

---

## Object Storage

Stores:

```text
Generated Projects
Reports
Logs
Artifacts
```

Examples:

```text
Azure Blob Storage
Amazon S3
MinIO
```

---

# Job Architecture

Generation executes asynchronously.

```text
Generate Request
        │
        ▼

Create Job
        │
        ▼

Queue
        │
        ▼

Worker
        │
        ▼

Generation
        │
        ▼

Verification
        │
        ▼

Package
```

---

# WebSocket Architecture

Real-time events:

```text
Validation Updates
Generation Progress
Notifications
```

---

## Generation Events

WebSocket events use the dot-cased schema defined in `api-spec.md`. The `stage` field carries the canonical stage enum.

```text
generation.stage.changed   (stage: parse|resolve|validate|plan|generate|verify|package)
generation.completed
generation.failed
```

Example payload:

```json
{ "type": "generation.stage.changed", "runId": "run_001", "stage": "verify" }
```

---

# Security Architecture

---

# Identity

Supported Providers (MVP v1):

```text
Microsoft Entra ID
```

Planned (v1.1+):

```text
GitHub Enterprise
Google Workspace
```

Preferred:

```text
Microsoft Entra ID
```

---

# Authorization

Roles:

```text
Viewer
Builder
Reviewer
Administrator
Registry Maintainer
```

---

# Governance Controls

Supports:

```text
Ownership
Risk Classification
Compliance Tags
Audit Logs
Approval Tracking
```

---

# Security Principles

```text
Least Privilege
Defense in Depth
Secure by Default
Audit Everything
```

---

# Readiness Architecture

The Readiness Engine continuously evaluates designs.

---

## Categories

| Category | Weight |
|-----------|----------:|
| Safety | 30% |
| Reliability | 25% |
| Evaluation | 20% |
| Observability | 15% |
| Delivery | 10% |

---

## Outputs

```text
Readiness Score
Blockers
Warnings
Recommendations
```

---

## Generation Policy

```text
Blockers Present
        ↓
Generation Disabled
```

---

# Generated Project Architecture

Generated projects follow a standardized structure.

```text
project/
│
├── agent.yaml
├── foundry.lock.json
├── src/
├── evals/
├── tests/
├── docs/
├── deployment/
├── observability/
├── reports/
└── custom/            # user-owned, never overwritten by regeneration
```

Management rules:

- Managed paths are recorded in `foundry.lock.json`.
- `custom/` is created if missing and preserved verbatim across regeneration and packaging.
- Files outside the manifest that were modified by the user are never silently overwritten; the run fails with `UNMANAGED_FILE_CONFLICT` unless the caller sets `force: true`.

---

# Deployment Architecture

---

## Local Deployment

```text
Frontend
Backend
PostgreSQL
Redis
Worker
```

Deployment Tool:

```text
Docker Compose
```

---

## Production Deployment

```text
Load Balancer
       │

Frontend Pods
       │

API Pods
       │

Worker Pods
       │

PostgreSQL
Redis
Object Storage
```

---

## Supported Platforms

```text
Azure Kubernetes Service
Amazon EKS
Google Kubernetes Engine
```

---

# Future Architecture

---

# AI-Assisted Design

```text
Natural Language
        │
        ▼

Specification Generation
        │
        ▼

Canvas Generation
        │
        ▼

Validation
```

---

# Collaboration

Future support:

```text
Comments
Approvals
Presence
Multi-user Editing
```

---

# Operational Intelligence

Future support:

```text
Runtime Metrics
Trace Replay
Failure Analysis
Optimization Recommendations
```

---

# Architecture Decision Record (ADR)

## ADR-001

**The specification is the single source of truth.**

Reason:

- Prevent canvas/spec drift
- Simplify generation
- Support source control

---

## ADR-002

**Validation is centralized in Generator Core.**

Reason:

- Eliminate inconsistent validation

---

## ADR-003

**UI is registry-driven.**

Reason:

- Support extensibility without frontend changes

---

## ADR-004

**Layouts are stored separately from specifications.**

Reason:

- Visual changes must not alter generated output

---

# Architecture Summary

Agent Foundry is a **spec-first, registry-driven Agent Engineering Platform** that enables teams to visually design, validate, govern, and generate production-ready AI agents. The architecture ensures that design, validation, generation, and governance all operate against a shared specification and a common generator core, providing consistency, extensibility, auditability, and enterprise-scale reliability.
