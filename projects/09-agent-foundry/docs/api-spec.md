# API Specification
# Agent Foundry

**Version:** 1.0  
**API Style:** REST + WebSocket Events  
**Authentication:** OAuth2 / OpenID Connect (Microsoft Entra ID)  
**Data Format:** JSON  
**Base URL:**

```http
/api/v1
```

---

# Overview

The Agent Foundry API enables:

- Design Management
- Validation
- Generation
- Versioning
- Registry Access
- Governance
- Notifications

The API is designed around the core platform object:

```text
Project
  └── Design
        ├── Specification
        ├── Layout
        ├── Validation
        ├── Versions
        └── Generation Runs
```

---

# Authentication

## Login

Authentication is delegated to an Identity Provider.

Supported providers (MVP v1):

- Microsoft Entra ID

Planned (v1.1+):

- GitHub Enterprise
- Google Workspace

The API accepts any OIDC bearer token whose issuer is on the platform allowlist. In MVP the allowlist contains Entra ID only.

---

## Authorization Header

```http
Authorization: Bearer <access_token>
```

---

# Core Resources

```text
Projects
Designs
Versions
Registry
Validations
Generation Runs
Artifacts
Reviews
Policies
```

---

# Health

## Get API Health

```http
GET /api/v1/health
```

### Response

```json
{
  "status": "healthy",
  "version": "1.0.0"
}
```

---

# Projects

Projects are top-level containers.

---

## List Projects

```http
GET /projects
```

### Query Parameters

| Parameter | Type |
|------------|----------|
| search | string |
| profile | string |
| owner | string |
| status | string |

---

### Response

```json
[
  {
    "id": "proj_001",
    "name": "Customer Support Agent",
    "profile": "standard",
    "readinessScore": 87,
    "updatedAt": "2026-12-01T10:00:00Z"
  }
]
```

---

## Create Project

```http
POST /projects
```

### Request

```json
{
  "name": "Customer Support Agent",
  "profile": "standard"
}
```

---

### Response

```json
{
  "id": "proj_001"
}
```

---

## Get Project

```http
GET /projects/{projectId}
```

---

## Update Project

```http
PUT /projects/{projectId}
```

---

## Delete Project

```http
DELETE /projects/{projectId}
```

---

# Designs

Each project contains a design.

---

## Get Design

```http
GET /projects/{projectId}/design
```

---

### Response

```json
{
  "id": "design_001",
  "projectId": "proj_001",
  "specification": {},
  "layout": {}
}
```

---

## Save Design

```http
PUT /projects/{projectId}/design
```

### Request

```json
{
  "specification": {},
  "layout": {}
}
```

---

### Response

```json
{
  "saved": true
}
```

---

## Autosave Design

```http
PATCH /projects/{projectId}/design
```

### Request

```json
{
  "layout": {}
}
```

---

# Templates

Templates are predefined architectures. They are served from the Registry; there is no separate top-level `/templates` resource.

## List Templates

```http
GET /registry/templates
```

---

### Response

```json
[
  {
    "id": "customer-support",
    "name": "Customer Support Agent",
    "profile": "standard"
  }
]
```

---

## Create Project from Template

```http
POST /registry/templates/{templateId}/projects
```

---

### Request

```json
{
  "profile": "regulated",
  "name": "Customer Support Agent"
}
```

---

### Response

```json
{
  "projectId": "proj_001",
  "designId": "design_001"
}
```

---

# Validation

Validation uses the shared generator core.

---

## Validate Design

```http
POST /projects/{projectId}/validate
```

---

### Request

```json
{
  "specification": {}
}
```

---

### Response

```json
{
  "score": 87,
  "status": "warning",
  "blockers": [],
  "warnings": [
    {
      "ruleId": "REL-001",
      "message": "Fallback model missing"
    }
  ]
}
```

---

## Get Validation Results

```http
GET /projects/{projectId}/validation
```

---

### Response

```json
{
  "score": 87,
  "categories": {
    "safety": 95,
    "reliability": 75,
    "evaluation": 80,
    "observability": 90,
    "delivery": 85
  }
}
```

---

# Generation

---

## Generate Project

```http
POST /projects/{projectId}/generate
```

---

### Request

```json
{
  "targetLanguage": "python",
  "framework": "langgraph",
  "targetEnvironment": "kubernetes"
}
```

MVP v1 enum restrictions:

| Field | Allowed values |
|-------|----------------|
| `targetLanguage` | `python` |
| `framework` | `langgraph` |
| `targetEnvironment` | `local`, `docker`, `kubernetes` |

Values outside this matrix return `422 UNSUPPORTED_TARGET`. The `custom/` directory is user-owned and is preserved across regeneration; generation writes only to managed paths declared in `foundry.lock.json`.

---

### Response

```json
{
  "runId": "run_001",
  "status": "queued"
}
```

---

## Get Run

```http
GET /runs/{runId}
```

---

### Response

```json
{
  "id": "run_001",
  "status": "running",
  "currentStage": "generate"
}
```

---

## List Runs

```http
GET /runs
```

---

### Query Parameters

| Parameter | Type |
|------------|----------|
| projectId | string |
| status | string |

---

# Generation Reports

---

## Get Generation Report

```http
GET /runs/{runId}/report
```

---

### Response

```json
{
  "summary": {},
  "validation": {},
  "verification": {}
}
```

---

# Artifacts

---

## List Artifacts

```http
GET /runs/{runId}/artifacts
```

---

### Response

```json
[
  {
    "id": "artifact_001",
    "name": "project.zip",
    "size": 2048576
  }
]
```

---

## Download Artifact

```http
GET /artifacts/{artifactId}/download
```

---

### Response

```http
302 Redirect
```

to signed storage URL.

---

# Registry

The Registry powers the platform.

---

## List Modules

```http
GET /registry/modules
```

---

### Query Parameters

| Parameter | Type |
|------------|----------|
| category | string |
| search | string |
| lifecycle | string |

---

### Response

```json
[
  {
    "id": "refund_tool",
    "category": "tool",
    "risk": "high"
  }
]
```

---

## Get Module

```http
GET /registry/modules/{moduleId}
```

---

### Response

```json
{
  "id": "refund_tool",
  "category": "tool",
  "schema": {},
  "defaults": {}
}
```

---

## List Templates

```http
GET /registry/templates
```

---

## List Validation Rules

```http
GET /registry/rules
```

---

# Versions

---

## List Versions

```http
GET /projects/{projectId}/versions
```

---

### Response

```json
[
  {
    "version": 1,
    "createdAt": "2026-12-01T10:00:00Z"
  }
]
```

---

## Get Version

```http
GET /projects/{projectId}/versions/{versionId}
```

---

## Restore Version

```http
POST /projects/{projectId}/versions/{versionId}/restore
```

---

### Response

```json
{
  "success": true
}
```

---

# Reviews

---

## Create Review

```http
POST /projects/{projectId}/reviews
```

---

### Request

```json
{
  "reviewers": [
    "architecture-board"
  ]
}
```

---

## Get Reviews

```http
GET /projects/{projectId}/reviews
```

---

## Approve Review

```http
POST /reviews/{reviewId}/approve
```

---

### Response

```json
{
  "approved": true
}
```

---

# Governance

---

## Get Governance Details

```http
GET /projects/{projectId}/governance
```

---

### Response

```json
{
  "owner": "customer-success",
  "riskLevel": "high",
  "compliance": [
    "gdpr",
    "soc2"
  ]
}
```

---

## Update Governance

```http
PUT /projects/{projectId}/governance
```

---

# Search

There are **no dedicated `/search/*` endpoints**. Search is expressed as query filters on the collection resources:

- `GET /projects?q=support`
- `GET /registry/modules?q=refund`

---

# Pagination

All collection endpoints accept:

| Parameter | Type | Description |
|-----------|------|-------------|
| `limit` | integer | Page size, default 25, max 100 |
| `cursor` | string | Opaque cursor from `nextCursor` |

Collections return:

```json
{
  "items": [],
  "nextCursor": "eyJpZCI6..."
}
```

Endpoints without a page return `404`/`400` as appropriate; a malformed cursor returns `400 INVALID_CURSOR`.

---

# Notifications

---

## Get Notifications

```http
GET /notifications
```

---

### Response

```json
[
  {
    "id": "notification_001",
    "type": "generation_complete",
    "message": "Generation completed."
  }
]
```

---

# User Profile

---

## Get Current User

```http
GET /me
```

---

### Response

```json
{
  "id": "user_001",
  "name": "John Doe",
  "roles": [
    "builder"
  ]
}
```

---

# WebSocket Events

---

## Connection

```http
GET /api/v1/ws
```

---

# Validation Events

### Event

```json
{
  "type": "validation.updated",
  "score": 89
}
```

---

# Generation Events

### Event

```json
{
  "type": "generation.stage.changed",
  "runId": "run_001",
  "stage": "verify"
}
```

---

# Run Completion Event

```json
{
  "type": "generation.completed",
  "runId": "run_001"
}
```

---

# Run Failure Event

```json
{
  "type": "generation.failed",
  "runId": "run_001",
  "stage": "verify",
  "message": "Verification failed"
}
```

---

# Canonical Stage Enum

The `stage` field MUST use exactly these 7 values:

```text
parse
resolve
validate
plan
generate
verify
package
```

Readiness scoring is computed inside `validate`; there is no separate `readiness` stage.

---

# Error Model

All APIs return a standard error format.

---

## Example

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Specification contains blockers.",
    "details": []
  }
}
```

---

# Error Codes

| Code | HTTP | Description |
|---------|------|-------------|
| VALIDATION_FAILED | 422 | Readiness blockers exist |
| DESIGN_NOT_FOUND | 404 | Design does not exist |
| PROJECT_NOT_FOUND | 404 | Project does not exist |
| MODULE_NOT_FOUND | 404 | Registry module missing |
| GENERATION_FAILED | 500 | Generation pipeline failed |
| UNAUTHORIZED | 401 | Authentication required |
| FORBIDDEN | 403 | Insufficient permissions |
| RATE_LIMITED | 429 | Too many requests |
| INVALID_CURSOR | 400 | Pagination cursor malformed |
| UNSUPPORTED_TARGET | 422 | Generation target not in MVP matrix |
| UNMANAGED_FILE_CONFLICT | 409 | Regeneration would overwrite user-modified files |
| CONFLICT | 409 | Concurrent edit / version conflict |
| PAYLOAD_TOO_LARGE | 413 | Graph or specification exceeds size cap |
| INTERNAL_ERROR | 500 | Unexpected server error |

---

# Rate Limits

Default limits:

| Operation | Limit |
|------------|------------|
| GET APIs | 1000/hour |
| Save Design | 300/hour |
| Validation | 300/hour |
| Generation | 50/day |

---

# Security Requirements

All endpoints require:

✅ Authentication

✅ Authorization

✅ Audit Logging

✅ Tenant Isolation

---

# API Versioning

Versioning follows URI-based strategy.

```http
/api/v1
```

Future:

```http
/api/v2
```

---

# OpenAPI Goal

All endpoints must be represented in:

```text
openapi.yaml
```

and used to generate:

- Frontend SDKs
- Backend Contracts
- Integration Tests
- API Documentation

---

# MVP Endpoints

Required to launch MVP:

```text
Projects
Designs
Templates
Validation
Registry
Generation
Artifacts
Versions
WebSocket Events
```

These APIs support the complete MVP workflow:

```text
Create Project
      ↓
Create Design
      ↓
Edit Canvas
      ↓
Validate
      ↓
Generate
      ↓
Monitor Progress
      ↓
Download Artifacts
```
