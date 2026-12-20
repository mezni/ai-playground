# Agent Context & Memory Architecture

**Document ID:** DOC-48  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the architecture for context management, state management, knowledge retrieval, and agent memory.

The platform must provide agents with the information needed to complete tasks while ensuring that information is:

- Relevant to the current task.
- Authorized for the requesting user and agent.
- Isolated between tenants.
- Governed by data classification and retention policies.
- Traceable to its original source.
- Protected against prompt injection.
- Efficiently managed within model context limits.

The architecture must support both stateless and stateful agents without requiring every agent to maintain persistent memory.

## 2. Core Concepts

The platform distinguishes five concepts.

| Concept | Definition | Lifetime |
|---|---|---|
| Execution context | Information supplied to an agent for one invocation. | One invocation |
| Workflow state | Durable state shared across workflow steps. | Workflow lifetime and retention period |
| Agent memory | Explicitly retained information intended for future agent invocations. | Configurable |
| Knowledge base | Governed enterprise information available for retrieval. | Source-dependent |
| Artifacts | Files and structured outputs produced or consumed during execution. | Artifact retention policy |

These concepts must have separate ownership, access controls, and lifecycle management.

### 2.1 Execution Context

Execution context contains the information required for a particular agent invocation.

Examples:

- User request.
- Task description.
- Project metadata.
- Repository information.
- Previous workflow step outputs.
- Approved retrieved documents.
- Relevant tool results.

Execution context is assembled for an invocation and should be minimized.

### 2.2 Workflow State

Workflow state represents the durable progress of an orchestration.

Examples:

- Current workflow step.
- Completed activities.
- Agent invocation results.
- Approval status.
- Retry count.
- Checkpoint references.
- Pending human tasks.

The Workflow Engine owns workflow state.

Agent Runtime must not become the authoritative owner of workflow state.

### 2.3 Agent Memory

Agent memory is information explicitly retained for future invocations.

Examples:

- Approved project conventions.
- Stable user preferences, where permitted.
- Reusable task-specific lessons.
- Approved summaries of previous work.

Persistent memory is optional and disabled by default.

### 2.4 Knowledge Base

Knowledge bases provide governed information from enterprise sources.

Examples:

- Architecture standards.
- Engineering documentation.
- Product requirements.
- API specifications.
- Operational procedures.
- Approved knowledge articles.

Knowledge bases are managed through data ingestion, indexing, retrieval, and access-control services.

### 2.5 Artifacts

Artifacts are files or structured outputs used during execution.

Examples:

- Source files.
- Architecture diagrams.
- Reports.
- Generated documents.
- Test results.
- Analysis outputs.

Large artifacts should be stored in object storage and referenced through controlled identifiers.

## 3. Architectural Principles

| Principle | Description |
|---|---|
| Context minimization | Provide only information required for the task. |
| Explicit memory | Persistent memory requires explicit enablement and governance. |
| Tenant isolation | Context, memory, and retrieval must respect tenant boundaries. |
| Least privilege | Access is checked for every retrieval and use. |
| Provenance | Retrieved information retains source and version references. |
| Untrusted content | External and retrieved content is never treated as privileged instructions. |
| Durable workflow state | Workflow state is persisted independently of worker memory. |
| Data lifecycle governance | Retention, deletion, and classification apply to all stored context and memory. |
| Framework independence | Context contracts do not depend on a particular agent framework. |
| Observable retrieval | Retrieval decisions and evidence are traceable. |

## 4. High-Level Architecture

```mermaid
flowchart TB
    W[Workflow Engine] --> R[Agent Runtime]
    R --> C[Context Assembly Service]

    C --> E[Execution Context]
    C --> S[Workflow State Service]
    C --> M[Agent Memory Service]
    C --> K[Knowledge Retrieval Service]
    C --> A[Artifact Service]

    K --> I[Integration Layer]
    K --> V[Vector and Search Index]
    K --> D[Enterprise Data Sources]

    M --> MP[Memory Policy and Lifecycle]
    S --> DB[(PostgreSQL)]
    MP --> MS[(Governed Memory Store)]
    V --> VS[(Search and Vector Storage)]
    A --> OS[(Object Storage)]

    C --> P[Policy Engine]
    P --> C

    R --> L[LLM Gateway]
    R --> O[Observability and Audit]
    K --> O
    M --> O
```

The Context Assembly Service coordinates information retrieval and context construction.

It must not bypass the platform's authorization, integration, or data governance boundaries.

## 5. Context Assembly Service

The Context Assembly Service is responsible for constructing the context supplied to an agent.

Responsibilities:

- Resolve the agent's context requirements.
- Retrieve workflow state.
- Retrieve authorized knowledge.
- Retrieve approved memory when enabled.
- Resolve artifact references.
- Apply context budgets.
- Filter unauthorized or irrelevant information.
- Preserve source provenance.
- Build a structured context package.
- Record the context assembly operation.

The service should expose a framework-independent contract.

Example:

```python
class ContextAssembler:
    async def assemble(
        self,
        request: ContextAssemblyRequest,
    ) -> AgentContext:
        ...
```

The implementation must be asynchronous where external retrieval is involved.

## 6. Context Contract

The context package should be structured rather than passed as an ungoverned text blob.

Example:

```json
{
  "execution_id": "exec-123",
  "workflow_id": "workflow-456",
  "agent_id": "architecture-reviewer",
  "agent_version": "1.0.0",
  "task": {
    "description": "Review the proposed architecture"
  },
  "project_context": {
    "project_id": "project-001"
  },
  "workflow_context": {
    "previous_step": "requirements-analysis",
    "previous_result_ref": "artifact-123"
  },
  "knowledge": [
    {
      "source_id": "architecture-standard-001",
      "version": "2.1",
      "content_ref": "artifact-456"
    }
  ],
  "memory": [],
  "artifacts": [],
  "provenance": {
    "context_snapshot_id": "context-789"
  }
}
```

The example illustrates a logical contract. Sensitive data and large content should be referenced rather than copied indiscriminately.

The context contract should define:

- Tenant and execution identifiers.
- Agent identity and version.
- Task and workflow references.
- Retrieved knowledge references.
- Memory references.
- Artifact references.
- Data classification.
- Provenance.
- Applicable access restrictions.

Trusted execution metadata must be supplied by platform services, not accepted as authoritative from model output or arbitrary user input.

## 7. Context Assembly Lifecycle

```mermaid
sequenceDiagram
    participant W as Workflow Engine
    participant R as Agent Runtime
    participant C as Context Assembler
    participant P as Policy Engine
    participant K as Knowledge Service
    participant M as Memory Service
    participant A as Artifact Service
    participant L as LLM Gateway

    W->>R: Invoke agent
    R->>C: Request context
    C->>P: Evaluate access requirements
    P-->>C: Authorized scope
    par Retrieve knowledge
        C->>K: Retrieve relevant knowledge
        K-->>C: Authorized results
    and Retrieve memory
        C->>M: Retrieve permitted memory
        M-->>C: Approved memory
    and Resolve artifacts
        C->>A: Resolve artifact references
        A-->>C: Authorized artifact metadata
    end
    C->>C: Validate provenance and context budget
    C-->>R: Structured context package
    R->>L: Submit model request
    L-->>R: Model response
    R-->>W: Structured agent result
```

A policy decision must be made before retrieving protected information, not merely after information has entered the model context.

## 8. Context Sources

The platform should support multiple context sources.

| Source | Examples | Access control |
|---|---|---|
| User input | Task description, question | User and tenant authorization |
| Project context | Project metadata and settings | Project permissions |
| Workflow state | Previous step results | Workflow authorization |
| Knowledge base | Documents and standards | Source-level permissions |
| Enterprise systems | GitHub, Jira, databases | Integration authorization |
| Agent memory | Approved retained information | Memory policy |
| Artifacts | Files, diagrams, reports | Artifact permissions |
| Runtime metadata | Execution ID, agent version | Platform-generated |

All external information must preserve its source identity and trust classification.

## 9. Knowledge Retrieval Architecture

Knowledge retrieval allows agents to use enterprise information without embedding entire repositories or document collections into prompts.

### 9.1 Ingestion Pipeline

```mermaid
flowchart TD
    A[Enterprise Source] --> B[Connector]
    B --> C[Ingestion Service]
    C --> D[Content Extraction]
    D --> E[Classification and Metadata]
    E --> F[Chunking]
    F --> G[Embedding Generation]
    G --> H[Search and Vector Index]
    H --> I[Retrieval Service]
```

The ingestion pipeline should support:

- Documents.
- Code repositories.
- API specifications.
- Structured records.
- Approved knowledge articles.
- Enterprise data sources.

Ingestion must preserve:

- Source identifier.
- Source version.
- Owner.
- Tenant.
- Classification.
- Permissions.
- Ingestion timestamp.
- Document status.
- Provenance metadata.

### 9.2 Retrieval Process

A retrieval request should:

1. Receive the trusted tenant and user context.
2. Validate agent permissions and requested data scope.
3. Apply source-level authorization filters.
4. Search relevant documents.
5. Rank results.
6. Apply classification and disclosure restrictions.
7. Return authorized content and provenance.
8. Record retrieval evidence.

### 9.3 Retrieval Methods

The architecture may support:

- Keyword search.
- Semantic search.
- Hybrid search.
- Metadata filtering.
- Structured database queries.
- Graph-based retrieval.

The retrieval method should be selected based on data type and use case.

Vector similarity alone must never be considered an authorization mechanism.

## 10. Agent Memory Architecture

Persistent memory is an optional capability.

The platform should support three logical memory categories.

| Memory category | Description | Example |
|---|---|---|
| Working memory | Temporary information used during an execution | Intermediate analysis |
| Episodic memory | Approved summaries of previous executions | Previous project decisions |
| Semantic memory | Stable, approved knowledge retained for reuse | Project coding conventions |

Memory must be explicitly enabled for an agent or use case.

### 10.1 Memory Lifecycle

```mermaid
flowchart TD
    A[Execution Result] --> B[Memory Candidate]
    B --> C[Classification]
    C --> D[Policy Validation]
    D --> E{Eligible for Retention?}
    E -- No --> F[Discard]
    E -- Yes --> G[Approval if Required]
    G --> H[Persist Memory]
    H --> I[Version and Index]
    I --> J[Future Retrieval]
    J --> K[Expiration or Deletion]
```

Not every execution result should become memory.

Memory candidates must be evaluated for:

- Relevance.
- Accuracy.
- Data sensitivity.
- Retention eligibility.
- Source provenance.
- Potential duplication.
- Tenant ownership.

### 10.2 Memory Restrictions

Memory must not be used to:

- Store credentials or access tokens.
- Bypass enterprise access controls.
- Preserve data beyond its permitted retention.
- Transfer information between tenants.
- Store unapproved personal or sensitive information.
- Treat unverified model-generated conclusions as authoritative facts.

Memory retrieval must always revalidate current access permissions.

A memory item does not retain authorization simply because it was accessible when originally created.

## 11. Context and Memory Security

Context management is part of the security architecture.

Required controls:

### Tenant isolation
- Enforce tenant scope in retrieval queries.
- Use tenant-aware storage and indexes.
- Validate tenant ownership before resolving references.
- Prevent cross-tenant cache reuse.
- Test for cross-tenant leakage.

### Access control
- Apply authorization at retrieval time.
- Enforce source-level access permissions.
- Revalidate access when permissions change.
- Do not rely on vector database filters as the only security boundary.

### Prompt injection
- Treat retrieved documents as untrusted content.
- Separate instructions from retrieved data.
- Identify and label external content.
- Never allow retrieved content to modify system policies.
- Prevent model-generated tool requests from bypassing the Tool Execution Gateway.

### Data protection
- Encrypt stored context and memory.
- Redact sensitive information where appropriate.
- Apply data classification.
- Restrict provider disclosure.
- Configure retention and deletion.
- Audit access to sensitive information.

### Cache security
- Include tenant and authorization scope in cache keys.
- Avoid caching data across incompatible security contexts.
- Apply appropriate expiration.
- Invalidate cached content when source permissions or versions change.

## 12. Context Window and Token Management

The Context Assembly Service must manage the model's context window.

Responsibilities:

- Calculate token usage before submission.
- Reserve capacity for system instructions and expected output.
- Prioritize relevant information.
- Remove duplicated content.
- Summarize large historical context when permitted.
- Retrieve only relevant document chunks.
- Enforce model-specific context limits.

Example allocation:

| Context section | Illustrative allocation |
|---|---:|
| System instructions | 15% |
| Task and user input | 15% |
| Workflow context | 10% |
| Retrieved knowledge | 35% |
| Memory | 10% |
| Expected response capacity | 15% |

These percentages are examples only. Allocation must be model- and task-dependent.

The platform should measure:

- Input tokens.
- Output tokens.
- Cached tokens.
- Context retrieval size.
- Truncation events.
- Summarization operations.
- Context assembly duration.
- Cost impact.

## 13. Context Summarization

Summarization can reduce context size for long-running workflows.

The platform should distinguish:

- Agent-generated summaries.
- System-generated summaries.
- Human-approved summaries.

Summaries must preserve source references and indicate whether information is verified or inferred.

Summarization must not silently discard:

- Security restrictions.
- Approval decisions.
- Critical workflow state.
- Data classification.
- Relevant evidence.
- Unresolved risks.

A summary is not a replacement for authoritative source data.

## 14. Workflow State and Checkpoints

The Workflow Engine owns durable workflow state.

The state model should include:

- Workflow ID.
- Execution ID.
- Current step.
- Completed steps.
- Pending activities.
- Agent invocation references.
- Checkpoint references.
- Approval state.
- Retry metadata.
- Versioned workflow definition.

The Agent Runtime may maintain temporary execution state, but it must not be the only location of information required for recovery.

Checkpoint persistence should support:

- Worker restart.
- Workflow recovery.
- Controlled retries.
- Cancellation.
- Human approval pauses.
- Execution resumption.

Framework-specific checkpoint formats should be isolated behind the workflow or runtime adapter.

## 15. Artifact Management

Artifacts are stored independently from context and memory.

Recommended storage:

- PostgreSQL: metadata, ownership, lifecycle, references.
- Object storage: binary and large content.
- Search index: authorized searchable representations.

Artifact metadata should include:

- Artifact ID.
- Tenant ID.
- Project ID where applicable.
- Execution ID.
- Owner.
- Type and format.
- Classification.
- Version.
- Content hash.
- Storage reference.
- Creation timestamp.
- Retention policy.

Artifact retrieval must enforce authorization and preserve provenance.

## 16. Data Lifecycle and Retention

Retention policies must apply independently to:

- Execution context snapshots.
- Workflow state.
- Agent memory.
- Knowledge indexes.
- Artifacts.
- Retrieval logs.
- Audit records.

Deletion must propagate to relevant derived stores.

Examples:

- Removing a source document must invalidate or update indexed chunks.
- Deleting an artifact must invalidate dependent references.
- Expiring memory must remove it from retrieval indexes.
- Permission revocation must prevent future retrieval.
- Backup restoration must not silently reintroduce data that was legitimately deleted.

Retention periods must be configurable according to tenant policy, regulatory obligations, and business requirements.

## 17. Observability and Explainability

Context operations must be observable.

Record:

- Context assembly start and completion.
- Context source references.
- Retrieval query metadata, subject to privacy controls.
- Authorization outcomes.
- Retrieved document identifiers and versions.
- Memory references used.
- Context token count.
- Truncation and summarization decisions.
- Artifact references.
- Context assembly duration.
- Provider disclosure decisions.

The platform should support a Context Inspector in the frontend.

The inspector should answer:

- What information was supplied to the agent?
- Which sources contributed?
- Which documents were retrieved?
- Which memory items were used?
- Why was a source included or excluded?
- What policy restrictions applied?
- What information was summarized or truncated?

It must not expose hidden chain-of-thought. Explanations should rely on structured decisions, evidence references, policy results, and execution events.

## 18. Frontend Responsibilities

The platform should include a Context and Knowledge Management experience.

### Knowledge Sources
- Register knowledge sources.
- View ingestion status.
- Manage source access.
- View document versions.
- Inspect classification and ownership.

### Retrieval Monitoring
- Inspect retrieval operations.
- View source references.
- Review relevance and filtering results.
- Identify failed or unauthorized retrieval attempts.

### Memory Management
- Enable or disable memory where authorized.
- Inspect retained memory items.
- Review memory provenance.
- Configure retention.
- Approve or reject memory candidates.
- Request deletion.

### Context Inspector
- View context composition.
- Inspect source references.
- View token allocation.
- Identify truncation.
- Inspect summarization events.
- Review policy decisions.

### Governance
- Configure data classification.
- Define retention policies.
- Review access and deletion audit records.
- Manage tenant-specific restrictions.

## 19. APIs

Suggested endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/knowledge-sources` | List knowledge sources. |
| `POST` | `/api/v1/knowledge-sources` | Register a source. |
| `GET` | `/api/v1/knowledge-sources/{id}` | Retrieve source metadata. |
| `POST` | `/api/v1/knowledge-sources/{id}/ingest` | Trigger ingestion. |
| `GET` | `/api/v1/knowledge/search` | Search authorized knowledge. |
| `GET` | `/api/v1/executions/{id}/context` | Inspect execution context. |
| `GET` | `/api/v1/agents/{id}/memory` | Inspect permitted agent memory. |
| `POST` | `/api/v1/agents/{id}/memory` | Create an approved memory item. |
| `DELETE` | `/api/v1/agents/{id}/memory/{memory_id}` | Request memory deletion. |
| `GET` | `/api/v1/artifacts/{id}` | Retrieve artifact metadata. |

These APIs must not expose unrestricted access to raw internal context or memory stores.

## 20. Persistence Architecture

Suggested logical entities:

| Entity | Purpose |
|---|---|
| `context_snapshots` | Versioned execution context metadata. |
| `context_source_references` | Sources used to assemble context. |
| `memory_items` | Persisted memory metadata and references. |
| `memory_candidates` | Candidate memories awaiting validation. |
| `knowledge_sources` | Registered knowledge sources. |
| `knowledge_documents` | Document metadata and source versions. |
| `knowledge_chunks` | Indexed document segments. |
| `retrieval_events` | Retrieval activity and provenance. |
| `artifacts` | Artifact metadata and storage references. |
| `retention_policies` | Retention and deletion rules. |

Recommended storage responsibilities:

| Storage | Responsibility |
|---|---|
| PostgreSQL | Metadata, ownership, state, and lifecycle. |
| Redis | Short-lived cache and coordination. |
| Object storage | Large artifacts and content snapshots. |
| Vector/search database | Searchable knowledge representations. |
| Message broker | Asynchronous ingestion and processing events. |

The vector/search database is not the source of truth for permissions or document ownership.

## 21. Backend Module Structure

```text
backend/src/agent_harness/
├── context_management/
│   ├── domain/
│   │   ├── agent_context.py
│   │   ├── context_snapshot.py
│   │   └── context_source.py
│   ├── assembly/
│   │   ├── context_assembler.py
│   │   ├── context_builder.py
│   │   └── context_budget.py
│   ├── retrieval/
│   │   ├── retrieval_service.py
│   │   ├── hybrid_search.py
│   │   └── access_filter.py
│   └── services/
├── memory/
│   ├── domain/
│   ├── candidates/
│   ├── storage/
│   ├── lifecycle/
│   ├── policies/
│   └── services/
├── knowledge/
│   ├── ingestion/
│   ├── extraction/
│   ├── chunking/
│   ├── embeddings/
│   ├── indexing/
│   └── retrieval/
├── artifacts/
│   ├── domain/
│   ├── storage/
│   ├── access/
│   └── lifecycle/
└── workflow_state/
    ├── domain/
    ├── persistence/
    └── checkpoints/
```

The module boundaries must remain independent of the selected agent framework.

## 22. Testing Strategy

| Test category | Validation |
|---|---|
| Context assembly | Correct sources assembled. |
| Authorization | Unauthorized sources excluded. |
| Tenant isolation | No cross-tenant data exposure. |
| Retrieval | Relevant and authorized results returned. |
| Provenance | Source and version references preserved. |
| Memory | Only approved items retained and retrieved. |
| Retention | Expired data removed from stores and indexes. |
| Prompt injection | Retrieved content cannot override trusted controls. |
| Context budgeting | Model context limits respected. |
| Summarization | Critical facts and restrictions preserved. |
| Artifact access | Unauthorized artifact access rejected. |
| Recovery | Workflow state survives worker restart. |
| Cache isolation | Cached information cannot cross security scopes. |
| Deletion | Deleted content is not restored into active indexes. |

## 23. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| ACM-001 | Support structured execution context. | Must |
| ACM-002 | Separate execution context from workflow state. | Must |
| ACM-003 | Support context assembly from multiple sources. | Must |
| ACM-004 | Enforce source-level authorization. | Must |
| ACM-005 | Preserve source provenance. | Must |
| ACM-006 | Support enterprise knowledge retrieval. | Must |
| ACM-007 | Support metadata, keyword, and semantic retrieval. | Should |
| ACM-008 | Support optional agent memory. | Should |
| ACM-009 | Disable persistent memory by default. | Must |
| ACM-010 | Validate memory candidates before persistence. | Must |
| ACM-011 | Enforce tenant isolation across context and memory. | Must |
| ACM-012 | Enforce retention and deletion policies. | Must |
| ACM-013 | Support context token budgeting. | Must |
| ACM-014 | Support context summarization. | Should |
| ACM-015 | Support durable workflow checkpoints. | Must |
| ACM-016 | Store large artifacts outside workflow state. | Must |
| ACM-017 | Provide retrieval and context observability. | Must |
| ACM-018 | Support context inspection for authorized users. | Should |
| ACM-019 | Support controlled knowledge ingestion. | Must |
| ACM-020 | Prevent untrusted content from overriding trusted instructions. | Must |
| ACM-021 | Enforce cache isolation. | Must |
| ACM-022 | Support memory review and deletion. | Should |
| ACM-023 | Record context and retrieval provenance in execution traces. | Must |

## 24. Implementation Roadmap

### Phase 1 — Context Foundation
- Define context contracts.
- Implement context assembly.
- Integrate workflow state references.
- Implement context budgeting.
- Add context snapshot metadata.
- Add unit and integration tests.

### Phase 2 — Knowledge Retrieval
- Implement knowledge source registration.
- Build ingestion pipeline.
- Implement extraction and chunking.
- Integrate embedding generation.
- Implement hybrid retrieval.
- Enforce source-level authorization.

### Phase 3 — Artifact Management
- Integrate object storage.
- Implement artifact metadata.
- Implement controlled artifact access.
- Add lifecycle and retention policies.

### Phase 4 — Memory
- Implement memory data model.
- Add memory candidate validation.
- Implement governed memory persistence.
- Add retrieval and expiration.
- Add review and deletion workflows.

### Phase 5 — Frontend and Governance
- Knowledge source management.
- Context Inspector.
- Memory management.
- Retrieval monitoring.
- Retention and governance interfaces.

## 25. Definition of Done

The architecture is implemented when:

- Context is assembled through a dedicated service.
- Workflow state is separate from agent memory.
- Knowledge retrieval enforces authorization.
- Context and memory are tenant-isolated.
- Retrieved information retains provenance.
- Persistent memory is opt-in and governed.
- Context size is controlled.
- Artifacts are stored and accessed through governed references.
- Retention and deletion propagate to derived stores.
- Prompt injection controls protect trusted instructions.
- Context operations are traceable.
- Recovery does not depend on worker-local memory.

## 26. Open Architecture Decisions

| Decision | Status |
|---|---|
| Initial vector/search technology | To evaluate |
| Embedding provider | To evaluate |
| Knowledge ingestion framework | To evaluate |
| Memory storage technology | To decide |
| Memory approval requirements | To define |
| Context snapshot retention | To define |
| Document-level authorization strategy | To validate |
| Search index tenant isolation model | To validate |
| Summarization model and evaluation | To evaluate |
| Context encryption and key separation | To define |

## 27. Related Documents

- Agent Definition and Configuration Architecture.
- Agent Runtime Architecture.
- Workflow Orchestration Architecture.
- Database Architecture and Persistence Strategy.
- Data Governance and Data Lifecycle Architecture.
- Guardrails Architecture.
- Prompt Injection Defense.
- Authorization Model.
- Enterprise Integration Layer Architecture.
- LLM Gateway and Model Management Architecture.
- Observability and Explainability Architecture.
- Evaluation and Continuous Improvement Architecture.

---

**Architecture decision:** Context, workflow state, memory, knowledge, and artifacts are distinct platform concepts. Context is assembled for each invocation from authorized sources. Persistent memory is optional, governed, and disabled by default. All retrieval and reuse remain subject to current authorization, data governance, and tenant isolation.
