# INT-018 — Enterprise Integration Incident Management, Security Response, Threat Detection & Forensics

## 1. Purpose

This document defines the incident management and security response architecture for the Enterprise Integration Layer.

The platform connects AI agents and workflows to enterprise systems, data platforms, cloud services, APIs, and external providers. These integrations introduce security and operational risks that require structured detection, investigation, containment, and recovery capabilities.

The objectives are to:

- Detect abnormal integration activity.
- Identify compromised connectors, credentials, runtimes, or identities.
- Detect unauthorized operations and suspicious behavior.
- Contain incidents without unnecessarily disrupting unaffected tenants.
- Preserve investigation evidence.
- Recover integrations safely.
- Maintain auditability throughout incident response.
- Identify root causes and prevent recurrence.
- Integrate security response with platform governance.

Incident management must cover both conventional infrastructure incidents and risks introduced by autonomous or semi-autonomous agent execution.

## 2. Scope

This document covers:

1. Integration security incidents.
2. Connector compromise.
3. Credential compromise.
4. Unauthorized tool execution.
5. Tenant isolation violations.
6. Runtime compromise.
7. MCP security incidents.
8. Provider and third-party incidents.
9. Data leakage.
10. Abnormal execution behavior.
11. Operational failures.
12. Threat detection and alerting.
13. Incident classification and escalation.
14. Containment and recovery.
15. Forensic evidence management.
16. Post-incident reviews.

This document complements:

- INT-008 — Observability, Audit and Operational Monitoring.
- INT-010 — Multi-Tenancy, HA and DR.
- INT-011 — Governance and Lifecycle Management.
- INT-013 — API Security and Zero-Trust Enforcement.
- INT-014 — Connector Runtime and Isolation.
- INT-015 — Testing and Certification.
- INT-016 — Release Management.
- INT-017 — Configuration and Secrets Governance.

## 3. Incident Management Principles

### 3.1 Assume compromise is possible

The platform must assume that an identity, connector, dependency, runtime, provider, or integration component may eventually be compromised.

### 3.2 Contain first, investigate in parallel

For high-impact incidents, immediate containment takes priority over complete root-cause analysis.

### 3.3 Preserve evidence

Incident response must preserve relevant evidence without unnecessarily exposing sensitive customer information.

### 3.4 Minimize blast radius

Containment should target the smallest safe scope:

- Credential.
- Connector.
- Runtime instance.
- Tenant.
- Provider.
- Environment.
- Platform-wide capability.

### 3.5 Maintain tenant isolation

Incident response must not create additional cross-tenant exposure.

### 3.6 Security overrides availability when necessary

When there is credible evidence of credential compromise, unauthorized access, or tenant isolation failure, affected operations must be suspended even if this reduces availability.

### 3.7 Human accountability

Automated detection and containment may perform predefined actions, but high-impact incident decisions must remain accountable to authorized human responders.

### 3.8 Evidence-driven recovery

A component must not return to production simply because it appears operational. Recovery must verify integrity, authorization, configuration, and security posture.

## 4. Incident Domains

The platform must classify incidents according to affected domains.

| Domain | Example incidents |
|---|---|
| Identity | Compromised workload identity |
| Authorization | Unauthorized operation execution |
| Credentials | Leaked or stolen API token |
| Connector | Malicious or compromised connector |
| Runtime | Container or worker compromise |
| MCP | Unauthorized tool exposure |
| Tenant isolation | Cross-tenant data access |
| Data protection | Sensitive information leakage |
| Network | Unauthorized egress or SSRF |
| Provider | Third-party API compromise or outage |
| Release | Malicious or vulnerable package deployment |
| Configuration | Unauthorized configuration change |
| Operations | Broker, database, or runtime outage |
| AI execution | Prompt injection leading to unsafe tool use |

## 5. Incident Classification

Incidents must be classified according to impact, severity, scope, and urgency.

### 5.1 Severity levels

| Severity | Definition | Example |
|---|---|---|
| SEV-1 Critical | Confirmed or highly credible compromise with major impact | Cross-tenant data exposure or platform-wide credential compromise |
| SEV-2 High | Significant security or operational impact | Compromised connector affecting multiple tenants |
| SEV-3 Medium | Limited impact with effective containment | Single connector outage or suspicious access attempt |
| SEV-4 Low | Minor issue with limited impact | Non-critical configuration anomaly |

Severity classification must consider:

- Confidentiality.
- Integrity.
- Availability.
- Tenant scope.
- Business impact.
- External side effects.
- Regulatory or contractual implications.
- Potential for further compromise.

### 5.2 Security incident versus operational incident

An operational failure is not automatically a security incident.

However, suspicious behavior must be investigated before being classified as purely operational.

Examples:

- A provider outage may be operational.
- Repeated authentication failures from an unexpected workload may indicate credential compromise.
- Unexpected outbound traffic may indicate runtime compromise.
- An agent repeatedly requesting unauthorized operations may indicate prompt injection or compromised agent configuration.

## 6. Threat Detection Architecture

### 6.1 Detection sources

The detection service must consume relevant signals from:

- API Gateway.
- Tool Execution Gateway.
- Policy Decision Point.
- Credential Broker.
- Connector Registry.
- Connector Runtime.
- Message Broker.
- MCP endpoints.
- Network controls.
- Secrets Manager.
- Artifact Registry.
- Release Management.
- Database audit systems.
- OpenTelemetry pipeline.
- Cloud and infrastructure security services.

### 6.2 High-level architecture

```mermaid id="u1kqz9"
flowchart TB
    API["API Gateway"]
    GATEWAY["Tool Execution Gateway"]
    PDP["Policy Decision Point"]
    BROKER["Credential Broker"]
    RUNTIME["Connector Runtime"]
    MCP["MCP Services"]
    INFRA["Infrastructure and Network"]
    REGISTRY["Connector and Artifact Registry"]

    COLLECT["Security Event Collection"]
    NORMALIZE["Event Normalization"]
    DETECT["Threat Detection Engine"]
    CORRELATE["Correlation and Risk Analysis"]
    CASE["Incident Management"]
    SOAR["Response Automation"]
    AUDIT["Immutable Audit and Evidence"]
    UI["Security Operations Console"]
    HUMAN["Security Response Team"]

    API --> COLLECT
    GATEWAY --> COLLECT
    PDP --> COLLECT
    BROKER --> COLLECT
    RUNTIME --> COLLECT
    MCP --> COLLECT
    INFRA --> COLLECT
    REGISTRY --> COLLECT

    COLLECT --> NORMALIZE
    NORMALIZE --> DETECT
    DETECT --> CORRELATE
    CORRELATE --> CASE
    CASE --> SOAR
    CASE --> AUDIT
    SOAR --> GATEWAY
    SOAR --> BROKER
    SOAR --> RUNTIME
    CASE --> UI
    UI --> HUMAN
    HUMAN --> CASE
```

### 6.3 Detection architecture responsibilities

**Security Event Collection**

Collects events from platform components and infrastructure.

**Event Normalization**

Converts events into a common security event schema.

**Threat Detection Engine**

Evaluates rules, thresholds, behavioral signals, and known threat patterns.

**Correlation and Risk Analysis**

Correlates activity across identities, connectors, tenants, and executions.

**Incident Management**

Creates and tracks incident records, assignments, actions, and resolution.

**Response Automation**

Executes predefined containment actions within explicitly approved authority.

## 7. Security Event Model

All security-relevant events must follow a common schema.

Example:

```json id="i5sz8a"
{
  "event_id": "evt-123456",
  "event_type": "credential.access.denied",
  "severity": "high",
  "timestamp": "2026-12-19T14:30:00Z",
  "tenant_id": "tenant-reference",
  "actor": {
    "type": "workload",
    "id": "connector-runtime"
  },
  "resource": {
    "type": "credential",
    "id": "credential-reference"
  },
  "execution_id": "execution-reference",
  "decision": "deny",
  "reason_code": "TENANT_SCOPE_MISMATCH",
  "correlation_id": "correlation-reference"
}
```

This is illustrative. Actual schemas must use platform-defined identifiers and trusted identity context.

### 7.1 Event requirements

Events should contain:

- Unique event ID.
- Event type.
- Timestamp.
- Severity.
- Tenant reference where applicable.
- Actor identity.
- Resource identity.
- Execution ID.
- Decision or outcome.
- Reason code.
- Trace and correlation IDs.
- Source component.
- Environment.
- Event schema version.

### 7.2 Sensitive data restrictions

Security events must not include:

- Raw secrets.
- Access tokens.
- Private keys.
- Unredacted credentials.
- Unnecessary personal data.
- Full sensitive request payloads.

Evidence references may point to separately protected data when investigation requires it.

## 8. Threat Detection Rules

The platform should provide an initial detection rule catalogue.

| ID | Detection rule | Potential severity |
|---|---|---|
| DET-001 | Repeated authentication failures | Medium |
| DET-002 | Credential access from unexpected workload | High |
| DET-003 | Cross-tenant access attempt | Critical |
| DET-004 | Unexpected privilege escalation | Critical |
| DET-005 | Unusual connector execution volume | Medium |
| DET-006 | Unauthorized operation attempts | High |
| DET-007 | Unexpected outbound network destination | High |
| DET-008 | Runtime integrity failure | Critical |
| DET-009 | Connector package signature mismatch | Critical |
| DET-010 | Unexpected credential usage pattern | High |
| DET-011 | Unusual provider API consumption | Medium |
| DET-012 | Repeated policy denial for sensitive operation | Medium |
| DET-013 | Suspicious MCP tool discovery or invocation | High |
| DET-014 | Unexpected configuration modification | High |
| DET-015 | Secret rotation failure or anomaly | Medium |
| DET-016 | Suspicious artifact registry access | High |
| DET-017 | Abnormal worker process behavior | High |
| DET-018 | Sensitive data appearing in logs or traces | Critical |
| DET-019 | Unexpected agent-to-tool activity pattern | Medium |
| DET-020 | Abnormal execution retry behavior | Medium |
| DET-021 | Unusual tenant resource consumption | Medium |
| DET-022 | Unapproved runtime version execution | High |

Detection thresholds must be calibrated against normal operating behavior to avoid excessive false positives.

## 9. AI-Specific Threat Detection

Agent-driven integrations introduce additional behavioral signals.

### 9.1 Prompt injection indicators

Detect suspicious patterns such as:

- Requests to disclose credentials.
- Instructions embedded in external documents attempting to override system policy.
- Repeated attempts to invoke prohibited operations.
- Attempts to access unrelated tenant resources.
- Attempts to bypass approval requirements.

Detection must not rely exclusively on keyword matching.

### 9.2 Tool execution anomalies

Monitor:

- Sudden changes in tool selection.
- Unusual operation frequency.
- Unexpected write operations.
- Repeated authorization denials.
- Tool calls inconsistent with the agent's declared capabilities.
- Abnormal execution sequences.
- Unexpected escalation from read to write operations.

### 9.3 Agent behavior containment

When suspicious behavior is detected, the platform may:

- Block the current tool operation.
- Suspend the execution.
- Require human approval.
- Disable a connector capability.
- Restrict the agent's available tools.
- Quarantine the execution for investigation.

Agent behavior detection must not replace deterministic authorization and guardrail enforcement.

## 10. Incident Response Lifecycle

The incident lifecycle is:

1. Detection.
2. Triage.
3. Classification.
4. Containment.
5. Investigation.
6. Eradication.
7. Recovery.
8. Monitoring.
9. Closure.
10. Post-incident review.

```mermaid id="c0x7u2"
stateDiagram-v2
    [*] --> DETECTED
    DETECTED --> TRIAGING
    TRIAGING --> CONFIRMED
    TRIAGING --> FALSE_POSITIVE
    CONFIRMED --> CONTAINING
    CONTAINING --> INVESTIGATING
    INVESTIGATING --> ERADICATING
    ERADICATING --> RECOVERING
    RECOVERING --> MONITORING
    MONITORING --> RESOLVED
    RESOLVED --> POST_INCIDENT_REVIEW
    POST_INCIDENT_REVIEW --> CLOSED
```

A false positive must remain recorded with its classification and supporting rationale.

## 11. Incident Detection and Triage

### 11.1 Detection sources

Incidents may be initiated by:

- Automated detection.
- Platform monitoring.
- Security monitoring systems.
- Tenant administrators.
- Connector developers.
- Platform operators.
- External provider notifications.
- Customer security reports.

### 11.2 Triage responsibilities

The initial responder must determine:

- What happened?
- When did it happen?
- Which component is affected?
- Which tenants are affected?
- Is there confirmed unauthorized access?
- Are credentials potentially compromised?
- Are external side effects involved?
- Is the incident ongoing?
- What containment is immediately necessary?

### 11.3 Incident ownership

Each incident must have:

- Incident commander or accountable owner.
- Security response owner where applicable.
- Technical investigation owner.
- Business or tenant communication owner where applicable.
- Recovery owner.

For high-severity incidents, roles should be explicitly assigned rather than assumed.

## 12. Containment Strategy

Containment must be targeted and proportional to risk.

### 12.1 Containment actions

| Scope | Possible action |
|---|---|
| Credential | Revoke or rotate |
| Connector | Suspend activation |
| Operation | Disable specific capability |
| Runtime | Quarantine worker |
| Execution | Suspend or cancel |
| Tenant | Restrict affected integration |
| Provider | Disable affected provider route |
| Release | Suspend or roll back |
| Network | Block destination |
| Platform | Disable affected service |

### 12.2 Containment authorization

Automated containment is permitted only for predefined actions with approved policy.

Examples:

- Automatically block a confirmed invalid signature.
- Automatically deny a cross-tenant access request.
- Automatically suspend a connector following a verified critical integrity failure.

Actions such as disabling an entire tenant or revoking broad platform credentials may require additional human authorization unless a formally approved emergency policy explicitly permits automation.

### 12.3 Blast-radius analysis

Before broad containment, assess:

- Affected tenants.
- Active executions.
- Shared credentials.
- Shared runtime pools.
- Provider dependencies.
- Shared infrastructure.
- Potential business side effects.

Containment must not inadvertently disrupt unrelated tenants or systems.

## 13. Credential Compromise Response

Credential compromise is a high-priority incident.

### 13.1 Response sequence

1. Identify affected credential references.
2. Determine affected tenants and connectors.
3. Block further credential resolution where necessary.
4. Revoke compromised credentials at the provider.
5. Generate replacement credentials.
6. Update managed secret references.
7. Validate replacement credentials.
8. Review credential access history.
9. Identify executions that may have used compromised credentials.
10. Review potential external side effects.
11. Monitor for repeated unauthorized access.

### 13.2 Credential compromise evidence

Preserve:

- Credential reference.
- Secret version identifier.
- Access timestamps.
- Workload identity.
- Tenant scope.
- Related execution IDs.
- Authorization decisions.
- Rotation and revocation history.

Never copy raw credential material into incident records.

## 14. Connector and Runtime Compromise

### 14.1 Connector compromise

Potential indicators:

- Unexpected outbound traffic.
- Unauthorized file access.
- Unusual operation behavior.
- Malicious dependency detection.
- Artifact integrity failure.
- Unexpected credential access.
- Runtime policy violations.

Response:

- Suspend connector activation.
- Stop new execution assignments.
- Quarantine affected workers.
- Revoke affected credentials where required.
- Preserve package and runtime evidence.
- Validate connector artifact provenance.
- Identify affected executions.
- Re-certify before reactivation.

### 14.2 Runtime compromise

Runtime compromise may affect multiple connectors and tenants.

Response must consider:

- Worker isolation boundary.
- Shared host or node.
- Container image integrity.
- Runtime workload identity.
- Mounted secrets.
- Network access.
- Persistent volumes.
- Active execution state.

If the isolation boundary cannot be trusted, affected workloads must be isolated and rebuilt from verified artifacts.

## 15. Data Leakage Response

### 15.1 Data leakage scenarios

- Secrets in application logs.
- Sensitive data in traces.
- Tenant data returned to another tenant.
- Data sent to an unauthorized LLM provider.
- Connector output exposing protected records.
- Unauthorized object storage access.
- Data included in test fixtures or artifacts.

### 15.2 Response

1. Identify affected data classes.
2. Determine affected tenants and systems.
3. Stop ongoing exposure.
4. Restrict access to affected artifacts and telemetry.
5. Preserve required evidence.
6. Identify data recipients and destinations.
7. Assess retention and deletion requirements.
8. Determine contractual and legal notification obligations.
9. Implement corrective controls.
10. Validate that the exposure has stopped.

Notification obligations must be determined by the responsible legal, privacy, and security teams based on applicable law and contractual commitments.

## 16. Third-Party Provider Incidents

Provider incidents may affect:

- Availability.
- Confidentiality.
- Integrity.
- Authentication.
- API behavior.
- Data processing.
- Rate limits.
- Provider-side credentials.

The platform must support:

- Provider health monitoring.
- Provider-specific circuit breakers.
- Connector suspension.
- Credential rotation.
- Controlled alternative provider routing where approved.
- Provider incident correlation.
- Tenant communication.

A provider outage must not automatically trigger a fallback that violates tenant data residency, security policy, or model/provider restrictions.

## 17. Forensic Evidence Management

### 17.1 Evidence sources

Evidence may include:

- Audit events.
- OpenTelemetry traces.
- Application logs.
- Runtime logs.
- Security alerts.
- API access records.
- Credential Broker access metadata.
- Network flow records.
- Artifact signatures.
- SBOMs.
- Deployment records.
- Configuration revisions.
- Execution checkpoints.
- Provider incident notifications.

### 17.2 Evidence integrity

Evidence must be:

- Time-correlated.
- Access-controlled.
- Tamper-evident.
- Associated with an incident.
- Retained according to policy.
- Traceable to its source.
- Exportable for authorized investigation.

Where appropriate, use cryptographic hashes and immutable or append-only storage.

### 17.3 Chain of custody

For formal investigations, maintain:

- Evidence ID.
- Source system.
- Collection timestamp.
- Collector identity.
- Integrity hash.
- Storage location.
- Access history.
- Transfer history.
- Investigation reference.

### 17.4 Evidence access

Access must be restricted to authorized incident responders.

Sensitive tenant data must not become broadly available merely because an incident is under investigation.

## 18. Incident Recovery

Recovery restores trusted operation after containment and eradication.

### 18.1 Recovery criteria

Before reactivation, verify:

- Root cause is understood sufficiently for safe recovery.
- Compromised credentials are revoked.
- Replacement credentials are validated.
- Connector artifacts are verified.
- Runtime integrity is restored.
- Configuration is reviewed.
- Authorization policies are validated.
- Security findings are addressed.
- Tenant impact is understood.
- Monitoring is operational.

### 18.2 Recovery workflow

```mermaid id="w0s9dc"
flowchart TD
    A["Incident Contained"] --> B["Identify Root Cause"]
    B --> C["Remove Compromised Component"]
    C --> D["Restore Trusted Artifact"]
    D --> E["Rotate or Revoke Credentials"]
    E --> F["Validate Configuration and Policy"]
    F --> G["Execute Security and Functional Tests"]
    G --> H{"Recovery Gates Passed?"}
    H -- No --> I["Continue Investigation and Remediation"]
    I --> B
    H -- Yes --> J["Controlled Reactivation"]
    J --> K["Enhanced Monitoring"]
    K --> L["Recovery Approved"]
```

### 18.3 Controlled reactivation

Affected connectors should return through a controlled release or activation process.

Where necessary, require:

- Fresh certification.
- Limited tenant rollout.
- Restricted operation set.
- Increased monitoring.
- Explicit security approval.

## 19. Incident Communication

The platform must support controlled communication with:

- Internal responders.
- Platform administrators.
- Affected tenant administrators.
- Business owners.
- External providers.
- Legal and privacy teams.
- Customers where required.

### 19.1 Communication requirements

Incident communications should include:

- Incident reference.
- Known impact.
- Affected capabilities.
- Current containment status.
- Actions required from recipients.
- Next update expectations.
- Recovery status.

Do not communicate unverified conclusions as established facts.

### 19.2 Customer notification

Customer notifications must follow contractual and applicable legal requirements.

The incident management system should support communication tracking without exposing unrelated tenant information.

## 20. Post-Incident Review

Every SEV-1 and SEV-2 incident must receive a formal post-incident review.

SEV-3 reviews should be performed when they reveal recurring failures, security weaknesses, or meaningful control gaps.

### 20.1 Review contents

- Incident summary.
- Timeline.
- Root cause.
- Contributing factors.
- Affected components.
- Tenant and business impact.
- Detection effectiveness.
- Containment effectiveness.
- Recovery effectiveness.
- Security control gaps.
- Corrective actions.
- Owners.
- Deadlines.
- Validation requirements.

### 20.2 Blameless review

Reviews should focus on system behavior, architectural weaknesses, process gaps, and prevention.

They must not replace accountability for deliberate policy violations or malicious behavior.

### 20.3 Continuous improvement

Findings should feed into:

- Connector certification.
- Security policies.
- Detection rules.
- Runtime isolation.
- Release gates.
- Test suites.
- Capacity planning.
- Incident playbooks.
- Architecture decisions.

## 21. Incident Response Automation

The platform may provide a controlled response automation capability.

### 21.1 Supported automated actions

Examples:

- Block unauthorized operation.
- Suspend a connector.
- Quarantine a runtime.
- Revoke a credential reference.
- Pause a rollout.
- Disable an operation.
- Create an incident.
- Notify responders.
- Collect approved evidence.

### 21.2 Automation restrictions

Automated responders must:

- Use dedicated workload identities.
- Operate within explicit permissions.
- Enforce tenant boundaries.
- Record all actions.
- Be idempotent where possible.
- Support safe retry.
- Require human approval for designated high-impact actions.

The incident automation engine must not grant itself additional privileges.

## 22. Security Operations Frontend

A dedicated Security Operations module should provide:

### 22.1 Incident dashboard

- Open incidents.
- Severity distribution.
- Active alerts.
- Affected tenants.
- Affected connectors.
- Incident response status.
- Mean time to detect.
- Mean time to contain.
- Mean time to recover.

### 22.2 Incident detail

- Incident timeline.
- Detection evidence.
- Related executions.
- Related credentials.
- Affected connector versions.
- Tenant impact.
- Containment actions.
- Investigation notes.
- Recovery status.
- Approval history.

### 22.3 Operator actions

Authorized responders may:

- Acknowledge incident.
- Assign incident owner.
- Escalate severity.
- Suspend connector.
- Quarantine runtime.
- Revoke credential.
- Pause release.
- Request rollback.
- Approve recovery.
- Close incident.

High-impact actions must require explicit authorization and confirmation.

## 23. APIs

Illustrative endpoints:

```http
POST /api/v1/security/incidents
GET  /api/v1/security/incidents
GET  /api/v1/security/incidents/{incident_id}

POST /api/v1/security/incidents/{incident_id}/acknowledge
POST /api/v1/security/incidents/{incident_id}/assign
POST /api/v1/security/incidents/{incident_id}/escalate
POST /api/v1/security/incidents/{incident_id}/contain
POST /api/v1/security/incidents/{incident_id}/recover
POST /api/v1/security/incidents/{incident_id}/close

GET  /api/v1/security/incidents/{incident_id}/timeline
GET  /api/v1/security/incidents/{incident_id}/evidence

POST /api/v1/security/detections/rules
GET  /api/v1/security/detections/alerts
POST /api/v1/security/detections/alerts/{alert_id}/acknowledge
```

Incident operations must be authorized and audited.

## 24. Backend Module Structure

Proposed module:

```text
backend/src/agent_harness/
└── security_operations/
    ├── incidents/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── detection/
    │   ├── domain/
    │   ├── rules/
    │   ├── correlation/
    │   ├── application/
    │   └── infrastructure/
    ├── response/
    │   ├── playbooks/
    │   ├── automation/
    │   ├── containment/
    │   └── recovery/
    └── evidence/
        ├── domain/
        ├── collection/
        ├── integrity/
        ├── retention/
        └── access/
```

The incident management domain should remain separate from low-level telemetry collection and runtime execution.

## 25. Data Model

| Entity | Responsibility |
|---|---|
| SecurityEvent | Normalized security event |
| DetectionRule | Detection rule definition |
| SecurityAlert | Detection result |
| Incident | Incident record |
| IncidentAssignment | Incident ownership |
| IncidentTimelineEvent | Incident history |
| ContainmentAction | Containment operation |
| ResponsePlaybook | Approved response workflow |
| ForensicEvidence | Evidence reference and integrity metadata |
| EvidenceAccess | Evidence access history |
| RecoveryRecord | Recovery activity |
| PostIncidentReview | Review record |
| CorrectiveAction | Remediation tracking |

### 25.1 Data protection

Security evidence may contain sensitive operational and tenant information.

Access must be controlled independently from ordinary application administration.

## 26. Operational Metrics and SLIs

Measure:

- Mean time to detect (MTTD).
- Mean time to acknowledge.
- Mean time to contain (MTTC).
- Mean time to recover (MTTR).
- Detection precision.
- False-positive rate.
- Incidents by category.
- Incidents by connector.
- Incidents by tenant.
- Credential compromise frequency.
- Unauthorized operation attempts.
- Recurrence rate.
- Corrective action completion rate.

Metrics must distinguish detection speed from actual incident resolution.

## 27. Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-018-001 | The platform shall provide centralized integration incident management. | P0 |
| INT-018-002 | The platform shall classify incidents by severity. | P0 |
| INT-018-003 | The platform shall collect security events from integration components. | P0 |
| INT-018-004 | The platform shall normalize security event schemas. | P0 |
| INT-018-005 | The platform shall support configurable threat detection rules. | P0 |
| INT-018-006 | The platform shall correlate security events across identities, connectors, tenants, and executions. | P1 |
| INT-018-007 | The platform shall detect unauthorized operation attempts. | P0 |
| INT-018-008 | The platform shall detect cross-tenant access attempts. | P0 |
| INT-018-009 | The platform shall detect suspicious credential access. | P0 |
| INT-018-010 | The platform shall detect connector artifact integrity failures. | P0 |
| INT-018-011 | The platform shall detect runtime security anomalies. | P1 |
| INT-018-012 | The platform shall support AI-specific execution anomaly detection. | P1 |
| INT-018-013 | The platform shall support incident triage and assignment. | P0 |
| INT-018-014 | The platform shall support controlled containment actions. | P0 |
| INT-018-015 | The platform shall support credential compromise response workflows. | P0 |
| INT-018-016 | The platform shall support connector suspension and quarantine. | P0 |
| INT-018-017 | The platform shall support runtime quarantine. | P1 |
| INT-018-018 | The platform shall support incident evidence collection. | P0 |
| INT-018-019 | The platform shall preserve evidence integrity and access history. | P0 |
| INT-018-020 | The platform shall support incident recovery workflows. | P0 |
| INT-018-021 | The platform shall support controlled connector reactivation. | P0 |
| INT-018-022 | The platform shall support incident communication tracking. | P1 |
| INT-018-023 | The platform shall support formal post-incident reviews. | P1 |
| INT-018-024 | The platform shall track corrective actions. | P1 |
| INT-018-025 | The platform shall enforce tenant isolation during incident response. | P0 |
| INT-018-026 | Automated containment shall use dedicated authorized identities. | P0 |
| INT-018-027 | High-impact response actions shall require explicit authorization. | P0 |
| INT-018-028 | The platform shall audit incident actions and decisions. | P0 |
| INT-018-029 | The platform shall provide incident metrics and dashboards. | P1 |
| INT-018-030 | The platform shall prevent secret material from entering incident records. | P0 |
| INT-018-031 | The platform shall support security incident escalation. | P0 |
| INT-018-032 | The platform shall support emergency credential revocation. | P0 |
| INT-018-033 | The platform shall integrate incident findings with certification and release governance. | P1 |
| INT-018-034 | The platform shall support incident-specific retention and evidence policies. | P1 |

## 28. Implementation Roadmap

### Phase 1 — Incident management foundation

- Define incident model.
- Implement severity classification.
- Implement incident lifecycle.
- Establish ownership and assignment.
- Integrate audit events.

### Phase 2 — Security event collection

- Define normalized event schema.
- Integrate Gateway events.
- Integrate Credential Broker events.
- Integrate runtime events.
- Integrate connector and release events.

### Phase 3 — Threat detection

- Implement initial detection rules.
- Add event correlation.
- Add alert management.
- Integrate external security monitoring where required.

### Phase 4 — Response and containment

- Implement response playbooks.
- Add connector suspension.
- Add credential revocation.
- Add runtime quarantine.
- Add release pause and rollback integration.

### Phase 5 — Forensics and recovery

- Implement evidence collection.
- Add integrity verification.
- Add restricted evidence access.
- Implement recovery workflows.
- Add post-incident review management.

### Phase 6 — Advanced security operations

- Add behavioral anomaly detection.
- Add AI execution anomaly detection.
- Add automated response policies.
- Add security operations dashboards.
- Add recurring incident analysis.

## 29. Definition of Done

The INT-018 architecture is ready for implementation when:

- Incident domains and severity levels are approved.
- Security event contracts are defined.
- Threat detection responsibilities are established.
- Initial detection rules are specified.
- Incident lifecycle and ownership are documented.
- Containment actions and authorization boundaries are defined.
- Credential compromise response is documented.
- Runtime and connector compromise procedures are defined.
- Forensic evidence requirements are established.
- Recovery criteria are approved.
- Incident audit and retention requirements are defined.
- Security operations frontend scope is agreed.
- Integration with INT-011, INT-013, INT-016, and INT-017 is specified.

## 30. Architecture Decisions

| ID | Decision |
|---|---|
| ADR-INT-018-001 | Adopt a centralized integration incident management capability. |
| ADR-INT-018-002 | Normalize security events across integration components. |
| ADR-INT-018-003 | Use layered threat detection and event correlation. |
| ADR-INT-018-004 | Apply targeted containment to minimize blast radius. |
| ADR-INT-018-005 | Require explicit authorization for high-impact containment actions. |
| ADR-INT-018-006 | Preserve tamper-evident forensic evidence. |
| ADR-INT-018-007 | Integrate incident response with connector lifecycle and release management. |
| ADR-INT-018-008 | Require security validation before connector reactivation. |
| ADR-INT-018-009 | Treat credential compromise as an independent incident response workflow. |
| ADR-INT-018-010 | Feed post-incident findings into testing, certification, and architecture improvement. |

## 31. Final Architecture Decision

The Enterprise Integration Layer shall implement centralized incident management, threat detection, response automation, and forensic evidence capabilities.

All integration components must emit normalized security events, and the platform must correlate these events to identify suspicious activity across identities, tenants, connectors, runtimes, and executions.

Containment must be targeted, authorized, and auditable. Recovery must restore a verified trusted state rather than simply restart affected components.

The architecture must protect enterprise systems while maintaining the smallest possible incident blast radius.

The governing principle is:

**The platform must be able to detect when an integration is no longer trustworthy, contain its authority, preserve the evidence, and restore operation only after trust has been re-established.**
