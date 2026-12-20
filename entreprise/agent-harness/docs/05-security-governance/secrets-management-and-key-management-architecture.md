# Secrets Management & Key Management Architecture

**Document ID:** DOC-31  
**Status:** Proposed  
**Category:** Security & Governance  
**Version:** 1.0

---

## 1. Purpose

This document defines the secrets and cryptographic key management architecture for the Agent Harness.

The platform interacts with enterprise systems, LLM providers, databases, message brokers, object storage, identity providers, and external connectors.

These interactions require credentials and cryptographic material, including:

- API keys.
- OAuth client secrets.
- Access and refresh tokens.
- Database credentials.
- Service credentials.
- Certificates and private keys.
- Encryption keys.
- Signing keys.
- Webhook verification secrets.

Uncontrolled secret distribution creates a major security risk, particularly in an agent platform where autonomous execution and tool usage are core capabilities.

The platform must ensure that secrets are never exposed to agents unnecessarily and that all credential access is authenticated, authorized, scoped, and auditable.

### Objectives

1. Centralize secret storage and management.
2. Prevent agents from directly accessing unrestricted credentials.
3. Establish secure workload identity.
4. Implement controlled credential retrieval.
5. Support automatic rotation and revocation.
6. Establish centralized cryptographic key management.
7. Protect encryption keys and sensitive configuration.
8. Maintain complete auditability.
9. Support tenant-specific secret isolation.
10. Enable secure integration with enterprise systems.

---

## 2. Architecture Principles

| Principle | Description |
|---|---|
| Centralized storage | Secrets are stored in approved secret management systems. |
| Least privilege | Services access only required secrets. |
| Zero Trust | Every secret access is authenticated and authorized. |
| No agent access | Agents do not receive unrestricted secret material. |
| Short-lived credentials | Prefer temporary credentials over long-lived credentials. |
| Separation of duties | Secret administration and application administration are separated. |
| Rotation | Credentials and keys support controlled rotation. |
| Auditability | Secret access and key operations are recorded. |
| Encryption | Sensitive information is encrypted at rest and in transit. |
| Revocation | Compromised credentials can be revoked rapidly. |

The platform must never embed production secrets in agent definitions, source code, container images, configuration files, prompts, or frontend applications.

---

## 3. Secrets and Cryptographic Material

The platform must distinguish between different types of protected material.

### 3.1 Secret categories

| Category | Examples | Purpose |
|---|---|---|
| Application secrets | Database credentials, broker credentials | Service authentication |
| Integration secrets | GitHub tokens, Jira credentials | Enterprise connectivity |
| LLM credentials | Provider API keys | Model access |
| OAuth secrets | Client secrets, refresh tokens | Delegated or service authentication |
| Certificates | TLS certificates | Transport authentication |
| Webhook secrets | Signature verification keys | Request authenticity |
| Encryption keys | Data encryption keys | Data confidentiality |
| Signing keys | Private signing keys | Integrity and authenticity |

### 3.2 Secret classification

Secrets must be classified according to their impact and access requirements.

Examples:

- Platform infrastructure credentials: restricted.
- Production connector credentials: restricted.
- Development-only credentials: confidential or restricted according to policy.
- Temporary access tokens: restricted.
- Public certificates: generally not secret, but still require integrity protection.

Private keys and authentication tokens must never be treated as ordinary configuration values.

---

## 4. High-Level Architecture

The platform should introduce two related services:

1. **Credential Broker** — manages authorized access to application and integration credentials.
2. **Key Management Service** — manages cryptographic keys and encryption operations through an approved KMS.

### Architecture diagram

```mermaid
flowchart TB
    subgraph PLATFORM["Agent Harness Platform"]
        API["FastAPI Control Plane"]
        RUNTIME["Agent Runtime"]
        GATEWAY["Tool Execution Gateway"]
        WORKERS["Execution Workers"]
        INTEGRATION["Integration Layer"]

        BROKER["Credential Broker"]
        KEY_SERVICE["Key Management Abstraction"]
        AUDIT["Security Audit Service"]
    end

    subgraph IDENTITY["Identity Infrastructure"]
        IDP["Enterprise Identity Provider"]
        WORKLOAD["Workload Identity"]
    end

    subgraph SECURITY["Enterprise Security Infrastructure"]
        VAULT["Secrets Manager / Vault"]
        KMS["Enterprise KMS / HSM"]
    end

    subgraph EXTERNAL["External Services"]
        GITHUB["GitHub / GitLab"]
        LLM["LLM Providers"]
        DB["Enterprise Databases"]
    end

    API --> WORKLOAD
    RUNTIME --> GATEWAY
    GATEWAY --> BROKER
    WORKERS --> BROKER
    INTEGRATION --> BROKER

    BROKER --> VAULT
    KEY_SERVICE --> KMS

    GATEWAY --> KEY_SERVICE
    WORKERS --> KEY_SERVICE

    WORKLOAD --> IDP
    IDP --> WORKLOAD

    INTEGRATION --> GITHUB
    INTEGRATION --> DB
    GATEWAY --> LLM

    BROKER --> AUDIT
    KEY_SERVICE --> AUDIT
    GATEWAY --> AUDIT
```

The diagram represents logical components. The Credential Broker and Key Management Abstraction may initially be implemented as modules within the platform, provided their security boundaries and interfaces remain explicit.

---

## 5. Workload Identity

Services must authenticate using workload identities rather than relying on static credentials wherever possible.

### 5.1 Workload identity examples

| Workload | Identity |
|---|---|
| FastAPI Control Plane | API workload identity |
| Agent Worker | Execution worker identity |
| Integration Worker | Integration workload identity |
| LLM Gateway | LLM Gateway identity |
| Credential Broker | Credential Broker identity |
| Evaluation Worker | Evaluation workload identity |

### 5.2 Identity requirements

- Use the enterprise identity provider or supported cloud workload identity mechanism.
- Authenticate service-to-service communication.
- Apply short-lived identity tokens.
- Validate issuer, audience, expiry, and signature.
- Prevent token reuse across unrelated services.
- Restrict workload identities to approved secret paths and operations.
- Support identity revocation.
- Audit workload identity access.

Workload identities must be environment-specific.

Development, staging, and production workloads must not share unrestricted credentials.

### 5.3 Service authentication

The platform should use:

- OIDC-based workload identity where supported.
- Managed identities in cloud environments where available.
- Mutual TLS where appropriate.
- Short-lived service tokens.
- Explicit audience and scope validation.

Static service credentials should be a fallback, not the default design.

---

## 6. Credential Broker

The Credential Broker is the controlled interface between platform services and the enterprise secrets manager.

Its primary responsibility is to resolve an authorized credential for a specific operation without exposing unnecessary secret material to the agent runtime.

### 6.1 Responsibilities

- Authenticate requesting workloads.
- Validate execution context.
- Verify authorization.
- Resolve connector identity.
- Retrieve approved secrets.
- Support credential leasing and short-lived tokens.
- Enforce secret access policies.
- Handle rotation and revocation.
- Record access metadata.
- Prevent unauthorized credential forwarding.

### 6.2 Credential resolution flow

```mermaid
sequenceDiagram
    participant A as Agent Runtime
    participant G as Tool Gateway
    participant P as Policy Engine
    participant B as Credential Broker
    participant V as Secrets Manager
    participant I as Integration Adapter
    participant E as Enterprise System

    A->>G: Request tool operation
    G->>P: Authorize operation
    P-->>G: Permit

    G->>B: Resolve connector credential
    B->>V: Retrieve scoped credential
    V-->>B: Credential material

    B-->>I: Secure credential delivery
    I->>E: Execute authorized operation
    E-->>I: Result
    I-->>G: Normalized result
    G-->>A: Tool result
```

The credential must be delivered directly to the trusted execution adapter through a protected mechanism. It must not be returned in the agent-facing tool response.

### 6.3 Credential access policy

A credential request should be evaluated against:

- Requesting workload identity.
- Tenant.
- Connector.
- Tool operation.
- Resource scope.
- Execution ID.
- Environment.
- Secret version.
- Requested lifetime.
- Applicable policy.

A worker that is authorized to retrieve a GitHub connector credential must not automatically be authorized to retrieve a production database administrator credential.

### 6.4 Credential delivery

Preferred mechanisms include:

1. Short-lived token issuance.
2. Workload identity federation.
3. In-memory delivery to a trusted adapter.
4. Secure secret references resolved by the adapter.

Avoid:

- Writing credentials to temporary files without strict controls.
- Passing secrets through general-purpose message queues.
- Storing credentials in workflow checkpoints.
- Exposing credentials in environment variables shared with untrusted processes.
- Returning credentials to the agent as tool output.

---

## 7. Enterprise Connector Credentials

Each enterprise connector must have an explicit credential model.

### Examples

| Connector | Preferred authentication |
|---|---|
| GitHub | GitHub App installation tokens |
| GitLab | OAuth or scoped access tokens |
| Microsoft Graph | OAuth 2.0 / workload identity |
| AWS | IAM roles and temporary credentials |
| Azure | Managed identity |
| Google Cloud | Workload identity federation |
| Databases | Short-lived credentials where supported |
| Internal APIs | OAuth client credentials or workload identity |

### 7.1 User-delegated access

Some operations must execute under a user's delegated permissions.

The platform must distinguish:

- User-delegated credentials.
- Connector service credentials.
- Platform workload credentials.

A delegated token must be scoped to the intended user, connector, tenant, resource, and operation.

It must not be silently replaced with a more privileged service credential when delegation fails.

### 7.2 Service identity access

Some automated operations may use connector service identities.

Such identities must:

- Be explicitly approved.
- Have narrowly scoped permissions.
- Be assigned to an owning team.
- Have a defined lifecycle.
- Support revocation.
- Be monitored for abnormal activity.

---

## 8. Secret Lifecycle Management

Secrets must have a controlled lifecycle.

```mermaid
stateDiagram-v2
    [*] --> Created
    Created --> Validated
    Validated --> Active
    Active --> RotationPending
    RotationPending --> Active
    Active --> Suspended
    Active --> Revoked
    Suspended --> Active
    Suspended --> Revoked
    Revoked --> Archived
    Archived --> [*]
```

### Lifecycle stages

1. Creation.
2. Validation.
3. Secure storage.
4. Controlled distribution.
5. Monitoring.
6. Rotation.
7. Revocation.
8. Expiration.
9. Secure removal.

### 8.1 Rotation

Rotation must support:

- Scheduled rotation.
- Emergency rotation.
- Versioned secret storage.
- Controlled transition between old and new credentials.
- Validation before activation.
- Rollback where safe and supported.
- Consumer notification.
- Audit events.

The platform must avoid a rotation process that causes workers to continue using stale credentials indefinitely.

### 8.2 Revocation

Emergency revocation must be supported for:

- Compromised API keys.
- Exposed access tokens.
- Compromised connector identities.
- Compromised workload identities.
- Certificates with suspected compromise.
- Cryptographic keys with suspected compromise.

Revocation must propagate to caches, workers, active sessions, and dependent services as applicable.

---

## 9. Key Management Architecture

The Key Management Service provides a common abstraction over an enterprise KMS or HSM.

It must not implement its own cryptographic algorithms.

### 9.1 Key categories

| Key type | Purpose |
|---|---|
| Data Encryption Key (DEK) | Encrypt application data. |
| Key Encryption Key (KEK) | Encrypt or wrap DEKs. |
| Signing key | Sign approved data or messages. |
| Verification key | Validate signatures. |
| TLS private key | Authenticate secure transport endpoints. |
| Backup encryption key | Protect backup data. |

### 9.2 Envelope encryption

The recommended approach for sensitive stored data is envelope encryption.

- Generate or obtain a DEK.
- Encrypt application data using the DEK.
- Wrap the DEK using a KEK managed by KMS.
- Store encrypted data and wrapped DEK.
- Retrieve the DEK only through an authorized decryption process.

```mermaid
sequenceDiagram
    participant APP as Application
    participant KMS as Enterprise KMS
    participant DB as Database / Object Storage

    APP->>KMS: Request data encryption key
    KMS-->>APP: Plaintext DEK + wrapped DEK

    APP->>APP: Encrypt data using DEK
    APP->>DB: Store ciphertext and wrapped DEK

    Note over APP,DB: Plaintext DEK is removed from memory when no longer needed.

    DB-->>APP: Retrieve ciphertext and wrapped DEK
    APP->>KMS: Request DEK unwrap
    KMS-->>APP: Authorized DEK
    APP->>APP: Decrypt data
```

The implementation must minimize plaintext key lifetime in memory and prevent key material from appearing in logs, traces, crash dumps, or persistent application state.

### 9.3 Key lifecycle

- Key creation.
- Activation.
- Controlled use.
- Rotation.
- Suspension.
- Revocation.
- Retirement.
- Destruction.

Key destruction must account for dependencies, legal holds, backups, and recovery requirements.

### 9.4 Key rotation

The platform should support:

- Scheduled key rotation.
- Versioned keys.
- Encryption with the current active key.
- Decryption using permitted historical key versions.
- Re-encryption where required.
- Audit of key usage.
- Controlled key retirement.

Rotation of a KEK may not require re-encrypting all application data if DEKs can be safely rewrapped.

---

## 10. Tenant-Specific Secret and Key Isolation

The platform must prevent one tenant from accessing another tenant's secrets or cryptographic material.

### Requirements

- Scope secret paths and policies by tenant.
- Enforce tenant context before secret retrieval.
- Restrict secret access to approved workloads.
- Use tenant-specific encryption keys where required.
- Prevent cross-tenant key usage.
- Audit tenant-specific key operations.
- Support tenant-specific credential revocation.
- Ensure backup and recovery processes preserve isolation.

### Example secret hierarchy

```text
agent-harness/
├── development/
│   ├── platform/
│   └── tenants/
│       └── tenant-a/
│
├── staging/
│   ├── platform/
│   └── tenants/
│       └── tenant-a/
│
└── production/
    ├── platform/
    └── tenants/
        ├── tenant-a/
        │   ├── connectors/
        │   └── integrations/
        └── tenant-b/
            ├── connectors/
            └── integrations/
```

This represents a logical organization model. Actual secret paths and policies depend on the selected secrets manager.

---

## 11. Integration with Other Platform Components

| Component | Interaction |
|---|---|
| Control Plane | Uses workload identity and approved platform secrets. |
| Agent Runtime | Never receives unrestricted secret material. |
| Tool Gateway | Requests authorized credentials for operations. |
| Integration Layer | Uses connector credentials through controlled adapters. |
| LLM Gateway | Uses approved provider credentials. |
| Database | Uses managed database authentication where possible. |
| Message Broker | Uses workload-scoped credentials. |
| Object Storage | Uses scoped access and encryption keys. |
| Observability | Redacts all secret material. |
| Evaluation Workers | Use isolated non-production credentials. |
| CI/CD | Uses federated workload identity rather than embedded deployment secrets. |

---

## 12. CI/CD and Infrastructure Secrets

The software delivery pipeline is another critical secret exposure surface.

### Requirements

- Use workload federation where supported.
- Do not commit credentials to source control.
- Prevent secrets from appearing in pipeline logs.
- Restrict deployment credentials by environment.
- Protect production deployment identities.
- Rotate CI/CD credentials.
- Scan repositories and artifacts for accidental secret exposure.
- Restrict access to deployment secrets.
- Use separate identities for build, test, and deployment activities.

Production credentials must not be available to untrusted pull-request execution environments.

---

## 13. Audit and Monitoring

Every sensitive secret or key operation must generate an auditable event.

### Secret access events

- Secret retrieval.
- Secret version access.
- Secret creation.
- Secret modification.
- Secret rotation.
- Secret revocation.
- Unauthorized retrieval attempts.
- Workload identity failures.

### Key management events

- Key creation.
- Key activation.
- Encryption and decryption operations where supported by audit policy.
- Key rotation.
- Key suspension.
- Key revocation.
- Key destruction.
- Unauthorized key operations.

### Audit event example

```json
{
  "event_type": "secret.access",
  "tenant_id": "tenant-001",
  "workload_id": "integration-worker",
  "secret_reference": "github-connector",
  "operation": "read",
  "execution_id": "exec-12345",
  "decision": "permit",
  "timestamp": "2026-12-19T10:00:00Z"
}
```

Audit events must never contain the secret value or plaintext cryptographic key.

Monitoring should detect unusual retrieval frequency, unexpected workloads, access from unauthorized environments, and suspicious changes to secret policies.

---

## 14. Failure Handling

Secret and key infrastructure failures must have explicitly defined behavior.

| Failure | Expected behavior |
|---|---|
| Secrets Manager unavailable | Protected operations fail safely. |
| Credential Broker unavailable | New credential resolution is rejected. |
| KMS unavailable | Protected encryption/decryption operations fail safely. |
| Secret expired | Reject use and initiate renewal or rotation. |
| Secret revoked | Reject access and invalidate dependent sessions where possible. |
| Workload identity invalid | Deny secret access. |
| Rotation incomplete | Maintain controlled previous version only if still valid and policy permits. |
| Key integrity failure | Stop affected cryptographic operations and raise a security incident. |

The platform must not silently fall back to hardcoded credentials or weaker cryptographic protection.

Caching may be used only with an explicit security policy covering lifetime, scope, revocation, and invalidation.

---

## 15. Threats and Mitigations

| ID | Threat | Mitigation |
|---|---|---|
| SK-THR-001 | Secret embedded in source code | Repository scanning and secure secret injection. |
| SK-THR-002 | Agent accesses raw credentials | Credential Broker and execution isolation. |
| SK-THR-003 | Workload identity compromised | Scoped identity and rapid revocation. |
| SK-THR-004 | Secret exposed through logs | Mandatory redaction and automated scanning. |
| SK-THR-005 | Cross-tenant secret retrieval | Tenant-aware authorization. |
| SK-THR-006 | Credential remains valid after compromise | Rotation and revocation controls. |
| SK-THR-007 | Unauthorized key usage | KMS access policies and audit. |
| SK-THR-008 | Key material leaked in memory or dumps | Memory minimization and restricted diagnostics. |
| SK-THR-009 | Secret manager compromised | Segmentation, least privilege and incident response. |
| SK-THR-010 | Unsafe CI/CD secret exposure | Federated identity and protected pipeline environments. |
| SK-THR-011 | Stale credential cache | Short TTL and revocation-aware invalidation. |
| SK-THR-012 | Unauthorized key destruction | Privileged approval and separation of duties. |

---

## 16. Backend Component Structure

Suggested structure:

```text
backend/src/agent_harness/
├── credentials/
│   ├── domain/
│   │   ├── credential_reference.py
│   │   ├── credential_lease.py
│   │   └── credential_policy.py
│   │
│   ├── broker/
│   │   ├── credential_broker.py
│   │   ├── credential_resolver.py
│   │   └── credential_delivery.py
│   │
│   ├── providers/
│   │   ├── base.py
│   │   └── secrets_manager_adapter.py
│   │
│   ├── rotation/
│   │   ├── rotation_manager.py
│   │   └── rotation_scheduler.py
│   │
│   ├── revocation/
│   │   └── revocation_service.py
│   │
│   └── audit/
│       └── credential_audit.py
│
└── key_management/
    ├── domain/
    │   ├── key_reference.py
    │   ├── key_metadata.py
    │   └── key_policy.py
    │
    ├── service/
    │   ├── key_management_service.py
    │   └── encryption_service.py
    │
    ├── providers/
    │   ├── base.py
    │   └── kms_adapter.py
    │
    ├── rotation/
    │   └── key_rotation_manager.py
    │
    └── audit/
        └── key_audit_service.py
```

The structure is logical, not a requirement to build every module as an independent service.

### Core design interfaces

```python
from typing import Protocol


class CredentialBroker(Protocol):
    async def resolve(
        self,
        credential_reference: str,
        context: "CredentialAccessContext",
    ) -> "CredentialLease":
        ...


class KeyManagementService(Protocol):
    async def encrypt(
        self,
        plaintext: bytes,
        key_reference: str,
        context: "KeyOperationContext",
    ) -> "EncryptedPayload":
        ...

    async def decrypt(
        self,
        payload: "EncryptedPayload",
        context: "KeyOperationContext",
    ) -> bytes:
        ...
```

These are conceptual interfaces. Implementations must validate authorization, key references, tenant scope, and operation constraints.

The platform should delegate cryptographic operations to approved KMS capabilities rather than implement custom cryptographic algorithms.

---

## 17. Frontend Capabilities

The administration interface should include a **Secrets & Key Management** module.

### Secrets Management
- View secret references and metadata.
- Register connector credential references.
- Review credential ownership.
- Monitor expiration and rotation status.
- Suspend or revoke credentials.
- Inspect access history.

Raw secret values must not be displayed through ordinary administration screens.

### Key Management
- View key metadata.
- Monitor key lifecycle.
- Review rotation status.
- Inspect key usage audit events.
- Manage approved key policies.
- Review key expiration and retirement.

### Workload Identity
- View registered workloads.
- Review assigned secret access policies.
- Inspect identity status.
- Revoke compromised identities.

### Security Monitoring
- View suspicious secret access.
- Review denied operations.
- Inspect rotation failures.
- Monitor key management anomalies.

All administrative actions must require appropriate authorization and be audited.

---

## 18. Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| SK-001 | The platform shall use an approved secrets manager. | Must |
| SK-002 | Workloads shall authenticate using approved workload identities. | Must |
| SK-003 | Agents shall not directly access unrestricted secret material. | Must |
| SK-004 | Connector credentials shall be resolved through the Credential Broker. | Must |
| SK-005 | Secret access shall be authorized by workload, tenant and operation. | Must |
| SK-006 | Secrets shall support controlled rotation. | Must |
| SK-007 | Compromised credentials shall support emergency revocation. | Must |
| SK-008 | Secret values shall never appear in prompts, traces or ordinary logs. | Must |
| SK-009 | Production and non-production credentials shall be isolated. | Must |
| SK-010 | The platform shall support short-lived credentials where possible. | Must |
| SK-011 | Cryptographic keys shall be managed through an approved KMS or HSM. | Must |
| SK-012 | The platform shall support envelope encryption where applicable. | Must |
| SK-013 | Key access shall be controlled by explicit authorization policies. | Must |
| SK-014 | Key lifecycle events shall be auditable. | Must |
| SK-015 | Tenant-specific key isolation shall be supported where required. | Must |
| SK-016 | Secret and key access shall be monitored for suspicious activity. | Must |
| SK-017 | The platform shall support secure CI/CD secret management. | Must |
| SK-018 | Secret caches shall enforce explicit expiry and invalidation policies. | Must |
| SK-019 | Unauthorized key destruction shall be prevented. | Must |
| SK-020 | Secret and key management shall support incident response procedures. | Must |

---

## 19. Implementation Roadmap

### Phase 1 — Foundation
- Select secrets manager.
- Select KMS.
- Establish workload identity.
- Remove static secrets from application configuration.
- Implement secret references.
- Establish environment separation.

### Phase 2 — Credential Broker
- Implement Credential Broker.
- Integrate the Tool Execution Gateway.
- Add connector-specific credential resolution.
- Implement access auditing.
- Introduce short-lived credentials where supported.

### Phase 3 — Rotation and Revocation
- Implement credential rotation.
- Add expiration monitoring.
- Implement emergency revocation.
- Add stale-cache invalidation.
- Validate rotation failure handling.

### Phase 4 — Key Management
- Implement KMS abstraction.
- Integrate encryption and decryption operations.
- Introduce envelope encryption.
- Implement key versioning and rotation.
- Establish key usage auditing.

### Phase 5 — Enterprise Hardening
- Introduce tenant-specific key policies where needed.
- Implement advanced anomaly detection.
- Validate disaster recovery.
- Conduct security testing.
- Establish operational runbooks.

---

## 20. Definition of Done

The capability is ready for production validation when:

- Secrets are stored outside source code and application repositories.
- Workload identities are configured.
- Secret access is centrally authorized.
- Agents cannot access unrestricted credentials.
- Connector credentials are delivered only to trusted execution adapters.
- Credential rotation and revocation are operational.
- KMS integration is operational.
- Encryption key lifecycle is documented.
- Secret and key access are auditable.
- Tenant and environment isolation are validated.
- CI/CD secrets are protected.
- Failure handling is tested.
- Security monitoring and incident response are established.

---

## 21. Open Decisions

1. Which enterprise secrets manager will be used?
2. Which KMS or HSM will be used?
3. Will workload identity use cloud-managed identities, OIDC federation, or both?
4. Which connectors support short-lived credentials?
5. What are the credential rotation intervals?
6. Which secrets require tenant-specific isolation?
7. What is the required key rotation strategy?
8. What are the emergency revocation procedures?
9. Which services are permitted to request decryption operations?
10. What are the required audit retention periods?
11. Will customer-managed encryption keys be supported?
12. How will key recovery and disaster recovery be implemented?

---

## 22. Conclusion

Secrets and Key Management are foundational security capabilities of the Agent Harness.

The platform must maintain strict separation between agents, execution workloads, connector identities, secret storage, and cryptographic key infrastructure.

The Credential Broker controls access to credentials, while the Key Management Service provides controlled cryptographic operations.

**No agent should receive unrestricted access to secrets or cryptographic keys, and no workload should be able to use credentials outside its explicitly authorized scope.**
