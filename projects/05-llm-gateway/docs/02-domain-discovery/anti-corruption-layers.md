# Anti-Corruption Layers — llm-gateway

## 1. Purpose

Protect internal domain models from external provider models and infrastructure-specific representations.

## 2. Provider Integration ACL

### Problem

External providers have different:
- Request formats
- Response formats
- Streaming protocols
- Error structures
- Token usage formats
- Model identifiers
- Authentication mechanisms

Allowing these types to leak into the domain creates provider-specific coupling.

### Solution

Introduce a provider integration boundary.

The boundary translates between gateway-owned contracts and provider-specific contracts.

### Responsibilities

- Convert gateway inference requests into provider requests.
- Convert provider responses into gateway responses.
- Normalize provider errors.
- Normalize usage information.
- Translate provider streaming events.
- Handle provider authentication through credential references.
- Isolate provider SDK and HTTP client dependencies.

### Provider Adapter as the ACL

Each provider adapter is an implementation of this ACL and of the application-owned `LlmProvider` port. The adapter contains request, response, error, capability, and streaming mappers. Provider protocols stay inside the adapter (DEC-017-03).

See `docs/06-architecture/provider-integration-architecture.md` for the adapter layout and `docs/06-architecture/provider-port-contracts.md` for the gateway-owned contracts.

## 3. Example Translation

Conceptual flow:

Gateway request:
- Public model alias
- Messages
- Generation parameters

Provider adapter:
- Resolve provider model identifier.
- Map request fields.
- Authenticate with provider.
- Execute provider request.

Gateway response:
- Normalized content
- Finish reason
- Usage information
- Request metadata

## 4. Other Integration Boundaries

### Secret Management ACL

The provider domain stores a credential reference, not a dependency on a specific secrets-management vendor.

A secrets adapter resolves the credential when needed.

### Identity Provider ACL

External identity-provider claims should be translated into the gateway's own identity and authorization concepts.

### Billing Provider ACL

External provider billing records should be mapped into the internal reconciliation model.

## 5. Rules

- No provider SDK types in the domain layer.
- No HTTP request or response types in the domain layer.
- No database entities in the domain layer.
- No external identity-provider types in the domain model.
- Translate provider errors into gateway-owned error categories.
- Keep provider-specific capabilities explicit.
- Preserve relevant provider metadata without leaking external models throughout the application.

## 6. Testing

Each ACL should have:
- Mapping unit tests.
- Provider contract tests.
- Error translation tests.
- Streaming translation tests.
- Compatibility tests against provider API changes.

## 7. Future Considerations

Adding a new provider should primarily require a new provider adapter and its tests, rather than changes throughout the core inference domain.

## 8. Related Documents

- `docs/06-architecture/provider-integration-architecture.md`
- `docs/06-architecture/provider-port-contracts.md`
- `docs/06-architecture/provider-error-mapping.md`
- `docs/06-architecture/provider-streaming.md`
- `docs/06-architecture/provider-testing-strategy.md`
