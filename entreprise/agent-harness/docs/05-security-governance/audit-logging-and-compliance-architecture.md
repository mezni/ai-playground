# Audit Logging & Compliance Architecture

**Document ID:** DOC-35  
**File:** `docs/05-security-governance/audit-logging-and-compliance-architecture.md`  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Security & Governance Architecture

---

## 1. Purpose

This document defines the audit logging and compliance architecture for the Agent Harness platform.

The platform performs operations involving human users, autonomous agents, workflows, LLM providers, enterprise integrations and sensitive business information.

It must provide reliable evidence of:

- Who initiated an operation.
- Which identity executed it.
- Which resource was accessed or modified.
- What action was attempted.
- Which permissions and policies were evaluated.
- Whether human approval was required and obtained.
- What operation was actually performed.
- Whether the operation succeeded or failed.
- When the operation occurred.
- Which execution and workflow it belonged to.

The objective is to make platform operations traceable, reviewable and suitable for security investigations, operational governance and compliance evidence collection.

## 2. Scope

This architecture covers:

1. Human user activities.
2. Agent lifecycle and execution activities.
3. Workflow orchestration.
4. LLM requests and responses.
5. Tool execution.
6. Enterprise integration operations.
7. Authentication and authorization events.
8. Guardrail and policy decisions.
9. Human approvals and rejections.
10. Configuration and administrative changes.
11. Evaluation and candidate promotion.
12. Cost and usage events.
13. Data access, export and deletion.
14. Security incidents and operational events.
15. Compliance evidence and SIEM integration.

## 3. Audit Architecture Principles

### 3.1 Accountability

Every security-sensitive operation must be attributable to an authenticated human, agent, workload or connector identity.

An agent action must retain the identity of the human or authorized process that initiated the work, where applicable.

### 3.2 Complete execution traceability

An execution must be traceable across:

- API request.
- Workflow execution.
- Agent invocation.
- LLM call.
- Tool call.
- Enterprise integration.
- Approval.
- Result and artifact generation.

All related events must share correlation identifiers.

### 3.3 Tamper evidence

Audit records must be protected against unauthorized modification and deletion.

Use append-only storage or equivalent controls, restricted administrative access, integrity verification and independent retention mechanisms.

Do not assume that a database table is immutable simply because application code does not expose update operations.

### 3.4 Separation of concerns

Audit records must be logically separated from:

- Application logs.
- Distributed traces.
- Business artifacts.
- Agent memory.
- Evaluation datasets.
- Financial usage records.

These systems may reference one another, but they have different security and retention requirements.

### 3.5 Data minimization

Audit events should contain sufficient evidence to establish what happened without unnecessarily storing sensitive business content.

Prefer resource references, metadata, hashes and structured decision records over complete prompts, responses or documents.

### 3.6 Independent verification

The platform must support periodic verification of audit completeness, integrity, retention and access controls.

## 4. Audit Architecture

### 4.1 Logical architecture

```mermaid
flowchart TB
    subgraph SOURCES["Audit Event Sources"]
        API["API Gateway"]
        IAM["IAM and Authorization"]
        RUNTIME["Agent Runtime"]
        WORKFLOW["Workflow Engine"]
        TOOL["Tool Execution Gateway"]
        INTEGRATION["Integration Layer"]
        POLICY["Guardrails and Policy Engine"]
        APPROVAL["Human Approval"]
        FINOPS["FinOps"]
        ADMIN["Administration"]
    end

    SOURCES --> COLLECTOR["Audit Event Collector"]

    COLLECTOR --> VALIDATOR["Schema Validation and Enrichment"]
    VALIDATOR --> REDACT["Sensitive Data Filtering"]
    REDACT --> BUS["Durable Audit Event Pipeline"]

    BUS --> STORE["Append-only Audit Store"]
    BUS --> SIEM["Enterprise SIEM"]
    BUS --> ALERT["Security Alerting"]

    STORE --> QUERY["Audit Query API"]
    STORE --> EVIDENCE["Compliance Evidence Service"]

    QUERY --> UI["Audit and Compliance Console"]
    EVIDENCE --> UI

    STORE --> VERIFY["Integrity Verification"]
    VERIFY --> ALERT
```

### 4.2 Architectural components

| Component | Responsibility |
|---|---|
| Audit Event Sources | Generate events from platform operations |
| Audit Event Collector | Receive and normalize audit events |
| Schema Validator | Validate required fields and event structure |
| Enrichment Service | Add trusted identity and execution context |
| Redaction Service | Remove prohibited sensitive content |
| Durable Event Pipeline | Buffer and reliably transport events |
| Audit Store | Preserve audit records |
| Audit Query API | Provide authorized search and retrieval |
| Evidence Service | Assemble compliance evidence |
| Integrity Verification | Detect unauthorized modification |
| SIEM Integration | Forward security-relevant events |
| Audit Console | Present audit records to authorized users |

The audit pipeline must not become a synchronous dependency for every non-critical application operation.

However, privileged and high-risk operations must not proceed if required audit evidence cannot be durably recorded.

## 5. Audit Event Model

### 5.1 Standard event structure

Every audit event must use a consistent schema.

Recommended structure:

```json
{
  "event_id": "uuid",
  "event_type": "tool.execution.completed",
  "event_version": "1.0",
  "occurred_at": "2026-12-19T12:00:00Z",
  "recorded_at": "2026-12-19T12:00:01Z",
  "tenant_id": "tenant-123",
  "actor": {
    "type": "agent",
    "id": "agent-456",
    "initiated_by": "user-789"
  },
  "action": {
    "name": "repository.read",
    "category": "tool_execution"
  },
  "resource": {
    "type": "repository",
    "id": "repository-001"
  },
  "execution": {
    "execution_id": "execution-001",
    "workflow_id": "workflow-001",
    "agent_invocation_id": "invocation-001"
  },
  "authorization": {
    "decision": "permit",
    "policy_version": "policy-12"
  },
  "outcome": {
    "status": "success",
    "reason_code": null
  },
  "correlation": {
    "trace_id": "trace-001",
    "span_id": "span-001",
    "correlation_id": "correlation-001"
  },
  "metadata": {
    "source": "tool_execution_gateway"
  }
}
```

This is an illustrative schema. Production identifiers, timestamps and nested contracts must be standardized.

### 5.2 Required fields

| Field | Description |
|---|---|
| event_id | Unique event identifier |
| event_type | Type of activity |
| event_version | Event schema version |
| occurred_at | Time the activity occurred |
| recorded_at | Time the event was durably recorded |
| tenant_id | Trusted tenant context |
| actor | Identity responsible for the activity |
| action | Operation performed or attempted |
| resource | Affected resource |
| outcome | Result of the operation |
| correlation | Related execution and tracing identifiers |

### 5.3 Actor identity

The actor model must distinguish:

- Human user.
- Agent identity.
- Workload identity.
- Connector identity.
- System or platform process.

For delegated operations, retain both:

1. The initiating human or authorized principal.
2. The identity that actually executed the operation.

Do not attribute all agent actions directly to a human as if the human personally performed them.

### 5.4 Event timestamps

Use UTC timestamps.

Preserve both event occurrence time and durable recording time to identify:

- Delayed delivery.
- Clock synchronization issues.
- Event replay.
- Processing delays.
- Out-of-order event arrival.

Event ordering should be determined using execution relationships and sequence metadata where necessary, not timestamps alone.

## 6. Audit Event Categories

### 6.1 Authentication events

Examples:

- Successful login.
- Failed login.
- Logout.
- Token validation failure.
- Session expiration.
- Session revocation.
- MFA challenge result.
- Service authentication failure.

### 6.2 Authorization events

Examples:

- Permission granted.
- Permission denied.
- Role assignment.
- Role removal.
- Policy evaluation.
- Privileged access.
- Cross-tenant access attempt.
- Delegation created or revoked.

Record the relevant policy identifier and version.

### 6.3 Agent management events

Examples:

- Agent created.
- Agent modified.
- Agent version published.
- Agent enabled or disabled.
- Agent permissions changed.
- Agent definition rejected.
- Agent retired.

Capture the previous and new version references or hashes where appropriate.

### 6.4 Execution events

Examples:

- Execution submitted.
- Execution accepted.
- Execution started.
- Execution paused.
- Execution resumed.
- Execution cancelled.
- Execution completed.
- Execution failed.
- Execution retried.

### 6.5 Tool execution events

Examples:

- Tool call requested.
- Tool arguments validated.
- Authorization evaluated.
- Policy denied.
- Human approval requested.
- Human approval granted.
- Tool operation executed.
- Tool operation failed.
- Tool result returned.

For high-risk operations, capture the approved operation details and the actual operation details so they can be compared.

### 6.6 LLM interaction events

Capture:

- Provider.
- Model.
- Model version, where available.
- Prompt template identifier and version.
- Execution and invocation identifiers.
- Token usage.
- Duration.
- Request status.
- Error category.
- Policy decision.

Do not store hidden chain-of-thought or unrestricted raw prompt content in audit records.

### 6.7 Workflow events

Examples:

- Workflow created.
- Workflow version selected.
- Workflow started.
- Agent delegated.
- Workflow transitioned.
- Approval requested.
- Approval rejected.
- Workflow completed.
- Workflow cancelled.

### 6.8 Governance events

Examples:

- Guardrail violation.
- Policy changed.
- Policy activated.
- Policy deactivated.
- Emergency revocation.
- Execution limit reached.
- Restricted operation attempted.

### 6.9 Administration events

Examples:

- User created or disabled.
- Role changed.
- Integration configured.
- Connector credential rotated.
- Tenant settings changed.
- Retention policy modified.
- Audit access granted.
- Export generated.

### 6.10 Data governance events

Examples:

- Sensitive artifact accessed.
- Data exported.
- Data classification changed.
- Retention policy applied.
- Deletion requested.
- Deletion completed.
- Legal hold created or released.

## 7. Audit Event Lifecycle

### 7.1 Event generation

Audit events should be generated at the point where the relevant operation occurs.

Examples:

- Authentication middleware generates authentication events.
- Authorization service generates authorization decisions.
- Tool Execution Gateway records tool execution events.
- Approval service records approval decisions.
- Administration services record configuration changes.

A centralized collector must normalize these events without becoming the sole source of operational truth.

### 7.2 Event validation

The collector must validate:

- Required fields.
- Event schema version.
- Trusted identity context.
- Tenant association.
- Timestamp format.
- Event type.
- Payload size.
- Allowed metadata fields.

The collector must not trust actor or tenant identity merely because an untrusted client supplied those values.

### 7.3 Event enrichment

Where appropriate, add:

- Tenant identifier.
- Execution identifier.
- Trace identifier.
- Authenticated principal.
- Service identity.
- Policy version.
- Source component.
- Environment.
- Resource classification.

### 7.4 Redaction

Before persistence or external forwarding:

- Remove access tokens.
- Remove API keys.
- Remove passwords.
- Remove private keys.
- Redact unnecessary personal information.
- Exclude raw prompts and responses unless explicitly permitted.
- Exclude sensitive tool payloads unless an approved evidence requirement exists.

Redaction rules must be tested. A redaction failure must not silently expose sensitive information.

### 7.5 Persistence

Events must be persisted using an architecture that provides durable delivery and controlled retention.

Recommended initial implementation:

- Transactional outbox for critical business operations.
- Durable broker or event pipeline.
- Dedicated audit writer.
- Append-only audit storage.
- Independent backup and integrity verification.

The transactional outbox pattern helps prevent a situation where a business operation succeeds but its corresponding audit event is lost because the application crashes before publishing it.

## 8. Critical Operation Audit Guarantees

Not all audit events have the same delivery requirements.

Define event criticality.

| Event class | Example | Expected behavior |
|---|---|---|
| Critical | Privileged configuration change | Must be durably recorded before confirmation |
| Critical | Sensitive enterprise write | Must have required audit evidence before execution |
| Critical | Approval or rejection | Durable record required before advancing workflow |
| High | Authorization denial | Reliable delivery and retry |
| High | Agent definition publication | Durable record required |
| Standard | Routine execution lifecycle event | Durable asynchronous delivery |
| Operational | Debug diagnostics | Managed through normal telemetry policies |

For high-risk actions, failure to persist required audit evidence must prevent the operation from proceeding.

For standard events, use durable buffering and retries.

Never silently discard security-critical events.

## 9. Audit Storage Architecture

### 9.1 Storage requirements

The audit store must support:

- Append-oriented writes.
- Tenant-aware access.
- Restricted administrative access.
- Retention policies.
- Efficient time and resource searches.
- Event schema evolution.
- Backup and recovery.
- Integrity verification.
- Export of authorized evidence.

### 9.2 Integrity protection

Use a combination of:

- Append-only storage controls.
- Restricted write permissions.
- Separate audit writer identity.
- Storage-level immutability or retention lock where available.
- Cryptographic integrity checks.
- Periodic verification.
- Independent backup.
- Administrative access audit.

A hash-chain design may be used for stronger tamper evidence.

Example conceptual model:

```text
event_hash = SHA256(
    canonical_event_payload + previous_event_hash
)
```

For scalable distributed systems, a single global hash chain may create a serialization bottleneck. Prefer independently verifiable partitions or time-based segments with signed checkpoints.

Cryptographic integrity verification can reveal modifications, but it does not guarantee that an event was truthful when originally generated. Trusted event sources and enforcement controls remain necessary.

### 9.3 Separation of duties

The same identity should not have unrestricted authority to:

- Generate privileged operations.
- Modify audit records.
- Delete audit evidence.
- Disable integrity controls.
- Approve its own privileged access.

Audit administration must be separated from normal platform administration where justified by risk.

## 10. Audit Access and Authorization

Audit records may contain sensitive business and security information.

Access must be controlled through the platform authorization model.

Recommended permissions:

| Permission | Description |
|---|---|
| audit.read.own | Read authorized records related to own activities |
| audit.read.tenant | Read permitted tenant audit records |
| audit.read.security | Read security-related events |
| audit.export | Export authorized audit records |
| audit.integrity.verify | Run integrity verification |
| audit.retention.manage | Manage audit retention policies |
| audit.admin | Manage audit configuration |

Requirements:

- Tenant administrators must not automatically access other tenants' records.
- Security investigators may receive broader access under approved procedures.
- Raw sensitive payload access must be separately authorized.
- Audit exports must be recorded as audit events.
- Privileged audit access must itself be audited.
- Cross-tenant investigations must require explicit authorization and documented justification.

## 11. Audit Search and Investigation

The platform must provide search and investigation capabilities.

Search dimensions should include:

- Time range.
- Tenant.
- Actor.
- Actor type.
- Action.
- Resource.
- Execution ID.
- Workflow ID.
- Trace ID.
- Event category.
- Outcome.
- Policy decision.
- Severity.

### 11.1 Execution investigation

An investigator should be able to reconstruct an execution:

1. Identify the initiating user.
2. Retrieve the execution record.
3. Identify the agent and workflow versions.
4. Review agent invocations.
5. Review LLM interaction metadata.
6. Review tool calls and authorization decisions.
7. Review approval events.
8. Identify external system operations.
9. Verify the final outcome.
10. Access related traces and artifacts where authorized.

### 11.2 Security investigation

The platform should support investigations such as:

- Was a user attempting unauthorized access?
- Did an agent attempt a prohibited operation?
- Which policy denied the operation?
- Was an approval granted?
- Was the approved operation the operation actually executed?
- Did an integration perform a write operation?
- Was sensitive data exported?
- Did an administrator modify a security policy?
- Were audit events missing or delayed?

## 12. Compliance Evidence Management

Audit records are a source of compliance evidence, but the presence of audit logs alone does not establish compliance.

The platform should provide a controlled evidence management capability.

### 12.1 Evidence categories

Examples:

| Control area | Evidence |
|---|---|
| Identity and access | Authentication events, role changes, access reviews |
| Change management | Agent and policy version history |
| Data protection | Classification, access, export and deletion records |
| Execution governance | Tool authorization and approval records |
| Security monitoring | Security events and alert history |
| Vulnerability management | Scan results and remediation records |
| Incident management | Incident timeline and response evidence |
| Backup and recovery | Backup verification and recovery tests |
| Evaluation governance | Evaluation results and release approvals |
| Cost governance | Usage, budget and quota enforcement records |

### 12.2 Evidence package

A compliance evidence package should include:

- Evidence identifier.
- Control identifier.
- Evidence type.
- Source system.
- Relevant time period.
- Collection timestamp.
- Owner.
- Integrity reference.
- Access classification.
- Related audit event identifiers.
- Reviewer and approval status, where applicable.

Example:

```yaml
evidence:
  id: EVID-001
  control_id: ACCESS-001
  type: access_review
  source: audit_store
  period:
    from: "2026-10-01"
    to: "2026-12-31"
  classification: confidential
  integrity:
    algorithm: sha256
    verification_required: true
  status: collected
```

This is an illustrative metadata structure, not a certification claim.

### 12.3 Evidence generation

The platform should support:

- Evidence collection.
- Evidence linking.
- Evidence export.
- Evidence integrity verification.
- Evidence review.
- Evidence approval.
- Evidence expiration.
- Evidence history.

Evidence packages must not contain unnecessary personal or confidential information.

## 13. SIEM and Enterprise Security Integration

The platform should integrate with enterprise security monitoring systems.

Examples include:

- Microsoft Sentinel.
- Splunk.
- IBM QRadar.
- Elastic Security.
- Other approved SIEM platforms.

### 13.1 Integration architecture

```mermaid id="plf65e"
flowchart LR
    APP["Agent Harness"]
    COLLECTOR["Audit Collector"]
    FILTER["Security Event Filter"]
    NORMALIZE["Event Normalizer"]
    PIPELINE["Durable Event Pipeline"]
    SIEM["Enterprise SIEM"]
    SOC["Security Operations Center"]

    APP --> COLLECTOR
    COLLECTOR --> FILTER
    FILTER --> NORMALIZE
    NORMALIZE --> PIPELINE
    PIPELINE --> SIEM
    SIEM --> SOC
```

### 13.2 SIEM event categories

Prioritize forwarding:

- Authentication failures.
- Privileged access.
- Authorization denials.
- Cross-tenant access attempts.
- Guardrail violations.
- Prompt injection detections.
- Suspicious tool activity.
- Policy changes.
- Credential access and rotation events.
- Sensitive data exports.
- Audit integrity failures.
- Unusual execution patterns.

### 13.3 Event normalization

Use a documented event schema and map fields to the enterprise SIEM's supported format.

Where appropriate, evaluate formats such as:

- Open Cybersecurity Schema Framework (OCSF).
- Common Event Format (CEF).
- Vendor-specific structured formats.

The internal audit event contract should remain platform-owned and independent of any one SIEM vendor.

### 13.4 Delivery reliability

- Use durable buffering.
- Retry transient delivery failures.
- Apply backpressure.
- Monitor delivery lag.
- Detect event loss.
- Use dead-letter handling for invalid or repeatedly failing events.
- Support replay where safe.
- Deduplicate by event ID.

The SIEM must not be the only copy of the platform's audit evidence.

## 14. Retention and Data Protection

Audit data may contain sensitive information and must follow the data protection architecture.

### 14.1 Retention policies

Define retention independently for:

- Authentication events.
- Authorization events.
- Administrative events.
- Execution events.
- Tool execution events.
- Security incidents.
- Compliance evidence.
- Audit integrity checkpoints.

Retention periods must be established based on customer contracts, applicable laws, security requirements and business needs.

### 14.2 Deletion

Audit deletion must be controlled and auditable.

Requirements:

- Apply approved retention policies.
- Support legal holds.
- Prevent unauthorized deletion.
- Preserve required integrity evidence.
- Record deletion actions.
- Respect backup expiration policies.
- Document exceptions.

Some audit records may be subject to legal retention obligations. They must not be deleted solely because a related business resource has been removed.

### 14.3 Privacy and minimization

- Do not store complete prompts by default.
- Do not store raw credentials.
- Do not duplicate full business artifacts in audit records.
- Use references to protected artifacts.
- Apply role-based access to sensitive event fields.
- Apply redaction before external SIEM forwarding.

## 15. Audit and Observability Integration

Audit records, logs and traces should be correlated but independently governed.

| Capability | Primary question | Data |
|---|---|---|
| Audit | Who did what, and under whose authority? | Actors, actions, resources, decisions, outcomes |
| Tracing | How did execution progress? | Spans, timing, dependencies |
| Logging | What happened inside a component? | Diagnostic messages and errors |
| Metrics | How is the platform performing? | Counters, gauges, histograms |
| FinOps | What resources and costs were consumed? | Usage and financial attribution |

### 15.1 Correlation identifiers

Use common identifiers across systems:

- Tenant ID.
- User or actor ID.
- Execution ID.
- Workflow ID.
- Agent invocation ID.
- Tool call ID.
- Trace ID.
- Correlation ID.

These identifiers allow an investigator to navigate between audit records, traces and operational logs without merging their storage or security models.

### 15.2 Explainability evidence

For agent decisions, retain structured evidence such as:

- Selected action.
- Decision category.
- Reason code.
- Evidence references.
- Policy evaluation.
- Tool selection.
- Result.

Do not expose hidden chain-of-thought as a compliance or audit artifact.

## 16. Audit Failure Handling

Audit failures must be handled according to operation risk.

### 16.1 Critical audit failure

For sensitive operations, if the platform cannot durably record required audit evidence:

- Do not proceed with the operation.
- Return a controlled error.
- Record the failure through an independent monitoring path where available.
- Alert security operations.
- Preserve the request for investigation without executing it.

Examples include:

- Privileged configuration changes.
- Sensitive enterprise writes.
- Approval decisions.
- Permission changes.
- Credential rotation.

### 16.2 Non-critical audit failure

For standard execution events:

- Buffer events durably.
- Retry delivery.
- Monitor queue depth and event age.
- Alert on prolonged delivery failure.
- Use a dead-letter queue for invalid events.
- Prevent silent event loss.

### 16.3 Recovery

Recovery procedures must define:

- How pending events are replayed.
- How duplicate events are identified.
- How missing event sequences are detected.
- How audit integrity is revalidated.
- How security stakeholders are notified.

## 17. Monitoring and Metrics

Monitor the audit subsystem independently.

Recommended metrics:

| Metric | Purpose |
|---|---|
| audit_events_generated_total | Event generation volume |
| audit_events_persisted_total | Successfully persisted events |
| audit_event_delivery_lag_seconds | Delivery delay |
| audit_event_failures_total | Event processing failures |
| audit_queue_depth | Pending event volume |
| audit_dead_letter_total | Events requiring investigation |
| audit_integrity_failures_total | Integrity verification failures |
| audit_export_total | Audit export activity |
| audit_access_denied_total | Unauthorized audit access attempts |
| audit_retention_backlog | Expired records awaiting processing |

Alert on:

- Critical event persistence failure.
- Unexpected drop in event generation.
- Sustained delivery lag.
- Audit integrity failure.
- Unusual audit exports.
- Unauthorized audit access.
- Unexpected retention or deletion activity.

## 18. Recommended Backend Structure

```text
backend/src/agent_harness/
└── audit/
    ├── domain/
    │   ├── audit_event.py
    │   ├── audit_actor.py
    │   ├── audit_resource.py
    │   └── audit_event_type.py
    ├── collection/
    │   ├── audit_collector.py
    │   ├── event_validator.py
    │   └── event_enricher.py
    ├── processing/
    │   ├── redaction_service.py
    │   ├── event_normalizer.py
    │   └── event_processor.py
    ├── persistence/
    │   ├── audit_repository.py
    │   ├── audit_writer.py
    │   └── outbox_publisher.py
    ├── integrity/
    │   ├── integrity_service.py
    │   ├── hash_chain.py
    │   └── verification_service.py
    ├── search/
    │   ├── audit_query_service.py
    │   └── audit_filters.py
    ├── retention/
    │   ├── retention_policy.py
    │   └── retention_service.py
    ├── evidence/
    │   ├── evidence_collector.py
    │   ├── evidence_package.py
    │   └── evidence_verifier.py
    └── integrations/
        ├── siem_adapter.py
        └── event_exporter.py
```

This is a logical package structure. The initial implementation should remain modular and avoid introducing unnecessary microservices.

## 19. Frontend Capabilities

Create an **Audit & Compliance** section in the administration interface.

### 19.1 Audit Explorer

- Search and filter events.
- View event details.
- Filter by actor and action.
- Filter by tenant and resource.
- Navigate by execution and trace IDs.
- View authorization decisions.
- View approval history.

### 19.2 Security Activity

- Authentication failures.
- Suspicious activity.
- Guardrail violations.
- Privileged operations.
- Policy modifications.
- Audit integrity alerts.

### 19.3 Compliance Evidence

- Evidence inventory.
- Control mapping.
- Evidence collection status.
- Evidence verification.
- Evidence export.
- Review and approval history.

### 19.4 Audit Administration

- Retention policy configuration.
- SIEM integration status.
- Audit pipeline health.
- Integrity verification status.
- Access and export permissions.

All frontend operations must be protected by server-side authorization.

## 20. Audit and Compliance Requirements

| ID | Requirement | Priority |
|---|---|---|
| AUD-001 | All security-sensitive operations must generate audit events. | Must |
| AUD-002 | Audit events must include actor, action, resource, timestamp and outcome. | Must |
| AUD-003 | Agent actions must retain initiating identity where applicable. | Must |
| AUD-004 | Events must include execution and correlation identifiers where applicable. | Must |
| AUD-005 | Audit events must use a versioned schema. | Must |
| AUD-006 | Audit events must be validated and enriched using trusted context. | Must |
| AUD-007 | Sensitive information must be redacted before persistence or external forwarding. | Must |
| AUD-008 | Critical operations must have durable audit evidence. | Must |
| AUD-009 | Audit records must be protected against unauthorized modification and deletion. | Must |
| AUD-010 | Audit integrity verification must be supported. | Must |
| AUD-011 | Audit access must be authorized and tenant-scoped. | Must |
| AUD-012 | Audit exports must be recorded. | Must |
| AUD-013 | Audit retention policies must be configurable. | Must |
| AUD-014 | Legal holds must be supported. | Must |
| AUD-015 | Audit search must support execution and resource investigation. | Must |
| AUD-016 | SIEM integration must support reliable event delivery. | Should |
| AUD-017 | Audit pipeline failures must be monitored and alerted. | Must |
| AUD-018 | Compliance evidence must be traceable to its source. | Must |
| AUD-019 | Audit events must be correlated with traces and operational logs. | Must |
| AUD-020 | Audit records must not expose hidden chain-of-thought or unrestricted sensitive content. | Must |
| AUD-021 | Audit administration must support separation of duties. | Must |
| AUD-022 | Duplicate and delayed event delivery must be handled safely. | Must |
| AUD-023 | Audit recovery and replay procedures must be documented and tested. | Must |
| AUD-024 | Compliance evidence generation must be auditable. | Must |

## 21. Implementation Roadmap

### Phase 1 — Audit foundation

- Define the audit event schema.
- Define event categories.
- Implement audit interfaces.
- Implement event generation for critical operations.
- Add correlation identifiers.
- Establish audit storage.
- Implement access controls.

### Phase 2 — Reliable event processing

- Implement transactional outbox for critical operations.
- Add durable event delivery.
- Add event validation and enrichment.
- Implement redaction.
- Add retry and dead-letter handling.
- Implement audit pipeline monitoring.

### Phase 3 — Integrity and investigation

- Implement append-oriented persistence.
- Restrict administrative access.
- Add integrity verification.
- Implement audit search.
- Link events to traces and execution history.
- Add privileged access auditing.

### Phase 4 — Compliance and SIEM

- Implement evidence collection.
- Add control-to-evidence mapping.
- Integrate an enterprise SIEM.
- Implement evidence export.
- Add retention and legal hold management.

### Phase 5 — Continuous assurance

- Test audit completeness.
- Test tamper detection.
- Test access isolation.
- Test recovery and replay.
- Review retention policies.
- Perform periodic evidence reviews.

## 22. Definition of Done

The audit architecture is considered implemented when:

- Critical operations generate standardized audit events.
- Events identify actors, resources, actions and outcomes.
- Agent actions preserve execution attribution.
- Audit records are stored independently from normal application logs.
- Critical audit evidence is durably persisted.
- Sensitive data is redacted.
- Audit access is authorized and tenant-scoped.
- Integrity verification is operational.
- Audit search supports investigations.
- Retention and legal hold policies are enforced.
- SIEM integration is available where required.
- Compliance evidence can be linked to source records.
- Audit failures trigger appropriate alerts.
- Recovery and integrity verification have been tested.

## 23. Open Decisions

The following decisions require confirmation:

1. Audit storage technology.
2. Required immutability and retention-lock capabilities.
3. Whether cryptographic hash chaining is required.
4. Audit retention periods by event category.
5. SIEM platform and event format.
6. Critical-event persistence strategy.
7. Compliance frameworks and customer evidence requirements.
8. Cross-tenant investigation authorization.
9. Audit export formats.
10. Legal hold and deletion approval process.
11. Audit pipeline availability and recovery targets.
12. Whether audit storage must be deployed separately from operational databases.

## 24. Final Architecture Recommendation

Audit logging must be a first-class platform capability, not an optional extension of application logging.

The platform should implement a standardized audit event contract, generate events at trusted enforcement boundaries, persist critical evidence reliably, protect records against tampering, and provide controlled investigation and evidence collection capabilities.

The most important implementation priorities are:

1. Define a common audit event schema.
2. Instrument authentication, authorization, policy enforcement and tool execution.
3. Guarantee durable audit evidence for privileged operations.
4. Protect audit records through independent access and integrity controls.
5. Correlate audit events with execution traces.
6. Establish retention, investigation and compliance evidence workflows.

The result should be a platform where every important agent action can be reconstructed and independently reviewed without exposing unnecessary sensitive information.
