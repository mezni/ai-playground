# Projects API

Base path: /api/v1/projects

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /projects | List projects |
| POST | /projects | Create project |
| GET | /projects/{project_id} | Get project |
| PATCH | /projects/{project_id} | Update project |
| DELETE | /projects/{project_id} | Delete project |

## Project Fields

- id: UUID
- code: String
- name: String
- description: Optional string
- status: draft, active, on_hold, completed, cancelled
- priority: low, medium, high, critical
- owner: String
- sponsor: Optional string
- start_date: Optional date
- target_date: Optional date
- created_at: Datetime
- updated_at: Datetime

## List Projects

GET /api/v1/projects

Query parameters:

- skip: integer, default 0
- limit: integer, default 20
- search: optional string
- status: optional project status
- priority: optional project priority

## Create Project

POST /api/v1/projects

Required fields:

- name
- owner

## Update Project

PATCH /api/v1/projects/{project_id}

Accepts partial updates.

## Delete Project

DELETE /api/v1/projects/{project_id}

Returns HTTP 204 on success.
