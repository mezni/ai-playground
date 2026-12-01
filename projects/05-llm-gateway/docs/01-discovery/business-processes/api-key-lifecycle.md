# BP-005: API Key Lifecycle

## 1. Purpose

Define the lifecycle of gateway API keys used by client applications.

These keys authenticate clients to `llm-gateway`. They are not the credentials used by the gateway to authenticate with external providers.

## 2. Key Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Created
    Created --> Active: Key activated
    Active --> Expired: Expiration reached
    Active --> Revoked: Administrator revokes
    Active --> Rotated: Replacement created
    Rotated --> Revoked: Old key disabled
    Expired --> [*]
    Revoked --> [*]
```

## 3. Key Creation Process

1. Authorized administrator opens API key management.
2. Administrator selects an organization and project.
3. Administrator defines the key name.
4. Administrator configures permissions or scopes.
5. Administrator optionally defines an expiration date.
6. The system generates a cryptographically secure, high-entropy secret.
7. The system stores a verifier, such as a secure hash or keyed HMAC, rather than the raw secret.
8. The system displays the raw key once.
9. The administrator securely copies the key into the client application.

## 4. Key Validation Process

1. Client sends a gateway API key.
2. Gateway extracts the presented secret.
3. Gateway retrieves the appropriate key metadata.
4. Gateway verifies the secret against the stored verifier.
5. Gateway checks status and expiration.
6. Gateway resolves organization and project context.
7. Gateway checks applicable permissions.
8. Gateway accepts or rejects the request.

## 5. Rotation Process

1. Administrator requests key rotation.
2. System creates a replacement key.
3. System displays the new secret once.
4. Administrator updates the client application.
5. Old key is revoked according to the rotation policy.
6. Audit event records the lifecycle change.

The overlap period between old and new keys must be an explicit policy decision.

## 6. Revocation Process

1. Authorized administrator selects an active key.
2. Administrator confirms revocation.
3. System marks the key revoked.
4. Subsequent authentication attempts using the key are rejected.
5. System records the action in the audit log.

## 7. Business Rules

- Raw API keys are displayed only once.
- Raw API keys must never be stored in plaintext.
- Raw API keys must never appear in logs.
- Key verification should use an appropriate cryptographic verification method.
- Keys must be associated with an organization and, where applicable, a project.
- Expired and revoked keys must not authenticate requests.
- Key permissions must be enforced after authentication.
- Key creation, rotation, and revocation must be auditable.

## 8. Outputs

- Key metadata
- One-time raw key display
- Key status
- Audit events

## 9. Related Requirements and Use Cases

- Authentication and authorization requirements
- Secret management requirements
- UC-003: Authenticate Gateway Request
- UC-012: Manage API Keys

## 10. Open Questions

- Should keys be organization-wide or project-specific?
- Which scopes should be supported?
- Should expiration be mandatory?
- Should rotation allow a configurable overlap period?
- Should the system support IP restrictions?
