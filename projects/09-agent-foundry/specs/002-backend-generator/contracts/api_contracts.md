# API v1 Contracts: Backend & Generator (Weeks 1–3)

## Overview

REST API v1 for agent project management, aligned with the openapi.yaml contract. All endpoints require Entra ID OIDC authentication and RBAC checks. Responses follow camelCase convention per the API design guidelines.

## Project Management Endpoints

### POST /api/v1/projects

**Summary**: Create a new agent project

**Request Body**:
```json
{
  "title": "string (required)",
  "description": "string",
  "agent_spec_id": "UUID (required) - references AgentSpec specification",
  "profile_tier": "enum [prototype, standard, regulated]",
  "tenant_id": "UUID - references Tenant for multi-tenant isolation"
}
```

**Responses**:
- **201 Created**: Project created successfully
  ```json
  {
    "id": "UUID",
    "title": "string",
    "description": "string",
    "profile_tier": "string",
    "status": "initializing",
    "tenant_id": "UUID",
    "created_at": "ISO-8601 timestamp",
    "updated_at": "ISO-8601 timestamp"
  }
  ```
- **400 Bad Request**: Invalid input (schema validation failed, unknown tenant_id, invalid profile_tier)
- **401 Unauthorized**: Missing or invalid Entra ID token
- **403 Forbidden**: Insufficient RBAC permissions

---

### GET /api/v1/projects/{project_id}

**Summary**: Retrieve project details

**Path Parameters**:
- `project_id`: UUID - the project to retrieve

**Response 200 OK**:
```json
{
  "id": "UUID",
  "title": "string",
  "description": "string",
  "agent_spec_id": "UUID",
  "profile_tier": "string",
  "status": "string",
  "tenant_id": "UUID",
  "version": "string",
  "generated_at": "ISO-8601 timestamp (optional)",
  "validation_run_count": "integer",
  "artifacts": "array of artifact references (optional)"
}
```

**Response 404 Not Found**: Project does not exist or access denied

---

### PUT /api/v1/projects/{project_id}

**Summary**: Update project metadata

**Path Parameters**:
- `project_id`: UUID - the project to update

**Request Body** (partial update - only provided fields are updated):
```json
{
  "title": "string",
  "description": "string",
  "profile_tier": "enum [prototype, standard, regulated]"
}
```

**Response 200 OK**: Project updated successfully with same structure as GET response

**Response 400 Bad Request**: Invalid update (e.g., profile_tier conflict with AgentSpec)
**Response 404 Not Found**: Project does not exist

---

### DELETE /api/v1/projects/{project_id}

**Summary**: Soft-delete a project (change status to "failed" or remove with audit trail)

**Path Parameters**:
- `project_id`: UUID - the project to delete

**Response 204 No Content**: Project removal initiated
**Response 404 Not Found**: Project does not exist
**Response 409 Conflict**: Project has associated ValidationRuns or Artifacts; cannot be deleted without cleanup

---

## AgentSpec Contracts

### GET /api/v1/agentspecs/{spec_id}

**Summary**: Retrieve AgentSpec details with schema validation status

**Path Parameters**:
- `spec_id`: UUID - the AgentSpec to retrieve

**Response 200 OK**:
```json
{
  "id": "UUID",
  "version": "string (semantic version)",
  "title": "string",
  "description": "string",
  "profile_tier": "string",
  "spec_content_schema_verified": "boolean",
  "secret_scan_status": "enum [pass, fail, pending]",
  "created_at": "ISO-8601 timestamp",
  "updated_at": "ISO-8601 timestamp",
  "metadata": "object (key-value pairs)"
}
```

**Response 404 Not Found**: AgentSpec does not exist

---

## WebSocket Events

### WebSocket Connection

**Endpoint**: `ws://<host>/ws/v1/{project_id}`

**Authentication**: Entra ID OIDC token in upgrade handshake
**Authorization**: RBAC checks ensure user can access the project's tenant

**Connection Establishment**: 
- Client sends: `{ "type": "join", "project_id": "<uuid>" }`
- Server responds: `{ "type": "joined", "project_id": "<uuid>", "tenant_id": "<uuid>" }`

---

### Message Types

#### Canvas State Sync

**Client → Server**:
```json
{
  "type": "canvas_state",
  "project_id": "<uuid>",
  "nodes": "[array of ReactFlow node objects]",
  "connections": "[array of connection objects]",
  "selected_node_id": "string (optional)"
}
```

**Server → Client**:
```json
{
  "type": "canvas_state_update",
  "project_id": "<uuid>",
  "nodes": "[array of ReactFlow node objects]",
  "connections": "[array of connection objects]",
  "last_updated": "ISO-8601 timestamp"
}
```

#### Readiness Score Broadcast

**Server → Client** (broadcast to all subscribers of project):
```json
{
  "type": "readiness_update",
  "project_id": "<uuid>",
  "readiness_score": "integer (0-100)",
  "blocker_count": "integer",
  "findings_count": "integer",
  "timestamp": "ISO-8601 timestamp"
}
```

#### Generation Progress

**Server → Client**:
```json
{
  "type": "generation_progress",
  "project_id": "<uuid>",
  "stage": "enum [parse, resolve, validate, plan, generate, verify, package]",
  "progress_percent": "integer (0-100)",
  "message": "string (human-readable status message)",
  "timestamp": "ISO-8601 timestamp"
}
```

---

## RLS Policy Contracts

### Tenant Isolation Verification

**Endpoint**: `GET /api/v1/rls/verify-{tenant_id}`

**Summary**: Verify that Row Level Security policies are correctly applied for a tenant

**Response 200 OK**:
```json
{
  "tenant_id": "UUID",
  "isolation_valid": "boolean",
  "cross_tenant_leakage_risk": "enum [none, low, high]",
  "query_sample_results": "array of objects (anonymized query results per table)",
  "rls_policies_active": "array of policy names"
}
```

**Response 404 Not Found**: Tenant does not exist

---

## Schema Validation Contract

### POST /api/v1/validation/schema

**Summary**: Validate agent specification against v1 JSON schema

**Request Body**:
```json
{
  "spec_content": "string (YAML/JSON content)"
}
```

**Response 200 OK**:
```json
{
  "valid": "boolean",
  "errors": "array of error objects (each with path, message, severity)",
  "secret_scan_matches": "array of detected secret patterns (if any)",
  "profile_tier": "string (detected from spec_content, if recognizable)"
}
```

**Response 400 Bad Request**: spec_content is malformed or exceeds size limits