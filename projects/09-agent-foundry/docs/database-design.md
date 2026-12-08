# Database Design
# Agent Foundry

**Version:** 1.0  
**Database:** PostgreSQL  
**ORM:** Prisma (Recommended)  
**Deployment:** Managed PostgreSQL (Azure PostgreSQL / Amazon RDS / Cloud SQL)  
**Purpose:** Define the data architecture supporting design management, validation, generation, governance, and versioning.

---

# Overview

Agent Foundry stores two categories of data:

## Operational Data

Supports:

- Users
- Projects
- Designs
- Versions
- Runs
- Reviews

---

## Metadata Data

Supports:

- Registry
- Templates
- Validation Rules
- Policies

---

# Design Principles

## Specification is Canonical

Specifications are stored exactly as generated.

```text
Specification
+
Layout
=
Design
```

---

## Layout is Separate

Canvas positioning never affects specifications.

```text
Specification
    ≠
Layout
```

This enables:

- Round-trip fidelity
- Git-friendly exports
- Deterministic generation

---

## Immutable Versioning

Versions are snapshots.

A saved version is never modified.

---

## Auditability

Every important action is traceable.

Examples:

```text
Create Design
Edit Design
Generate
Approve
Download
```

---

# Entity Relationship Diagram

```text
User
 │
 │ 1:N
 ▼

Project
 │
 │ 1:1
 ▼

Design
 │
 ├──────────────┐
 │              │
 │ 1:N          │ 1:N
 ▼              ▼

Version      GenerationRun
 │              │
 │              │
 ▼              ▼

Review       Artifact
```

---

# Core Entities

---

# Users

Represents authenticated users.

---

## Table

```sql
users
```

---

## Schema

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    email TEXT NOT NULL UNIQUE,

    name TEXT NOT NULL,

    role TEXT NOT NULL CHECK (
        role IN ('viewer', 'reviewer', 'builder', 'administrator', 'registry_maintainer')
    ),

    provider TEXT NOT NULL,

    created_at TIMESTAMP NOT NULL,

    updated_at TIMESTAMP NOT NULL
);
```

---

## Example

```text
id: 7d85...
email: john.doe@company.com
role: builder
```

MVP assigns exactly one canonical role per user. API responses expose it as a single-element `roles` array for forward compatibility with multi-role support.

---

# Teams

Allows governance ownership.

---

## Table

```sql
teams
```

---

## Schema

```sql
CREATE TABLE teams (
    id UUID PRIMARY KEY,

    name TEXT NOT NULL,

    description TEXT
);
```

---

# Team Memberships

Many-to-many relationship.

---

## Table

```sql
team_members
```

---

## Schema

```sql
CREATE TABLE team_members (
    team_id UUID REFERENCES teams(id),

    user_id UUID REFERENCES users(id),

    role TEXT NOT NULL,

    PRIMARY KEY(team_id, user_id)
);
```

---

# Projects

Top-level business container.

---

## Table

```sql
projects
```

---

## Schema

```sql
CREATE TABLE projects (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    name TEXT NOT NULL,

    description TEXT,

    profile TEXT NOT NULL,

    status TEXT NOT NULL,

    owner_id UUID REFERENCES users(id),

    created_at TIMESTAMP NOT NULL,

    updated_at TIMESTAMP NOT NULL
);
```

---

## Status Values

```text
draft
review
approved
archived
```

---

# Designs

Current working version.

---

## Table

```sql
designs
```

---

## Schema

```sql
CREATE TABLE designs (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    project_id UUID UNIQUE REFERENCES projects(id),

    current_version INTEGER NOT NULL,

    specification JSONB NOT NULL,

    layout JSONB NOT NULL,

    readiness_score INTEGER,

    created_at TIMESTAMP NOT NULL,

    updated_at TIMESTAMP NOT NULL
);
```

---

# Specification

Stored as JSONB.

---

## Example

```json
{
  "agent": {
    "role": "Support Agent"
  }
}
```

---

# Layout

Stored independently.

```json
{
  "nodes": [],
  "edges": [],
  "viewport": {}
}
```

---

# Versions

Immutable snapshots.

---

## Table

```sql
design_versions
```

---

## Schema

```sql
CREATE TABLE design_versions (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    design_id UUID REFERENCES designs(id),

    version_number INTEGER NOT NULL,

    specification JSONB NOT NULL,

    layout JSONB NOT NULL,

    registry_version TEXT NOT NULL,

    created_by UUID REFERENCES users(id),

    created_at TIMESTAMP NOT NULL
);
```

---

## Constraints

```sql
UNIQUE(design_id, version_number)
```

---

# Validation Results

Latest validation state.

---

## Table

```sql
validation_results
```

---

## Schema

```sql
CREATE TABLE validation_results (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    design_id UUID REFERENCES designs(id),

    score INTEGER,

    status TEXT,

    blockers INTEGER,

    warnings INTEGER,

    infos INTEGER,

    payload JSONB,

    validated_at TIMESTAMP NOT NULL
);
```

---

# Validation Findings

Individual findings.

---

## Table

```sql
validation_findings
```

---

## Schema

```sql
CREATE TABLE validation_findings (

    id UUID PRIMARY KEY,

    validation_id UUID REFERENCES validation_results(id),

    rule_id TEXT NOT NULL,

    severity TEXT NOT NULL,

    title TEXT NOT NULL,

    message TEXT NOT NULL,

    recommendation TEXT
);
```

---

# Generation Runs

Tracks generation executions.

---

## Table

```sql
generation_runs
```

---

## Schema

```sql
CREATE TABLE generation_runs (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    design_id UUID REFERENCES designs(id),

    spec_hash TEXT NOT NULL,

    generator_version TEXT NOT NULL,

    status TEXT NOT NULL,

    current_stage TEXT,

    started_by UUID REFERENCES users(id),

    started_at TIMESTAMP,

    completed_at TIMESTAMP
);
```

---

## Status Values

```text
queued
running
completed
failed
cancelled
```

---

# Generation Stage History

Tracks pipeline progression.

---

## Table

```sql
generation_stages
```

---

## Schema

```sql
CREATE TABLE generation_stages (

    id UUID PRIMARY KEY,

    run_id UUID REFERENCES generation_runs(id),

    stage TEXT NOT NULL,

    status TEXT NOT NULL,

    started_at TIMESTAMP,

    completed_at TIMESTAMP
);
```

---

## Supported Stages

```text
parse
resolve
validate
plan
generate
verify
package
```

---

# Artifacts

Generated outputs.

---

## Table

```sql
artifacts
```

---

## Schema

```sql
CREATE TABLE artifacts (

    id UUID PRIMARY KEY,

    run_id UUID REFERENCES generation_runs(id),

    file_name TEXT NOT NULL,

    content_type TEXT NOT NULL,

    storage_path TEXT NOT NULL,

    checksum TEXT,

    created_at TIMESTAMP NOT NULL
);
```

---

# Reviews

Architecture and governance reviews.

---

## Table

```sql
reviews
```

---

## Schema

```sql
CREATE TABLE reviews (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    design_id UUID REFERENCES designs(id),

    requested_by UUID REFERENCES users(id),

    status TEXT NOT NULL,

    created_at TIMESTAMP NOT NULL
);
```

---

## Status Values

```text
pending
approved
rejected
```

---

# Review Approvers

Supports multi-reviewer workflows.

---

## Table

```sql
review_approvers
```

---

## Schema

```sql
CREATE TABLE review_approvers (

    review_id UUID REFERENCES reviews(id),

    user_id UUID REFERENCES users(id),

    decision TEXT,

    comments TEXT,

    updated_at TIMESTAMP,

    PRIMARY KEY(review_id, user_id)
);
```

---

# Governance

Stores ownership and compliance information.

---

## Table

```sql
governance
```

---

## Schema

```sql
CREATE TABLE governance (

    design_id UUID PRIMARY KEY REFERENCES designs(id),

    tenant_id UUID NOT NULL,

    owner_team TEXT,

    risk_level TEXT,

    compliance JSONB,

    approved BOOLEAN DEFAULT FALSE
);
```

---

# Audit Log

Tracks important actions.

---

## Table

```sql
audit_logs
```

---

## Schema

```sql
CREATE TABLE audit_logs (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    user_id UUID REFERENCES users(id),

    entity_type TEXT NOT NULL,

    entity_id UUID NOT NULL,

    action TEXT NOT NULL,

    details JSONB,

    created_at TIMESTAMP NOT NULL
);
```

---

## Example Actions

```text
PROJECT_CREATED
DESIGN_SAVED
VERSION_CREATED
VALIDATION_RUN
GENERATION_STARTED
ARTIFACT_DOWNLOADED
REVIEW_APPROVED
```

---

# Registry Tables

---

# Modules

Registry metadata.

---

## Table

```sql
registry_modules
```

---

## Schema

```sql
CREATE TABLE registry_modules (

    id TEXT NOT NULL,

    category TEXT NOT NULL,

    version TEXT NOT NULL,

    lifecycle TEXT NOT NULL,

    risk_level TEXT NOT NULL,

    metadata JSONB NOT NULL,

    schema JSONB NOT NULL,

    defaults JSONB,

    PRIMARY KEY (id, version)
);
```

Version semantics:

- `id` is the stable module identity used in `agent.yaml` and canvas nodes.
- Each release inserts a new row; existing rows are immutable.
- `lifecycle` values: `active`, `deprecated`, `retired`.
- A deprecated version remains resolvable and emits a warning; a retired version MUST NOT be used in new designs but stays resolvable for existing snapshots.
- The canonical resolution rule is the highest semantic version of `(id, lifecycle = 'active')`; pinning via `agent.yaml` selects an exact `(id, version)`.
- `registry_modules` is platform-global and is not tenant-scoped.

---

# Templates

Predefined architectures.

---

## Table

```sql
registry_templates
```

---

## Schema

```sql
CREATE TABLE registry_templates (

    id TEXT NOT NULL,

    version TEXT NOT NULL DEFAULT '1.0.0',

    name TEXT NOT NULL,

    profile TEXT NOT NULL,

    architecture TEXT NOT NULL,

    template_spec JSONB NOT NULL,

    PRIMARY KEY (id, version)
);
```

---

# Validation Rules

Readiness rule catalog.

---

## Table

```sql
registry_rules
```

---

## Schema

```sql
CREATE TABLE registry_rules (

    id TEXT PRIMARY KEY,

    category TEXT NOT NULL,

    severity TEXT NOT NULL,

    title TEXT NOT NULL,

    description TEXT NOT NULL
);
```

---

# Notifications

User notifications.

---

## Table

```sql
notifications
```

---

## Schema

```sql
CREATE TABLE notifications (

    id UUID PRIMARY KEY,

    tenant_id UUID NOT NULL,

    user_id UUID REFERENCES users(id),

    type TEXT NOT NULL,

    payload JSONB,

    read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL
);
```

---

# Storage Strategy

---

# PostgreSQL

Stores:

```text
Users
Projects
Designs
Versions
Validation Results
Reviews
Registry Metadata
Audit Logs
```

---

# Object Storage

Stores:

```text
Generated ZIP Files
Generation Reports
Verification Reports
Logs
Artifacts
```

Examples:

```text
Azure Blob Storage
Amazon S3
MinIO
```

Only metadata is stored in PostgreSQL.

---

# Indexing Strategy

---

## Projects

```sql
CREATE INDEX idx_projects_owner
ON projects(owner_id);
```

---

## Designs

```sql
CREATE INDEX idx_designs_project
ON designs(project_id);
```

---

## Versions

```sql
CREATE INDEX idx_versions_design
ON design_versions(design_id);
```

---

## Runs

```sql
CREATE INDEX idx_generation_runs_design
ON generation_runs(design_id);
```

---

## Audit Logs

```sql
CREATE INDEX idx_audit_entity
ON audit_logs(entity_type, entity_id);
```

---

# Security & Multi-Tenancy

---

# Tenant Isolation

`tenant_id UUID NOT NULL` is part of the DDL for every tenant-scoped table:

```text
users
teams
team_members
projects
designs
design_versions
validation_results
validation_findings
generation_runs
generation_stages
artifacts
reviews
review_approvers
governance
audit_logs
notifications
```

Derived tables carry their own `tenant_id` (matching the parent) and MUST still be joined with the parent's `tenant_id` in every query. `registry_modules`, `registry_templates`, and `registry_rules` are platform-global and are not tenant-scoped.

---

# Row-Level Security

Enable and **force** RLS so that even the table owner obeys tenant isolation:

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON projects
USING (tenant_id = current_setting('app.tenant_id')::uuid)
WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);
```

Apply the same ENABLE + FORCE + policy pattern to every table listed under Tenant Isolation. The application sets `app.tenant_id` per transaction; migrations and background jobs set it explicitly.

---

# Encryption

Sensitive data:

```text
Encrypted at Rest
Encrypted in Transit
```

---

# Backup & Recovery

## Backup Targets

```text
RPO: < 15 minutes
RTO: < 1 hour
```

---

## Strategy

```text
Daily Full Backup
15-Minute WAL Archiving
30-Day Retention
```

---

# Future Tables

Planned for Phase 2+

---

## Comments

```sql
comments
```

Supports design reviews.

---

## Runtime Metrics

```sql
agent_metrics
```

Supports observability overlays.

---

## Trace Replay

```sql
execution_traces
```

Supports production diagnostics.

---

## Marketplace

```sql
marketplace_modules
```

Supports community ecosystem.

---

# Database Summary

The Agent Foundry database is designed around a **specification-centric model** where projects own designs, designs produce immutable versions, versions drive validation and generation, and every action is auditable. PostgreSQL stores structured business and governance data, while large generated artifacts are stored in object storage. The model supports future enterprise requirements such as multi-tenancy, governance, runtime observability, collaboration, and marketplace extensibility without requiring significant redesign.
