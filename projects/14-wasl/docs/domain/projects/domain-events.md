

# Project Management — Domain Events

## 1. Purpose

This document defines the domain events produced by the Project Management bounded context.

Domain events communicate meaningful business occurrences.

They allow other bounded contexts to react without creating direct dependencies on the internal implementation of Project Management.

## 2. Event design principles

1. Events represent facts that have already happened.
2. Event names use past tense.
3. Events are immutable after publication.
4. Events include identifiers, not full aggregate objects.
5. Events must not contain secrets or unnecessary personal data.
6. Events are published only after the originating transaction commits.
7. Events must be versioned.
8. Consumers must be idempotent.

## 3. Event inventory

| Event | Trigger |
|---|---|
| ProjectCreated | A project is created. |
| ProjectUpdated | Project metadata is updated. |
| ProjectCategoryChanged | Project category changes. |
| ProjectOwnerChanged | Project ownership changes. |
| ProjectStatusChanged | Project lifecycle status changes. |
| ProjectArchived | A project is archived. |
| ProjectRestored | An archived project is restored. |

## 4. Common event envelope

Recommended event structure:

```json
{
  "event_id": "uuid",
  "event_type": "ProjectCreated",
  "event_version": 1,
  "occurred_at": "2026-12-10T15:00:00Z",
  "aggregate_type": "Project",
  "aggregate_id": "uuid",
  "aggregate_version": 1,
  "actor_id": "uuid",
  "correlation_id": "uuid",
  "causation_id": null,
  "payload": {}
}
```

Field definitions:

| Field | Description |
|---|---|
| event_id | Unique event identifier. |
| event_type | Event name. |
| event_version | Event schema version. |
| occurred_at | Event creation time in UTC. |
| aggregate_type | Aggregate type. |
| aggregate_id | ProjectId. |
| aggregate_version | Version of the aggregate when the event occurred. |
| actor_id | User responsible for the operation, where applicable. |
| correlation_id | Identifier shared by a related workflow. |
| causation_id | Event or command that caused this event. |
| payload | Event-specific information. |

## 5. Event definitions

### ProjectCreated

Triggered when a new project is successfully created.

Payload:

```json
{
  "project_id": "uuid",
  "name": "Customer Support AI Platform",
  "category": "agentic_ai",
  "status": "draft",
  "owner_id": "uuid",
  "created_by": "uuid"
}
```

Potential consumers:

- Artifact Management.
- Audit and reporting.
- Requirements Management, if project initialization is required.
- Notifications, if introduced later.

### ProjectUpdated

Triggered when general project metadata changes.

Payload:

```json
{
  "project_id": "uuid",
  "changed_fields": ["name", "description"]
}
```

Avoid duplicating all project information in this event when consumers only need to know that an update occurred.

### ProjectCategoryChanged

Payload:

```json
{
  "project_id": "uuid",
  "previous_category": "traditional_solution",
  "new_category": "ai_enhancement"
}
```

Potential consumers:

- Architecture Assessment.
- Recommendations.
- Rules Engine.

Category changes must not automatically overwrite existing downstream artifacts.

### ProjectOwnerChanged

Payload:

```json
{
  "project_id": "uuid",
  "previous_owner_id": "uuid",
  "new_owner_id": "uuid",
  "changed_by": "uuid"
}
```

Potential consumers:

- Authorization-related workflows.
- Audit.
- Reporting.

### ProjectStatusChanged

Payload:

```json
{
  "project_id": "uuid",
  "previous_status": "active",
  "new_status": "on_hold"
}
```

### ProjectArchived

Payload:

```json
{
  "project_id": "uuid",
  "archived_by": "uuid",
  "archived_at": "2026-12-10T15:00:00Z"
}
```

Consumers may mark related project workflows as unavailable for new operations.

Archiving must not delete or invalidate historical artifacts.

### ProjectRestored

Payload:

```json
{
  "project_id": "uuid",
  "restored_by": "uuid",
  "restored_at": "2026-12-10T15:00:00Z",
  "new_status": "draft"
}
```

## 6. Event publication strategy

### MVP

Use in-process event dispatching after successful application transactions.

For reliable publication, persist events to an outbox table in the same transaction as the aggregate update.

Recommended flow:

```mermaid
sequenceDiagram
    participant API
    participant App as Application
    participant Repo as Project Repository
    participant DB as PostgreSQL
    participant Outbox
    participant Dispatcher
    participant Consumer

    API->>App: Update project
    App->>Repo: Save aggregate
    Repo->>DB: Begin transaction
    Repo->>DB: Update project
    Repo->>Outbox: Insert event
    Repo->>DB: Commit
    Dispatcher->>Outbox: Read unpublished event
    Dispatcher->>Consumer: Publish event
    Consumer->>Consumer: Process idempotently
```

Do not publish an event before the database transaction commits.

## 7. Event reliability

Recommended behavior:

- Assign a unique event_id.
- Persist event records before commit.
- Retry failed publication.
- Track publication status.
- Make consumers idempotent.
- Monitor failed event processing.
- Preserve event ordering where business requirements require it.

## 8. Domain events versus audit logs

Domain events and audit logs serve different purposes.

| Domain events | Audit logs |
|---|---|
| Communicate business facts. | Record who performed an action. |
| Enable cross-context workflows. | Support accountability and investigation. |
| May trigger downstream processing. | Should not trigger business behavior. |
| Versioned event contracts. | Append-only audit records. |

A single operation may produce both a domain event and an audit record.

## 9. Event ownership

Project Management owns the event contracts listed in this document.

Consumers must not modify Project Management event definitions independently.

Any breaking change requires an explicit event version change and a migration or compatibility strategy.

## 10. Definition of Done

- [ ] Event inventory is documented.
- [ ] Event payloads are defined.
- [ ] Event envelope is standardized.
- [ ] Publication timing is defined.
- [ ] Consumer idempotency is required.
- [ ] Outbox strategy is documented.
- [ ] Event and audit responsibilities are separated.


