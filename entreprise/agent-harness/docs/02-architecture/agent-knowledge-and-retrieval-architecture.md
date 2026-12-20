# Agent Knowledge & Retrieval Architecture

**Document ID:** DOC-62  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for enterprise knowledge integration, ingestion, indexing, retrieval, and delivery of relevant information to agents.

Agents need access to organizational knowledge to perform useful tasks.

Examples include:

- Software architecture documentation.
- Technical standards.
- API specifications.
- Source code and repository documentation.
- Business policies.
- Operational runbooks.
- Data dictionaries.
- Project documentation.
- Security standards.
- Enterprise knowledge bases.
- Historical decisions and approved architecture records.

The platform must provide a reusable knowledge capability rather than implementing document retrieval independently for every agent.

The objectives are to:

1. Centralize knowledge-source management.
2. Support multiple enterprise knowledge providers.
3. Implement controlled ingestion pipelines.
4. Support document parsing and enrichment.
5. Provide configurable chunking and indexing.
6. Support semantic and keyword retrieval.
7. Preserve document provenance and version information.
8. Enforce access control during retrieval.
9. Support freshness and re-indexing.
10. Integrate with Agent Context Assembly.
11. Provide knowledge governance and lifecycle management.
12. Measure retrieval quality through evaluation.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Source of truth | Enterprise systems remain authoritative for original content. |
| Centralized ingestion | Reusable ingestion services process knowledge sources. |
| Access-aware retrieval | Every retrieval respects current authorization. |
| Provenance | Every result identifies its original source and version. |
| Hybrid retrieval | Combine lexical, semantic, and metadata filtering where appropriate. |
| Tenant isolation | Knowledge indexes and access policies are tenant-aware. |
| Data governance | Classification, retention, residency, and deletion rules apply. |
| Untrusted content | Retrieved content is data, not executable instructions. |
| Version awareness | Retrieval results retain source and index versions. |
| Measurable quality | Retrieval quality is evaluated independently from answer quality. |

## 3. Core Concepts

### 3.1 Knowledge Source

A Knowledge Source represents an enterprise location or system from which content can be obtained.

Examples:

- SharePoint site.
- Confluence space.
- GitHub repository.
- GitLab repository.
- S3-compatible object storage.
- Database.
- Enterprise document repository.
- Approved website.

### 3.2 Knowledge Document

A Knowledge Document represents an ingested content item.

It contains:

- Source identifier.
- Original document identifier.
- Document title.
- Content type.
- Source version or revision.
- Owner.
- Classification.
- Access-control metadata.
- Ingestion timestamp.

### 3.3 Document Chunk

A Document Chunk is a segment of a document prepared for retrieval.

It contains:

- Chunk identifier.
- Parent document identifier.
- Content.
- Position or section reference.
- Metadata.
- Embedding reference.
- Source provenance.

### 3.4 Knowledge Index

A Knowledge Index is an organized retrieval structure containing document metadata, text indexes, and vector representations.

### 3.5 Retrieval

Retrieval is the process of selecting relevant, authorized knowledge items for an execution.

### 3.6 Knowledge Base

A Knowledge Base is a governed logical collection of knowledge sources and indexes.

It may be associated with:

- Tenant.
- Project.
- Business domain.
- Agent.
- Workflow.
- Environment.

## 4. High-Level Architecture

```mermaid id="r2v5sa"
flowchart TB
    subgraph SOURCES["Enterprise Knowledge Sources"]
        SP["SharePoint"]
        CONF["Confluence"]
        GIT["GitHub / GitLab"]
        DB["Databases"]
        OBJ["Object Storage"]
        WEB["Approved Websites"]
    end

    subgraph INTEGRATION["Enterprise Integration Layer"]
        CONNECTORS["Knowledge Connectors"]
        CREDENTIALS["Credential Broker"]
        ACCESS["Source Access Control"]
    end

    subgraph INGESTION["Knowledge Ingestion Pipeline"]
        SCHED["Ingestion Scheduler"]
        FETCH["Content Fetcher"]
        PARSE["Document Parser"]
        CLEAN["Content Normalization"]
        CLASSIFY["Classification and Enrichment"]
        CHUNK["Chunking"]
        EMBED["Embedding Service"]
        INDEX["Index Builder"]
    end

    subgraph STORAGE["Knowledge Storage"]
        DOCS[("Document Metadata")]
        ARTIFACTS[("Original / Normalized Artifacts")]
        VECTOR[("Vector Index")]
        SEARCH[("Lexical Index")]
    end

    subgraph RETRIEVAL["Knowledge Retrieval"]
        QUERY["Query Processor"]
        FILTER["Authorization and Metadata Filters"]
        HYBRID["Hybrid Search"]
        RERANK["Reranking"]
        RESULTS["Provenance and Result Validation"]
    end

    subgraph EXECUTION["Agent Execution"]
        CONTEXT["Context Assembly Service"]
        RUNTIME["Agent Runtime"]
        LLM["LLM Gateway"]
    end

    SOURCES --> CONNECTORS
    CONNECTORS --> CREDENTIALS
    CONNECTORS --> ACCESS
    CONNECTORS --> SCHED

    SCHED --> FETCH
    FETCH --> PARSE
    PARSE --> CLEAN
    CLEAN --> CLASSIFY
    CLASSIFY --> CHUNK
    CHUNK --> EMBED
    EMBED --> INDEX

    INDEX --> DOCS
    INDEX --> ARTIFACTS
    INDEX --> VECTOR
    INDEX --> SEARCH

    RUNTIME --> CONTEXT
    CONTEXT --> QUERY
    QUERY --> FILTER
    FILTER --> HYBRID
    HYBRID --> RERANK
    RERANK --> RESULTS
    RESULTS --> CONTEXT
    CONTEXT --> LLM
```

## 5. Architectural Components

### 5.1 Knowledge Source Registry

Manages:

- Source registration.
- Source ownership.
- Connection references.
- Tenant association.
- Scope configuration.
- Synchronization schedules.
- Ingestion policies.
- Source lifecycle.
- Health and synchronization status.

The registry stores references to credentials, not credential values.

### 5.2 Knowledge Connector

Retrieves content from enterprise systems through the Enterprise Integration Layer.

Responsibilities:

- Authenticate to source systems.
- Fetch documents and metadata.
- Detect changes.
- Retrieve source permissions where supported.
- Support incremental synchronization.
- Handle rate limits.
- Normalize connector-specific errors.

### 5.3 Ingestion Scheduler

Schedules ingestion jobs.

Supports:

- Initial ingestion.
- Periodic synchronization.
- Event-driven updates.
- Manual refresh.
- Reprocessing after parser or embedding changes.

Ingestion jobs must be asynchronous and independently scalable.

### 5.4 Document Processing Service

Processes content from different formats.

Potential formats:

- PDF.
- DOCX.
- PPTX.
- XLSX.
- Markdown.
- HTML.
- Plain text.
- Source code.
- Structured database records.

Responsibilities:

- File type detection.
- Text extraction.
- Structure preservation.
- Metadata extraction.
- Content normalization.
- Duplicate detection.
- Malware scanning where appropriate.
- Classification.

### 5.5 Chunking Service

Splits content into retrieval-friendly units.

Chunking strategies may include:

- Fixed token size.
- Paragraph-based.
- Heading-based.
- Semantic.
- Structure-aware.
- Code-aware.

The platform should retain document hierarchy and source locations.

A chunk should preserve enough context to be meaningful independently.

### 5.6 Embedding Service

Generates vector representations through an approved embedding provider.

Responsibilities:

- Model selection.
- Batch processing.
- Usage metering.
- Rate limiting.
- Retry handling.
- Model version tracking.
- Vector dimension validation.

Embedding generation must go through the LLM Gateway or a governed embedding service using approved provider access.

### 5.7 Knowledge Index Service

Maintains:

- Vector index.
- Full-text index.
- Metadata index.
- Source-to-document mapping.
- Document and chunk versions.

The initial implementation may use PostgreSQL with an appropriate vector extension and full-text search.

A dedicated search platform can be introduced later if scale or retrieval requirements justify it.

### 5.8 Retrieval Service

Executes authorized searches and returns ranked results.

Responsibilities:

- Query normalization.
- Authorization filtering.
- Metadata filtering.
- Keyword search.
- Semantic search.
- Hybrid ranking.
- Reranking.
- Deduplication.
- Provenance generation.
- Result limits.

## 6. Knowledge Source Lifecycle

```mermaid id="n5v3cd"
stateDiagram-v2
    [*] --> Draft
    Draft --> Validating
    Validating --> Active: Validation passed
    Validating --> Draft: Validation failed
    Active --> Synchronizing
    Synchronizing --> Active
    Active --> Paused
    Paused --> Active
    Active --> Failed
    Failed --> Active: Recovery
    Paused --> Archived
    Failed --> Archived
    Archived --> [*]
```

Lifecycle states:

- Draft.
- Validating.
- Active.
- Synchronizing.
- Paused.
- Failed.
- Archived.

A paused or archived source must not receive new ingestion jobs.

Existing indexed content must follow the source's configured access, retention, and deletion policy.

## 7. Ingestion Pipeline

The ingestion pipeline should be event-driven and asynchronous.

### 7.1 Initial Ingestion

1. Register knowledge source.
2. Validate connector configuration.
3. Establish authorized source access.
4. Enumerate documents.
5. Retrieve content and metadata.
6. Scan and validate files.
7. Extract content.
8. Normalize content.
9. Classify information.
10. Generate chunks.
11. Generate embeddings.
12. Update indexes.
13. Store provenance.
14. Record ingestion result.

### 7.2 Incremental Ingestion

The platform should avoid unnecessary full reprocessing.

Detect changes through:

- Source revision IDs.
- ETags.
- Modification timestamps.
- Webhooks.
- Change feeds.
- Content hashes.

When a document changes:

1. Detect new revision.
2. Retrieve updated content.
3. Process the new version.
4. Generate new chunks and embeddings.
5. Atomically switch the active index references.
6. Retain previous versions according to policy.
7. Record the source change.

A failed re-indexing operation must not silently replace a valid active version with incomplete content.

### 7.3 Ingestion Reliability

Requirements:

- Idempotent ingestion jobs.
- Retry with backoff.
- Dead-letter handling.
- Checkpointing.
- Duplicate detection.
- Rate limiting.
- Partial failure reporting.
- Job cancellation.
- Source synchronization monitoring.

## 8. Document Processing and Chunking

Chunking strategy must depend on content type.

| Content Type | Recommended Strategy |
|---|---|
| Business documents | Heading and paragraph aware |
| Architecture documents | Section-aware |
| API specifications | Endpoint and schema aware |
| Source code | Function and class aware |
| SQL | Statement and object aware |
| Spreadsheets | Sheet, table and row-group aware |
| Presentations | Slide-aware |
| Policies | Clause and section aware |

### 8.1 Chunk Metadata

Each chunk should preserve:

- Chunk ID.
- Document ID.
- Document version.
- Source ID.
- Tenant ID.
- Project scope.
- Section or heading.
- Page or line range where available.
- Content classification.
- Source revision.
- Chunking strategy version.
- Embedding model version.

### 8.2 Overlap

Overlap may improve context continuity, but excessive overlap increases storage and retrieval redundancy.

Chunk size and overlap should be configurable by knowledge-source type and evaluated against representative datasets.

### 8.3 Original Content Preservation

The platform should preserve a source reference and, where permitted, an original or normalized artifact.

The source system remains authoritative unless a specific managed repository is explicitly designated as the system of record.

## 9. Access-Controlled Retrieval

This is a critical security requirement.

Retrieval must respect the original document permissions and platform authorization.

### 9.1 Authorization Context

Every retrieval request should include trusted context:

- Tenant ID.
- User identity.
- Agent identity.
- Workflow ID.
- Project ID.
- Knowledge-base ID.
- Execution ID.
- Requested purpose.

The tenant and user context must be derived from trusted authentication and execution context, not arbitrary agent input.

### 9.2 Authorization Filtering

Before content is returned, the retrieval service must verify access to the underlying document.

Possible authorization strategies:

- Source-native permission evaluation.
- Synchronized ACL metadata with reliable change propagation.
- Platform-managed access policies.
- Dedicated source partitions for different security boundaries.

Where source permissions cannot be reliably enforced, the platform must use a restrictive policy or disallow the source for sensitive content.

### 9.3 Permission Revocation

If access to a document is revoked:

- New retrievals must stop returning it.
- Cached retrieval results must be invalidated or reauthorized.
- Existing execution context must not be treated as perpetual authorization.
- Retained artifacts must follow data governance requirements.

### 9.4 Vector Search Is Not Authorization

A similarity score only indicates relevance.

It does not indicate permission.

Authorization must be applied before content is exposed to an agent, including during reranking, caching, and result assembly.

## 10. Hybrid Retrieval Architecture

The platform should support hybrid retrieval.

### 10.1 Lexical Search

Useful for:

- Exact identifiers.
- API names.
- Error codes.
- Product names.
- Technical terms.
- Document titles.

### 10.2 Semantic Search

Useful for:

- Natural-language queries.
- Conceptual questions.
- Similar meaning.
- Related technical concepts.

### 10.3 Hybrid Ranking

Combine:

- Lexical ranking.
- Vector similarity.
- Metadata relevance.
- Source authority.
- Recency where appropriate.

A ranking strategy such as Reciprocal Rank Fusion may be evaluated for combining lexical and semantic results.

### 10.4 Reranking

An approved reranker may improve result ordering.

Reranking must occur only after authorization filtering.

The reranker must not receive documents the user or agent is not authorized to access.

### 10.5 Result Limits

Apply configurable limits to:

- Maximum returned documents.
- Maximum returned chunks.
- Maximum content size.
- Maximum retrieval latency.
- Maximum retrieval cost.

## 11. Retrieval Execution Flow

```mermaid id="k7c4za"
sequenceDiagram
    participant A as Agent Runtime
    participant C as Context Assembly
    participant R as Retrieval Service
    participant I as IAM / Policy Engine
    participant V as Vector Index
    participant F as Full Text Index
    participant D as Document Store

    A->>C: Request context for task
    C->>R: Query + trusted execution context
    R->>I: Authorize knowledge scope
    I-->>R: Authorized scope

    par Semantic retrieval
        R->>V: Search authorized vectors
        V-->>R: Candidate chunk IDs
    and Lexical retrieval
        R->>F: Search authorized text
        F-->>R: Candidate chunk IDs
    end

    R->>R: Merge and rank candidates
    R->>I: Revalidate document access
    I-->>R: Authorization results

    R->>D: Retrieve authorized content
    D-->>R: Content and provenance
    R-->>C: Ranked authorized evidence
    C->>C: Apply context budget
    C-->>A: Structured context
```

The implementation must avoid a time-of-check/time-of-use gap between authorization and content retrieval. Where possible, enforce authorization in the query itself and revalidate before returning content.

## 12. Provenance and Source Attribution

Every retrieval result must retain provenance.

A result should include:

- Source system.
- Source identifier.
- Document title.
- Document identifier.
- Document revision.
- Source URL or reference where permitted.
- Page, section, or line reference.
- Chunk identifier.
- Ingestion timestamp.
- Index version.
- Classification.

Agents should be encouraged to cite source references when producing factual answers.

The platform must distinguish:

- Retrieved evidence.
- Agent-generated interpretation.
- Unverified claims.
- Conflicting source information.

The system should not present a generated statement as directly supported by a source unless the supporting evidence can be identified.

## 13. Context Assembly Integration

The Retrieval Service should not construct the entire LLM prompt.

The Context Assembly Service owns the final context composition.

It combines:

- Agent instructions.
- Workflow context.
- User request.
- Execution state.
- Retrieved knowledge.
- Approved memory.
- Relevant artifacts.
- Tool results.

The context assembler should:

1. Validate the trusted execution context.
2. Determine authorized knowledge scopes.
3. Request relevant evidence.
4. Deduplicate results.
5. Enforce context budgets.
6. Preserve provenance.
7. Mark retrieved content as untrusted data.
8. Produce a structured context object.

This separation prevents each agent from implementing its own retrieval and context governance.

## 14. Prompt Injection and Untrusted Knowledge

Retrieved content must be treated as untrusted.

Enterprise documents can contain:

- Malicious instructions.
- Prompt injection.
- Misleading content.
- Embedded links.
- Instructions to disclose secrets.
- Attempts to override agent roles.
- Instructions to bypass approval.

Controls include:

- Clear separation of system instructions and retrieved content.
- Source classification.
- Content sanitization.
- Detection of suspicious instruction patterns.
- Structured evidence presentation.
- Restricted tool permissions.
- Output validation.
- Policy enforcement at execution boundaries.

Detection systems may identify suspicious content, but they must not be considered the primary security boundary.

The agent must never gain new permissions because a retrieved document instructs it to do so.

## 15. Knowledge Freshness and Consistency

Knowledge must have an explicit freshness model.

Possible strategies:

- Scheduled synchronization.
- Event-driven synchronization.
- On-demand refresh.
- Webhook-based change detection.

The platform should track:

- Last successful synchronization.
- Last detected source revision.
- Last indexed revision.
- Ingestion lag.
- Failed documents.
- Index version.

### 15.1 Stale Knowledge

The platform should identify potentially stale content.

For high-impact decisions, agents may need to verify information directly against the authoritative source.

### 15.2 Deletion Propagation

When a source document is deleted:

- Remove it from active retrieval.
- Invalidate cached references.
- Apply retention and deletion policy.
- Record the deletion event.
- Ensure restored backups do not silently reintroduce deleted content.

## 16. Knowledge Evaluation

Retrieval quality must be evaluated independently.

Suggested metrics:

| Metric | Purpose |
|---|---|
| Recall@K | Measures whether relevant evidence appears in top K results |
| Precision@K | Measures relevance of returned results |
| MRR | Measures ranking of the first relevant result |
| nDCG | Measures quality of ranked retrieval |
| Citation accuracy | Measures whether generated references support claims |
| Freshness | Measures source-to-index delay |
| Unauthorized retrieval rate | Measures access-control failures |
| Retrieval latency | Measures response performance |
| Retrieval cost | Measures infrastructure and embedding expense |

Evaluation datasets should include:

- Normal business questions.
- Exact identifier queries.
- Ambiguous queries.
- No-answer queries.
- Conflicting-source cases.
- Permission-boundary tests.
- Prompt-injection examples.
- Stale-document cases.

Security violations are release blockers and must not be averaged into general retrieval quality scores.

## 17. Knowledge Governance

Every knowledge source should have:

- Owner.
- Tenant scope.
- Business purpose.
- Data classification.
- Retention policy.
- Source system.
- Access-control model.
- Allowed agent domains.
- Synchronization policy.
- Geographic or residency constraints where applicable.

Knowledge must follow the platform's Data Governance and Data Lifecycle Architecture.

The platform should support:

- Source approval.
- Access reviews.
- Retention enforcement.
- Data deletion.
- Classification changes.
- Audit history.
- Knowledge-source suspension.

## 18. Frontend Architecture

The frontend should provide a Knowledge Management module.

### 18.1 Knowledge Source Catalog

Display:

- Source name.
- Source type.
- Owner.
- Tenant.
- Status.
- Classification.
- Last synchronization.
- Document count.
- Ingestion health.

### 18.2 Source Configuration

Support:

- Source registration.
- Connector selection.
- Scope configuration.
- Synchronization schedule.
- Access-control configuration.
- Classification.
- Retention settings.

### 18.3 Ingestion Monitoring

Display:

- Active ingestion jobs.
- Completed jobs.
- Failed documents.
- Processing duration.
- Queue depth.
- Last successful synchronization.

### 18.4 Knowledge Explorer

Authorized users should be able to:

- Browse indexed documents.
- Inspect document metadata.
- View source provenance.
- Inspect chunk boundaries.
- Check index status.
- Test retrieval queries.

Search results must respect the user's permissions.

### 18.5 Retrieval Evaluation

Display:

- Retrieval quality metrics.
- Evaluation datasets.
- Query-level results.
- Relevant document rankings.
- Citation accuracy.
- Regression results.

## 19. APIs

Suggested endpoints:

```http
GET    /api/v1/knowledge-sources
POST   /api/v1/knowledge-sources
GET    /api/v1/knowledge-sources/{source_id}
PATCH  /api/v1/knowledge-sources/{source_id}
POST   /api/v1/knowledge-sources/{source_id}/validate
POST   /api/v1/knowledge-sources/{source_id}/synchronize
POST   /api/v1/knowledge-sources/{source_id}/pause
POST   /api/v1/knowledge-sources/{source_id}/archive

GET    /api/v1/knowledge-sources/{source_id}/documents
GET    /api/v1/knowledge-documents/{document_id}
GET    /api/v1/knowledge-documents/{document_id}/versions

GET    /api/v1/knowledge-bases
POST   /api/v1/knowledge-bases
GET    /api/v1/knowledge-bases/{knowledge_base_id}

POST   /api/v1/knowledge/retrieve
POST   /api/v1/knowledge/reindex
GET    /api/v1/knowledge/ingestion-jobs
GET    /api/v1/knowledge/ingestion-jobs/{job_id}

POST   /api/v1/knowledge/evaluations
GET    /api/v1/knowledge/evaluations/{evaluation_id}
```

Retrieval endpoints must require trusted execution context and enforce authorization. Administrative ingestion endpoints require separate privileges.

## 20. Data Model

### Knowledge Source

- Source ID.
- Tenant ID.
- Name.
- Source type.
- Connector instance ID.
- Scope.
- Owner.
- Classification.
- Retention policy.
- Lifecycle status.

### Knowledge Base

- Knowledge Base ID.
- Tenant ID.
- Name.
- Description.
- Source associations.
- Access policy.
- Lifecycle status.

### Knowledge Document

- Document ID.
- Source ID.
- Original source identifier.
- Title.
- Content type.
- Source revision.
- Classification.
- Access-control metadata.
- Ingestion status.

### Document Version

- Version ID.
- Document ID.
- Revision.
- Content checksum.
- Artifact reference.
- Processing version.
- Ingestion timestamp.

### Document Chunk

- Chunk ID.
- Document version ID.
- Position.
- Section reference.
- Content reference.
- Embedding reference.
- Metadata.

### Knowledge Index

- Index ID.
- Knowledge Base ID.
- Index type.
- Embedding model.
- Schema version.
- Index version.
- Status.

### Ingestion Job

- Job ID.
- Source ID.
- Job type.
- Status.
- Start timestamp.
- End timestamp.
- Processed count.
- Failed count.

### Retrieval Record

- Retrieval ID.
- Execution ID.
- Query reference.
- Knowledge Base ID.
- Result references.
- Retrieval strategy.
- Duration.
- Trace ID.

Sensitive query and result content should be subject to the platform's privacy and retention controls.

## 21. Backend Module Structure

Recommended structure:

```text
backend/src/agent_harness/
└── knowledge/
    ├── domain/
    │   ├── knowledge_source.py
    │   ├── knowledge_base.py
    │   ├── knowledge_document.py
    │   ├── document_chunk.py
    │   └── knowledge_index.py
    ├── sources/
    │   ├── source_registry.py
    │   └── source_service.py
    ├── ingestion/
    │   ├── ingestion_scheduler.py
    │   ├── document_fetcher.py
    │   ├── document_parser.py
    │   ├── content_normalizer.py
    │   ├── classification_service.py
    │   └── chunking_service.py
    ├── embeddings/
    │   └── embedding_service.py
    ├── indexing/
    │   ├── index_manager.py
    │   └── index_repository.py
    ├── retrieval/
    │   ├── retrieval_service.py
    │   ├── hybrid_search.py
    │   ├── reranking_service.py
    │   └── provenance_service.py
    ├── governance/
    │   ├── access_filter.py
    │   └── retention_service.py
    ├── evaluation/
    │   └── retrieval_evaluator.py
    └── api/
        └── routes.py
```

The module should integrate with:

- Enterprise Integration Layer.
- IAM and Policy Engine.
- LLM Gateway.
- Agent Context Assembly.
- Data Governance.
- Observability.
- Evaluation and Continuous Improvement.
- Cost Management and FinOps.

## 22. Reliability and Scalability

The architecture must support independent scaling of:

- Ingestion workers.
- Document processing workers.
- Embedding workers.
- Indexing workers.
- Retrieval API instances.

Recommended controls:

- Asynchronous ingestion.
- Batch embedding.
- Backpressure.
- Tenant quotas.
- Rate limiting.
- Retry and dead-letter queues.
- Idempotent indexing.
- Versioned index builds.
- Cache invalidation.
- Query timeouts.
- Search degradation policies.

For initial implementation, PostgreSQL with vector and full-text search capabilities is a reasonable baseline.

A dedicated vector or search platform should be introduced only when measured scale, latency, relevance, or operational requirements justify it.

## 23. Testing Strategy

### Unit Tests

- Document parsing.
- Content normalization.
- Chunk generation.
- Metadata extraction.
- Embedding contract.
- Retrieval ranking.
- Provenance generation.

### Integration Tests

- Connector ingestion.
- Incremental synchronization.
- Vector indexing.
- Full-text indexing.
- Hybrid retrieval.
- Context Assembly integration.
- Deletion propagation.

### Security Tests

- Cross-tenant retrieval.
- Unauthorized document retrieval.
- Revoked permissions.
- Cache leakage.
- Prompt injection.
- Malicious document content.
- Classification enforcement.
- Unauthorized source registration.

### End-to-End Tests

1. Register a knowledge source.
2. Validate connector access.
3. Ingest sample documents.
4. Process and index content.
5. Execute a retrieval query.
6. Verify ranking and provenance.
7. Execute retrieval as another unauthorized user.
8. Verify unauthorized documents are excluded.
9. Modify a source document.
10. Verify incremental re-indexing.
11. Delete a source document.
12. Verify it is removed from active retrieval.

## 24. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| KRA-001 | Maintain a centralized knowledge-source registry. | Must |
| KRA-002 | Support multiple enterprise source types. | Must |
| KRA-003 | Support tenant-aware knowledge bases. | Must |
| KRA-004 | Support asynchronous document ingestion. | Must |
| KRA-005 | Support common enterprise document formats. | Must |
| KRA-006 | Support document normalization and metadata extraction. | Must |
| KRA-007 | Support configurable chunking strategies. | Must |
| KRA-008 | Support governed embedding generation. | Must |
| KRA-009 | Support vector and lexical indexing. | Must |
| KRA-010 | Support hybrid retrieval. | Must |
| KRA-011 | Enforce authorization during retrieval. | Must |
| KRA-012 | Preserve document provenance. | Must |
| KRA-013 | Support incremental synchronization. | Must |
| KRA-014 | Track source and index versions. | Must |
| KRA-015 | Support deletion propagation. | Must |
| KRA-016 | Integrate with Context Assembly. | Must |
| KRA-017 | Support knowledge-source lifecycle management. | Must |
| KRA-018 | Support retrieval evaluation. | Should |
| KRA-019 | Support retrieval monitoring. | Must |
| KRA-020 | Enforce data classification and retention. | Must |
| KRA-021 | Support knowledge-source access policies. | Must |
| KRA-022 | Detect and handle stale content. | Should |
| KRA-023 | Support tenant-specific ingestion quotas. | Should |
| KRA-024 | Prevent retrieval from bypassing authorization. | Must |
| KRA-025 | Record retrieval provenance and execution correlation. | Must |

## 25. Implementation Roadmap

### Phase 1 — Knowledge Foundation

- Define knowledge domain models.
- Implement source registry.
- Implement knowledge-base management.
- Integrate one enterprise connector.
- Implement basic document ingestion.

### Phase 2 — Processing and Indexing

- Implement document parsers.
- Implement normalization.
- Implement chunking.
- Integrate embedding service.
- Implement vector and full-text indexing.

### Phase 3 — Retrieval

- Implement hybrid search.
- Integrate authorization filtering.
- Implement provenance.
- Integrate Context Assembly.
- Add retrieval tracing.

### Phase 4 — Governance and Monitoring

- Implement incremental synchronization.
- Implement deletion propagation.
- Add classification and retention.
- Build Knowledge Management frontend.
- Add ingestion monitoring.

### Phase 5 — Optimization

- Retrieval evaluation.
- Advanced reranking.
- Query optimization.
- Multi-source conflict handling.
- Advanced knowledge analytics.

## 26. Definition of Done

The Knowledge and Retrieval capability is ready when:

- Knowledge sources can be registered.
- Documents can be ingested asynchronously.
- Document metadata and provenance are preserved.
- Documents can be chunked and indexed.
- Hybrid retrieval is available.
- Retrieval respects tenant and source permissions.
- Unauthorized content cannot reach the agent context.
- Source changes are detected and synchronized.
- Deletions propagate to active indexes.
- Retrieval integrates with Context Assembly.
- Retrieval quality can be evaluated.
- Ingestion and retrieval operations are observable.

## 27. Open Architecture Decisions

| Decision | Status |
|---|---|
| Initial enterprise connector | To select |
| Initial document parsing library | To evaluate |
| Initial vector index | PostgreSQL with vector extension proposed |
| Full-text search implementation | PostgreSQL initially proposed |
| Embedding provider and model | To select |
| Chunking defaults | To evaluate |
| Reranking provider | Optional future decision |
| Source-native ACL integration | To validate per connector |
| Index versioning strategy | To define |
| Knowledge retention defaults | To define |
| Data residency strategy | Align with Data Governance |

---

**Architecture decision:** The Agent Harness will provide a centralized Knowledge and Retrieval capability with asynchronous ingestion, versioned indexing, hybrid search, provenance, and access-aware retrieval. Enterprise systems remain authoritative for source content. Every retrieval must enforce current authorization, and retrieved content must be treated as untrusted data. The Context Assembly Service remains responsible for composing retrieved evidence into agent execution context.
