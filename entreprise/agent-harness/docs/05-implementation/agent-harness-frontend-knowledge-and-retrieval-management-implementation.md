# Agent Harness Frontend Knowledge & Retrieval Management Implementation

**Document ID:** DOC-116  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Frontend Engineering / Knowledge Management

---

# 1. Purpose

This document defines the frontend implementation for Knowledge Management and Retrieval in Agent Harness.

The module allows authorized users to:

- Register and manage knowledge sources.
- Configure ingestion pipelines.
- Monitor document ingestion.
- Inspect indexing status.
- Manage knowledge collections.
- Configure retrieval strategies.
- Test retrieval configurations.
- Inspect retrieved documents and provenance.
- Monitor knowledge freshness.
- Manage source-level access policies.
- Evaluate retrieval quality.
- Investigate ingestion and retrieval failures.

The module must support platform administrators, tenant administrators, knowledge administrators, agent designers, and operations teams.

# 2. Architectural Principles

1. Source systems remain authoritative.
2. Knowledge ingestion must preserve source identity and provenance.
3. Retrieval must enforce authorization before content reaches agent context.
4. Vector similarity is not an authorization mechanism.
5. Retrieved content is untrusted data, not executable instructions.
6. Document revisions and index versions must be traceable.
7. Knowledge access must respect tenant and source-level permissions.
8. Index freshness and ingestion failures must be observable.
9. Retrieval quality must be measurable.
10. The frontend must not directly access vector databases or search infrastructure.
11. Sensitive content must not be exposed through previews, logs, or diagnostics without authorization.
12. Knowledge configuration changes must be versioned and auditable.

# 3. Frontend Module Structure

Recommended structure:

```text
frontend/src/features/knowledge/
├── api/
│   ├── knowledge-api.ts
│   ├── sources-api.ts
│   ├── collections-api.ts
│   ├── ingestion-api.ts
│   ├── indexing-api.ts
│   ├── retrieval-api.ts
│   ├── access-policies-api.ts
│   └── evaluation-api.ts
├── components/
│   ├── knowledge-summary-card.tsx
│   ├── source-card.tsx
│   ├── source-status-badge.tsx
│   ├── source-configuration-form.tsx
│   ├── ingestion-status-panel.tsx
│   ├── ingestion-job-table.tsx
│   ├── document-table.tsx
│   ├── document-preview.tsx
│   ├── collection-selector.tsx
│   ├── retrieval-configuration-form.tsx
│   ├── retrieval-test-panel.tsx
│   ├── retrieval-results-list.tsx
│   ├── provenance-panel.tsx
│   ├── access-policy-editor.tsx
│   ├── freshness-indicator.tsx
│   └── evaluation-results-panel.tsx
├── hooks/
│   ├── use-knowledge-dashboard.ts
│   ├── use-knowledge-sources.ts
│   ├── use-collections.ts
│   ├── use-ingestion-jobs.ts
│   ├── use-documents.ts
│   ├── use-retrieval-config.ts
│   ├── use-retrieval-tests.ts
│   └── use-retrieval-evaluations.ts
├── pages/
│   ├── knowledge-dashboard-page.tsx
│   ├── knowledge-sources-page.tsx
│   ├── source-details-page.tsx
│   ├── ingestion-management-page.tsx
│   ├── documents-page.tsx
│   ├── collections-page.tsx
│   ├── retrieval-configuration-page.tsx
│   ├── retrieval-playground-page.tsx
│   ├── access-policies-page.tsx
│   └── knowledge-evaluation-page.tsx
├── schemas/
├── types/
└── utils/
```

# 4. Main Navigation

```text
Knowledge Management
├── Overview
├── Knowledge Sources
├── Ingestion Jobs
├── Documents
├── Collections
├── Retrieval Configuration
├── Retrieval Playground
├── Access Policies
└── Retrieval Evaluation
```

Navigation and available actions must depend on the user's permissions.

# 5. Knowledge Dashboard

The dashboard provides a consolidated view of the knowledge subsystem.

## 5.1 Summary metrics

Display:

- Total registered sources.
- Active sources.
- Failed sources.
- Total documents.
- Indexed documents.
- Pending documents.
- Failed documents.
- Total collections.
- Active ingestion jobs.
- Retrieval requests.
- Retrieval failure rate.
- Average retrieval latency.
- Knowledge freshness status.

Metrics must include the reporting period and last update timestamp.

## 5.2 Dashboard visualizations

Recommended visualizations:

- Document ingestion over time.
- Indexing success and failure.
- Knowledge source distribution.
- Retrieval latency trends.
- Retrieval requests over time.
- Source freshness distribution.
- Ingestion pipeline health.

# 6. Knowledge Source Management

Knowledge sources represent external or internal systems from which the platform obtains authorized information.

## 6.1 Supported source categories

Examples:

- File repositories.
- Git repositories.
- SharePoint.
- Confluence.
- Document management systems.
- Databases.
- Object storage.
- Internal REST APIs.
- Approved enterprise knowledge platforms.

Source connectors must be selected from the approved Integration Layer catalogue.

The frontend must not implement unrestricted direct connections to enterprise systems.

## 6.2 Source inventory

Recommended columns:

| Column | Description |
|---|---|
| Name | Source name |
| Type | Connector type |
| Tenant | Owning tenant |
| Collection | Associated collection |
| Status | Connection status |
| Last synchronization | Last successful synchronization |
| Documents | Number of discovered documents |
| Indexed | Number of indexed documents |
| Freshness | Data freshness |
| Actions | View, edit, disable |

## 6.3 Register a knowledge source

The registration process should include:

1. Select an approved connector.
2. Enter a source name and description.
3. Select the tenant and scope.
4. Select an existing connection or authorized credential reference.
5. Configure source-specific parameters.
6. Configure synchronization behavior.
7. Configure classification and access handling.
8. Select or create a knowledge collection.
9. Validate the configuration.
10. Save and initiate the first ingestion.

Credential values must never be exposed in ordinary frontend state.

## 6.4 Source lifecycle

Recommended lifecycle:

```text
DRAFT
  |
  v
VALIDATING
  |
  v
ACTIVE
  |
  +----> DEGRADED
  |
  +----> DISABLED
  |
  +----> FAILED
  |
  v
ARCHIVED
```

The frontend must clearly distinguish connection health from indexing health.

A source can be connected successfully while its ingestion pipeline is failing.

# 7. Ingestion Management

The Ingestion Management interface allows users to monitor and manage document processing.

## 7.1 Ingestion pipeline

Display the pipeline stages:

```text
Source Discovery
       |
       v
Document Extraction
       |
       v
Normalization
       |
       v
Classification
       |
       v
Chunking
       |
       v
Embedding Generation
       |
       v
Indexing
       |
       v
Validation
       |
       v
Available for Retrieval
```

Each stage must expose its status and relevant diagnostics.

## 7.2 Ingestion job inventory

Recommended columns:

| Column | Description |
|---|---|
| Job ID | Unique ingestion job |
| Source | Source name |
| Collection | Target collection |
| Started | Start timestamp |
| Completed | Completion timestamp |
| Discovered | Discovered documents |
| Processed | Processed documents |
| Failed | Failed documents |
| Status | Job status |

## 7.3 Ingestion job details

Display:

- Job ID.
- Source reference.
- Collection.
- Configuration version.
- Start and completion timestamps.
- Processing duration.
- Document counts.
- Processing stage.
- Failure information.
- Retry history.
- Associated logs or diagnostics subject to permissions.

## 7.4 Ingestion operations

Authorized users may:

- Start ingestion.
- Pause eligible jobs.
- Cancel eligible jobs.
- Retry failed documents.
- Reprocess selected documents.
- Inspect processing failures.

All operations must be validated by the backend.

Retry operations must respect idempotency and document revision state.

# 8. Document Management

The Documents page provides visibility into discovered and indexed documents.

## 8.1 Document inventory

Recommended columns:

| Column | Description |
|---|---|
| Document | Document name |
| Source | Originating source |
| Collection | Target collection |
| Revision | Source revision |
| Classification | Data classification |
| Index status | Indexing state |
| Last indexed | Index timestamp |
| Freshness | Freshness state |

## 8.2 Document details

Display:

- Document ID.
- Source reference.
- Original document identifier.
- Current source revision.
- Indexed revision.
- MIME type.
- Classification.
- Document size.
- Chunk count.
- Embedding model and version.
- Index version.
- Ingestion timestamp.
- Last successful synchronization.
- Access policy reference.
- Provenance.

## 8.3 Document preview

The preview must:

- Respect source-level authorization.
- Apply sensitive-data redaction where required.
- Prevent execution of active content.
- Restrict access to classified information.
- Clearly identify the document revision.

A document preview must not bypass source-system permissions.

# 9. Knowledge Collections

Collections organize knowledge into logical retrieval boundaries.

Examples:

- Engineering Documentation.
- Architecture Standards.
- Product Documentation.
- Security Policies.
- Internal Procedures.
- Customer Documentation.

## 9.1 Collection management

Authorized users can:

- Create collections.
- Edit metadata.
- Add or remove sources.
- Configure retrieval defaults.
- Configure classification constraints.
- Inspect collection health.
- Archive collections.

## 9.2 Collection details

Display:

- Collection name.
- Description.
- Tenant.
- Associated sources.
- Document count.
- Index version.
- Embedding configuration.
- Retrieval configuration.
- Access policy.
- Last synchronization.

A collection must not be treated as an authorization boundary by itself.

# 10. Retrieval Configuration

Retrieval Configuration allows authorized users to manage how agents obtain relevant information.

## 10.1 Configuration parameters

Support:

- Retrieval strategy.
- Knowledge collections.
- Maximum retrieved documents.
- Maximum context size.
- Similarity threshold.
- Lexical search configuration.
- Semantic search configuration.
- Hybrid search weighting.
- Reranking configuration.
- Metadata filters.
- Freshness constraints.
- Citation requirements.

Parameter availability depends on the backend retrieval implementation.

## 10.2 Retrieval strategies

Supported strategy types may include:

- Semantic search.
- Lexical search.
- Hybrid search.
- Hybrid search with reranking.

The frontend must explain the selected strategy and its operational implications.

## 10.3 Configuration lifecycle

```text
DRAFT
  |
  v
VALIDATION
  |
  v
EVALUATION
  |
  v
APPROVED
  |
  v
PUBLISHED
  |
  v
ACTIVE
```

Published configurations must be immutable.

Agent and workflow executions must retain the exact retrieval configuration version used at execution time.

# 11. Retrieval Playground

The Retrieval Playground allows authorized users to test retrieval behavior before deploying configuration changes.

## 11.1 Playground interface

Provide:

- Query input.
- Tenant context.
- User context.
- Agent context.
- Selected collections.
- Retrieval configuration.
- Metadata filters.
- Execute test action.

Test execution must use a controlled backend test endpoint.

## 11.2 Retrieval results

Display:

- Retrieved document.
- Source name.
- Document revision.
- Relevant excerpt.
- Retrieval rank.
- Similarity or relevance score, where meaningful.
- Retrieval strategy.
- Collection.
- Provenance reference.

Scores from different retrieval strategies should not be presented as directly comparable unless the backend defines a valid comparison.

## 11.3 Retrieval diagnostics

Where authorized, expose:

- Number of candidates retrieved.
- Number of candidates after filtering.
- Reranking results.
- Applied metadata filters.
- Source authorization outcome.
- Retrieval latency.
- Retrieval configuration version.

Do not expose unauthorized documents merely to explain why they were excluded.

## 11.4 Prompt injection awareness

Retrieved documents are untrusted input.

The playground must clearly distinguish retrieved content from platform instructions and system policies.

A document containing instructions must not be treated as an authority to override agent permissions or platform guardrails.

# 12. Provenance and Source Traceability

Every retrieved result should be traceable to its authoritative source.

The provenance panel should display:

- Source system.
- Source identifier.
- Document identifier.
- Document revision.
- Page, section, or line reference where available.
- Chunk identifier.
- Index version.
- Embedding model version.
- Ingestion job.
- Retrieval configuration version.
- Retrieval timestamp.

The frontend should provide navigation to the authorized source where supported.

Provenance must be preserved across ingestion, indexing, retrieval, execution tracing, and generated artifacts.

# 13. Access Policy Management

Knowledge access must be consistent with source permissions.

## 13.1 Access policy configuration

Support visibility into:

- Tenant restrictions.
- User permissions.
- Group membership.
- Agent access.
- Collection access.
- Document classification.
- Source-native access controls.

## 13.2 Access policy inspection

Display:

- Policy name.
- Policy version.
- Scope.
- Resource.
- Principal.
- Allowed operations.
- Policy status.
- Last validation.

## 13.3 Authorization rules

The frontend must not independently decide whether a user or agent can retrieve a document.

The backend must evaluate authorization using trusted execution context.

Required controls:

- Tenant isolation.
- Source-native ACL enforcement where available.
- Reliable ACL synchronization where supported.
- Authorization before content enters agent context.
- Access revalidation when required.
- Cache invalidation after permission changes.

If source permissions cannot be reliably enforced, sensitive source ingestion must be restricted or disallowed.

# 14. Knowledge Freshness

Knowledge freshness provides visibility into how current indexed information is.

## 14.1 Freshness states

Recommended states:

- Current.
- Synchronization pending.
- Stale.
- Source unavailable.
- Indexing failed.
- Unknown.

## 14.2 Freshness details

Display:

- Last source synchronization.
- Last indexed revision.
- Current source revision, when available.
- Indexing lag.
- Synchronization frequency.
- Last ingestion error.

A successful retrieval does not prove that its underlying document is current.

# 15. Retrieval Evaluation

The Knowledge Evaluation page provides retrieval quality measurement.

## 15.1 Evaluation metrics

Support:

- Recall@K.
- Precision@K.
- Mean Reciprocal Rank (MRR).
- nDCG.
- Citation accuracy.
- Source freshness.
- Retrieval latency.
- Retrieval cost.
- Unauthorized retrieval rate.

Unauthorized retrieval must be treated as a critical security failure, not an ordinary quality metric.

## 15.2 Evaluation datasets

Support:

- Baseline datasets.
- Regression datasets.
- Adversarial datasets.
- Edge-case datasets.
- Authorized production-derived datasets.

Dataset versions must be immutable.

## 15.3 Evaluation comparison

Allow users to compare:

- Retrieval configuration versions.
- Embedding models.
- Chunking strategies.
- Reranking configurations.
- Knowledge collections.

Quality improvements must not override security failures.

# 16. Knowledge Configuration and Release Integration

Knowledge configurations must integrate with the platform Configuration and Release Management module.

A release may reference:

- Knowledge source configuration versions.
- Collection versions.
- Index versions.
- Embedding model versions.
- Retrieval configuration versions.
- Access policy versions.

The execution manifest must capture the relevant versions.

Changing a knowledge configuration must not silently alter the configuration of an already-running execution.

# 17. API Integration

Illustrative endpoints:

```http
GET    /api/v1/knowledge/dashboard

GET    /api/v1/knowledge/sources
POST   /api/v1/knowledge/sources
GET    /api/v1/knowledge/sources/{source_id}
PATCH  /api/v1/knowledge/sources/{source_id}
POST   /api/v1/knowledge/sources/{source_id}/validate
POST   /api/v1/knowledge/sources/{source_id}/sync

GET    /api/v1/knowledge/ingestion-jobs
GET    /api/v1/knowledge/ingestion-jobs/{job_id}
POST   /api/v1/knowledge/ingestion-jobs
POST   /api/v1/knowledge/ingestion-jobs/{job_id}/cancel
POST   /api/v1/knowledge/ingestion-jobs/{job_id}/retry

GET    /api/v1/knowledge/documents
GET    /api/v1/knowledge/documents/{document_id}

GET    /api/v1/knowledge/collections
POST   /api/v1/knowledge/collections
GET    /api/v1/knowledge/collections/{collection_id}
PATCH  /api/v1/knowledge/collections/{collection_id}

GET    /api/v1/knowledge/retrieval-configurations
POST   /api/v1/knowledge/retrieval-configurations
GET    /api/v1/knowledge/retrieval-configurations/{config_id}
POST   /api/v1/knowledge/retrieval-configurations/{config_id}/validate
POST   /api/v1/knowledge/retrieval-configurations/{config_id}/publish

POST   /api/v1/knowledge/retrieval-tests

GET    /api/v1/knowledge/access-policies
GET    /api/v1/knowledge/evaluations
POST   /api/v1/knowledge/evaluations
```

These endpoints are illustrative and must be aligned with the platform API standards.

All endpoints must enforce tenant and resource-level authorization.

# 18. Frontend State Management

Use TanStack Query for:

- Knowledge dashboard.
- Sources.
- Ingestion jobs.
- Documents.
- Collections.
- Retrieval configurations.
- Access policies.
- Evaluation results.

Use Zustand for:

- Selected collection.
- Retrieval playground filters.
- Document search filters.
- Local navigation context.

Use React Hook Form and Zod for:

- Source registration.
- Collection management.
- Retrieval configuration.
- Access policy administration.

Do not store sensitive document content or credentials unnecessarily in persistent browser storage.

# 19. Error Handling

The frontend must handle:

- Connector unavailable.
- Source authorization failure.
- Ingestion failure.
- Document parsing failure.
- Embedding generation failure.
- Indexing failure.
- Stale document revision.
- Retrieval timeout.
- Retrieval configuration validation failure.
- Access policy synchronization failure.
- Evaluation failure.

Use the standardized error contract defined in DOC-108.

Errors must provide useful recovery information without revealing sensitive source content or internal credentials.

# 20. Security and Privacy

The frontend must support:

- Tenant-isolated knowledge access.
- Permission-aware document previews.
- Classification-aware content visibility.
- Secure retrieval testing.
- Access policy visibility.
- Audit history.
- Controlled document exports.
- Source credential references.
- Safe handling of retrieved content.
- Protection against malicious document content.

The backend remains authoritative for authorization, source access, and retrieval enforcement.

# 21. Accessibility and Usability

The module must support:

- Keyboard-accessible navigation.
- Accessible data tables.
- Clear ingestion status indicators.
- Text alternatives for charts.
- Search and filtering.
- Responsive layouts.
- Accessible error messages.
- Clear distinction between source health and index health.

# 22. Testing Strategy

## Unit tests

- Source status mapping.
- Ingestion state mapping.
- Freshness state mapping.
- Retrieval result formatting.
- Provenance presentation.
- Access policy display.

## Component tests

- Knowledge source cards.
- Ingestion job table.
- Document table.
- Document preview.
- Collection selector.
- Retrieval configuration form.
- Retrieval playground.
- Provenance panel.
- Access policy editor.
- Evaluation result panels.

## Integration tests

- Source registration.
- Source validation.
- Ingestion job retrieval.
- Document retrieval.
- Collection management.
- Retrieval configuration lifecycle.
- Retrieval test execution.
- Access policy retrieval.
- Evaluation result retrieval.

## End-to-end tests

1. Register an approved knowledge source.
2. Validate the source configuration.
3. Start ingestion.
4. Monitor ingestion progress.
5. Inspect indexed documents.
6. Create a collection.
7. Configure retrieval.
8. Execute a retrieval test.
9. Inspect provenance.
10. Verify access restrictions.
11. Run retrieval evaluation.
12. Compare retrieval configurations.

## Security tests

- Cross-tenant document access.
- Unauthorized document preview.
- Unauthorized retrieval.
- Source ACL enforcement.
- Revoked access and cache invalidation.
- Malicious document content.
- Prompt injection in retrieved content.
- Unauthorized knowledge export.

# 23. Frontend Requirements

| ID | Requirement |
|---|---|
| KNO-FE-001 | Provide a Knowledge Management dashboard |
| KNO-FE-002 | Register approved knowledge sources |
| KNO-FE-003 | Display source connection status |
| KNO-FE-004 | Manage ingestion jobs |
| KNO-FE-005 | Display document inventory |
| KNO-FE-006 | Display document metadata and revision |
| KNO-FE-007 | Provide authorized document previews |
| KNO-FE-008 | Manage knowledge collections |
| KNO-FE-009 | Configure retrieval strategies |
| KNO-FE-010 | Provide a Retrieval Playground |
| KNO-FE-011 | Display retrieval provenance |
| KNO-FE-012 | Display retrieval diagnostics |
| KNO-FE-013 | Manage knowledge access policy visibility |
| KNO-FE-014 | Display source freshness |
| KNO-FE-015 | Support retrieval evaluation |
| KNO-FE-016 | Compare retrieval configurations |
| KNO-FE-017 | Integrate with configuration and release management |
| KNO-FE-018 | Support real-time ingestion updates |
| KNO-FE-019 | Enforce tenant-isolated presentation |
| KNO-FE-020 | Prevent unauthorized content exports |
| KNO-FE-021 | Display source and index health separately |
| KNO-FE-022 | Preserve document provenance |
| KNO-FE-023 | Distinguish unavailable data from empty results |
| KNO-FE-024 | Support accessible knowledge management interfaces |
| KNO-FE-025 | Prevent sensitive content exposure in diagnostics |

# 24. Implementation Roadmap

| ID | Workstream | Deliverable |
|---|---|---|
| KNO-FE-01 | Knowledge Dashboard | Knowledge overview |
| KNO-FE-02 | Source Management | Source registration and administration |
| KNO-FE-03 | Ingestion Management | Ingestion monitoring |
| KNO-FE-04 | Document Management | Document inventory and preview |
| KNO-FE-05 | Collection Management | Collection administration |
| KNO-FE-06 | Retrieval Configuration | Retrieval settings |
| KNO-FE-07 | Retrieval Playground | Retrieval testing |
| KNO-FE-08 | Provenance | Source traceability |
| KNO-FE-09 | Access Policies | Access policy visibility |
| KNO-FE-10 | Freshness Monitoring | Knowledge freshness |
| KNO-FE-11 | Retrieval Evaluation | Quality evaluation |
| KNO-FE-12 | Release Integration | Version and release management |
| KNO-FE-13 | Security | Tenant and source authorization |
| KNO-FE-14 | Testing | Knowledge module quality validation |

# 25. Definition of Done

The implementation is complete when:

- Knowledge dashboard is available.
- Authorized sources can be registered.
- Ingestion jobs can be monitored.
- Documents can be inspected.
- Collections can be managed.
- Retrieval configurations can be created and validated.
- Retrieval Playground is operational.
- Provenance is available for retrieved results.
- Source freshness is visible.
- Access policies are visible to authorized users.
- Retrieval evaluation can be executed and inspected.
- Knowledge configurations integrate with release management.
- Tenant isolation is verified.
- Unauthorized retrieval is prevented.
- Sensitive document content is protected.
- Automated tests pass.

# 26. Architecture Decisions to Confirm

1. **ADR-KNO-FE-01:** Knowledge source registration and connector selection experience.
2. **ADR-KNO-FE-02:** Document preview and sensitive-content handling.
3. **ADR-KNO-FE-03:** Retrieval Playground execution and diagnostics.
4. **ADR-KNO-FE-04:** Provenance visualization.
5. **ADR-KNO-FE-05:** Access policy administration boundaries.
6. **ADR-KNO-FE-06:** Retrieval evaluation visualization.

# 27. Final Architecture Decision

Agent Harness will provide a dedicated Knowledge Management and Retrieval frontend module.

The module will manage knowledge sources, ingestion, documents, collections, retrieval configurations, provenance, freshness, access policy visibility, and retrieval evaluation.

The frontend will communicate exclusively through platform APIs.

The backend will remain responsible for source authorization, tenant isolation, retrieval enforcement, ingestion processing, and index management.

**Knowledge is only useful when it is relevant, current, traceable, and authorized.**
