# Application Testing

## 1. Purpose

Define use-case tests that verify orchestration through application ports. Fakes are deterministic and record calls; they do not start PostgreSQL, Redis, or provider HTTP.

Application tests prove workflow, ordering, port contracts, and failure handling. Aggregate invariants are tested separately in `domain-unit-testing.md`.

## 2. Ports Under Test

| Port | Fake responsibility | Key assertion |
|---|---|---|
| `ApiKeyRepository` | Resolve active, revoked, unknown, and expired keys with tenant and permissions | Admission denials cause no provider call |
| `LlmProvider` | Return one normalized `ProviderExecution` or one `ProviderPortError` | Called only after admission; no SDK types cross the port |
| `UsageRecorder` | Persist usage or stage a durable recoverable record | Provider success is not returned as unaccounted success |
| Provider selection and policy ports | Supply a tenant-scoped snapshot and eligible candidate | Decisions use the snapshot version supplied to the use case |

Canonical port ownership is defined in `../05-application/` and `../06-architecture/provider-port-contracts.md`.

## 3. CreateInferenceRequest Flow

1. Resolve the API key through `ApiKeyRepository`.
2. Establish tenant context and reject disabled tenants.
3. Check model permissions for that tenant.
4. Check rate limit and hard budget before any provider work.
5. Resolve the public model alias from the active snapshot.
6. Select an eligible provider through provider selection.
7. Execute one attempt through `LlmProvider`.
8. Record usage through `UsageRecorder` or stage a durable recovery record, then return the normalized result.

```mermaid
sequenceDiagram
    participant Client as Client
    participant UseCase as CreateInference
    participant Keys as ApiKeyRepository
    participant Policy as PolicySnapshot
    participant Selector as ProviderSelector
    participant Provider as LlmProvider
    participant Usage as UsageRecorder

    Client->>UseCase: CreateInferenceRequest
    UseCase->>Keys: Resolve key and tenant context
    Keys-->>UseCase: Tenant and permissions
    UseCase->>Policy: Check rate limit and hard budget
    UseCase->>Policy: Resolve public model alias
    UseCase->>Selector: Select eligible provider
    UseCase->>Provider: Execute normalized request
    Provider-->>UseCase: ProviderExecution
    UseCase->>Usage: Record or stage durable usage
    Usage-->>UseCase: Recorded or staged
    UseCase-->>Client: Result or application error
```

## 4. Provider Error Fakes

Fakes return the canonical variants from `../06-architecture/error-handling.md`. They never throw provider SDK errors.

| `ProviderPortError` variant | Fake setup | Expected orchestration |
|---|---|---|
| `RateLimited { retry_after }` | First attempt throttled | Bounded retry or final rejection; no switch after partial output |
| `Unavailable` | Selected provider down | Failover eligibility evaluated; attempts remain bounded |
| `ConnectionFailed` | Connection dropped before response | Normalized failure; no raw connection error leaks |
| `Timeout` | Deadline expires | No further provider call after the deadline |
| `AuthenticationFailed` | Credential rejected | Stop without failover or retry |
| `ModelUnavailable` | Selected provider model missing | Try another eligible candidate or fail closed |
| `UnsupportedCapability` | Capability mismatch | Reject before provider execution |
| `InvalidRequest { code }` | Normalized request rejected | Stop without retry |
| `ProtocolError` | Malformed normalized event | Policy-defined handling; no raw body in errors or logs |
| `Internal` | Unknown normalized failure | Policy-defined bounded handling |

Error classification is canonical; retry and fallback policy details remain in `../13-reliability/`.

## 5. Scenario Matrix

| Scenario | Fake setup | Expected outcome | Required assertions |
|---|---|---|---|
| Valid request | Active key, enabled tenant, permitted model, available budget and rate capacity, successful provider, recorded usage | Normalized result | Flow order, one provider attempt, one usage record, tenant scope preserved |
| Revoked API key | `ApiKeyRepository` returns revoked | `Unauthorized` | Zero provider and usage calls; no tenant context trusted |
| Unknown API key | `ApiKeyRepository` has no record | `Unauthorized` | Zero provider and usage calls; no tenant inferred from request content |
| Disabled tenant | Active key, tenant disabled | `TenantDisabled` | Zero provider calls; denial is not counted as provider failure |
| Unauthorized model | Tenant lacks permission for the requested model | `Forbidden` | Zero provider calls; model permission checked before execution |
| Rate limit exhausted | Tenant rate counter at limit | `RateLimited` | Zero provider calls; no usage recorded |
| Budget exhausted | Hard budget remaining is zero | `BudgetExhausted` | Zero provider calls; no async-only admission |
| Provider unavailable | `LlmProvider` returns `ProviderPortError::Unavailable` | Failover decision, then bounded final failure or alternate success | Attempt count bounded; only normalized errors exposed |
| Usage persistence fails without recovery | `UsageRecorder` fails and no durable recovery record is staged | `UsageRecordingFailed` or equivalent non-success | No unaccounted success returned to the client |
| Usage persistence fails with durable recovery | Recorder fails but outbox staging succeeds | Result permitted with recoverable usage | Outbox record exists with tenant and logical request identity; reconciliation can claim it |

A successful provider response must not silently become an unaccounted success. Return success only when usage is durable or a durable outbox or equivalent recoverable mechanism can restore it; do not restate reconciliation policy here.

## 6. Test Shape

```rust
#[tokio::test]
async fn revoked_key_blocks_provider_execution() {
    let provider = FakeLlmProvider::succeeding();
    let app = CreateInferenceService::new(
        FakeApiKeyRepository::revoked(),
        provider.clone(),
        FakeUsageRecorder::recording(),
    );

    let result = app
        .create(CreateInferenceRequest::new("<synthetic-key>"))
        .await;

    assert!(matches!(result, Err(ApplicationError::Unauthorized)));
    assert_eq!(provider.attempts(), 0);
}
```

## 7. Test Rules

1. Assert call order: admission checks precede provider execution, and usage follows a provider result.
2. Keep provider execution outside any database transaction; no real transaction exists in this layer.
3. Record fake calls with tenant scope to detect cross-tenant reuse.
4. Use synthetic keys and prompts only; never assert on or log real credentials or provider bodies.
5. Do not re-test value-object validation or circuit-breaker state machines here.
6. Treat commit or outbox staging failure as a first-class use-case failure path.

## 8. Related Documents

- `../03-domain-modeling/`
- `../05-application/`
- `../06-architecture/provider-port-contracts.md`
- `../09-configuration-management/`
- `../13-reliability/fault-injection-testing.md`
- `../16-infrastructure/`
