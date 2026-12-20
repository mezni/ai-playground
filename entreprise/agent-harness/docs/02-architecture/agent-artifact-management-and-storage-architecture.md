# Agent Artifact Management & Storage Architecture

**Document ID:** DOC-63  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for managing artifacts throughout the Agent Harness lifecycle.

Agents and workflows produce and consume many types of artifacts:

- Architecture documents.
- Technical specifications.
- Diagrams.
- Source code patches.
- Pull request descriptions.
- Test reports.
- Security assessments.
- Business reports.
- Data analysis outputs.
- Evaluation results.
- Execution logs and evidence.
- Generated configuration files.
- Exported workflow definitions.

The platform requires a centralized artifact management capability to ensure these outputs are discoverable, secure, versioned, traceable, and governed.

The objectives are to:

1. Centralize artifact registration and management.
2. Separate artifact metadata from binary content.
3. Support versioning and immutable artifact revisions.
4. Enforce tenant and resource-level authorization.
5. Associate artifacts with projects, agents, workflows, and executions.
6. Preserve provenance and lineage.
7. Support artifact preview, download, and export.
8. Apply classification, retention, and deletion policies.
9. Support large files and streaming operations.
10. Integrate with Knowledge Management, Observability, Evaluation, and FinOps.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Metadata/content separation | Store metadata in PostgreSQL and binary content in object storage. |
| Authorization first | Access is checked before artifact content is delivered. |
| Immutable versions | Published artifact versions are immutable. |
| Provenance | Every artifact has an identifiable origin and execution context. |
| Tenant isolation | Artifacts are isolated by tenant and authorization scope. |
| Data governance | Classification, retention, residency, and deletion policies apply. |
| Content integrity | Checksums verify artifact integrity. |
| Least privilege | Agents receive only the artifact access required for their task. |
| Durable references | Workflows reference artifact IDs and versions, not temporary filesystem paths. |
| No direct storage access | Agents do not receive unrestricted object-storage credentials. |

## 3. Core Concepts

### 3.1 Artifact

An Artifact is a managed output or input associated with platform activity.

Examples:

- A generated architecture document.
- A diagram produced by a workflow.
- A code patch.
- A test report.
- A security assessment.
- A source document uploaded by a user.

### 3.2 Artifact Version

An Artifact Version represents an immutable revision of an artifact.

Each version has:

- Version identifier.
- Content checksum.
- Object-storage reference.
- Content type.
- Size.
- Creation timestamp.
- Creator.
- Provenance.

A new revision creates a new version rather than overwriting the previous content.

### 3.3 Artifact Collection

An Artifact Collection groups related artifacts.

Examples:

- Project deliverables.
- Workflow outputs.
- Execution evidence.
- Evaluation reports.
- Architecture documentation.

### 3.4 Artifact Relationship

Relationships describe how artifacts relate to one another.

Examples:

- Generated from.
- Derived from.
- References.
- Supersedes.
- Attached to.
- Validates.
- Produced by.

### 3.5 Artifact Storage

Artifact Storage manages physical content in object storage.

It is separate from metadata, authorization, and lifecycle management.

## 4. Artifact Categories

| Category | Examples |
|---|---|
| Documents | Markdown, PDF, DOCX |
| Diagrams | Mermaid, SVG, PNG |
| Code | Source files, patches, archives |
| Reports | Test, security, evaluation, cost reports |
| Data | CSV, JSON, Parquet |
| Media | Images, audio, video |
| Configuration | YAML, JSON, workflow definitions |
| Evidence | Screenshots, validation outputs, approval evidence |
| Execution outputs | Structured results, generated files |

Artifact categories are metadata classifications. They must not independently determine authorization.

## 5. High-Level Architecture

```mermaid
flowchart TB
    subgraph PRODUCERS["Artifact Producers and Consumers"]
        USER["Human User"]
        AGENT["Agent Runtime"]
        WORKFLOW["Workflow Engine"]
        EVAL["Evaluation Service"]
        KNOWLEDGE["Knowledge Service"]
    end

    subgraph PLATFORM["Artifact Management"]
        API["Artifact API"]
        SERVICE["Artifact Service"]
        VERSION["Version Manager"]
        ACCESS["Authorization Service"]
        LIFECYCLE["Lifecycle and Retention"]
        SCAN["Content Validation and Scanning"]
        PROVENANCE["Provenance and Lineage"]
    end

    subgraph STORAGE["Storage Infrastructure"]
        DB[("PostgreSQL Metadata")]
        OBJECT[("Object Storage")]
        TEMP[("Temporary Staging")]
    end

    subgraph GOVERNANCE["Shared Platform Services"]
        IAM["IAM / Policy Engine"]
        AUDIT["Audit Service"]
        EVENT["Event Infrastructure"]
        OBS["Observability"]
        FINOPS["FinOps"]
    end

    USER --> API
    AGENT --> API
    WORKFLOW --> API
    EVAL --> API
    KNOWLEDGE --> API

    API --> SERVICE
    SERVICE --> ACCESS
    SERVICE --> VERSION
    SERVICE --> SCAN
    SERVICE --> LIFECYCLE
    SERVICE --> PROVENANCE

    VERSION --> DB
    SERVICE --> OBJECT
    SCAN --> TEMP
    PROVENANCE --> DB

    ACCESS --> IAM
    SERVICE --> AUDIT
    SERVICE --> EVENT
    SERVICE --> OBS
    SERVICE --> FINOPS
```

## 6. Component Responsibilities

### 6.1 Artifact API

Provides authenticated endpoints for:

- Artifact registration.
- Artifact upload.
- Artifact retrieval.
- Version listing.
- Artifact download.
- Metadata updates.
- Relationships.
- Export.

The API must not expose unrestricted storage access.

### 6.2 Artifact Service

Coordinates artifact operations and enforces business rules.

Responsibilities:

- Create artifact records.
- Validate ownership and scope.
- Register versions.
- Coordinate content validation.
- Resolve metadata.
- Enforce lifecycle transitions.
- Publish artifact events.

### 6.3 Version Manager

Responsible for:

- Version creation.
- Version immutability.
- Content checksum validation.
- Version relationships.
- Supersession.
- Version history.

### 6.4 Storage Adapter

Provides a provider-independent interface to object storage.

Responsibilities:

- Upload.
- Download.
- Multipart upload.
- Object metadata.
- Checksum validation.
- Lifecycle integration.
- Deletion.

The initial implementation should use S3-compatible object storage through an adapter.

### 6.5 Content Validation Service

Validates uploaded and generated content.

Checks may include:

- File type.
- File size.
- Content signature.
- Malware scanning.
- Archive extraction limits.
- Content classification.
- Policy restrictions.

File extensions and user-provided MIME types must not be trusted as proof of actual content type.

### 6.6 Provenance Service

Maintains artifact lineage.

It records:

- Creator.
- Producing agent.
- Workflow.
- Execution.
- Input artifacts.
- Source references.
- Model and agent definition versions where relevant.
- Generation timestamp.

### 6.7 Lifecycle Service

Manages:

- Retention.
- Archiving.
- Legal holds.
- Deletion.
- Expiration.
- Storage-tier transitions.
- Backup deletion reconciliation.

## 7. Artifact Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Registered
    Registered --> Uploading
    Uploading --> Quarantined
    Quarantined --> Validating
    Validating --> Available
    Validating --> Rejected
    Uploading --> Failed
    Available --> Archived
    Available --> Expired
    Archived --> Available
    Available --> Deleted
    Archived --> Deleted
    Expired --> Deleted
    Rejected --> Deleted
```

Lifecycle states:

- Registered.
- Uploading.
- Quarantined.
- Validating.
- Available.
- Rejected.
- Failed.
- Archived.
- Expired.
- Deleted.

Only validated and available artifacts may be consumed by normal agent execution.

A failed upload or validation must not result in an artifact being presented as complete.

## 8. Artifact Upload Flow

The recommended upload process uses controlled, short-lived upload authorization.

```mermaid
sequenceDiagram
    participant U as User / Agent
    participant API as Artifact API
    participant IAM as IAM / Policy
    participant S as Object Storage
    participant V as Validation Service
    participant DB as Metadata Store

    U->>API: Request artifact upload
    API->>IAM: Authorize upload
    IAM-->>API: Allow / Deny

    alt Authorized
        API->>DB: Create upload registration
        API-->>U: Short-lived upload authorization
        U->>S: Upload content to quarantine
        S-->>API: Upload completed notification
        API->>V: Validate content
        V->>S: Read quarantined content
        V-->>API: Validation result

        alt Validation passed
            API->>DB: Mark version available
            API-->>U: Artifact available
        else Validation failed
            API->>DB: Mark rejected
            API-->>U: Upload rejected
        end
    else Unauthorized
        API-->>U: Access denied
    end
```

Direct-to-object-storage uploads may be used for large files, but only through short-lived, narrowly scoped authorization.

The upload authorization must be restricted to:

- One tenant.
- One upload registration.
- One object key.
- One permitted operation.
- A limited content size.
- A short expiration period.

The object must remain quarantined until validation succeeds.

## 9. Artifact Download Flow

```mermaid
sequenceDiagram
    participant U as User / Agent
    participant API as Artifact API
    participant IAM as IAM / Policy
    participant DB as Metadata Store
    participant S as Object Storage
    U->>API: Request artifact version
    API->>DB: Retrieve artifact metadata
    API->>IAM: Authorize resource access
    IAM-->>API: Authorization result

    alt Authorized
        API->>S: Request content
        S-->>API: Content or signed download URL
        API-->>U: Download response
    else Unauthorized
        API-->>U: Access denied
    end
```

The platform must authorize the user or agent before returning content or issuing a download URL.

A signed URL is a temporary access capability, not a replacement for authorization.

## 10. Versioning Strategy

Artifact versions must be immutable.

Recommended approach:

- Each artifact has a stable artifact ID.
- Each revision has a unique version ID.
- The artifact has a current-version pointer.
- A new revision never overwrites existing content.
- Historical versions remain subject to retention and access policies.

Example:

```text
architecture-overview
├── version 1
├── version 2
└── version 3 (current)
```

### 10.1 Version Metadata

Each version should contain:

- Version ID.
- Artifact ID.
- Version number or revision.
- Content checksum.
- Object reference.
- Content type.
- Content size.
- Created by.
- Created timestamp.
- Source execution.
- Generation configuration reference.

### 10.2 Concurrent Updates

The platform should use optimistic concurrency.

If two processes attempt to update an artifact concurrently, the platform must prevent an older update from silently replacing a newer current-version pointer.

### 10.3 Content Integrity

Use cryptographic checksums such as SHA-256 to verify stored content.

Checksums verify integrity; they do not provide authorization or authenticity on their own.

## 11. Artifact Provenance and Lineage

Artifact lineage is essential for explainability and auditability.

Example:

```mermaid
flowchart TD
    A["Source Requirements"] --> B["Architecture Agent"]
    C["Architecture Standards"] --> B
    B --> D["Architecture Overview v1"]
    D --> E["Security Review Agent"]
    F["Security Policy"] --> E
    E --> G["Security Assessment v1"]
    G --> H["Final Architecture Package"]
    D --> H
```

The platform should record:

- Input artifacts.
- Output artifacts.
- Source documents.
- Agent definition version.
- Workflow definition version.
- Execution ID.
- Model profile.
- Tool operations.
- Human approvals.
- Validation results.

Lineage should be represented as explicit relationships rather than inferred from filenames.

## 12. Artifact Access Control

Artifact access must integrate with IAM, RBAC, ABAC, and tenant isolation.

Authorization should evaluate:

- Tenant.
- User.
- Agent identity.
- Project.
- Workflow.
- Execution.
- Artifact classification.
- Artifact owner.
- Resource relationship.
- Requested operation.

Supported operations:

- Read metadata.
- Read content.
- Create.
- Upload.
- Create version.
- Update permitted metadata.
- Archive.
- Delete.
- Export.

### 12.1 Agent Access

Agents should receive artifact references rather than unrestricted filesystem or object-storage access.

The runtime must request artifact operations through the governed Artifact Service.

### 12.2 Cross-Execution Access

An agent must not access artifacts from another execution merely because it knows the artifact ID.

Authorization must be checked for every operation.

### 12.3 Tenant Isolation

Artifact metadata and content must be tenant-scoped.

Use:

- Tenant-scoped metadata queries.
- Database constraints and row-level security where appropriate.
- Tenant-scoped object keys.
- Isolated storage credentials or access policies.
- Resource-level authorization.
- Cross-tenant access tests.

Object key structure alone is not an authorization boundary.

## 13. Storage Architecture

### 13.1 PostgreSQL

Stores:

- Artifact metadata.
- Version metadata.
- Relationships.
- Ownership.
- Classification.
- Lifecycle state.
- Provenance.
- Retention policy references.

### 13.2 Object Storage

Stores:

- Original files.
- Generated files.
- Binary content.
- Large reports.
- Images.
- Diagrams.
- Archives.
- Execution evidence.

### 13.3 Redis

May support:

- Temporary upload coordination.
- Short-lived metadata caching.
- Download authorization caching.
- Processing coordination.

Redis must not be the only storage for critical artifact metadata or lifecycle state.

### 13.4 Temporary Storage

Workers may use temporary storage for processing.

Controls:

- Isolated workspace.
- Restricted permissions.
- Disk quotas.
- No shared tenant workspace.
- Automatic cleanup.
- No persistent credentials.
- Controlled network access.

## 14. Content Security

Artifacts are potentially untrusted input.

The platform must protect against:

- Malware.
- Malicious archives.
- Path traversal.
- Decompression bombs.
- Polyglot files.
- Incorrect MIME types.
- Embedded scripts.
- Unsafe HTML.
- Malicious SVG.
- Macro-enabled documents.
- Sensitive data leakage.

Controls:

1. Validate file signatures.
2. Enforce file-size limits.
3. Scan uploads.
4. Restrict archive extraction.
5. Sanitize preview content.
6. Disable active content in browser previews.
7. Isolate document-processing workers.
8. Restrict outbound network access.
9. Apply content classification.
10. Preserve security scan results.

Generated artifacts are not automatically trusted. They must pass the applicable validation pipeline before distribution.

## 15. Artifact Preview and Export

The frontend should support previews for approved formats.

Examples:

- Markdown.
- PDF.
- Images.
- Mermaid diagrams.
- JSON.
- CSV.
- Text files.

Preview rendering must use safe rendering and sanitization.

The platform should support:

- Download.
- Export.
- Version comparison.
- Metadata inspection.
- Provenance inspection.
- Related artifact navigation.

Exports must preserve relevant classification and provenance metadata where appropriate.

## 16. Retention and Deletion

Artifact retention is governed by data classification, business purpose, and tenant policy.

Possible lifecycle policies:

- Short-lived execution artifacts.
- Project deliverable retention.
- Evaluation dataset retention.
- Audit evidence retention.
- Legal hold.
- Long-term archival.

Deletion must consider:

- Artifact metadata.
- All artifact versions.
- Object-storage content.
- Replicas.
- Caches.
- Derived previews.
- Search indexes.
- Knowledge indexes.
- Backup restoration procedures.

A logical deletion must immediately prevent normal access.

Physical deletion should follow the configured retention and legal-hold requirements.

Backup restoration must not silently reintroduce artifacts that were permanently deleted before the restore point. A deletion reconciliation process is required.

## 17. Artifact Relationships with Other Platform Capabilities

| Capability | Relationship |
|---|---|
| Agent Runtime | Produces and consumes artifacts through governed APIs. |
| Workflow Engine | Associates artifacts with workflow steps and executions. |
| Knowledge Management | Uses approved artifacts as ingestion sources. |
| Observability | Links artifacts to execution traces and evidence. |
| Evaluation | Stores datasets, reports, and evaluation outputs. |
| Human Approval | Presents artifacts as supporting approval evidence. |
| FinOps | Measures storage and processing costs. |
| Data Governance | Controls classification, retention, and deletion. |
| Integration Layer | Exchanges artifacts with enterprise repositories. |

## 18. Frontend Architecture

The frontend should provide an Artifact Management module.

### 18.1 Artifact Explorer

Display:

- Name.
- Category.
- Project.
- Owner.
- Creator.
- Version.
- Size.
- Classification.
- Created timestamp.
- Lifecycle status.

Support filters by project, execution, type, classification, and date.

### 18.2 Artifact Details

Display:

- Artifact metadata.
- Current version.
- Version history.
- Provenance.
- Related executions.
- Related workflows.
- Classification.
- Retention information.

### 18.3 Artifact Preview

Provide safe preview for supported content types.

### 18.4 Version Comparison

Where supported, compare:

- Text documents.
- Markdown.
- JSON.
- Configuration files.
- Source code patches.

Binary formats may use metadata comparison or external preview tools.

### 18.5 Execution Artifacts

The execution console should expose the artifacts generated by each execution, subject to the viewer's permissions.

## 19. APIs

Suggested endpoints:

```http
GET    /api/v1/artifacts
POST   /api/v1/artifacts
GET    /api/v1/artifacts/{artifact_id}
PATCH  /api/v1/artifacts/{artifact_id}

GET    /api/v1/artifacts/{artifact_id}/versions
GET    /api/v1/artifacts/{artifact_id}/versions/{version_id}

POST   /api/v1/artifacts/{artifact_id}/uploads
POST   /api/v1/artifacts/{artifact_id}/versions
POST   /api/v1/artifacts/{artifact_id}/downloads

GET    /api/v1/artifacts/{artifact_id}/relationships
POST   /api/v1/artifacts/{artifact_id}/relationships

POST   /api/v1/artifacts/{artifact_id}/archive
POST   /api/v1/artifacts/{artifact_id}/restore
DELETE /api/v1/artifacts/{artifact_id}

GET    /api/v1/artifact-collections
POST   /api/v1/artifact-collections
```

Large uploads and downloads should support streaming or controlled direct object-storage transfer.

All endpoints must enforce current authorization and tenant scope.

## 20. Data Model

### Artifact

- Artifact ID.
- Tenant ID.
- Name.
- Description.
- Category.
- Owner ID.
- Project ID.
- Classification.
- Current version ID.
- Lifecycle state.
- Retention policy ID.
- Created timestamp.

### Artifact Version

- Version ID.
- Artifact ID.
- Version number.
- Object key.
- Content type.
- File size.
- SHA-256 checksum.
- Validation status.
- Created by.
- Created timestamp.
- Source execution ID.

### Artifact Relationship

- Relationship ID.
- Source artifact ID.
- Target artifact ID.
- Relationship type.
- Created timestamp.

### Artifact Provenance

- Provenance ID.
- Artifact version ID.
- Workflow ID.
- Execution ID.
- Agent ID.
- Agent definition version.
- Workflow definition version.
- Input references.
- Model profile reference.
- Generation timestamp.

### Artifact Collection

- Collection ID.
- Tenant ID.
- Name.
- Description.
- Owner ID.
- Scope.

### Artifact Event

- Event ID.
- Artifact ID.
- Version ID.
- Event type.
- Actor.
- Timestamp.
- Correlation ID.

## 21. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
└── artifacts/
    ├── domain/
    │   ├── artifact.py
    │   ├── artifact_version.py
    │   ├── artifact_relationship.py
    │   ├── artifact_collection.py
    │   └── artifact_provenance.py
    ├── services/
    │   ├── artifact_service.py
    │   ├── version_service.py
    │   ├── upload_service.py
    │   ├── download_service.py
    │   └── relationship_service.py
    ├── storage/
    │   ├── storage_adapter.py
    │   └── object_storage.py
    ├── validation/
    │   ├── content_validator.py
    │   └── malware_scanner.py
    ├── governance/
    │   ├── retention_service.py
    │   └── deletion_service.py
    ├── provenance/
    │   └── provenance_service.py
    └── api/
        └── routes.py
```

## 22. Reliability and Scalability

The architecture should support:

- Large files.
- Multipart uploads.
- Streaming downloads.
- Asynchronous validation.
- Independent processing workers.
- Object-storage lifecycle policies.
- Tenant quotas.
- Storage monitoring.
- Retry-safe upload registration.
- Idempotent processing.
- Version integrity checks.

Use transactional metadata operations and an outbox for publishing artifact events.

Object storage and PostgreSQL do not share a distributed transaction. Implement explicit upload and cleanup states to handle partial failures.

Examples:

- Metadata created but upload failed.
- Upload completed but metadata update failed.
- Validation completed but event publication failed.
- Artifact deletion completed in storage but metadata cleanup failed.

Recovery jobs must reconcile these states safely.

## 23. Observability and FinOps

Track:

- Upload count.
- Download count.
- Upload failures.
- Validation failures.
- Storage volume.
- Storage growth.
- Average file size.
- Processing duration.
- Artifact access denials.
- Retention cleanup failures.
- Storage cost per tenant.
- Storage cost per project.
- Storage cost per workflow.

Correlate artifact events with:

- Tenant.
- User.
- Agent.
- Workflow.
- Execution.
- Trace ID.

Avoid logging artifact content or sensitive metadata in general operational logs.

## 24. Testing Strategy

### Unit Tests

- Artifact metadata validation.
- Version creation.
- Checksum generation.
- Relationship validation.
- Lifecycle transitions.
- Retention calculations.

### Integration Tests

- Object-storage upload.
- Multipart upload.
- Download authorization.
- Content validation.
- Version retrieval.
- Deletion propagation.
- Metadata and storage reconciliation.

### Security Tests

- Cross-tenant artifact access.
- Unauthorized download.
- Guessing artifact IDs.
- Expired signed URLs.
- Malicious archives.
- Path traversal.
- Unsafe previews.
- Content-type spoofing.
- Unauthorized version access.
- Retention bypass.

### End-to-End Tests

1. Create an artifact.
2. Upload content.
3. Validate the file.
4. Verify artifact availability.
5. Create a second version.
6. Verify the first version remains accessible to authorized users.
7. Retrieve provenance.
8. Verify an unauthorized user cannot access the artifact.
9. Archive the artifact.
10. Verify retention and deletion behavior.

## 25. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| ARM-001 | Maintain a centralized artifact registry. | Must |
| ARM-002 | Store artifact metadata separately from binary content. | Must |
| ARM-003 | Support immutable artifact versions. | Must |
| ARM-004 | Support multiple artifact categories and content types. | Must |
| ARM-005 | Support secure uploads and downloads. | Must |
| ARM-006 | Validate uploaded content. | Must |
| ARM-007 | Support content integrity verification. | Must |
| ARM-008 | Enforce tenant and resource-level authorization. | Must |
| ARM-009 | Preserve artifact provenance. | Must |
| ARM-010 | Support artifact relationships and lineage. | Must |
| ARM-011 | Associate artifacts with workflows and executions. | Must |
| ARM-012 | Support artifact collections. | Should |
| ARM-013 | Support artifact preview. | Should |
| ARM-014 | Support version history. | Must |
| ARM-015 | Support version comparison where applicable. | Should |
| ARM-016 | Support retention and archival policies. | Must |
| ARM-017 | Support controlled deletion. | Must |
| ARM-018 | Support large-file and multipart operations. | Should |
| ARM-019 | Integrate with Knowledge Management. | Must |
| ARM-020 | Integrate with Human Approval evidence. | Must |
| ARM-021 | Integrate with Observability and tracing. | Must |
| ARM-022 | Measure artifact storage usage for FinOps. | Should |
| ARM-023 | Support safe browser previews. | Must |
| ARM-024 | Reconcile partial storage and metadata failures. | Must |
| ARM-025 | Prevent unauthorized cross-execution access. | Must |

## 26. Implementation Roadmap

### Phase 1 — Artifact Foundation

- Define artifact domain models.
- Configure object storage.
- Implement artifact metadata APIs.
- Implement basic upload and download.
- Enforce tenant isolation.

### Phase 2 — Versioning and Validation

- Implement immutable versions.
- Add checksum verification.
- Implement quarantine and validation.
- Add content scanning.
- Implement upload recovery.

### Phase 3 — Execution Integration

- Integrate Agent Runtime.
- Integrate Workflow Engine.
- Record provenance.
- Link artifacts to executions.
- Support approval evidence.

### Phase 4 — Frontend and Governance

- Build Artifact Explorer.
- Build Artifact Details.
- Implement preview and downloads.
- Add retention and archival.
- Add audit and monitoring.

### Phase 5 — Advanced Capabilities

- Artifact lineage visualization.
- Advanced version comparison.
- Enterprise repository synchronization.
- Advanced storage tiering.
- Storage optimization.

## 27. Definition of Done

The Artifact Management capability is ready when:

- Artifacts can be registered and uploaded.
- Binary content is stored separately from metadata.
- Uploads are validated before availability.
- Versions are immutable.
- Artifact access is authorized.
- Tenant isolation is enforced.
- Provenance and lineage are recorded.
- Artifacts are linked to executions and workflows.
- Downloads are controlled and auditable.
- Retention and deletion are implemented.
- Partial failures can be reconciled.
- Storage usage is observable and attributable.

## 28. Open Architecture Decisions

| Decision | Status |
|---|---|
| Object storage provider | S3-compatible adapter proposed |
| Initial storage implementation | To select |
| Malware scanning provider | To select |
| Maximum upload size | To define |
| Signed URL expiration | To define |
| Artifact retention defaults | To define |
| Version retention policy | To define |
| Preview service | To evaluate |
| Content deduplication | Future decision |
| Legal hold implementation | To define |
| Storage encryption and key strategy | Align with security architecture |
| Tenant-specific storage isolation | To validate against deployment model |

---

**Architecture decision:** The Agent Harness will provide a centralized Artifact Management Service with PostgreSQL metadata, object-storage content, immutable versions, authorization, provenance, validation, and lifecycle governance. Agents and workflows will access artifacts through governed platform interfaces rather than unrestricted storage credentials. All artifact operations will be tenant-aware, auditable, and integrated with the platform's security and data governance controls.
