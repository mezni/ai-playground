# Input Validation

## 1. Purpose

Define validation for client requests, configuration changes, provider responses, and external events.

All external input is untrusted.

## 2. Validation Matrix

| Input | Validation |
|---|---|
| API request body | JSON schema, size, required fields |
| Model identifier | Format and tenant model access |
| Token limits | Configured upper bounds |
| Temperature and parameters | Supported ranges and provider constraints |
| Streaming options | Supported values and resource limits |
| Metadata | Size limits and allowed structure |
| Custom provider endpoint | Scheme, host, port, resolved IP |
| Configuration changes | Domain invariants and authorization |
| Provider response | Expected structure, size, content type |

## 3. Request Limits

1. Maximum HTTP body size.
2. Maximum prompt and completion token limits.
3. Maximum metadata size.
4. Maximum concurrent streams.
5. Maximum connection duration.
6. Request and response timeouts.

## 4. Strict Deserialization

1. Reject unknown fields where the contract requires it.
2. Use typed request models.
3. Validate enums explicitly.
4. Avoid untyped maps except governed metadata.
5. Map validation errors to safe API errors.

## 5. Resource Bounds

| Resource | Bound |
|---|---|
| Input text | Token and byte limits |
| Metadata | Byte count and depth |
| Output stream | Duration and token limits |
| Provider response | Byte size and timeout |
| Queue depth | Per tenant and global |
| Retry count | Policy-driven budget |

## 6. Configuration Validation

1. Validate domain invariants.
2. Validate references to providers, models, and secrets.
3. Validate tenant scope.
4. Validate outbound destinations.
5. Reject invalid versions before publication.

## 7. Provider Response Validation

1. Check status and content type.
2. Parse expected structure strictly.
3. Enforce response-size limits.
4. Map protocol errors safely.
5. Never echo raw provider bodies to clients or logs by default.

## 8. Error Mapping

1. Public errors are gateway-owned.
2. Internal details stay in protected diagnostics.
3. Validation errors do not expose secret references.
4. Errors are redacted before telemetry export.

## 9. Related Documents

- `ssrf-protection.md`
- `secure-configuration-management.md`
- `docs/04-api/chat-completions-api.md`
