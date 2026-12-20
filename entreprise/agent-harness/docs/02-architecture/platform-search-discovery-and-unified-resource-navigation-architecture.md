# Platform Search, Discovery & Unified Resource Navigation Architecture

**Document ID:** DOC-85  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Platform Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for centralized search, resource discovery, and unified navigation across the Agent Harness.

As the platform grows, users need to locate resources across multiple domains without navigating independently through every module.

The search capability must allow authorized users to discover:

- Agents and agent versions.
- Workflows and workflow definitions.
- Workflow executions.
- Projects and workspaces.
- Artifacts and generated documents.
- Knowledge sources.
- Integrations and connectors.
- Users and teams.
- Evaluation runs and results.
- Configuration and release records.
- Audit events, where explicitly authorized.
- Notifications and approval tasks.

The objective is to provide a consistent discovery experience while preserving resource-level authorization and tenant isolation.

## 2. Scope

The architecture includes:

| Capability | Responsibility |
|---|---|
| Search API | Central search interface |
| Search Indexing | Maintain searchable resource representations |
| Resource Registry | Identify searchable resource types |
| Query Processing | Parse and normalize search requests |
| Authorization Filtering | Exclude inaccessible resources |
| Ranking | Order relevant results |
| Filtering | Filter by type, status, owner, and date |
| Autocomplete | Provide query suggestions |
| Faceted Search | Provide aggregated result categories |
| Navigation | Link results to authorized resource views |
| Index Management | Handle updates, deletion, and reindexing |
| Search Administration | Configure and monitor search |

Search is a discovery capability, not a replacement for the authoritative APIs and databases of individual platform domains.

## 3. Architecture Principles

1. Each domain remains the system of record for its resources.
2. Search indexes are derived and rebuildable.
3. Search results must respect tenant and resource authorization.
4. Authorization must not depend on search-index filtering alone.
5. Search results must not expose sensitive metadata.
6. Indexing must be asynchronous and eventually consistent.
7. Resource deletion and access revocation must propagate.
8. Search queries must be bounded and rate-limited.
9. Search must support multiple resource types through stable contracts.
10. Search infrastructure must scale independently from execution workloads.
11. Search must not expose hidden chain-of-thought, raw prompts, secrets, or restricted trace content.
12. Search results must be revalidated when users open resources.

## 4. Search Architecture

```mermaid
flowchart TB
    subgraph UI["Frontend"]
        GLOBAL["Global Search"]
        FILTERS["Filters and Facets"]
        RESULTS["Search Results"]
        NAV["Unified Navigation"]
    end

    subgraph API["Search Service"]
        QUERY["Query API"]
        NORMALIZE["Query Normalizer"]
        ROUTER["Search Router"]
        AUTH["Authorization Filter"]
        RANK["Ranking Engine"]
    end

    subgraph INDEXING["Indexing Pipeline"]
        EVENTS["Domain Events"]
        CONSUMER["Indexing Consumers"]
        TRANSFORM["Document Transformer"]
        INDEX["Index Writer"]
        DELETION["Deletion and Revocation Handler"]
    end

    subgraph STORAGE["Search Infrastructure"]
        SEARCH["Search Index"]
        CACHE["Query Cache"]
    end

    subgraph DOMAINS["Authoritative Domains"]
        AGENTS["Agent Registry"]
        WORKFLOWS["Workflow Registry"]
        EXECUTIONS["Execution Service"]
        ARTIFACTS["Artifact Service"]
        KNOWLEDGE["Knowledge Service"]
        INTEGRATIONS["Integration Registry"]
        AUDIT["Audit Service"]
    end

    GLOBAL --> QUERY
    FILTERS --> QUERY
    QUERY --> NORMALIZE
    NORMALIZE --> ROUTER
    ROUTER --> SEARCH
    ROUTER --> AUTH
    SEARCH --> AUTH
    AUTH --> RANK
    RANK --> RESULTS
    RESULTS --> NAV

    AGENTS --> EVENTS
    WORKFLOWS --> EVENTS
    EXECUTIONS --> EVENTS
    ARTIFACTS --> EVENTS
    KNOWLEDGE --> EVENTS
    INTEGRATIONS --> EVENTS
    AUDIT --> EVENTS

    EVENTS --> CONSUMER
    CONSUMER --> TRANSFORM
    TRANSFORM --> INDEX
    INDEX --> SEARCH
    DELETION --> SEARCH

    QUERY -.-> CACHE
```

The diagram shows logical responsibilities. Authorization filtering may be implemented within the search service or through a dedicated authorization-aware search adapter.

## 5. Search Domains and Resource Types

### 5.1 Supported Resource Types

| Resource | Searchable Attributes |
|---|---|
| Agent | Name, description, domain, owner, status |
| Agent version | Version, description, publication status |
| Workflow | Name, description, category, owner |
| Workflow execution | Execution ID, status, workflow, initiator |
| Project | Name, description, owner, status |
| Artifact | Name, type, tags, description, metadata |
| Knowledge source | Name, type, owner, classification |
| Integration | Name, connector type, status |
| Evaluation run | Run ID, agent, workflow, status |
| Configuration | Name, version, environment, status |
| Release | Release ID, environment, status |
| User | Display name and permitted directory attributes |
| Notification | Title, category, status |
| Approval task | Title, status, assigned approver |

Not every resource type must be indexed in the first release.

### 5.2 Restricted Resource Types

Some resources require additional controls:

- Audit records.
- Security incidents.
- Raw execution traces.
- Agent prompts and outputs.
- Knowledge document contents.
- Sensitive artifacts.
- Identity and administrative records.

These resources must only be indexed when the search service can enforce the applicable access and classification policies.

Raw prompts, credentials, secrets, and hidden chain-of-thought must never be indexed for general search.

## 6. Search Indexing Strategy

### 6.1 Authoritative Source

Each domain owns its resource data.

The search index stores a derived representation optimized for discovery.

For example:

- Agent Registry owns agent definitions.
- Workflow Service owns workflow definitions.
- Artifact Service owns artifact metadata.
- Execution Service owns execution records.
- Search Service owns the search index.

The search index must never become the authoritative source for a resource.

### 6.2 Indexing Events

Domains publish resource lifecycle events:

- `resource.created`
- `resource.updated`
- `resource.published`
- `resource.archived`
- `resource.deleted`
- `resource.access_changed`

Events should include:

- Event ID.
- Tenant ID.
- Resource type.
- Resource ID.
- Resource version.
- Event type.
- Timestamp.
- Schema version.
- Correlation ID.

Sensitive resource contents should not be included unnecessarily.

### 6.3 Event Processing

The indexing pipeline performs:

1. Event validation.
2. Tenant and resource validation.
3. Resource retrieval through an authorized internal service identity.
4. Search document transformation.
5. Classification and field filtering.
6. Index upsert or deletion.
7. Index version recording.
8. Processing outcome logging.

### 6.4 Idempotency and Ordering

Index consumers must be idempotent.

Events can be duplicated or delivered out of order.

Use resource versions or monotonically increasing revision numbers to prevent an older event from overwriting a newer indexed representation.

A deletion tombstone must prevent delayed update events from resurrecting deleted resources.

## 7. Search Document Contract

A common search document structure should support multiple resource types.

Example:

```json
{
  "document_id": "agent:tenant-123:agent-456",
  "tenant_id": "tenant-123",
  "resource_type": "agent",
  "resource_id": "agent-456",
  "resource_version": 4,
  "title": "Code Review Agent",
  "description": "Reviews pull requests and identifies risks.",
  "tags": ["engineering", "review"],
  "status": "published",
  "owner_id": "user-123",
  "classification": "internal",
  "created_at": "2026-12-19T10:00:00Z",
  "updated_at": "2026-12-19T12:00:00Z",
  "searchable_fields": {
    "name": "Code Review Agent",
    "domain": "Software Engineering"
  }
}
```

This is illustrative. The actual document schema must be defined per resource type.

### 7.1 Required Metadata

Every indexed resource should include, where applicable:

- Tenant ID.
- Resource type.
- Resource ID.
- Resource version.
- Classification.
- Owner or access scope.
- Creation and update timestamps.
- Index schema version.
- Source domain.
- Deletion state.

Do not assume that the presence of a tenant ID alone provides resource-level authorization.

## 8. Authorization-Aware Search

Authorization is the most important search design constraint.

A search result must not disclose the existence or details of resources that the current user is not authorized to discover.

### 8.1 Authorization Context

Search requests must use trusted identity context:

- User identity.
- Tenant identity.
- Roles and group membership.
- Project memberships.
- Resource permissions.
- Applicable ABAC attributes.
- Data classification.
- Current policy version.

Never trust a tenant ID or user identity supplied only as an arbitrary query parameter.

### 8.2 Authorization Enforcement

The search service must apply authorization before returning results.

Possible approaches:

**Approach A — Index-level filtering**

Store authorization attributes in the search index and filter candidates using trusted identity context.

Advantages:
- Efficient.
- Supports large result sets.
- Reduces post-processing.

Limitations:
- Permission changes may not be immediately reflected.
- Complex ACLs can make indexing difficult.
- Incorrect synchronization can expose data.

**Approach B — Authoritative authorization checks**

Retrieve candidate resource IDs and validate access against authoritative services.

Advantages:
- Uses current authorization rules.
- Supports complex policies.

Limitations:
- Can increase latency.
- May create many authorization calls.

**Recommended approach — Hybrid authorization**

1. Apply tenant and coarse-grained permission filters during search.
2. Apply resource-level authorization to candidates.
3. Return only authorized results.
4. Revalidate access when the user opens the resource.
5. Propagate permission revocation and deletion events to indexes promptly.

For sensitive resource types, authoritative authorization must be mandatory.

### 8.3 Avoiding Result Count Leakage

Facet counts and total result counts can reveal the existence of restricted resources.

All counts and aggregations must be calculated over the authorized result set.

Do not return unfiltered totals and then hide unauthorized result cards.

### 8.4 Authorization Failure

If the authorization service is unavailable:

- Do not return potentially restricted results.
- Fail closed for sensitive resource types.
- Return a controlled service-unavailable response where necessary.
- Record the failure for operational monitoring.

## 9. Query Processing

The search service should support:

- Free-text search.
- Exact resource ID search.
- Prefix search.
- Field-specific search.
- Filters.
- Sorting.
- Pagination.
- Facets.
- Autocomplete.

### 9.1 Query Normalization

Normalize:

- Whitespace.
- Case where appropriate.
- Unicode.
- Search operators.
- Unsupported characters.
- Query length.

Avoid silently transforming identifiers in ways that make exact resource lookup unreliable.

### 9.2 Query Types

| Query Type | Example |
|---|---|
| Free text | code review agent |
| Exact ID | execution-123 |
| Resource type | agents |
| Status | failed executions |
| Owner | my workflows |
| Combined | failed executions in project A |
| Time range | executions from last week |

Natural-language query interpretation may be introduced later as a separate optional capability. It must not bypass authorization or change the meaning of explicit filters.

## 10. Filtering and Faceted Search

Supported filters may include:

- Resource type.
- Status.
- Owner.
- Project.
- Environment.
- Creation date.
- Updated date.
- Classification.
- Tags.
- Integration type.
- Execution outcome.

Facets should be dynamically calculated over authorized results.

Example:

```json
{
  "filters": {
    "resource_types": ["agent", "workflow"],
    "status": ["published"],
    "project_id": "project-123"
  },
  "sort": {
    "field": "updated_at",
    "direction": "desc"
  },
  "page": 1,
  "page_size": 20
}
```

All filters must be validated against supported resource attributes.

## 11. Ranking and Relevance

Search results should be ranked using a combination of:

- Exact title match.
- Exact identifier match.
- Prefix match.
- Description relevance.
- Tag relevance.
- Resource type.
- Recency.
- User's authorized project context.
- Usage signals where appropriate.

A possible ranking model:

| Signal | Initial Weight |
|---|---:|
| Exact identifier match | 100 |
| Exact title match | 90 |
| Title term match | 70 |
| Description match | 40 |
| Tag match | 30 |
| Recency adjustment | 10 |

These are illustrative starting values, not final ranking requirements.

Authorization must be applied independently of ranking.

A highly relevant but unauthorized resource must never appear in results.

## 12. Autocomplete and Suggestions

Autocomplete should provide suggestions as users type.

Possible suggestions:

- Resource names.
- Resource identifiers.
- Search terms.
- Recent searches.
- Common filters.

Requirements:

- Minimum query length.
- Debounced requests.
- Bounded result count.
- Authorization filtering.
- Rate limiting.
- No unrestricted enumeration.
- No sensitive-data disclosure.

Recent searches should be private to the user unless explicitly shared.

## 13. Unified Resource Navigation

Search results should provide consistent navigation across platform modules.

Example:

```text
Search result
    |
    +-- Agent
    |     +-- Overview
    |     +-- Versions
    |     +-- Executions
    |
    +-- Workflow
    |     +-- Definition
    |     +-- Executions
    |
    +-- Execution
    |     +-- Timeline
    |     +-- Trace
    |     +-- Artifacts
    |
    +-- Artifact
          +-- Preview
          +-- Versions
          +-- Provenance
```

Navigation must use stable resource identifiers and authorized application routes.

Search results must not provide direct storage URLs or bypass domain APIs.

## 14. Search Technology Strategy

### 14.1 Initial Recommendation

Use PostgreSQL for the initial search implementation when the dataset and query complexity remain manageable.

Capabilities:

- Full-text search.
- Trigram matching.
- Structured filtering.
- Tenant-scoped metadata.
- Faceted queries where practical.

Advantages:

- Fewer infrastructure dependencies.
- Existing operational expertise.
- Strong transactional integration.
- Suitable for an initial platform.

### 14.2 Future Search Engine

Introduce a dedicated search engine such as OpenSearch or Elasticsearch when measurable requirements justify it.

Potential triggers:

- High indexing volume.
- Complex relevance ranking.
- Large-scale faceted search.
- Advanced autocomplete.
- Distributed search requirements.
- Search latency or database load becoming unacceptable.

### 14.3 Technology Boundary

Define a search adapter:

```python
from typing import Protocol

class SearchProvider(Protocol):
    async def search(self, query):
        ...

    async def index(self, document):
        ...

    async def delete(self, document_id):
        ...
```

The Search Service must not depend directly on a specific search engine's client APIs.

The provider adapter allows PostgreSQL-backed search to be replaced without changing domain contracts.

## 15. Search Consistency and Index Lifecycle

Search is eventually consistent.

A resource may be updated before the index reflects the new version.

The platform must:

- Expose index freshness metrics.
- Track indexing failures.
- Support retry.
- Support dead-letter processing.
- Support controlled reindexing.
- Support schema migration.
- Support deletion propagation.
- Detect stale documents.

### 15.1 Reindexing

Reindexing must support:

- Full rebuild.
- Resource-type rebuild.
- Tenant-scoped rebuild.
- Incremental rebuild.
- Index schema migration.

For large indexes, use versioned indexes and controlled alias switching.

### 15.2 Deletion

When a resource is deleted:

1. The source domain performs its authorized deletion.
2. A deletion event is published.
3. Search consumers delete the indexed representation.
4. Associated cached results are invalidated.
5. Deletion completion is monitored.

For sensitive resources, access should be denied at the authoritative source immediately, without waiting for index deletion.

## 16. Search Caching

Caching may improve search performance.

However, cached results must not bypass authorization.

Cache keys must account for relevant authorization context, including tenant and user or a safe permission-scope fingerprint.

Cache invalidation must occur after:

- Resource deletion.
- Permission changes.
- Tenant membership changes.
- Resource classification changes.
- Policy changes.

Do not cache sensitive result payloads globally across tenants.

## 17. API Design

Proposed endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/search` | Execute unified search |
| GET | `/search/suggestions` | Retrieve autocomplete suggestions |
| GET | `/search/recent` | Retrieve current user's recent searches |
| DELETE | `/search/recent` | Clear recent searches |
| GET | `/search/resource-types` | List searchable resource types |
| GET | `/admin/search/index-health` | Inspect indexing health |
| POST | `/admin/search/reindex` | Start authorized reindexing |
| GET | `/admin/search/dead-letters` | Inspect failed indexing events |
| POST | `/admin/search/dead-letters/{id}/retry` | Retry eligible event |

Example response:

```json
{
  "items": [
    {
      "resource_type": "agent",
      "resource_id": "agent-456",
      "title": "Code Review Agent",
      "description": "Reviews software changes.",
      "status": "published",
      "updated_at": "2026-12-19T12:00:00Z",
      "url": "/agents/agent-456"
    }
  ],
  "facets": {
    "resource_types": [
      {
        "value": "agent",
        "count": 1
      }
    ]
  },
  "pagination": {
    "page": 1,
    "page_size": 20,
    "has_more": false
  }
}
```

The example assumes that all returned results have already passed authorization checks.

## 18. Frontend Architecture

### 18.1 Global Search

Provide a search entry point in the main application header.

Features:

- Keyboard shortcut.
- Search input.
- Autocomplete.
- Recent searches.
- Suggested resource categories.
- Search results navigation.

### 18.2 Search Results Page

Provide:

- Search query.
- Result count for authorized results only.
- Resource-type filters.
- Status filters.
- Date filters.
- Sorting.
- Pagination.
- Empty state.
- Loading state.
- Error state.

### 18.3 Result Components

Use reusable components:

```text
frontend/src/
├── features/
│   └── search/
│       ├── components/
│       │   ├── GlobalSearch.tsx
│       │   ├── SearchInput.tsx
│       │   ├── SearchSuggestions.tsx
│       │   ├── SearchResultList.tsx
│       │   ├── SearchResultItem.tsx
│       │   ├── SearchFilters.tsx
│       │   └── SearchFacets.tsx
│       ├── hooks/
│       │   ├── useSearch.ts
│       │   └── useSearchSuggestions.ts
│       ├── services/
│       │   └── searchApi.ts
│       └── types/
│           └── search.ts
```

### 18.4 User Experience

The search experience should:

- Respond quickly.
- Preserve the search query when navigating back.
- Display resource type clearly.
- Avoid exposing inaccessible resources.
- Provide understandable empty states.
- Support keyboard navigation.
- Remain usable on smaller screens.

## 19. Security and Privacy

Search introduces a potential information disclosure boundary.

The platform must protect:

- Tenant-specific data.
- Project-restricted resources.
- Private execution metadata.
- Confidential artifacts.
- Security incidents.
- Audit information.
- Personal information.
- Restricted knowledge content.

Controls include:

- OIDC authentication.
- RBAC and ABAC authorization.
- Tenant isolation.
- Resource-level access checks.
- Search query validation.
- Rate limiting.
- Result field filtering.
- Audit logging for sensitive searches.
- Cache isolation.
- Index encryption and access controls.
- Retention and deletion policies.

Search logs must not unnecessarily store complete sensitive queries or result payloads.

## 20. Observability

Monitor:

| Metric | Purpose |
|---|---|
| Search request count | Search volume |
| Search latency | User experience |
| Search error rate | Service reliability |
| Zero-result rate | Search effectiveness |
| Indexing lag | Index freshness |
| Indexing failure rate | Pipeline health |
| Reindex duration | Operational capacity |
| Authorization filtering latency | Access-control performance |
| Stale document count | Data consistency |
| Query cache hit rate | Cache effectiveness |

Search performance must be measured independently from indexing performance.

## 21. Backend Module Structure

```text
backend/src/agent_harness/
└── search/
    ├── domain/
    │   ├── search_document.py
    │   ├── search_query.py
    │   └── search_result.py
    ├── application/
    │   ├── search_service.py
    │   ├── query_normalizer.py
    │   └── ranking_service.py
    ├── authorization/
    │   ├── search_authorization.py
    │   └── resource_access_filter.py
    ├── indexing/
    │   ├── indexing_consumer.py
    │   ├── document_transformer.py
    │   ├── index_writer.py
    │   └── deletion_handler.py
    ├── providers/
    │   ├── base.py
    │   ├── postgres_search.py
    │   └── opensearch_provider.py
    ├── suggestions/
    │   └── suggestion_service.py
    ├── administration/
    │   ├── reindex_service.py
    │   └── index_health.py
    └── api/
        └── search_routes.py
```

The OpenSearch adapter is optional until a dedicated search engine is selected.

## 22. Testing Strategy

### Unit Tests

- Query normalization.
- Ranking rules.
- Document transformation.
- Event deduplication.
- Resource-type validation.
- Filter validation.

### Integration Tests

- Index creation and updates.
- Deletion propagation.
- Out-of-order event handling.
- Reindexing.
- Search provider behavior.
- Cache invalidation.

### Security Tests

- Cross-tenant search attempts.
- Unauthorized resource discovery.
- Result count leakage.
- Permission revocation.
- Restricted classification filtering.
- Search cache isolation.
- Direct resource URL authorization.
- Sensitive field exposure.

### Performance Tests

- High-volume indexing.
- Concurrent search.
- Large result sets.
- Complex filters.
- Autocomplete load.
- Reindexing under production-like workloads.

## 23. Requirements

| ID | Requirement | Priority |
|---|---|---|
| SRH-001 | Provide centralized search APIs. | Must |
| SRH-002 | Support multiple resource types. | Must |
| SRH-003 | Preserve authoritative domain ownership. | Must |
| SRH-004 | Support event-driven indexing. | Must |
| SRH-005 | Support versioned indexing events. | Must |
| SRH-006 | Handle duplicate indexing events. | Must |
| SRH-007 | Handle out-of-order events. | Must |
| SRH-008 | Support deletion propagation. | Must |
| SRH-009 | Enforce tenant isolation. | Must |
| SRH-010 | Enforce resource-level authorization. | Must |
| SRH-011 | Prevent unauthorized resource discovery. | Must |
| SRH-012 | Prevent result count leakage. | Must |
| SRH-013 | Support free-text search. | Must |
| SRH-014 | Support exact resource lookup. | Must |
| SRH-015 | Support filters and facets. | Must |
| SRH-016 | Support relevance ranking. | Should |
| SRH-017 | Support autocomplete. | Should |
| SRH-018 | Support recent searches. | Could |
| SRH-019 | Support unified resource navigation. | Must |
| SRH-020 | Support search provider abstraction. | Must |
| SRH-021 | Support controlled reindexing. | Must |
| SRH-022 | Support index health monitoring. | Must |
| SRH-023 | Support cache invalidation. | Must |
| SRH-024 | Protect sensitive search content. | Must |
| SRH-025 | Support search audit logging where required. | Must |
| SRH-026 | Support query rate limiting. | Must |
| SRH-027 | Support search performance monitoring. | Must |
| SRH-028 | Provide global search UI. | Must |
| SRH-029 | Provide a dedicated search results page. | Must |
| SRH-030 | Support administrative indexing operations. | Should |

## 24. Implementation Roadmap

### Phase 1 — Search Foundation

- Define common search contracts.
- Implement PostgreSQL-backed search.
- Implement agent and workflow indexing.
- Implement search API.
- Implement basic authorization filtering.
- Add global search UI.

### Phase 2 — Resource Expansion

- Add projects.
- Add executions.
- Add artifacts.
- Add integrations.
- Add filters and facets.
- Add autocomplete.

### Phase 3 — Operational Management

- Implement index health monitoring.
- Add dead-letter handling.
- Add reindexing.
- Add deletion reconciliation.
- Add administrative search dashboard.

### Phase 4 — Advanced Search

- Evaluate dedicated search infrastructure.
- Improve ranking.
- Add advanced query capabilities.
- Add localization.
- Add saved searches if justified.

## 25. Definition of Done

The search capability is ready for initial production use when:

- Users can search supported platform resources.
- Search indexes are derived from authoritative domain events.
- Duplicate and out-of-order events are handled safely.
- Resource deletions propagate.
- Tenant isolation is enforced.
- Resource-level authorization is applied.
- Unauthorized resources cannot be discovered through results or facets.
- Search results link to authorized application routes.
- Search APIs support filtering and pagination.
- Indexing failures are observable and recoverable.
- Search performance is measured.
- Security tests validate cross-tenant isolation and access revocation.

## 26. Open Decisions

| Decision | Status |
|---|---|
| Initial search provider | PostgreSQL recommended |
| Dedicated search engine | Evaluate when justified |
| Initial indexed resource types | Product decision |
| Search index retention | Data governance decision |
| Search result ranking weights | Product and UX decision |
| Recent search retention | Privacy decision |
| Sensitive resource indexing | Security and governance decision |
| Search query audit policy | Security decision |
| Search performance SLO | SRE decision |
| Multilingual search | Product decision |
| Natural-language search | Future capability |
| Saved searches | Future capability |

---

## 27. Architecture Decision

The Agent Harness will provide a centralized, provider-independent search service.

PostgreSQL-backed search is the recommended initial implementation. A dedicated search engine may be introduced when actual scale or relevance requirements justify it.

Each domain remains authoritative for its resources. Search indexes are derived, asynchronously maintained, and rebuildable.

The search service must enforce tenant isolation and resource-level authorization before returning results. Sensitive resources require authoritative access checks, and all resource navigation must revalidate access.

**Search is a discovery mechanism, never an authorization mechanism or a substitute for the authoritative domain service.**
