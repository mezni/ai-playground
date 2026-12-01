# Configuration Validation

## 1. Purpose

Define validation that must succeed before a configuration version can be published.

A configuration that fails validation must never become active.

## 2. Validation Levels

| Level | Checks | Examples |
|---|---|---|
| Structural | Shape and types | Required fields exist, timeout is positive, identifiers are valid, priority is valid |
| Domain | Business invariants | Routing references existing models, enabled models reference providers, fallback avoids disabled models, tenant scope is valid, alias resolves |
| Runtime | Usability | Credentials available, provider adapter supported, required components initialize |

Runtime validation must not expose secret values in errors.

## 3. Validation Flow

```mermaid
flowchart TD
    Submit[Admin submits configuration] --> Structural[Structural validation]
    Structural --> StructuralValid{Valid?}
    StructuralValid -- No --> ReturnErrors[Return validation errors]
    StructuralValid -- Yes --> Domain[Domain validation]
    Domain --> DomainValid{Valid?}
    DomainValid -- No --> ReturnErrors
    DomainValid -- Yes --> Runtime[Runtime validation]
    Runtime --> RuntimeValid{Valid?}
    RuntimeValid -- No --> ReturnErrors
    RuntimeValid -- Yes --> Version[Create immutable revision]
```

## 4. Structural Rules

1. `timeout_ms` is a positive integer.
2. Model, provider, and alias identifiers use canonical formats.
3. Routing priority is positive and unique within a rule.
4. Snapshot schema version is known.
5. Scope fields are present and valid.
6. Unknown fields are rejected in strict mode.

## 5. Domain Rules

1. A routing rule cannot reference a nonexistent model.
2. An enabled model must reference an existing provider.
3. A fallback cannot reference a disabled model.
4. A tenant cannot reference another tenant's private configuration.
5. An alias must resolve to a valid model or routing policy.
6. Provider capabilities satisfy alias requirements.
7. Limit and budget scopes follow ownership rules.

## 6. Runtime Rules

1. Required credential references resolve through `SecretStore`.
2. Provider adapters are registered for configured providers.
3. Required runtime components can be initialized.
4. Dependencies are resolvable without contacting unauthorized scopes.
5. Validation errors use categories and ids, never secret values.

## 7. Validation Result

```json
{
  "valid": false,
  "errors": [
    {
      "level": "domain",
      "code": "routing_target_unavailable",
      "path": "routing.aliases.fast-chat.fallback.model",
      "message": "Fallback model is disabled."
    }
  ]
}
```

## 8. Validation Port

```rust
pub trait ConfigurationValidator: Send + Sync {
    fn validate(&self, change: &ConfigurationChange)
        -> Result<ConfigurationValidation, ValidationError>;
}
```

The domain defines the contract. Infrastructure provides adapters only for runtime checks that need external components.

## 9. Error Safety

Never include in validation errors:

1. Secret values.
2. Credential references intended only for internal use.
3. Authorization headers.
4. Raw provider error bodies.
5. Prompt or completion text.

## 10. Publication Gate

Publication is allowed only when:

1. Structural validation passed.
2. Domain validation passed.
3. Runtime validation passed.
4. Expected version matches current version.
5. Snapshot checksum is recorded.

## 11. Testing

| Level | Requirement |
|---|---|
| Unit | Structural rule rejection |
| Unit | Domain invariant rejection |
| Integration | Runtime validation with fake adapters |
| Security | No secret leakage in errors |
| Contract | Failed validation cannot create a publication |

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-020-01 | Centralized configuration management | Proposed |
| ADR-020-03 | Configuration snapshots | Proposed |

## 13. Related Documents

- `configuration-domain-model.md`
- `configuration-snapshots.md`
- `configuration-versioning.md`
- `docs/06-architecture/provider-capabilities.md`
