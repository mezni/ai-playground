# Agent Harness Frontend Knowledge Management, Artifact Management & Configuration Release Implementation Specifications

**Document ID:** DOC-138  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Knowledge, Artifacts and Configuration Lifecycle

---

# 1. Purpose

This document specifies three frontend capabilities:

1. Knowledge Management.
2. Artifact Management.
3. Configuration and Release Management.

These capabilities provide controlled interfaces for managing the knowledge used by agents, inspecting the artifacts produced by executions, and promoting versioned platform configurations across environments.

The frontend must preserve traceability between knowledge sources, agent versions, workflow versions, execution results, artifacts, and configuration releases.

# 2. Architectural Principles

The implementation must follow these principles:

- Knowledge sources must have explicit ownership and provenance.
- Knowledge ingestion must be observable and auditable.
- Retrieval configuration must be versioned.
- Agents must only access authorized knowledge.
- Artifacts must be associated with their originating execution.
- Artifact access must respect tenant and data classification boundaries.
- Published configuration versions must be immutable.
- Configuration promotion must be explicit and controlled.
- Rollback must create an auditable state transition.
- The frontend must never bypass backend authorization or policy enforcement.

# 3. Scope

## 3.1 In scope

### Knowledge Management

- Knowledge source catalogue.
- Source registration.
- Source configuration.
- Ingestion job monitoring.
- Indexing status.
- Retrieval configuration visibility.
- Knowledge version history.
- Knowledge access scope.

### Artifact Management

- Artifact catalogue.
- Artifact details.
- Execution artifact browsing.
- Artifact previews.
- Artifact metadata.
- Artifact version history.
- Secure downloads.
- Retention and lifecycle visibility.

### Configuration and Release Management

- Configuration catalogue.
- Configuration version history.
- Configuration comparison.
- Release creation.
- Release validation.
- Environment promotion.
- Approval visibility.
- Rollback visibility.

## 3.2 Out of scope

- Vector database implementation.
- Document parsing implementation.
- Embedding generation.
- Object storage implementation.
- CI/CD engine implementation.
- Infrastructure provisioning.
- Backend release orchestration.

# 4. Navigation Architecture

Recommended routes:

```text
/app/knowledge
/app/knowledge/sources
/app/knowledge/sources/:sourceId
/app/knowledge/ingestion/:jobId
/app/knowledge/retrieval

/app/artifacts
/app/artifacts/:artifactId
/app/executions/:executionId/artifacts

/app/releases
/app/releases/:releaseId
/app/releases/create
/app/configurations
/app/configurations/:configurationId
/app/configurations/:configurationId/versions
```

Navigation visibility must be controlled by the effective permission set.

# 5. Knowledge Management

## 5.1 Objective

Knowledge Management provides controlled management and monitoring of knowledge sources used by agents and workflows.

Knowledge sources may include:

- Documents.
- Internal knowledge repositories.
- SharePoint sites.
- Git repositories.
- Approved databases.
- Enterprise APIs.
- Object storage.
- Approved web content.
- Existing vector indexes.

Knowledge Management is responsible for knowledge source configuration and ingestion visibility.

The actual retrieval and indexing services remain backend responsibilities.

# 6. Knowledge Architecture

```mermaid id="9w5a1c"
flowchart TD
    A[Knowledge Management UI] --> B[Knowledge API]
    B --> C[Knowledge Registry]
    B --> D[Ingestion Service]
    B --> E[Retrieval Configuration Service]

    D --> F[Document Processing]
    F --> G[Chunking and Metadata]
    G --> H[Embedding Service]
    H --> I[Vector Index]

    E --> I

    I --> J[Agent Runtime]
    J --> K[Authorized Retrieval Results]
```

The frontend must not connect directly to the vector database.

# 7. Knowledge Source Catalogue

Route:

```text
/app/knowledge/sources
```

## 7.1 Component hierarchy

```text
KnowledgeSourcesPage
├── PageHeader
├── KnowledgeToolbar
│   ├── SearchInput
│   ├── SourceTypeFilter
│   ├── StatusFilter
│   └── AddSourceButton
├── KnowledgeSourcesTable
│   ├── SourceName
│   ├── SourceType
│   ├── Status
│   ├── LastIngestion
│   ├── DocumentCount
│   ├── Owner
│   └── Actions
└── Pagination
```

## 7.2 Table columns

| Column | Description |
|---|---|
| Source | Source name |
| Type | Document, repository, database, etc. |
| Status | Current source state |
| Documents | Indexed document count |
| Last ingestion | Latest ingestion timestamp |
| Owner | Responsible identity |
| Updated | Last configuration update |
| Actions | View or manage |

## 7.3 Source statuses

Suggested statuses:

- Draft.
- Configured.
- Ingestion pending.
- Ingesting.
- Indexed.
- Partially indexed.
- Failed.
- Disabled.

The frontend must use backend-provided status values.

# 8. Knowledge Source Registration

## 8.1 Objective

Authorized users can register a new knowledge source using an appropriate configuration form.

## 8.2 Component hierarchy

```text
KnowledgeSourceForm
├── SourceNameField
├── SourceTypeSelector
├── SourceDescription
├── ConnectionConfiguration
├── AuthenticationConfiguration
├── ContentScopeConfiguration
├── ClassificationSettings
├── IngestionSettings
├── AccessScopeConfiguration
└── FormActions
```

## 8.3 Source configuration

Depending on the connector type, configuration may include:

- Source name.
- Source type.
- Connection identifier.
- Repository or collection reference.
- File selection rules.
- Inclusion and exclusion patterns.
- Synchronization schedule.
- Data classification.
- Tenant and project scope.
- Agent access scope.

The form should dynamically adapt to the selected connector type.

## 8.4 Authentication

Credentials must not be stored in frontend application state or browser storage.

Use:

- Existing integration references.
- Backend-mediated OAuth flows.
- Secure credential registration.
- Credential broker references.

The frontend may display whether credentials are configured, but must not retrieve secret values.

## 8.5 Source validation

Before registration, the backend should validate:

- Connector availability.
- Authentication configuration.
- Resource accessibility.
- Authorization scope.
- Configuration schema.
- Data classification requirements.

The frontend should display sanitized validation results.

# 9. Knowledge Source Details

Route:

```text
/app/knowledge/sources/:sourceId
```

## 9.1 Component hierarchy

```text
KnowledgeSourceDetailsPage
├── SourceHeader
├── SourceStatusPanel
├── SourceConfigurationSummary
├── AccessScopePanel
├── IngestionSummary
├── DocumentStatistics
├── IndexingHealthPanel
├── VersionHistory
└── SourceActions
```

## 9.2 Supported actions

- Edit configuration.
- Trigger ingestion.
- Disable source.
- View ingestion history.
- View indexed content metadata.
- Inspect access scope.
- View configuration history.

High-impact actions require confirmation.

# 10. Knowledge Ingestion Monitoring

## 10.1 Objective

Users must be able to monitor ingestion jobs and understand their progress and failures.

Route:

```text
/app/knowledge/ingestion/:jobId
```

## 10.2 Ingestion lifecycle

```mermaid id="8h1kve"
stateDiagram-v2
    [*] --> Queued
    Queued --> Processing
    Processing --> Completed
    Processing --> PartiallyCompleted
    Processing --> Failed
    Processing --> CancelRequested
    CancelRequested --> Cancelled
```

## 10.3 Ingestion details

Display:

- Job ID.
- Source ID.
- Source version.
- Start time.
- Completion time.
- Total documents.
- Processed documents.
- Failed documents.
- Skipped documents.
- Indexing status.
- Sanitized error information.

## 10.4 Ingestion progress

The frontend may display:

- Current stage.
- Completed items.
- Remaining items where known.
- Progress percentage where reliable.
- Last event timestamp.
- Realtime connection state.

Progress must not be fabricated from elapsed time.

If the backend cannot calculate a meaningful percentage, show stage and item counts instead.

## 10.5 Ingestion actions

Possible actions:

- Retry failed items.
- Cancel ingestion.
- View failure details.
- View source configuration.

Retry must use backend-defined semantics and must not blindly repeat operations with unknown outcomes.

# 11. Retrieval Configuration

## 11.1 Objective

Retrieval configuration defines how agents access indexed knowledge.

The frontend should provide visibility into the effective retrieval configuration.

Configuration may include:

- Knowledge source selection.
- Search strategy.
- Embedding model.
- Chunking strategy.
- Top-K.
- Similarity threshold.
- Reranking configuration.
- Metadata filters.
- Access scope.
- Retrieval timeout.

## 11.2 Retrieval configuration interface

```text
RetrievalConfigurationPage
├── ConfigurationHeader
├── SourceSelection
├── RetrievalStrategy
├── EmbeddingConfiguration
├── ChunkingConfiguration
├── RankingConfiguration
├── MetadataFilterConfiguration
├── AccessPolicySummary
├── ValidationResults
└── SaveActions
```

## 11.3 Security constraints

- Retrieval must enforce access control before returning data.
- Tenant boundaries must be preserved.
- Metadata filters must not be treated as the only authorization mechanism.
- Retrieved documents must be treated as untrusted content.
- Prompt injection controls must apply to retrieved content.
- Restricted documents must not be exposed through preview or trace interfaces.

## 11.4 Retrieval versioning

A published retrieval configuration must have an immutable version.

Agent and workflow versions should reference a specific retrieval configuration version or an explicit governed version policy.

# 12. Knowledge Quality and Health

The knowledge interface should expose available operational indicators:

- Indexed document count.
- Failed document count.
- Last successful ingestion.
- Index freshness.
- Source synchronization status.
- Retrieval latency.
- Retrieval failure rate.
- Indexing error categories.

If evaluation data is available, the UI may also display retrieval quality measures:

- Recall.
- Precision.
- Relevance.
- Groundedness.
- Citation coverage.

Quality metrics must be labelled with their evaluation method and dataset version.

# 13. Artifact Management

## 13.1 Objective

Artifact Management provides access to outputs generated by agents and workflows.

Artifacts may include:

- Reports.
- Documents.
- Source code.
- Configuration files.
- Diagrams.
- Data exports.
- Evaluation reports.
- Generated architecture documents.
- Structured JSON outputs.
- Execution logs where explicitly classified as artifacts.

Artifacts must remain associated with their origin and lifecycle.

# 14. Artifact Architecture

```mermaid id="y1p9mt"
flowchart TD
    A[Agent or Workflow Execution] --> B[Artifact Generation]
    B --> C[Artifact Validation]
    C --> D[Artifact Metadata Registry]
    C --> E[Object Storage]

    D --> F[Artifact API]
    E --> F

    F --> G[Artifact Management UI]
    G --> H[Authorized Preview or Download]
```

The frontend must not access object storage through unrestricted public URLs.

Use authorized backend download endpoints or short-lived signed URLs with appropriate scope and expiry.

# 15. Artifact Catalogue

Route:

```text
/app/artifacts
```

## 15.1 Component hierarchy

```text
ArtifactCataloguePage
├── PageHeader
├── ArtifactToolbar
│   ├── SearchInput
│   ├── ArtifactTypeFilter
│   ├── ExecutionFilter
│   ├── DateRangeFilter
│   └── RefreshButton
├── ArtifactTable
│   ├── ArtifactName
│   ├── ArtifactType
│   ├── ExecutionReference
│   ├── CreatedAt
│   ├── Size
│   ├── Classification
│   └── Actions
└── Pagination
```

## 15.2 Table columns

| Column | Description |
|---|---|
| Artifact | Artifact name |
| Type | File or content type |
| Execution | Originating execution |
| Agent | Producing agent where applicable |
| Created | Creation timestamp |
| Size | Artifact size |
| Classification | Data classification |
| Actions | Preview or download |

# 16. Artifact Detail

Route:

```text
/app/artifacts/:artifactId
```

## 16.1 Component hierarchy

```text
ArtifactDetailsPage
├── ArtifactHeader
├── ArtifactMetadata
├── OriginInformation
├── ClassificationPanel
├── VersionHistory
├── PreviewPanel
├── RelatedExecutionPanel
└── ArtifactActions
```

## 16.2 Metadata

Display:

- Artifact ID.
- Name.
- MIME type.
- Size.
- Creation time.
- Producer agent.
- Agent version.
- Workflow version.
- Execution ID.
- Classification.
- Retention status.
- Integrity checksum where available.

## 16.3 Preview behavior

Support safe previews for approved types:

- PDF.
- Images.
- Plain text.
- Markdown.
- JSON.
- CSV.

Other formats should use controlled downloads.

The frontend must not execute arbitrary uploaded HTML, JavaScript, SVG, or other active content in the application's origin.

For HTML-like content, use a safe rendering strategy with sanitization and isolation. Avoid unsafe inline execution.

## 16.4 Download behavior

Before download:

- Verify user authorization.
- Validate artifact availability.
- Confirm download policy.
- Use an authorized download endpoint.
- Apply appropriate content disposition.
- Audit sensitive downloads where required.

Short-lived download URLs must not be exposed in persistent application state or logs.

# 17. Artifact Versioning and Retention

Artifacts may have multiple versions.

Display:

- Version identifier.
- Creation timestamp.
- Producer execution.
- Integrity checksum.
- Status.

Artifact versions should be immutable.

A newly generated artifact must not silently overwrite an earlier artifact.

Retention information should include:

- Retention policy.
- Expiration timestamp where applicable.
- Legal hold status where authorized.
- Deletion status.

The frontend must not claim an artifact is permanently deleted merely because a deletion request was accepted. Display the authoritative lifecycle status.

# 18. Execution Artifact Integration

Execution detail pages should provide an Artifacts tab.

The tab should display only artifacts associated with the execution and visible to the current user.

Users should be able to:

- Open artifact details.
- Preview supported formats.
- Download authorized files.
- Navigate back to the originating execution.

The artifact view must preserve traceability to the execution, agent version, and workflow version.

# 19. Configuration and Release Management

## 19.1 Objective

Configuration and Release Management provides controlled lifecycle management for versioned platform configuration.

Configuration may include:

- Agent definitions.
- Workflow definitions.
- Retrieval configuration.
- Model routing configuration.
- Guardrail policies.
- Integration configuration references.
- Runtime limits.
- Environment-specific settings.

Secrets themselves must not be included in release packages.

## 19.2 Release architecture

```mermaid id="v9g6xh"
flowchart TD
    A[Configuration Changes] --> B[Versioned Configuration]
    B --> C[Release Candidate]
    C --> D[Validation]
    D --> E[Evaluation]
    E --> F[Security and Policy Checks]
    F --> G{Release Gates Passed?}
    G -->|No| H[Reject or Revise]
    G -->|Yes| I[Authorized Approval]
    I --> J[Environment Promotion]
    J --> K[Post-Deployment Verification]
    K --> L{Healthy?}
    L -->|Yes| M[Release Active]
    L -->|No| N[Rollback or Recovery]
```

The frontend orchestrates user interactions. The backend and release service remain authoritative for release state and deployment operations.

# 20. Configuration Catalogue

Route:

```text
/app/configurations
```

## 20.1 Component hierarchy

```text
ConfigurationCataloguePage
├── PageHeader
├── ConfigurationToolbar
│   ├── SearchInput
│   ├── ConfigurationTypeFilter
│   ├── EnvironmentFilter
│   └── StatusFilter
├── ConfigurationTable
│   ├── ConfigurationName
│   ├── Type
│   ├── CurrentVersion
│   ├── Environment
│   ├── Status
│   └── Actions
└── Pagination
```

## 20.2 Configuration types

- Agent.
- Workflow.
- Retrieval.
- Model routing.
- Guardrail.
- Integration reference.
- Runtime configuration.

The catalogue must show whether a configuration is draft, published, validated, or deprecated.

# 21. Configuration Version Details

## 21.1 Objective

Users must be able to inspect configuration versions and understand what changed.

## 21.2 Version history

Display:

- Version.
- Author.
- Creation timestamp.
- Change summary.
- Validation status.
- Release association.
- Environment usage.

Published versions are immutable.

## 21.3 Version comparison

The UI should provide a structured comparison:

- Added fields.
- Removed fields.
- Modified fields.
- Changed policy references.
- Changed agent or workflow references.
- Changed model settings.
- Changed resource limits.

Sensitive values must be masked.

For complex YAML or JSON configurations, provide a read-only syntax-aware diff viewer.

Do not render untrusted configuration as executable content.

# 22. Release Catalogue

Route:

```text
/app/releases
```

## 22.1 Component hierarchy

```text
ReleaseCataloguePage
├── PageHeader
├── ReleaseToolbar
│   ├── SearchInput
│   ├── StatusFilter
│   ├── EnvironmentFilter
│   └── DateRangeFilter
├── ReleaseTable
│   ├── ReleaseName
│   ├── Version
│   ├── TargetEnvironment
│   ├── Status
│   ├── CreatedBy
│   ├── CreatedAt
│   └── Actions
└── Pagination
```

## 22.2 Release statuses

Suggested statuses:

- Draft.
- Validating.
- Validation failed.
- Ready for approval.
- Approved.
- Promotion pending.
- Promoting.
- Active.
- Failed.
- Rolled back.
- Cancelled.

The frontend must use backend-provided lifecycle states.

# 23. Release Creation

Route:

```text
/app/releases/create
```

## 23.1 Release creation steps

1. Select configuration versions.
2. Select target environment.
3. Review dependencies.
4. Review change summary.
5. Validate compatibility.
6. Run required evaluations.
7. Review security and policy checks.
8. Submit release candidate.

The frontend must display the exact versions included in the release.

## 23.2 Release package

A release package should reference:

- Agent versions.
- Workflow versions.
- Retrieval configuration versions.
- Model routing policy versions.
- Guardrail policy versions.
- Environment configuration references.
- Dependency metadata.

Do not include plaintext secrets.

## 23.3 Dependency validation

The backend must verify:

- All referenced versions exist.
- Required dependencies are available.
- Version constraints are satisfied.
- Environment restrictions are respected.
- Security policies pass.
- Required evaluation results are available.

The frontend should present dependency validation results and identify blocking issues.

# 24. Release Detail

```text
ReleaseDetailsPage
├── ReleaseHeader
├── ReleaseStatus
├── ReleaseSummary
├── IncludedConfigurations
├── DependencyGraph
├── ValidationResults
├── EvaluationResults
├── ApprovalHistory
├── PromotionHistory
├── DeploymentHealth
└── ReleaseActions
```

The release detail page must provide a complete view of the release lifecycle.

# 25. Environment Promotion

## 25.1 Objective

Environment promotion moves an approved immutable release package into a target environment.

The UI must show:

- Source environment where applicable.
- Target environment.
- Release version.
- Validation status.
- Approval status.
- Promotion status.
- Deployment result.

## 25.2 Promotion requirements

Before enabling promotion:

- Verify the user has promotion permission.
- Verify release readiness.
- Verify required approvals.
- Verify the target environment.
- Display the exact release version.
- Require explicit confirmation.

The backend must repeat all checks before performing the operation.

## 25.3 Promotion lifecycle

```mermaid id="k4zq11"
sequenceDiagram
    actor User
    participant UI as Release UI
    participant API as Release API
    participant Service as Release Service
    participant Env as Target Environment

    User->>UI: Select release and environment
    UI->>API: Request promotion
    API->>API: Authorize request
    API->>Service: Validate release
    Service->>Service: Check dependencies and gates
    Service->>Env: Apply release
    Env-->>Service: Deployment result
    Service-->>API: Promotion status
    API-->>UI: Updated release state
```

## 25.4 Unknown outcome

If the promotion request times out:

- Do not submit another promotion with a new idempotency key.
- Retrieve the current release status.
- Inspect promotion history.
- Display a reconciliation state if the outcome is not yet known.

# 26. Rollback Management

## 26.1 Objective

Rollback provides a controlled mechanism for restoring a previously approved release state.

The UI should display:

- Current active release.
- Previous release versions.
- Rollback eligibility.
- Dependency compatibility.
- Rollback reason.
- Approval requirements.

## 26.2 Rollback flow

1. Select the target release to restore.
2. Inspect differences.
3. Validate compatibility.
4. Review potential consequences.
5. Obtain required authorization.
6. Submit rollback request.
7. Monitor result.
8. Inspect post-rollback health.

Rollback must not be assumed to reverse external side effects caused by executions.

The backend must define which state can be restored and which operations require compensating actions.

## 26.3 Rollback audit

Every rollback must record:

- Original release.
- Target release.
- Environment.
- Requesting identity.
- Reason.
- Approval reference.
- Start and completion timestamps.
- Outcome.

# 27. Frontend Component Architecture

Recommended structure:

```text
frontend/src/features/
├── knowledge/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── schemas/
│   └── types/
│
├── artifacts/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   └── types/
│
└── releases/
    ├── api/
    ├── components/
    ├── hooks/
    ├── pages/
    ├── schemas/
    └── types/
```

Use shared components for:

- Status indicators.
- Version references.
- Metadata panels.
- Change summaries.
- Confirmation dialogs.
- Audit references.
- Pagination.
- Loading and error states.

# 28. State Management

| State | Owner |
|---|---|
| Knowledge source catalogue | TanStack Query |
| Ingestion job details | TanStack Query |
| Retrieval configuration | TanStack Query |
| Artifact catalogue | TanStack Query |
| Artifact details | TanStack Query |
| Configuration versions | TanStack Query |
| Release details | TanStack Query |
| Form state | React Hook Form |
| Form validation | Zod |
| Temporary filters and UI state | React state or URL |
| Shared environment context | Existing application store |

Do not store sensitive artifact contents or credential values in persistent browser state.

# 29. API Integration

Proposed endpoints:

## 29.1 Knowledge

```http
GET    /api/v1/knowledge/sources
POST   /api/v1/knowledge/sources
GET    /api/v1/knowledge/sources/{id}
PATCH  /api/v1/knowledge/sources/{id}
POST   /api/v1/knowledge/sources/{id}/ingestions
GET    /api/v1/knowledge/ingestions/{jobId}
POST   /api/v1/knowledge/ingestions/{jobId}/cancel
GET    /api/v1/knowledge/retrieval-configurations
```

## 29.2 Artifacts

```http
GET    /api/v1/artifacts
GET    /api/v1/artifacts/{id}
GET    /api/v1/artifacts/{id}/versions
GET    /api/v1/artifacts/{id}/download
GET    /api/v1/executions/{executionId}/artifacts
```

## 29.3 Configurations

```http
GET    /api/v1/configurations
GET    /api/v1/configurations/{id}
GET    /api/v1/configurations/{id}/versions
GET    /api/v1/configurations/{id}/versions/{version}
GET    /api/v1/configurations/{id}/diff
```

## 29.4 Releases

```http
GET    /api/v1/releases
POST   /api/v1/releases
GET    /api/v1/releases/{id}
POST   /api/v1/releases/{id}/validate
POST   /api/v1/releases/{id}/promotions
GET    /api/v1/releases/{id}/promotions
POST   /api/v1/releases/{id}/rollback
```

These endpoints are proposed contracts and must be aligned with the backend OpenAPI specification.

# 30. Security and Privacy

## 30.1 Knowledge security

- Enforce source-level and document-level authorization.
- Preserve tenant isolation.
- Prevent unauthorized retrieval.
- Treat retrieved content as untrusted.
- Protect source credentials.
- Apply data classification and retention.
- Audit sensitive source access and configuration changes.

## 30.2 Artifact security

- Authorize every artifact request.
- Protect downloads.
- Validate MIME types and content.
- Prevent active-content execution.
- Apply retention and deletion policies.
- Audit sensitive artifact access.
- Restrict exports based on permissions.

## 30.3 Release security

- Enforce release permissions.
- Require immutable version references.
- Protect production promotion.
- Require approval where policy dictates.
- Prevent stale release promotion.
- Revalidate policy before promotion.
- Record all release transitions.
- Never expose secrets in release metadata or configuration diffs.

# 31. Testing Strategy

## 31.1 Knowledge tests

- Register a knowledge source.
- Validate configuration.
- Display source details.
- Trigger ingestion.
- Monitor ingestion lifecycle.
- Handle partial failures.
- Display access scope.
- Verify sensitive content protection.

## 31.2 Artifact tests

- Load artifact catalogue.
- Filter by execution.
- Open artifact details.
- Preview supported content.
- Reject unsafe content.
- Download authorized artifact.
- Reject unauthorized download.
- Display artifact versions.
- Display retention status.

## 31.3 Release tests

- Create release candidate.
- Validate dependencies.
- Display failed validation.
- Compare configuration versions.
- Enforce release permissions.
- Promote approved release.
- Handle unknown promotion outcome.
- Inspect promotion history.
- Request rollback.
- Verify audit references.

# 32. Implementation Backlog

| ID | Work item | Priority |
|---|---|---|
| FE-KNW-01 | Knowledge source catalogue | P1 |
| FE-KNW-02 | Source registration | P1 |
| FE-KNW-03 | Source details | P1 |
| FE-KNW-04 | Ingestion monitoring | P1 |
| FE-KNW-05 | Retrieval configuration visibility | P2 |
| FE-KNW-06 | Knowledge health metrics | P2 |
| FE-ART-01 | Artifact catalogue | P1 |
| FE-ART-02 | Artifact details | P1 |
| FE-ART-03 | Secure artifact preview | P1 |
| FE-ART-04 | Secure artifact download | P1 |
| FE-ART-05 | Artifact version history | P2 |
| FE-REL-01 | Configuration catalogue | P1 |
| FE-REL-02 | Configuration version history | P1 |
| FE-REL-03 | Configuration comparison | P1 |
| FE-REL-04 | Release catalogue | P1 |
| FE-REL-05 | Release creation | P2 |
| FE-REL-06 | Release validation results | P1 |
| FE-REL-07 | Environment promotion | P2 |
| FE-REL-08 | Rollback management | P2 |
| FE-REL-09 | Release audit history | P1 |

# 33. Delivery Sequence

## Phase 1 — Artifact Visibility

- Artifact catalogue.
- Artifact details.
- Execution artifact tab.
- Safe preview.
- Authorized download.

## Phase 2 — Knowledge Visibility

- Knowledge source catalogue.
- Source details.
- Ingestion monitoring.
- Source status.

## Phase 3 — Configuration Visibility

- Configuration catalogue.
- Version history.
- Configuration comparison.
- Environment references.

## Phase 4 — Knowledge Administration

- Source registration.
- Ingestion actions.
- Retrieval configuration visibility.
- Knowledge health.

## Phase 5 — Release Management

- Release catalogue.
- Release creation.
- Validation.
- Promotion.
- Rollback.

Security controls and authorization must be implemented with the first feature, not postponed.

# 34. Definition of Done

The implementation is complete when:

- Knowledge sources are visible and manageable by authorized users.
- Ingestion status is accurately represented.
- Retrieval configurations are version-aware.
- Source and document access scopes are visible where permitted.
- Artifacts can be discovered through authorized APIs.
- Artifact previews are safe.
- Artifact downloads are authorized and auditable.
- Artifact versions preserve execution provenance.
- Configuration versions are immutable.
- Configuration differences are inspectable.
- Releases reference exact configuration versions.
- Release validation results are visible.
- Promotion requires appropriate authorization.
- Unknown promotion outcomes are reconciled.
- Rollback operations are auditable.
- Tenant isolation is verified.
- Accessibility and performance requirements are met.

# 35. Open Architecture Decisions

1. Which knowledge source types are supported in the first release?
2. Will ingestion be triggered manually, automatically, or both?
3. Should retrieval configuration be managed independently or within agent/workflow configuration?
4. Which artifact types can be previewed in the browser?
5. Should artifact export be available in the MVP?
6. What artifact retention policies apply to different classifications?
7. Should release packages include agent, workflow, retrieval, and policy configurations together?
8. Which validation checks are mandatory before release creation?
9. Which environments require explicit approval for promotion?
10. Should rollback be supported directly in the MVP?
11. How should shared configuration dependencies be represented?
12. How should configuration drift between environments be detected and displayed?

# 36. Final Architecture Decision

Knowledge Management, Artifact Management, and Configuration Release Management will be implemented as separate frontend feature modules.

Knowledge Management will expose source configuration, ingestion visibility, and retrieval configuration while preserving authorization boundaries.

Artifact Management will provide secure discovery, preview, version history, and download capabilities with full execution provenance.

Configuration and Release Management will support immutable versions, structured comparisons, validation, controlled promotion, and auditable rollback.

The frontend will remain a presentation and interaction layer. Backend services will remain authoritative for authorization, ingestion, artifact access, configuration validation, release execution, and rollback.

This architecture preserves traceability and governance across the complete lifecycle of agent knowledge, execution outputs, and platform configuration.
