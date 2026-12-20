# Incident Response & Security Operations Architecture

**Document ID:** DOC-36  
**File:** `docs/05-security-governance/incident-response-and-security-operations-architecture.md`  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Security Operations Architecture

---

## 1. Purpose

This document defines the incident response and security operations architecture for the Agent Harness platform.

The platform executes autonomous and semi-autonomous agents that can interact with enterprise systems, process confidential information, invoke tools, and coordinate long-running workflows.

A security incident may therefore affect more than the platform itself. It may affect connected repositories, databases, cloud environments, business applications, customer information and enterprise operations.

The objectives are to:

- Detect security incidents quickly.
- Establish a consistent incident classification model.
- Contain compromised or suspicious executions.
- Revoke affected identities and capabilities.
- Protect enterprise systems from further unauthorized operations.
- Preserve investigation evidence.
- Coordinate response with enterprise security teams.
- Restore services safely.
- Identify root causes and prevent recurrence.

## 2. Scope

This architecture covers incidents involving:

1. Human identity compromise.
2. Agent identity compromise or misuse.
3. Workload and connector identity compromise.
4. Unauthorized tool execution.
5. Prompt injection and malicious external content.
6. Sensitive data exposure or exfiltration.
7. Cross-tenant access.
8. LLM provider or integration compromise.
9. Malicious or compromised MCP servers.
10. Worker and infrastructure compromise.
11. Audit integrity failure.
12. Unauthorized configuration or policy changes.
13. Cost abuse and execution denial of service.
14. Supply-chain vulnerabilities.
15. Evaluation dataset poisoning or unsafe agent promotion.

It also defines operational responsibilities, escalation, incident management, containment, recovery and post-incident review.

## 3. Incident Response Principles

### 3.1 Assume compromise is possible

The platform must be designed under the assumption that individual agents, workers, credentials, connectors or external dependencies may be compromised.

### 3.2 Contain before investigating deeply

When an active threat is detected, the platform must prioritize preventing further damage.

Investigation should not delay necessary containment.

### 3.3 Preserve evidence

Containment must preserve relevant evidence whenever possible.

Examples:

- Execution identifiers.
- Agent and workflow versions.
- Tool invocation records.
- Authorization decisions.
- Audit events.
- Distributed traces.
- Relevant artifacts.
- Worker and infrastructure metadata.

Do not delete compromised execution records as a containment measure.

### 3.4 Least-disruptive effective containment

Contain the smallest scope that reliably stops the threat.

For example, disable one compromised agent version before disabling the entire tenant, unless the incident requires broader containment.

### 3.5 Human accountability

Automated detection and containment may perform predefined actions, but incident ownership, severity decisions and high-impact recovery actions must remain under authorized human control.

### 3.6 Separation of duties

The person investigating an incident should not automatically have unrestricted authority to modify audit evidence, approve their own privileged access or close a critical incident without appropriate review.

## 4. Security Operations Architecture

### 4.1 Logical architecture

```mermaid id="5mpc2x"
flowchart TB
    subgraph SOURCES["Detection Sources"]
        SIEM["Enterprise SIEM"]
        OTEL["OpenTelemetry"]
        AUDIT["Audit Events"]
        GUARD["Guardrail Events"]
        IAM["IAM Events"]
        FINOPS["FinOps Alerts"]
        INFRA["Infrastructure Monitoring"]
    end

    SOURCES --> DETECT["Detection and Correlation"]

    DETECT --> TRIAGE["Incident Triage"]
    TRIAGE --> CLASSIFY["Severity Classification"]

    CLASSIFY --> RESPONSE["Incident Response Manager"]

    RESPONSE --> CONTAIN["Containment Orchestrator"]

    CONTAIN --> AGENT["Agent Suspension"]
    CONTAIN --> EXEC["Execution Cancellation"]
    CONTAIN --> IDENTITY["Identity Revocation"]
    CONTAIN --> CONNECTOR["Connector Isolation"]
    CONTAIN --> WORKER["Worker Isolation"]
    CONTAIN --> TENANT["Tenant Restriction"]

    RESPONSE --> EVIDENCE["Evidence Preservation"]
    RESPONSE --> NOTIFY["Security Notifications"]

    EVIDENCE --> STORE["Protected Evidence Store"]
    RESPONSE --> RECOVERY["Recovery and Validation"]

    RECOVERY --> PLATFORM["Controlled Service Restoration"]
    RESPONSE --> SOC["Enterprise SOC"]
```

### 4.2 Architectural components

| Component | Responsibility |
|---|---|
| Detection Sources | Supply security and operational signals |
| Detection and Correlation | Identify suspicious activity and incident patterns |
| Incident Triage | Validate and assess alerts |
| Severity Classification | Assign incident priority |
| Incident Response Manager | Coordinate incident lifecycle |
| Containment Orchestrator | Execute approved containment actions |
| Evidence Preservation | Protect investigation evidence |
| Notification Service | Notify authorized stakeholders |
| Protected Evidence Store | Retain incident evidence |
| Recovery Manager | Coordinate controlled restoration |
| SOC Integration | Connect with enterprise security operations |

### 4.3 Architectural boundaries

The incident response capability coordinates security actions but does not replace:

- IAM and authorization.
- Policy and guardrail enforcement.
- Audit logging.
- Infrastructure monitoring.
- Enterprise SIEM.
- Enterprise incident management processes.

Containment actions must use existing trusted control interfaces.

For example, disabling an agent must not be implemented by directly modifying unrelated database records or bypassing the agent lifecycle service.

## 5. Incident Categories

The platform should support the following incident categories.

| Category | Examples |
|---|---|
| Identity compromise | Stolen user token, compromised workload identity |
| Agent misuse | Unauthorized actions, capability violations |
| Prompt injection | Malicious external instructions causing unsafe behavior |
| Data exposure | Sensitive information sent to an unauthorized destination |
| Tool abuse | Unauthorized enterprise write operation |
| Integration compromise | Malicious connector or MCP server |
| Tenant isolation failure | Cross-tenant data access |
| Infrastructure compromise | Compromised worker or container |
| LLM security | Provider exposure or unsafe model behavior |
| Governance failure | Policy bypass or unauthorized policy change |
| Audit compromise | Tampering or loss of critical audit evidence |
| Availability attack | Resource exhaustion or execution flooding |
| Supply-chain compromise | Malicious or vulnerable dependency |
| Financial abuse | Unexpected execution volume or cost escalation |

An incident may belong to multiple categories.

## 6. Severity Classification

Use a consistent severity model.

Severity must consider:

- Business impact.
- Data sensitivity.
- Scope of affected tenants.
- Number of affected executions.
- Privilege level.
- Whether enterprise systems were affected.
- Whether unauthorized changes occurred.
- Whether the threat remains active.
- Regulatory and contractual implications.

### 6.1 Severity levels

| Severity | Description | Example |
|---|---|---|
| SEV-1 Critical | Confirmed or highly credible major compromise | Cross-tenant exposure, active privileged compromise |
| SEV-2 High | Significant security incident with material impact | Unauthorized enterprise write operation |
| SEV-3 Medium | Limited incident with contained impact | Suspicious agent behavior blocked by policy |
| SEV-4 Low | Security anomaly requiring investigation | Repeated low-risk validation failures |

### 6.2 Severity guidance

**SEV-1**

- Active compromise of platform-wide security boundaries.
- Confirmed unauthorized access to restricted customer data across tenants.
- Compromised privileged credentials with active misuse.
- Widespread unauthorized enterprise operations.
- Critical audit integrity compromise.

**SEV-2**

- Confirmed compromise affecting a tenant or critical integration.
- Unauthorized privileged operation contained before wider impact.
- Sensitive data exposure with limited scope.
- Compromised agent or worker with meaningful enterprise access.

**SEV-3**

- Suspicious behavior successfully blocked by enforcement controls.
- Limited unauthorized access attempts without confirmed compromise.
- Contained connector security issue.

**SEV-4**

- Low-impact anomalies.
- Isolated policy violations.
- Security configuration warnings without evidence of exploitation.

Severity is provisional and must be reassessed as evidence changes.

A large number of blocked attempts does not automatically mean a major compromise, while a single successful privileged operation may be critical.

## 7. Incident Lifecycle

### 7.1 Lifecycle states

Recommended incident states:

```text
DETECTED
  |
  v
TRIAGED
  |
  v
CLASSIFIED
  |
  v
CONTAINMENT_IN_PROGRESS
  |
  v
CONTAINED
  |
  v
INVESTIGATING
  |
  v
REMEDIATION_IN_PROGRESS
  |
  v
RECOVERY_IN_PROGRESS
  |
  v
MONITORING
  |
  v
RESOLVED
  |
  v
CLOSED
```

Additional states:

- FALSE_POSITIVE
- DUPLICATE
- REOPENED
- RISK_ACCEPTED

A risk acceptance must be explicitly approved and documented. It must not be used to close an unresolved active compromise.

### 7.2 Incident workflow

```mermaid id="c8tt4x"
flowchart TD
    A["Security Alert"]
    B["Create Incident"]
    C["Triage and Validate"]
    D["Assign Severity"]
    E{"Active Threat?"}
    F["Immediate Containment"]
    G["Preserve Evidence"]
    H["Investigate Root Cause"]
    I["Remediate"]
    J["Validate Security Controls"]
    K["Restore Services"]
    L["Enhanced Monitoring"]
    M["Post-Incident Review"]
    N["Close Incident"]

    A --> B
    B --> C
    C --> D
    D --> E
    E -->|Yes| F
    E -->|No| H
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> N
```

Evidence preservation should begin as early as practical, including during containment.

## 8. Incident Detection

### 8.1 Detection sources

The platform must correlate information from:

- Authentication and authorization services.
- Tool Execution Gateway.
- Agent Runtime.
- Workflow Engine.
- Guardrail enforcement.
- LLM Gateway.
- Integration Layer.
- Audit subsystem.
- OpenTelemetry traces and metrics.
- Infrastructure and container monitoring.
- FinOps usage and budget controls.
- Enterprise SIEM.

### 8.2 Detection scenarios

Examples include:

**Identity anomalies**

- Unusual service identity usage.
- Repeated authentication failures.
- Unexpected privileged operations.
- Access from an unapproved environment.

**Agent behavior anomalies**

- Repeated attempts to invoke prohibited tools.
- Unexpected changes in tool usage.
- Attempts to exceed execution limits.
- Access to resources outside assigned scope.

**Data protection anomalies**

- Unexpected sensitive data exports.
- Large volumes of confidential data retrieval.
- Requests to send restricted data to unapproved providers.
- Repeated redaction or classification failures.

**Integration anomalies**

- Unexpected connector destinations.
- Unusual API request volume.
- Repeated authorization denials.
- Unexpected enterprise write operations.

**Infrastructure anomalies**

- Worker privilege escalation.
- Unexpected outbound network activity.
- Suspicious process execution.
- Container or host compromise indicators.

**Financial anomalies**

- Unusual token consumption.
- Unexpected execution concurrency.
- Repeated retry loops.
- Rapid cost increases.
- Usage inconsistent with tenant quotas.

### 8.3 Detection correlation

A single event may not be sufficient to identify an incident.

Correlate events using:

- Tenant ID.
- Actor identity.
- Agent ID and version.
- Workflow ID.
- Execution ID.
- Tool call ID.
- Trace ID.
- Connector identity.
- Time window.
- Resource identifiers.

Detection rules must distinguish blocked attempts from successful unauthorized operations.

## 9. Incident Response Management

### 9.1 Incident record

Each incident must have a structured record.

```yaml
incident:
  id: INC-2026-0001
  title: Unauthorized tool execution attempt
  category: tool_abuse
  severity: SEV-2
  status: CONTAINMENT_IN_PROGRESS

  detected_at: "2026-12-19T12:00:00Z"
  tenant_id: tenant-123

  affected_resources:
    - type: agent
      id: agent-456
    - type: connector
      id: connector-789

  related_executions:
    - execution-001

  ownership:
    incident_commander: security-user-001
    technical_lead: platform-user-002

  containment:
    status: in_progress
    actions:
      - suspend_agent
      - revoke_connector_credential

  evidence:
    references:
      - audit-event-001
      - trace-001
```

The example is illustrative. Incident records must not contain raw credentials or unnecessary sensitive payloads.

### 9.2 Incident ownership

Each incident must have:

- Incident commander.
- Security investigation owner.
- Technical response owner.
- Business or tenant contact where applicable.
- Communications owner for significant incidents.

Roles may be combined for small incidents, but critical incidents require clear accountability.

### 9.3 Incident timeline

Maintain an ordered timeline of:

- Detection.
- Triage.
- Severity changes.
- Decisions.
- Containment actions.
- Evidence collection.
- Notifications.
- Remediation.
- Recovery.
- Closure.

Every action must identify the actor, timestamp, outcome and related evidence.

## 10. Agent-Specific Containment

This is a critical capability of the Agent Harness.

The platform must be able to stop unsafe agent activity without relying on the agent to cooperate.

### 10.1 Agent suspension

Authorized responders must be able to:

- Disable an agent.
- Suspend a specific agent version.
- Prevent new executions.
- Revoke agent tool capabilities.
- Block access to selected integrations.
- Restrict access to sensitive data.
- Mark an agent version as quarantined.

Suspension must be enforced by trusted platform services, not by changing agent instructions.

### 10.2 Execution cancellation

The platform must support:

- Cancelling a specific execution.
- Cancelling all executions for an agent.
- Cancelling executions for a workflow.
- Suspending queued executions.
- Preventing new work from being scheduled.

Cancellation must propagate to the workflow engine, workers and relevant integration operations.

A cancellation request does not guarantee that an already completed external operation can be reversed.

### 10.3 Worker isolation

When a worker is suspected of compromise:

- Stop scheduling new work to the worker.
- Isolate its network access.
- Revoke its workload identity where appropriate.
- Preserve required forensic evidence.
- Terminate or quarantine the worker according to the incident plan.
- Rotate credentials that may have been exposed.

Do not assume that terminating a container alone invalidates credentials or revokes previously issued access tokens.

### 10.4 Tool and connector containment

The platform must support:

- Disabling a tool.
- Disabling a connector.
- Revoking connector credentials.
- Blocking selected operations.
- Restricting destinations.
- Suspending connector execution workers.

Containment must be scoped carefully to avoid unnecessarily disabling unrelated business integrations.

### 10.5 Emergency kill switch

The platform should provide a protected emergency control capability.

Possible scopes:

| Scope | Action |
|---|---|
| Platform | Stop new agent execution platform-wide |
| Tenant | Suspend all new executions for a tenant |
| Agent | Suspend one agent or version |
| Workflow | Stop a workflow definition from accepting new runs |
| Execution | Cancel a specific execution |
| Tool | Disable a tool capability |
| Connector | Disable an enterprise connector |
| Identity | Revoke a compromised identity |

Emergency actions must:

- Require privileged authorization.
- Be recorded in the audit store.
- Include a reason.
- Identify the operator.
- Record the affected scope.
- Generate a security notification.
- Require controlled restoration.

A platform-wide kill switch must be protected against accidental or unauthorized activation.

## 11. Containment Decision Matrix

| Incident | Initial containment |
|---|---|
| Compromised user identity | Revoke sessions and tokens; restrict affected account |
| Compromised agent | Suspend agent/version; stop new executions |
| Unsafe running execution | Cancel execution and block further tool calls |
| Compromised connector | Disable connector and revoke credentials |
| Compromised workload identity | Revoke identity and isolate workload |
| Suspected data exfiltration | Block affected destination and restrict data access |
| Cross-tenant access | Isolate affected scope and investigate all related access |
| Malicious MCP server | Disable server and revoke its access |
| Worker compromise | Remove worker from scheduling and isolate it |
| Audit integrity failure | Protect audit infrastructure and activate independent evidence procedures |
| Cost abuse | Apply quotas, admission controls and execution restrictions |
| Unsafe agent release | Suspend candidate version and prevent promotion |

Containment actions must be selected by incident severity and confidence. Where appropriate, preserve unaffected service availability.

## 12. Human Approval and Automated Response

### 12.1 Automated containment

The platform may automatically execute predefined low-risk or time-critical containment actions.

Examples:

- Stop an execution that exceeds a hard security limit.
- Block a tool call denied by policy.
- Suspend a connector after a confirmed signature validation failure pattern.
- Apply a tenant quota restriction after a defined threshold.
- Isolate a worker based on a high-confidence compromise signal.

### 12.2 Human-controlled actions

The following should require explicit human authorization unless an approved emergency policy specifies otherwise:

- Platform-wide suspension.
- Broad tenant suspension.
- Enterprise credential revocation with significant business impact.
- Permanent agent deletion.
- Data deletion.
- Production policy modification.
- Restoration after a critical compromise.

### 12.3 Emergency authorization

Define emergency response roles and pre-approved permissions.

Emergency authorization must:

- Be restricted to designated responders.
- Have a documented scope.
- Require strong authentication.
- Be time-limited where possible.
- Generate an audit record.
- Be reviewed after use.

An emergency process must not become a permanent bypass of the authorization model.

## 13. Evidence Preservation

### 13.1 Evidence sources

Potential evidence includes:

- Audit events.
- Application logs.
- Distributed traces.
- Workflow checkpoints.
- Agent definitions and version hashes.
- LLM request metadata.
- Tool execution records.
- Integration request metadata.
- Approval records.
- Worker and container metadata.
- Network security events.
- Relevant artifacts.

### 13.2 Evidence preservation requirements

- Record the evidence source.
- Record collection time.
- Preserve original timestamps.
- Capture relevant identifiers.
- Calculate integrity hashes where appropriate.
- Restrict evidence access.
- Maintain chain-of-custody records.
- Preserve evidence before destructive remediation where feasible.
- Avoid changing original records during analysis.

### 13.3 Chain of custody

For evidence used in formal investigations, maintain:

- Evidence ID.
- Source system.
- Collector identity.
- Collection timestamp.
- Integrity hash.
- Storage location.
- Access history.
- Transfer history.
- Analysis activity.
- Retention requirements.

Evidence packages must be protected against unauthorized alteration.

### 13.4 Evidence privacy

Incident evidence may contain confidential business data and personal information.

Apply the data protection architecture:

- Restrict raw payload access.
- Redact unnecessary personal information.
- Encrypt evidence.
- Apply tenant isolation.
- Define evidence retention.
- Preserve only what is necessary for investigation and legal obligations.

## 14. Incident Investigation

### 14.1 Investigation objectives

Determine:

1. What happened?
2. When did it happen?
3. Which identities were involved?
4. Which agents and workflows were involved?
5. Which enterprise systems were affected?
6. What data was accessed or disclosed?
7. Which policies were evaluated?
8. Which controls failed or were bypassed?
9. Is the threat still active?
10. What remediation is required?

### 14.2 Agent execution reconstruction

Investigators should be able to reconstruct the execution using:

- Execution lifecycle events.
- Workflow state transitions.
- Agent invocation records.
- LLM interaction metadata.
- Tool call records.
- Authorization decisions.
- Guardrail results.
- Human approvals.
- External integration outcomes.

The platform should provide a unified investigation view without requiring unrestricted access to raw prompts or confidential artifacts.

### 14.3 Scope analysis

Investigate the full impact boundary:

- Other executions using the same agent version.
- Other tenants using the affected connector.
- Other workers sharing the same workload identity.
- Related credentials.
- Reused artifacts or datasets.
- External systems accessed by the compromised execution.

A compromise may extend beyond the initial alert.

## 15. Remediation and Recovery

### 15.1 Remediation

Remediation may include:

- Fixing application vulnerabilities.
- Removing malicious agent definitions.
- Updating policies.
- Revoking compromised credentials.
- Patching dependencies.
- Rebuilding compromised workers.
- Updating connector configurations.
- Replacing compromised signing keys.
- Revalidating LLM provider configuration.
- Re-running security and regression evaluations.

### 15.2 Recovery gates

Before restoring affected services, verify:

- The root cause has been addressed or adequately contained.
- Compromised credentials have been revoked or rotated.
- Affected agent versions have been reviewed.
- Connector permissions have been revalidated.
- Policies are active and tested.
- Worker environments are trusted.
- Audit and observability systems are functioning.
- Tenant isolation is intact.
- Required security tests have passed.
- The recovery is approved by authorized personnel.

### 15.3 Controlled restoration

Restore service progressively:

1. Restore security and monitoring infrastructure.
2. Validate identity and authorization services.
3. Restore affected connectors under restricted permissions.
4. Restore worker capacity.
5. Re-enable approved agent versions.
6. Resume selected workflows.
7. Monitor for recurrence.
8. Close the incident only after defined verification.

### 15.4 Rollback

Where an agent version, policy or deployment caused the incident:

- Disable the affected version.
- Identify a known-good version.
- Run required regression and security evaluations.
- Verify permissions and tool capabilities.
- Obtain the required approval.
- Restore using controlled deployment procedures.

Rollback must not silently restore an insecure policy or credential.

## 16. Incident Communications

### 16.1 Internal notifications

Depending on severity, notify:

- Security operations.
- Platform operations.
- Engineering leadership.
- Tenant administrators.
- Data protection or privacy officers.
- Legal and compliance stakeholders.
- Business owners.

### 16.2 External notifications

Customer, regulator, partner and other external notifications must follow approved legal, contractual and organizational procedures.

The platform may support incident communication workflows, but it must not autonomously make legal determinations or issue regulatory notifications.

### 16.3 Communication record

Record:

- Notification recipient.
- Notification channel.
- Timestamp.
- Message version.
- Sender.
- Approval where required.
- Delivery status.

Avoid distributing sensitive evidence through ordinary notification channels.

## 17. Enterprise SOC Integration

The Agent Harness must integrate with enterprise security operations.

Potential integrations include:

- SIEM.
- SOAR.
- IT Service Management (ITSM).
- Incident management platforms.
- Threat intelligence systems.
- Enterprise notification services.

### 17.1 Integration responsibilities

| Enterprise system | Purpose |
|---|---|
| SIEM | Security event correlation and detection |
| SOAR | Approved automated response orchestration |
| ITSM | Incident ownership and service management |
| Threat intelligence | Enrichment of security indicators |
| Notification platform | Incident communication |
| IAM | Identity suspension and credential revocation |

### 17.2 Integration boundary

External SOAR actions must use controlled platform APIs.

A SOAR workflow must not bypass Agent Harness authorization by directly modifying internal database records.

### 17.3 Incident synchronization

The platform should support:

- Incident creation.
- Severity synchronization.
- Status updates.
- Evidence references.
- Assigned ownership.
- Containment action results.
- Resolution status.

Define a canonical incident ID and preserve external incident references.

## 18. Security Operations Metrics

Monitor the effectiveness of incident response.

| Metric | Purpose |
|---|---|
| security_incidents_total | Total incidents |
| incidents_by_severity | Incident distribution |
| mean_time_to_detect | Detection speed |
| mean_time_to_acknowledge | Response acknowledgement |
| mean_time_to_contain | Containment speed |
| mean_time_to_recover | Recovery speed |
| containment_success_rate | Successful containment |
| false_positive_rate | Detection quality |
| agent_suspensions_total | Agent containment activity |
| execution_cancellations_total | Execution containment activity |
| credential_revocations_total | Identity containment activity |
| evidence_collection_failures_total | Evidence preservation reliability |
| incident_recurrence_rate | Recurring incident patterns |

Metrics must be interpreted in context. A low incident count does not necessarily indicate strong security, and aggressive automated containment may create unnecessary operational disruption.

## 19. Incident Response Runbooks

The platform should maintain version-controlled response runbooks.

Initial runbook catalogue:

| ID | Runbook | Primary actions |
|---|---|---|
| IR-001 | Compromised User Identity | Revoke sessions, investigate access |
| IR-002 | Compromised Agent | Suspend agent, cancel executions |
| IR-003 | Unsafe Tool Execution | Block operation, investigate integration |
| IR-004 | Prompt Injection Incident | Contain execution, review untrusted content |
| IR-005 | Sensitive Data Exposure | Restrict access, preserve evidence, assess scope |
| IR-006 | Compromised Connector | Disable connector, revoke credentials |
| IR-007 | Compromised Worker | Isolate worker, rotate credentials |
| IR-008 | Cross-Tenant Access | Contain affected scope, investigate data access |
| IR-009 | Malicious MCP Server | Disable server, revoke access |
| IR-010 | Audit Integrity Failure | Protect audit infrastructure, preserve independent evidence |
| IR-011 | Cost Abuse | Apply quotas and suspend abusive executions |
| IR-012 | Supply-Chain Compromise | Isolate affected releases, rebuild trusted artifacts |

Each runbook must contain:

1. Detection criteria.
2. Initial severity guidance.
3. Immediate actions.
4. Containment decision.
5. Evidence collection.
6. Investigation steps.
7. Remediation.
8. Recovery gates.
9. Communication requirements.
10. Closure criteria.

## 20. Recommended Backend Structure

```text
backend/src/agent_harness/
└── incident_response/
    ├── domain/
    │   ├── incident.py
    │   ├── incident_severity.py
    │   ├── incident_status.py
    │   └── incident_category.py
    ├── detection/
    │   ├── alert_processor.py
    │   ├── event_correlator.py
    │   └── detection_rules.py
    ├── triage/
    │   ├── incident_classifier.py
    │   └── triage_service.py
    ├── response/
    │   ├── incident_manager.py
    │   ├── response_orchestrator.py
    │   └── escalation_service.py
    ├── containment/
    │   ├── containment_manager.py
    │   ├── agent_suspension.py
    │   ├── execution_cancellation.py
    │   ├── identity_revocation.py
    │   ├── connector_isolation.py
    │   └── worker_isolation.py
    ├── evidence/
    │   ├── evidence_collector.py
    │   ├── chain_of_custody.py
    │   └── evidence_integrity.py
    ├── recovery/
    │   ├── recovery_manager.py
    │   ├── recovery_validator.py
    │   └── restoration_approval.py
    ├── runbooks/
    │   ├── runbook_registry.py
    │   └── runbook_executor.py
    └── integrations/
        ├── siem_adapter.py
        ├── soar_adapter.py
        ├── itsm_adapter.py
        └── notification_adapter.py
```

This represents logical application boundaries. Start with a modular implementation and introduce independent services only when justified by operational requirements.

## 21. Frontend Capabilities

Create a dedicated **Security Operations** module.

### 21.1 Incident Dashboard

Display:

- Open incidents.
- Incidents by severity.
- Active containment actions.
- Security alerts.
- Incident trends.
- Mean time to detect and contain.

### 21.2 Incident Management

Authorized responders can:

- Create and assign incidents.
- Change severity.
- Update status.
- Add investigation notes.
- Associate executions and resources.
- Record decisions.
- Review incident timelines.

### 21.3 Containment Console

Provide controlled actions for:

- Suspending agents.
- Cancelling executions.
- Disabling tools.
- Isolating connectors.
- Revoking identities.
- Restricting tenants.
- Activating emergency controls.

High-impact actions must require explicit confirmation and appropriate authorization.

### 21.4 Evidence Explorer

Provide:

- Evidence inventory.
- Audit event references.
- Execution trace references.
- Artifact references.
- Integrity verification status.
- Chain-of-custody history.

### 21.5 Recovery Management

Display:

- Remediation tasks.
- Recovery gates.
- Validation results.
- Approvals.
- Restoration history.
- Post-incident review status.

The frontend must not directly execute containment operations. All actions must use authorized backend APIs.

## 22. Incident Response Requirements

| ID | Requirement | Priority |
|---|---|---|
| IR-001 | The platform must support a structured incident record. | Must |
| IR-002 | Incidents must support severity and lifecycle states. | Must |
| IR-003 | Security alerts must be correlatable with executions and audit events. | Must |
| IR-004 | The platform must support incident assignment and ownership. | Must |
| IR-005 | Authorized responders must be able to suspend an agent or version. | Must |
| IR-006 | Authorized responders must be able to cancel affected executions. | Must |
| IR-007 | The platform must support tool and connector isolation. | Must |
| IR-008 | The platform must support workload identity revocation. | Must |
| IR-009 | The platform must support scoped emergency containment. | Must |
| IR-010 | Critical containment actions must be auditable. | Must |
| IR-011 | Evidence must be preserved during investigation. | Must |
| IR-012 | Evidence access and handling must be controlled. | Must |
| IR-013 | Incident timelines must be maintained. | Must |
| IR-014 | Incident response must support automated and human-controlled actions. | Must |
| IR-015 | High-impact recovery actions must require authorized approval. | Must |
| IR-016 | The platform must support recovery validation. | Must |
| IR-017 | Incident response metrics must be available. | Must |
| IR-018 | Security runbooks must be version-controlled. | Must |
| IR-019 | Enterprise SIEM integration must be supported. | Should |
| IR-020 | Enterprise SOAR and ITSM integration should be supported. | Should |
| IR-021 | The platform must support incident evidence export. | Must |
| IR-022 | Incident access must be tenant-scoped and role-controlled. | Must |
| IR-023 | Incident closure must include documented resolution criteria. | Must |
| IR-024 | Post-incident reviews must be supported for significant incidents. | Must |
| IR-025 | Incident containment and recovery procedures must be tested. | Must |

## 23. Implementation Roadmap

### Phase 1 — Incident management foundation

- Define incident domain model.
- Define severity levels.
- Define lifecycle states.
- Implement incident creation and assignment.
- Integrate security alerts.
- Implement incident audit history.

### Phase 2 — Agent-specific containment

- Implement agent suspension.
- Implement execution cancellation.
- Implement tool capability revocation.
- Implement connector isolation.
- Implement scoped emergency controls.
- Test containment propagation across workers.

### Phase 3 — Evidence and investigation

- Implement evidence references.
- Link incidents to audit events and traces.
- Implement evidence integrity checks.
- Add incident timelines.
- Add investigation workflows.

### Phase 4 — Enterprise security integration

- Integrate SIEM.
- Integrate ITSM.
- Add SOAR support where approved.
- Implement incident synchronization.
- Implement security notification workflows.

### Phase 5 — Recovery and continuous improvement

- Implement recovery validation.
- Add controlled service restoration.
- Create response runbooks.
- Conduct incident simulations.
- Test emergency controls.
- Establish post-incident review practices.

## 24. Definition of Done

The incident response architecture is considered implemented when:

- Incidents can be created, classified, assigned and tracked.
- Security alerts can be correlated with platform activity.
- Agents and executions can be suspended or cancelled.
- Connector and workload identities can be isolated or revoked.
- Emergency containment actions are protected and audited.
- Evidence can be preserved and traced.
- Investigation timelines are available.
- Recovery requires defined validation gates.
- Enterprise security integrations are operational where required.
- Runbooks are documented and tested.
- Incident response metrics are available.
- Post-incident reviews are recorded.

## 25. Open Decisions

The following decisions require stakeholder validation:

1. Enterprise incident management platform.
2. SIEM and SOAR products.
3. Incident severity and escalation policy.
4. On-call and incident ownership model.
5. Emergency authorization model.
6. Platform-wide kill-switch implementation.
7. Worker isolation mechanism.
8. Credential revocation integration.
9. Evidence storage and retention requirements.
10. Customer notification responsibilities.
11. Recovery approval requirements.
12. Incident response service-level objectives.
13. Incident simulation and exercise frequency.

## 26. Final Architecture Recommendation

Incident response must be designed into the Agent Harness execution architecture.

The platform must have the technical ability to stop unsafe execution independently of the agent, revoke compromised identities, isolate integrations, and preserve evidence.

The highest-priority implementation capabilities are:

1. Agent suspension and execution cancellation.
2. Tool and connector revocation.
3. Trusted identity and credential containment.
4. Reliable incident audit trails.
5. Evidence preservation.
6. Controlled recovery.

The key architectural principle is:

**An autonomous agent must never be able to prevent the platform from stopping it.**
