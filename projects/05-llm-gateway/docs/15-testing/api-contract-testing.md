# API Contract Testing

## 1. Purpose

Verify the two HTTP surfaces exposed by `llm-gateway`: the public `/v1` inference API and the `/admin/v1` management API. OpenAPI is the machine-readable contract; CI blocks accidental or unreviewed contract drift.

## 2. Contract Surfaces

| Surface | Base URL | Credential | Contract owner | Canonical reference |
|---|---|---|---|---|
| Public inference API | `/v1` | Client API key | API layer | `../04-api/api-architecture.md` |
| Admin management API | `/admin/v1` | Administrator session | Admin control plane | `../08-admin-control-plane/management-api-specification.md` |

The surfaces share application and domain rules but not authentication, authorization, or lifecycle assumptions. An inference API key must never call `/admin/v1`.

## 3. Public `/v1` Inference Contract

| Area | Test cases | Required assertion |
|---|---|---|
| Required fields | Missing `model`, missing `messages`, empty `messages`, wrong types | HTTP 400 with `invalid_request`, correct `param` |
| Optional fields | `stream`, temperature, tools, response format | Accepted, defaulted, or rejected according to the documented DTO |
| Invalid input | Malformed JSON, oversized body, unsupported parameters, invalid enum values | Stable error envelope; no provider call for rejected input |
| Alias handling | Public alias resolves to permitted model and provider-native model | Client still sees the public identifier in responses |
| Unknown alias | Alias absent or not permitted for tenant | HTTP 404 `resource_not_found` or HTTP 403 `permission_denied` per disclosure policy |
| Streaming | `stream: true` | `text/event-stream`, valid SSE payloads, final `[DONE]` |
| Error schema | 400, 401, 403, 404, 429, 500, 502, 503, 504 | `error.message`, `error.type`, `error.param`, `error.code` always present |
| Usage fields | Non-streaming and final streaming usage | `input_tokens`, `output_tokens`, `total_tokens` present when supplied |
| Status codes | Provider unavailable, timeout, quota, concurrency, model availability | Status and code match `../04-api/error-responses.md` |
| Backward compatibility | Prior SDK versions and recorded request/response fixtures | No field removal, rename, type change, or semantic change within `/v1` |

## 4. `/admin/v1` Management Contract

| Area | Test cases | Required assertion |
|---|---|---|
| Admin authorization | Missing session, inference key, expired session, insufficient permission | Deny by default; no management state change |
| Schemas | Provider, model, alias, routing rule, API key, limit, quota, budget DTOs | Required/optional fields and enums match the generated specification |
| Pagination | `limit`, `cursor`, `sort`, filters, invalid cursor, over-limit page | Stable `data` and `pagination` shape; bounded page size |
| Conflicts | Duplicate name, stale aggregate version, concurrent update | Documented conflict status and code; no partial write |
| Audit events | Create, update, activate, revoke, publish, rollback | One complete append-only audit event per sensitive write |
| Secret safety | Credential create, rotate, test, list, detail | Metadata only; no stored secret value in any response |
| Tenant scope | Tenant-owned resource requests | Deny cross-tenant reads and writes in backend, not only frontend |

## 5. OpenAPI as the Contract

1. Generate one OpenAPI document for `/v1` and one for `/admin/v1` from route and DTO definitions.
2. Validate every documented method, path, request schema, response schema, and error response.
3. Diff the generated specification against the approved baseline in CI.
4. Fail the build on unreviewed changes to any locked category below.

| Locked category | Example | CI action |
|---|---|---|
| Required fields | New required request property | Block until reviewed |
| Response schemas | Removed or renamed response property | Block as breaking |
| Enums | Added or removed allowed value | Block until reviewed |
| Error codes | New, removed, or renamed `error.code` | Block until reviewed |
| Status codes | Changed HTTP status for an existing outcome | Block as breaking |
| Auth requirements | New, removed, or weakened credential requirement | Block as security-sensitive |

A breaking change requires an explicit versioning decision: additive change inside the current version or a new `/v2` or `/admin/v2` contract with a documented migration path. See [API Versioning and Compatibility](../04-api/versioning-and-compatibility.md).

## 6. Compatibility and Redaction Checks

| Check | Requirement |
|---|---|
| Supported SDKs | Representative OpenAI-compatible clients interpret success, streaming, and error contracts correctly |
| Error taxonomy | Codes are gateway-owned and stable across providers |
| Correlation | Gateway-generated request ID is returned and propagated to logs and traces |
| Redaction | No API key, provider credential, stack trace, database detail, or raw provider body is returned |

## 7. CI Gates

| Gate | Tests |
|---|---|
| Pull request | DTO validation, error mapping, OpenAPI generation and diff |
| Merge check | Integration tests for both surfaces with mock providers and fake admin sessions |
| Release candidate | Supported-SDK compatibility and security regression suite |
| Opt-in | Provider sandbox tests with separately configured credentials |

## 8. Acceptance

Contract work is complete when both surfaces match their OpenAPI documents, every documented status and error code is asserted, admin authorization and audit events are covered, and any change to required fields, response schemas, enums, error codes, statuses, or auth requirements has an explicit versioning decision.

## 9. Related Documents

- [API Architecture](../04-api/api-architecture.md)
- [API Contract Testing](../04-api/api-contract-testing.md)
- [Error Responses](../04-api/error-responses.md)
- [OpenAI Compatibility](../04-api/openai-compatibility.md)
- [Streaming and SSE](../04-api/streaming-and-sse.md)
- [API Versioning and Compatibility](../04-api/versioning-and-compatibility.md)
- [Management API Specification](../08-admin-control-plane/management-api-specification.md)
- [Admin Authentication](../11-security/admin-authentication.md)
- [Authorization and RBAC](../11-security/authorization-and-rbac.md)
- [API Key Management](../11-security/foundations/api-key-management.md)
- [Structured Logging](../18-operations/structured-logging.md)
- [Distributed Tracing](../18-operations/distributed-tracing.md)
- [End-to-End Testing](./end-to-end-testing.md)
- [Multi-Tenant Isolation Testing](./multi-tenant-isolation-testing.md)
