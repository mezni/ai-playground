# Environment Configuration

## 1. Purpose

Separate application configuration, infrastructure configuration, secrets, and dynamic gateway configuration.

## 2. Configuration Categories

| Category | Examples | Storage |
|---|---|---|
| Application config | HTTP port, environment | Env vars or ConfigMap |
| Infrastructure config | DB host, Redis endpoint | Environment-specific config |
| Sensitive credentials | DB password, provider API key | Secrets manager |
| Dynamic gateway config | Routing rules, model aliases, quotas | Step 20 configuration system |
| Feature flags | Feature availability | Controlled configuration system |

## 3. Loading Precedence

```text
Built-in defaults
  -> environment-specific configuration
  -> environment variables
  -> secret references resolved at runtime
```

The precedence is documented and tested.

## 4. Configuration vs Secrets

Examples:

| Value | Classification |
|---|---|
| `HTTP_PORT=8080` | Application configuration |
| Database password | Secret |
| Provider API key | Secret |
| Tenant routing policy | Dynamic gateway configuration |
| Log level | Application configuration |

## 5. Safety Rules

1. Never place plaintext secrets in ConfigMaps.
2. Never store secrets in configuration snapshots.
3. Never allow ordinary config updates to overwrite secret references.
4. Validate config at startup and publication.
5. Record applied configuration version.

## 6. Environment Separation

1. Separate credentials per environment.
2. Separate infrastructure state.
3. Separate data.
4. Same artifact promoted through environments.

## 7. Related Documents

- `docs/09-configuration-management/README.md`
- `docs/11-security/encryption-and-key-management.md`
- `docker-compose-development.md`
