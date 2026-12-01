# Rust Testing Toolchain

## 1. Purpose

Define the Rust test toolchain for `llm-gateway`, where each dependency belongs, and the patterns used to keep tests fast, deterministic, and representative.

The built-in test framework is the default. Supporting crates are added only when they answer a question the framework cannot answer cleanly.

## 2. Toolchain Inventory

| Tool | Role | Typical layer | Dependency scope |
|---|---|---|---|
| Rust built-in `#[test]` | Unit and application tests | Unit, application | Built in |
| `mockall` | Generated mocks for application ports | Application | Dev only in owning crate |
| `rstest` | Parameterized cases and fixtures | Unit, application, contract | Dev only in owning crate |
| `proptest` | Property-based and generated-input tests | Unit, application | Dev only in owning crate |
| `testcontainers` | Real PostgreSQL and Redis instances | Integration | Dev only in infrastructure crates |
| `wiremock` | Realistic HTTP simulations at external boundaries | Integration | Dev only in adapter crates |
| `tokio-test` | Controlled async execution and polling helpers | Application, integration | Dev only where async is tested |
| `assert_matches` | Readable enum and error-variant assertions | Unit, application | Dev only in owning crate |
| `serde_json` | Contract payload construction and assertions | Contract, integration | Dev only where payloads are parsed |
| `criterion` | Isolated component benchmarks | Performance | Dev only in benchmark-owning crate |
| `k6` | Load, stress, spike, and soak scenarios | Performance | External script runner, not a Rust dependency |

Criterion and k6 follow `../14-performance/benchmarking-strategy.md` and `../14-performance/load-testing-strategy.md`; this document covers their role in the test toolchain only.

## 3. Dependency Placement

1. Test dependencies live in `[dev-dependencies]` of the crate that owns the test.
2. Production code must not depend on mocks, containers, or simulation servers.
3. Versions and Testcontainers module features are pinned once in workspace configuration.
4. Crates inherit pinned entries with `workspace = true` instead of restating versions.
5. A new test dependency requires a named question it answers and an owning layer.

```toml
[workspace.dependencies]
testcontainers = { version = "<pinned-version>" }
testcontainers-modules = { version = "<pinned-version>", features = ["postgres", "redis"] }
mockall = { version = "<pinned-version>" }
rstest = { version = "<pinned-version>" }
proptest = { version = "<pinned-version>" }
wiremock = { version = "<pinned-version>" }
tokio-test = { version = "<pinned-version>" }
assert_matches = { version = "<pinned-version>" }
serde_json = { version = "<pinned-version>" }
criterion = { version = "<pinned-version>" }
```

```toml
[dev-dependencies]
testcontainers = { workspace = true }
testcontainers-modules = { workspace = true }
mockall = { workspace = true }
rstest = { workspace = true }
```

Replace `<pinned-version>` with the exact version adopted for the workspace and update all crates together. PostgreSQL and Redis module features remain pinned centrally so integration tests use one known container implementation.

## 4. Built-In Unit Tests

```rust
#[test]
fn rejects_unknown_model_alias() {
    let result = resolve_alias("not-an-alias");
    assert!(matches!(result, Err(ResolutionError::UnknownAlias)));
}
```

Use `assert_matches` when nested enum shapes become hard to read. Keep domain tests synchronous and free of framework runtime setup.

## 5. Parameterized and Property Tests

```rust
#[rstest]
#[case("small-alias", "provider-model-a")]
#[case("large-alias", "provider-model-b")]
fn resolves_aliases(#[case] alias: &str, #[case] expected: &str) {
    assert_eq!(resolve_alias(alias).unwrap(), expected);
}
```

```rust
proptest! {
    #[test]
    fn logical_request_id_roundtrips(raw in "[a-z0-9-]{8,64}") {
        let id = LogicalRequestId::parse(&raw).expect("valid identifier");
        prop_assert_eq!(id.as_str(), raw);
    }
}
```

Use `rstest` for explicit equivalence classes and `proptest` for invariants that must hold across generated inputs. Record the seed when reproducing a property failure.

## 6. Async Tests

```rust
#[test]
fn timeout_fires_without_real_time() {
    tokio_test::block_on(async {
        let result = with_timeout(short_deadline()).await;
        assert!(result.is_err());
    });
}
```

Prefer injected deadlines and clocks over real sleeps. Use `tokio-test` for controlled polling; do not introduce a Tokio runtime into domain tests.

## 7. Port Mocks

```rust
#[cfg_attr(test, mockall::automock)]
pub trait UsageRepository {
    fn append(&self, usage: UsageRecord) -> Result<(), RepositoryError>;
}
```

Apply the same approach to the canonical `LlmProvider` port. Application tests assert the policy: one adapter attempt, routing-owned retry, routing-owned fallback, and canonical `ProviderPortError` handling. They do not assert provider SDK internals.

## 8. HTTP Simulation

```rust
use wiremock::matchers::{method, path};
use wiremock::{Mock, MockServer, ResponseTemplate};

#[tokio::test]
async fn maps_provider_throttling() {
    let server = MockServer::start().await;
    Mock::given(method("POST"))
        .and(path("/v1/chat/completions"))
        .respond_with(ResponseTemplate::new(429).insert_header("retry-after", "1"))
        .mount(&server)
        .await;
    let error = call_provider(&server.uri()).await.unwrap_err();
    assert!(matches!(error, ProviderPortError::RateLimited { .. }));
}
```

Simulation replaces the external provider, not gateway policy. Configure latency, error rate, and throttling explicitly so the same scenario can be repeated.

## 9. Real Infrastructure Containers

```rust
#[tokio::test]
async fn configuration_version_is_authoritative() {
    let container = PostgresContainer::new().await.expect("container starts");
    let store = ConfigStore::connect(container.uri()).await.expect("store connects");
    let version = store.latest_version().await.expect("version exists");
    assert_eq!(version, fixture::published_version());
}
```

Use containers for SQL, migrations, transactions, and PostgreSQL versus Redis behavior. Redis is notification only; tests must prove that a lost notification does not alter authoritative configuration.

## 10. JSON Contract Assertions

```rust
let body: serde_json::Value = serde_json::from_slice(response.body()).expect("valid JSON");
assert_eq!(body["object"], "chat.completion");
assert!(body["id"]
    .as_str()
    .is_some_and(|id| id.starts_with("chatcmpl-")));
```

Assert public shapes directly. Do not serialize internal `LogicalRequestId` fields into public responses, and do not accept legacy admin paths such as `/api/admin/v1`.

## 11. Benchmarks and Load Tests

| Tool | Use | Limits |
|---|---|---|
| `criterion` | Isolated gateway-owned transformations in `benches/` | No network, no provider latency, no logging |
| `k6` | Realistic `/v1` traffic against a controlled provider | Uses environment-supplied synthetic credentials |

```javascript
import http from "k6/http";
import { check } from "k6";

const BASE_URL = __ENV.GATEWAY_BASE_URL;
const TOKEN = __ENV.GATEWAY_ACCESS_TOKEN;

export default function () {
  const response = http.post(
    `${BASE_URL}/v1/chat/completions`,
    JSON.stringify({ model: "test-model", messages: [] }),
    { headers: { Authorization: `Bearer ${TOKEN}` } }
  );
  check(response, { "2xx response": (r) => r.status >= 200 && r.status < 300 });
}
```

`TOKEN` must be supplied by the runner from a synthetic credential store. Never commit a token value or reuse a billable provider account.

## 12. Determinism and Hygiene

```toml
api_key = "<synthetic-key>"
provider_base_url = "http://127.0.0.1:8080"
tenant = "test-tenant"
```

1. Keep fixtures in dedicated files and load them explicitly from tests.
2. Inject clock, identifier generation, and random sources through ports.
3. Isolate database schemas, tenant scopes, and container instances per test.
4. Remove or quarantine flaky tests instead of retrying until green.
5. Keep test-only code behind `cfg(test)` and out of release artifacts.
6. Document any dependency version change in the same change that introduces it.

## 13. Acceptance

The toolchain is accepted when each crate uses only the dev dependencies it needs, Testcontainers modules are pinned in workspace configuration, domain tests need no runtime or infrastructure, external systems are simulated at boundaries, and all credentials are synthetic.

## 14. Related Documents

- `README.md`
- `testing-strategy.md`
- `testing-pyramid.md`
- `clean-architecture-testing.md`
- `../06-architecture/provider-port-contracts.md`
- `../14-performance/benchmarking-strategy.md`
- `../14-performance/load-testing-strategy.md`
