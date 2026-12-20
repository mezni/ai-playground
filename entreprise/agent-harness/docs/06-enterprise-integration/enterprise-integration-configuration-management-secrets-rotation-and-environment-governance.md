# INT-017 — Enterprise Integration Configuration Management, Secrets Rotation & Environment Governance

## 1. Purpose

This document defines the configuration and secrets management architecture for the Enterprise Integration Layer.

The objective is to ensure that connectors and integration services receive the correct configuration and credentials at execution time without exposing sensitive information to agents, users, logs, or unauthorized workloads.

The architecture must provide:

- Centralized configuration governance.
- Environment-specific configuration.
- Tenant-aware configuration isolation.
- Secure credential storage and retrieval.
- Automated and controlled secret rotation.
- Configuration versioning and validation.
- Auditable configuration changes.
- Runtime configuration consistency.
- Controlled rollback and recovery.
- Separation between configuration and executable artifacts.

Configuration management and secrets management are related capabilities but must remain distinct. Configuration describes how a component operates; secrets provide sensitive authentication material and must follow stronger protection controls.

## 2. Scope

This document covers:

1. Connector configuration.
2. Runtime configuration.
3. Integration Gateway configuration.
4. Environment-specific configuration.
5. Tenant-specific configuration.
6. Credential references.
7. Secret storage and retrieval.
8. Secret rotation and revocation.
9. Configuration versioning.
10. Configuration validation.
11. Configuration distribution.
12. Configuration audit.
13. Configuration rollback.
14. Environment governance.

This document complements:

- INT-009 — Connector SDK and API Contracts.
- INT-010 — Deployment and Multi-Tenancy.
- INT-011 — Integration Governance and Lifecycle.
- INT-013 — API Security and Zero-Trust Enforcement.
- INT-014 — Connector Runtime.
- INT-016 — Release Management and Progressive Delivery.

## 3. Architecture Principles

### 3.1 Separation of configuration and secrets

Configuration must never contain raw credentials.

Instead, configuration references a managed secret or credential binding.

Example:

```yaml
connector:
  id: github-connector

  configuration:
    base_url: https://api.github.com
    timeout_seconds: 30
    max_retries: 3

  authentication:
    type: oauth2
    credential_reference: credential://tenant/github-integration
```

The reference is not the credential itself.

### 3.2 Centralized secret management

Secrets must be stored in an approved enterprise secrets manager.

The platform must not create its own unencrypted secret store.

### 3.3 Least privilege

A connector receives only the credentials and configuration required for its authorized operation.

### 3.4 Runtime injection

Secrets are resolved and injected at execution time through the Credential Broker.

Agents must never receive raw connector credentials.

### 3.5 Versioned configuration

Every configuration change must create an identifiable revision.

### 3.6 Environment isolation

Development, testing, staging, and production configurations must remain isolated.

Production secrets must never be reused in lower environments.

### 3.7 No secret persistence in execution state

Secrets must not be included in:

- Workflow checkpoints.
- Agent context.
- Execution payloads.
- Tool-call arguments visible to agents.
- Logs.
- Traces.
- Test reports.
- Artifacts.
- Error messages.

## 4. Configuration Architecture

The configuration architecture contains the following logical components:

1. Configuration Management Service.
2. Configuration Registry.
3. Configuration Schema Registry.
4. Environment Configuration Manager.
5. Tenant Configuration Manager.
6. Credential Broker.
7. Enterprise Secrets Manager.
8. Runtime Configuration Resolver.
9. Configuration Validation Engine.
10. Audit Service.
11. Policy Decision Point.

### 4.1 High-level architecture

```mermaid
flowchart TB
    ADMIN["Platform Administrator"]
    TENANT["Tenant Administrator"]
    UI["Configuration Management UI"]

    API["Configuration Management API"]
    POLICY["Policy Decision Point"]
    REGISTRY["Configuration Registry"]
    SCHEMA["Schema Registry"]
    ENV["Environment Manager"]
    TENANTCFG["Tenant Configuration Manager"]

    BROKER["Credential Broker"]
    SECRETS["Enterprise Secrets Manager"]

    GATEWAY["Tool Execution Gateway"]
    RUNTIME["Connector Runtime"]
    AUDIT["Audit Service"]

    ADMIN --> UI
    TENANT --> UI
    UI --> API

    API --> POLICY
    API --> REGISTRY
    API --> SCHEMA
    API --> ENV
    API --> TENANTCFG

    GATEWAY --> POLICY
    GATEWAY --> RUNTIME
    RUNTIME --> ENV
    RUNTIME --> TENANTCFG
    RUNTIME --> BROKER
    BROKER --> SECRETS

    API --> AUDIT
    BROKER --> AUDIT
    RUNTIME --> AUDIT
```

The Configuration Management Service manages non-secret configuration.

The Credential Broker resolves secret references and enforces access controls.

The Enterprise Secrets Manager remains the authoritative storage system for secret material.

## 5. Configuration Domains

The platform must distinguish several configuration scopes.

| Scope | Description | Owner |
|---|---|---|
| Platform | Global platform behavior | Platform administrator |
| Environment | Development, staging, production settings | Platform operations |
| Integration | Connector-specific defaults | Integration owner |
| Tenant | Tenant-specific settings | Tenant administrator |
| Project | Project-specific integration settings | Authorized project owner |
| Runtime | Worker and execution parameters | Platform operations |
| Operation | Operation-specific parameters | Connector contract |

### 5.1 Configuration precedence

Configuration inheritance must be explicit and deterministic.

Recommended resolution order:

1. Platform security constraints.
2. Environment configuration.
3. Connector configuration.
4. Tenant configuration.
5. Project configuration.
6. Operation-level permitted overrides.

Security constraints cannot be overridden by lower-precedence configuration.

### 5.2 Prohibited overrides

Tenant and project administrators must not override:

- Platform security requirements.
- Runtime isolation settings.
- Mandatory credential protections.
- Global egress restrictions.
- Mandatory audit controls.
- Certification requirements.
- Platform-enforced authorization policies.

## 6. Configuration Data Model

### 6.1 Configuration definition

A configuration definition describes the available settings for a connector or service.

It includes:

- Configuration schema ID.
- Schema version.
- Required fields.
- Optional fields.
- Field types.
- Default values.
- Validation constraints.
- Sensitive-field classification.
- Permitted override scopes.
- Deprecation information.

### 6.2 Configuration instance

A configuration instance contains the actual non-secret values associated with a scope.

Example:

```yaml
configuration:
  connector_id: jira-connector
  environment: production
  tenant_id: tenant-001
  version: 3

  values:
    base_url: https://company.atlassian.net
    timeout_seconds: 30
    max_retries: 2
    page_size: 100

  credential_bindings:
    primary:
      credential_reference: credential://tenant-001/jira
```

The example is illustrative. Actual tenant identifiers must come from trusted identity context.

### 6.3 Configuration revision

Every configuration update creates a new immutable revision.

A revision must contain:

- Configuration ID.
- Revision number.
- Schema version.
- Scope.
- Values or protected references.
- Author.
- Timestamp.
- Change reason.
- Approval reference where required.
- Previous revision reference.
- Validation result.

Configuration history must not be silently overwritten.

## 7. Configuration Schema Management

### 7.1 Schema validation

Configuration must be validated before activation.

Validation includes:

- Required fields.
- Data types.
- Allowed values.
- Numeric boundaries.
- URL format.
- Endpoint restrictions.
- Cross-field dependencies.
- Connector compatibility.
- Environment constraints.
- Secret reference validity.

### 7.2 Schema evolution

Configuration schema changes must support:

- Backward-compatible additions.
- Deprecation.
- Explicit migration.
- Breaking version changes.
- Validation against supported connector versions.

A configuration schema must not be changed in a way that silently invalidates active deployments.

### 7.3 Sensitive fields

Schemas must classify fields that require protected handling.

Sensitive configuration fields must be represented as secret references, not raw values.

## 8. Secret Management Architecture

### 8.1 Secret categories

The platform may manage references to:

- API keys.
- OAuth client secrets.
- Access tokens.
- Refresh tokens.
- Database credentials.
- Certificates.
- Private keys.
- Service account credentials.
- Provider-specific authentication material.

### 8.2 Enterprise secrets manager

The secrets manager must provide:

- Encryption at rest.
- Encryption in transit.
- Access control.
- Secret versioning.
- Rotation support.
- Revocation.
- Audit events.
- Access monitoring.
- Availability and recovery mechanisms.

Potential implementations include enterprise vault services or managed cloud secret stores.

The platform should abstract provider-specific APIs behind the Credential Broker.

### 8.3 Credential Broker

The Credential Broker is the only approved platform component for retrieving connector secrets.

Responsibilities:

1. Validate trusted workload identity.
2. Validate tenant context.
3. Validate connector identity.
4. Validate credential reference.
5. Evaluate authorization policy.
6. Retrieve the secret from the approved secrets manager.
7. Provide the secret to the authorized runtime through a protected channel.
8. Record access metadata.
9. Enforce access and usage constraints.

The Credential Broker must not expose secret values through ordinary API responses.

## 9. Runtime Secret Injection

Secrets must be injected only when the connector requires them.

### 9.1 Execution sequence

```mermaid
sequenceDiagram
    participant G as Tool Execution Gateway
    participant P as Policy Engine
    participant R as Connector Runtime
    participant B as Credential Broker
    participant S as Secrets Manager
    participant C as Connector

    G->>P: Evaluate operation and identity
    P-->>G: Authorization decision
    G->>R: Authorized execution request
    R->>B: Resolve credential reference
    B->>P: Validate credential access
    P-->>B: Permit
    B->>S: Retrieve secret version
    S-->>B: Secret material
    B-->>R: Protected credential delivery
    R->>C: Execute with credential
    C-->>R: Operation result
    R-->>G: Sanitized execution result
```

### 9.2 Injection requirements

- Secrets must be scoped to the execution.
- Secret exposure must be minimized.
- Secrets must not be passed to the LLM.
- Secrets must not be included in agent-visible tool results.
- Secret material must be removed from temporary storage when no longer needed.
- Runtime memory and process isolation must be considered.
- Secret retrieval must be authorized for each relevant execution context.

### 9.3 Credential access metadata

Audit events should record:

- Credential reference.
- Secret version identifier.
- Connector identity.
- Runtime workload identity.
- Tenant scope.
- Execution ID.
- Access decision.
- Timestamp.
- Outcome.

The audit event must not include the secret value.

## 10. Secret Rotation Strategy

Secret rotation is required to reduce the impact of credential compromise and satisfy enterprise security policies.

### 10.1 Rotation types

| Type | Description |
|---|---|
| Scheduled | Rotation at defined intervals |
| Event-driven | Rotation after a security event |
| Manual | Authorized administrator initiates rotation |
| Provider-driven | External provider changes credential |
| Emergency | Immediate replacement after suspected compromise |

### 10.2 Rotation lifecycle

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> ROTATION_PENDING
    ROTATION_PENDING --> ROTATING
    ROTATING --> VALIDATING
    VALIDATING --> ACTIVE_NEW_VERSION
    VALIDATING --> ROTATION_FAILED
    ROTATION_FAILED --> ROTATION_PENDING
    ACTIVE_NEW_VERSION --> OLD_VERSION_REVOKED
    OLD_VERSION_REVOKED --> ACTIVE
    ACTIVE --> REVOKED
    REVOKED --> [*]
```

The state model must distinguish the newly activated credential from the previous credential version.

### 10.3 Safe rotation sequence

1. Rotation is scheduled or triggered.
2. A new credential is generated or provisioned.
3. The new credential is stored in the secrets manager.
4. The Credential Broker validates its availability.
5. A controlled connectivity test is executed.
6. The new version is activated.
7. New executions use the new credential.
8. Existing executions follow the approved transition policy.
9. The old credential is revoked when safe.
10. Rotation evidence is recorded.

### 10.4 Zero-downtime rotation

Where provider capabilities allow, use overlapping credentials:

- Create new credential.
- Validate new credential.
- Activate new credential.
- Confirm successful use.
- Revoke old credential.

Where overlap is not supported, the platform must define a maintenance or controlled interruption procedure.

### 10.5 Rotation failure

If the new credential fails validation:

- Do not activate it.
- Preserve the previous credential only if it remains valid and safe.
- Record the failure.
- Notify authorized operators.
- Apply retry and escalation policies.
- Avoid uncontrolled repeated authentication attempts.

### 10.6 Emergency rotation

When compromise is suspected:

- Revoke the compromised credential.
- Block further use.
- Issue a replacement credential.
- Update the managed reference.
- Validate the replacement.
- Review recent credential access.
- Identify potentially affected executions.
- Create an incident record.

Emergency security revocation takes precedence over availability.

## 11. Credential Lifecycle Management

Credentials must follow a controlled lifecycle:

- CREATED.
- VALIDATING.
- ACTIVE.
- ROTATION_PENDING.
- ROTATING.
- EXPIRED.
- REVOKED.
- DISABLED.

Every transition must be authorized and auditable.

The platform must detect credentials approaching expiry and notify responsible administrators.

A revoked credential must not become usable through cached references or stale configuration.

## 12. Configuration Distribution

### 12.1 Distribution principles

Configuration must be delivered securely and consistently.

The platform should avoid copying configuration into uncontrolled worker-local files or persistent shared storage.

### 12.2 Runtime configuration resolution

At execution time:

1. Resolve the connector and environment.
2. Load the approved configuration revision.
3. Validate the configuration against the schema.
4. Apply allowed tenant and project overrides.
5. Enforce platform constraints.
6. Resolve authorized credential references.
7. Create an execution-scoped configuration context.
8. Execute the connector.
9. Record the configuration revision used.

### 12.3 Configuration consistency

Every execution must use a clearly identifiable configuration snapshot.

Configuration changes during an active execution must not silently alter the execution context.

The platform may use immutable configuration snapshots or equivalent revision-pinned references.

### 12.4 Caching

Configuration caching may be used for performance.

However:

- Cache entries must be tenant-aware.
- Secret values must not be cached in ordinary configuration caches.
- Cache invalidation must be reliable.
- Revocation must not be defeated by stale authorization or credential state.
- Cache lifetime must reflect security requirements.

## 13. Environment Governance

### 13.1 Environment separation

The platform must support:

- Development.
- Test.
- Integration.
- Staging.
- Production.

Each environment must have separate configuration and credential scopes.

### 13.2 Promotion strategy

Configuration should be promoted through controlled environments using the same schema and validation process.

Environment-specific values must be supplied through approved environment bindings.

Production credentials must not be copied from staging.

### 13.3 Environment controls

| Control | Development | Test | Staging | Production |
|---|---|---|---|---|
| Production secrets | Prohibited | Prohibited | Prohibited by default | Approved |
| Synthetic data | Recommended | Required by default | Required by default | Workload-dependent |
| External provider access | Sandbox | Sandbox | Sandbox or controlled test account | Approved endpoints |
| Configuration changes | Developer scope | Controlled | Reviewed | Approved |
| Debug logging | Restricted | Controlled | Restricted | Strictly restricted |
| Deployment approval | Standard | Standard | Required by policy | Required |

### 13.4 Production configuration changes

Production changes must follow a controlled workflow:

1. Submit configuration change.
2. Validate schema.
3. Evaluate policy.
4. Assess operational impact.
5. Require approval when risk warrants it.
6. Activate revision.
7. Monitor behavior.
8. Preserve previous revision for recovery.
9. Record audit evidence.

## 14. Configuration Rollback

Configuration rollback must restore a previously approved configuration revision.

It must not automatically restore revoked or compromised secrets.

### 14.1 Rollback controls

- Validate target revision.
- Confirm schema compatibility.
- Re-evaluate security policy.
- Confirm referenced credentials remain valid.
- Confirm connector compatibility.
- Record rollback authorization.
- Monitor post-rollback behavior.

### 14.2 Secret rollback distinction

Secret rotation rollback is not equivalent to configuration rollback.

A previous secret version may have been revoked or compromised. The platform must verify its status before any reuse.

## 15. Multi-Tenant Configuration Isolation

Configuration and credentials must be isolated by tenant.

Required controls:

- Tenant-aware configuration identifiers.
- Tenant-scoped credential references.
- Authorization on every read and update.
- Tenant-aware cache keys.
- Database isolation.
- Audit isolation.
- Environment separation.
- No cross-tenant secret resolution.

The platform must reject requests where the tenant context in a configuration reference conflicts with the trusted execution identity.

## 16. Configuration Security

### 16.1 Threats

| Threat | Mitigation |
|---|---|
| Secret leakage | Credential Broker and redaction |
| Unauthorized configuration changes | RBAC/ABAC and approval |
| Cross-tenant access | Tenant-aware authorization |
| Stale credential use | Revocation and cache controls |
| Malicious configuration | Schema and policy validation |
| Configuration tampering | Versioning and integrity checks |
| Secret exposure in traces | Redaction and capture controls |
| Privilege escalation | Platform-enforced constraints |
| Compromised deployment identity | Least privilege and credential rotation |
| Uncontrolled configuration drift | Reconciliation and monitoring |

### 16.2 Configuration integrity

Configuration changes must be traceable to an authorized actor and revision.

For high-risk settings, integrity verification and approval evidence must be retained.

### 16.3 Logging and redaction

The platform must redact:

- API keys.
- Passwords.
- Access tokens.
- Refresh tokens.
- Private keys.
- Authorization headers.
- Sensitive connection strings.

Redaction must apply before information reaches logs, traces, metrics labels, error responses, or support exports.

## 17. Observability and Audit

### 17.1 Configuration events

Record:

- Configuration created.
- Configuration updated.
- Configuration validated.
- Configuration approved.
- Configuration activated.
- Configuration rolled back.
- Configuration disabled.

### 17.2 Credential events

Record:

- Credential reference created.
- Credential access attempted.
- Credential access granted or denied.
- Rotation initiated.
- Rotation completed.
- Rotation failed.
- Credential expired.
- Credential revoked.

### 17.3 Metrics

- Active configuration revisions.
- Invalid configuration count.
- Configuration validation latency.
- Secret retrieval latency.
- Secret retrieval failure rate.
- Credential rotation success rate.
- Expired credentials.
- Revoked credential access attempts.
- Configuration drift.
- Secret access anomalies.

## 18. Configuration Management Frontend

The frontend should provide a dedicated Configuration and Credentials area.

### 18.1 Configuration management

Users should be able to:

- View configuration schemas.
- Create configuration revisions.
- Validate configuration.
- Compare revisions.
- Submit changes for approval.
- Activate approved revisions.
- Roll back eligible revisions.
- View configuration history.

### 18.2 Credential management

Authorized users should be able to:

- Register credential references.
- Associate credentials with connectors.
- View credential metadata.
- Trigger rotation.
- Review rotation status.
- Revoke credentials.
- Review access audit history.

Raw secret values must not be displayed after provisioning.

### 18.3 Environment management

The interface should display:

- Environment.
- Active configuration revision.
- Connector version.
- Credential reference status.
- Pending configuration changes.
- Drift indicators.
- Validation status.
- Approval status.

## 19. API Design

Illustrative endpoints:

```http
POST /api/v1/integrations/configurations
GET  /api/v1/integrations/configurations/{configuration_id}
POST /api/v1/integrations/configurations/{configuration_id}/validate
POST /api/v1/integrations/configurations/{configuration_id}/approve
POST /api/v1/integrations/configurations/{configuration_id}/activate
POST /api/v1/integrations/configurations/{configuration_id}/rollback

GET  /api/v1/integrations/configurations/{configuration_id}/revisions
GET  /api/v1/integrations/configurations/{configuration_id}/diff

POST /api/v1/integrations/credentials
GET  /api/v1/integrations/credentials/{credential_id}
POST /api/v1/integrations/credentials/{credential_id}/rotate
POST /api/v1/integrations/credentials/{credential_id}/revoke
GET  /api/v1/integrations/credentials/{credential_id}/audit

GET  /api/v1/integrations/environments/{environment_id}/configuration-status
```

Credential provisioning must use protected channels and must never return secret values in ordinary API responses.

## 20. Backend Module Structure

Proposed module:

```text
backend/src/agent_harness/
└── integration/
    ├── configuration/
    │   ├── domain/
    │   │   ├── configuration.py
    │   │   ├── configuration_revision.py
    │   │   ├── configuration_schema.py
    │   │   ├── environment.py
    │   │   └── configuration_scope.py
    │   ├── application/
    │   │   ├── create_configuration.py
    │   │   ├── validate_configuration.py
    │   │   ├── activate_configuration.py
    │   │   └── rollback_configuration.py
    │   ├── infrastructure/
    │   │   ├── configuration_repository.py
    │   │   ├── schema_registry.py
    │   │   └── configuration_resolver.py
    │   └── api/
    │
    └── credentials/
        ├── domain/
        │   ├── credential_reference.py
        │   ├── credential_lifecycle.py
        │   └── rotation_policy.py
        ├── application/
        │   ├── resolve_credential.py
        │   ├── rotate_credential.py
        │   ├── revoke_credential.py
        │   └── validate_credential.py
        ├── infrastructure/
        │   ├── secrets_provider.py
        │   ├── credential_broker.py
        │   └── credential_audit.py
        └── api/
```

The Credential Broker should have a narrow interface and should not expose general-purpose secret-management functionality to connector code.

## 21. Data Model

| Entity | Responsibility |
|---|---|
| ConfigurationSchema | Defines allowed configuration |
| Configuration | Logical configuration identity |
| ConfigurationRevision | Immutable configuration version |
| ConfigurationBinding | Associates configuration with a scope |
| Environment | Defines deployment environment |
| CredentialReference | Identifies a managed credential |
| CredentialVersion | References a provider-managed secret version |
| RotationPolicy | Defines rotation requirements |
| RotationExecution | Records rotation workflow |
| ConfigurationApproval | Records change approval |
| ConfigurationAuditEvent | Records configuration activity |

Secret material itself must not be stored in these application tables.

## 22. Operational Recovery

The platform must define recovery procedures for:

- Secrets Manager outage.
- Credential Broker outage.
- Credential expiration.
- Credential compromise.
- Failed rotation.
- Configuration corruption.
- Configuration registry outage.
- Configuration drift.
- Incorrect environment assignment.

For protected operations, the platform must fail closed when credential authorization or secret integrity cannot be established.

Availability mechanisms must not weaken the security guarantees of credential access.

## 23. Requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-017-001 | The platform shall manage connector configuration centrally. | P0 |
| INT-017-002 | Configuration shall be separated from secret material. | P0 |
| INT-017-003 | Configuration schemas shall be versioned. | P0 |
| INT-017-004 | Configuration revisions shall be immutable. | P0 |
| INT-017-005 | The platform shall validate configuration before activation. | P0 |
| INT-017-006 | The platform shall support platform, environment, tenant, and project scopes. | P0 |
| INT-017-007 | Platform security constraints shall not be overridden by tenant configuration. | P0 |
| INT-017-008 | The platform shall support environment-specific configuration. | P0 |
| INT-017-009 | The platform shall isolate environment credentials. | P0 |
| INT-017-010 | Secrets shall be stored in an approved secrets manager. | P0 |
| INT-017-011 | The Credential Broker shall be the approved secret retrieval boundary. | P0 |
| INT-017-012 | Secret retrieval shall require workload and tenant authorization. | P0 |
| INT-017-013 | Secrets shall not be exposed to agent reasoning context. | P0 |
| INT-017-014 | Secrets shall not be persisted in execution checkpoints. | P0 |
| INT-017-015 | The platform shall support credential rotation. | P0 |
| INT-017-016 | The platform shall support emergency credential revocation. | P0 |
| INT-017-017 | The platform shall validate new credentials before activation where possible. | P0 |
| INT-017-018 | The platform shall support credential expiry monitoring. | P1 |
| INT-017-019 | The platform shall record credential access audit events. | P0 |
| INT-017-020 | The platform shall redact secrets from logs and traces. | P0 |
| INT-017-021 | The platform shall support configuration rollback. | P1 |
| INT-017-022 | Configuration rollback shall validate credential status. | P0 |
| INT-017-023 | The platform shall support configuration revision comparison. | P1 |
| INT-017-024 | The platform shall enforce tenant configuration isolation. | P0 |
| INT-017-025 | The platform shall prevent cross-tenant credential resolution. | P0 |
| INT-017-026 | Configuration changes shall be auditable. | P0 |
| INT-017-027 | High-risk configuration changes shall require approval. | P0 |
| INT-017-028 | The platform shall support controlled configuration promotion. | P1 |
| INT-017-029 | The platform shall detect configuration drift. | P1 |
| INT-017-030 | The platform shall record the configuration revision used by each execution. | P0 |
| INT-017-031 | The platform shall support secret rotation failure recovery. | P1 |
| INT-017-032 | The platform shall enforce environment-specific configuration policies. | P0 |

## 24. Implementation Roadmap

### Phase 1 — Configuration foundation

- Define configuration schemas.
- Implement configuration registry.
- Implement immutable revisions.
- Implement validation.
- Establish environment and tenant scopes.

### Phase 2 — Credential Broker

- Define credential reference contract.
- Integrate enterprise secrets manager.
- Implement workload identity validation.
- Implement authorization checks.
- Add credential access audit.

### Phase 3 — Runtime integration

- Implement runtime configuration resolution.
- Add execution-scoped credential injection.
- Add configuration revision pinning.
- Integrate redaction controls.
- Validate tenant isolation.

### Phase 4 — Rotation and recovery

- Implement credential lifecycle.
- Add rotation workflows.
- Add expiration monitoring.
- Implement emergency revocation.
- Add recovery and reconciliation procedures.

### Phase 5 — Governance and frontend

- Add approval workflows.
- Add revision comparison.
- Add environment governance dashboard.
- Add credential management interface.
- Add configuration drift detection.

## 25. Definition of Done

The INT-017 architecture is ready for implementation when:

- Configuration scopes are defined.
- Configuration precedence is approved.
- Schema versioning is specified.
- Immutable revision management is defined.
- Credential Broker responsibilities are documented.
- Enterprise secrets manager integration is specified.
- Runtime injection controls are defined.
- Rotation and revocation workflows are documented.
- Environment isolation is established.
- Tenant isolation requirements are defined.
- Configuration rollback rules are specified.
- Audit and redaction requirements are documented.
- Implementation ownership is agreed.

## 26. Architecture Decisions

| ID | Decision |
|---|---|
| ADR-INT-017-001 | Separate configuration management from secret management. |
| ADR-INT-017-002 | Use an enterprise secrets manager as the authoritative secret store. |
| ADR-INT-017-003 | Use the Credential Broker as the controlled secret retrieval boundary. |
| ADR-INT-017-004 | Inject credentials at execution time. |
| ADR-INT-017-005 | Never expose connector credentials to agent reasoning. |
| ADR-INT-017-006 | Use immutable configuration revisions. |
| ADR-INT-017-007 | Enforce platform, environment, tenant, and project configuration scopes. |
| ADR-INT-017-008 | Enforce platform security constraints above tenant-level configuration. |
| ADR-INT-017-009 | Support controlled credential rotation and emergency revocation. |
| ADR-INT-017-010 | Record configuration and credential references used by every execution without recording secret values. |

## 27. Final Architecture Decision

The Enterprise Integration Layer shall implement centralized configuration governance and a dedicated Credential Broker integrated with an enterprise secrets manager.

Configuration shall be versioned, validated, environment-aware, and tenant-isolated.

Credentials shall be retrieved only through authorized runtime execution paths and injected at execution time.

The platform shall support automated rotation, emergency revocation, auditability, and controlled recovery without exposing secret material to agents or general application components.

The guiding principle is:

**Configuration determines how an integration operates; the Credential Broker determines whether and how it receives the identity material required to operate securely.**
