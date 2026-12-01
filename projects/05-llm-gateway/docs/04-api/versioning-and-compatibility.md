# API Versioning and Compatibility

## 1. Purpose

Define versioning rules and compatibility guarantees for the public `llm-gateway` API.

Versioning protects clients from unexpected contract changes while allowing the gateway and its providers to evolve.

## 2. Versioning Scheme

The initial scheme is URL-based:

```text
/v1/chat/completions
/v1/embeddings
/v1/models
```

`/v1` represents the first stable public API contract.

## 3. Compatibility Rules

| Change | Compatibility |
|---|---|
| Add optional response field | Usually backward-compatible |
| Add optional request field | Usually backward-compatible |
| Remove response field | Breaking |
| Rename response field | Breaking |
| Change field type | Breaking |
| Change existing field meaning | Breaking |
| Make optional request field required | Breaking |
| Change error structure | Potentially breaking |

## 4. Versioning Policy

1. Add compatible optional fields within `/v1`.
2. Do not silently change existing field semantics.
3. Introduce `/v2` for breaking changes when required.
4. Document deprecation timelines.
5. Maintain contract tests for every supported version.
6. Preserve the established error envelope and gateway-owned codes.

Old versions remain available for the documented deprecation period.

## 5. Unknown JSON Fields

Define an explicit policy:

- Accept unknown fields only when the compatibility contract permits it.
- Never silently ignore fields that materially affect requested behavior.
- Return clear errors for unsupported features.
- Avoid rejecting harmless forward-compatible fields unless strict validation is intentional.

The chosen policy must be the same across supported endpoints unless explicitly documented otherwise.

## 6. API Compatibility versus Provider Compatibility

These are separate concerns.

```text
Public API contract changes -> requires /v2 when breaking
Internal domain model changes -> no public version change by itself
Provider native format changes -> handled by adapter, no public version change
```

A provider can change its native request format without requiring a public API version change. Likewise, the gateway can change its internal model without changing the public API.

## 7. Schema Evolution

Public schemas are documented with OpenAPI and validated in CI. See `docs/04-api/api-contract-testing.md`.

Schema changes must be reviewed against:

- SDK compatibility.
- Error response compatibility.
- Streaming event compatibility.
- Model visibility and public identifiers.
- Client migration requirements.

## 8. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-016-02 | Use `/v1` URL-based versioning | Proposed |
| DEC-016-13 | Use OpenAPI to document the public contract | Proposed |

## 9. Related Documents

- `docs/04-api/api-architecture.md`
- `docs/04-api/openai-compatibility.md`
- `docs/04-api/chat-completions-api.md`
- `docs/04-api/api-contract-testing.md`
- `docs/04-api/error-responses.md`
