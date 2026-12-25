# Agent Fabric v01 — Code Review

## Review scope

Reviewed the source and tests included in `agent-fabric-v01.zip`. This is a
static and targeted test review of the supplied archive, not a review of a
live Git repository or deployment environment.

## Executive assessment

**Status: NOT READY for a production deployment.**

The source has a useful domain-oriented structure and a substantial unit and
integration test collection. However, the supplied archive was not
reproducibly installable, migrations were absent, and several security and
dependency-boundary defects remain in credential and LLM execution paths.

## Findings

### Critical / high priority

1. **Credential authorization is incomplete.**
   `application/security/credential_resolver.py` contains a no-op
   `_validate_identity()` and an incomplete `_validate_ownership()` check.
   The current ownership code compares `reference.provider` with
   `context.actor_type`, then executes `pass`; it does not establish provider
   ownership or authorize tenant access. This must be resolved before
   credentials are used in a multi-tenant deployment.

2. **LLM gateway crosses the application/adapter boundary.**
   `application/llm/services/llm_gateway.py` imports concrete OpenAI adapter
   classes and constructs an adapter during each request. The provider
   registry and provider port should be the only application-facing route to
   providers. Register adapters at composition/startup, not per invocation.

3. **Credential resolution is duplicated and inconsistent.**
   The gateway resolves a credential, then resolves it again inside the
   provider invocation. The OpenAI adapter also owns a credential resolver.
   The resolved credential is not passed as a short-lived invocation argument.
   Consolidate this into one trusted gateway-controlled resolution path.

4. **OpenAI SDK global credential assignment bypasses the intended boundary.**
   `adapters/llm/providers/openai/adapter.py` assigns
   `openai.api_key` from `OPENAI_API_KEY` at module initialization. Remove
   global credential state. Use a request-scoped AsyncOpenAI client configured
   with the credential supplied by the gateway, and close/manage client
   lifecycle deliberately.

### Medium priority

5. **No reproducible Python project setup was supplied.**
   The archive lacked `pyproject.toml`, dependency groups, `.env.example`,
   and a root README. This review package adds these files. An offline
   `uv lock` attempt was blocked because `aio-pika` and other packages were
   not present in the local cache and network access was disabled. Run
   `uv sync --all-groups` on the developer machine to resolve and install.

6. **Alembic migrations were absent.**
   This review package adds `alembic.ini`, `migrations/env.py`, and the
   revision template. It deliberately does not create an initial revision
   without validating the target schema. Generate and review the first
   migration before starting against a fresh database.

7. **PostgreSQL package initialization had import-time side effects.**
   The `postgres` package initializer imported the engine, creating a database
   engine merely by importing repository/model helpers. The initializer is
   now side-effect free; import concrete persistence modules explicitly.

8. **Tests were tied to one developer workstation.**
   Several tests used `/home/dali/WORK/agent-fabric/...` absolute paths.
   These were changed to paths derived from `__file__`. The architecture test
   also referenced `UUID` and `ast` without importing them; those imports were
   added.

9. **Test-only ORM models are stored under production adapters.**
   `models/test_resources_a.py` and `models/test_resources_b.py` are used by
   tenancy integration tests but live in the application model package.
   Move them to test support and ensure they are excluded from production
   metadata and Alembic autogeneration.

10. **Docker Compose is infrastructure-only.**
    `deploy/docker-compose.yml` starts PostgreSQL and RabbitMQ. The archive
    contains no application Dockerfile or app service. The installation guide
    therefore starts the API on the host and calls out this limitation.

11. **Test coverage is uneven.**
    The supplied test tree contains no focused LLM gateway/provider test
    module. Add tests for authorization-before-provider-call, credential
    resolution count, timeout/retry behavior, circuit-breaker behavior,
    usage recording, audit failure behavior, provider error mapping, and
    adapter registration. Credential resolver tests must include cross-tenant
    and wrong-provider denials.

### Corrected in this review package

- DockerSecretAdapter now conforms to `SecretProvider.read_credential`.
- Logical secret references are mapped to flattened filenames, e.g.
  `secrets/llm/openai/primary` → `secrets_llm_openai_primary`.
- Secret reference validation rejects absolute paths, traversal, empty path
  segments, backslashes, and invalid filename segments.
- Resolved paths are checked against the configured mount root to reject
  symlink escapes.
- Empty secret files are rejected; secret values are not included in adapter
  representations or error messages.
- Credential exception metadata now permits absent references for errors
  raised before a valid reference can be constructed.
- Added focused DockerSecretAdapter tests.
- Removed workstation-specific paths from tenancy tests and corrected missing
  imports in the architecture test.
- Moved the agent-registry composition helper out of the Application layer
  into `adapters/bootstrap/`.
- Made the PostgreSQL package initializer side-effect free so importing ORM
  models does not eagerly create a database engine.
- Added a negative CredentialResolver test that currently fails because
  mismatched provider references are not denied before secret retrieval.
- Added `pyproject.toml`, `.env.example`, `.gitignore`, `README.md`, Alembic
  bootstrap files, and local installation/secrets-generation documentation.

## Verification performed in the review environment

| Check | Result |
|---|---|
| Python `compileall` on source and tests | PASS |
| New DockerSecretAdapter tests | PASS — 9 tests |
| Focused security/tenancy/architecture selection | 32 passed, 2 failed |
| Known failing test: credential provider mismatch | FAIL — resolver does not deny before provider access |
| Known failing test: Application dependency boundary | FAIL — LLMGateway imports concrete adapters |
| Full unit + architecture collection | BLOCKED — runtime lacks `asyncpg` and `aio_pika` |
| `uv lock --offline` | BLOCKED — dependency metadata not cached; network disabled |
| Integration tests against PostgreSQL | NOT RUN |
| Alembic autogeneration against PostgreSQL | NOT RUN |
| Docker Compose startup | NOT RUN — Docker daemon/CLI unavailable in this review runtime |
| Live OpenAI smoke test | NOT RUN — no provider credentials supplied |

## Release gate

Do not mark the build production-ready until:

- Credential identity, provider ownership and tenant authorization are
  implemented and tested; the new mismatched-provider regression test passes.
- The LLM gateway uses the provider port/registry without importing concrete
  adapters from the application layer; the dependency-boundary test passes.
- Credentials are resolved once and passed through a request-scoped boundary.
- OpenAI SDK global API key assignment is removed.
- Initial Alembic migration is generated, reviewed and successfully applied.
- Full unit, architecture and integration suites pass on a clean environment.
- Tenant isolation and negative authorization tests pass.
- The application container and secret mounts are defined if containerized
  deployment is required.
