# Production Security

## 1. Purpose

Ensure deployment preserves the Step 22 security architecture.

## 2. Production Checklist

- [ ] HTTPS enforced for public endpoints.
- [ ] Admin API access restricted by authentication and RBAC.
- [ ] Database is not publicly accessible.
- [ ] Redis is not publicly accessible.
- [ ] Secrets retrieved through workload identity or equivalent.
- [ ] Containers run as non-root.
- [ ] Network policies restrict service communication.
- [ ] Production images are scanned.
- [ ] Deployment credentials are short-lived where possible.
- [ ] Database backups are encrypted.
- [ ] Audit logs are protected.
- [ ] Admin access is monitored.
- [ ] Infrastructure changes are reviewed.
- [ ] Resource limits and quotas are configured.
- [ ] Rate limits and request-size limits are enforced.
- [ ] Telemetry excludes secrets and raw prompts by default.

## 3. Workload Identity

1. Gateway API gets inference and secret-retrieval permissions.
2. Admin API gets management permissions.
3. Migration job gets schema-change permissions.
4. Outbox worker gets publish permissions.
5. Deploy pipeline gets deployment permissions only.

## 4. Image Security

1. Multi-stage builds.
2. Non-root user.
3. Minimal runtime dependencies.
4. Image scanning.
5. Signature verification where supported.
6. Immutable digest deployment.

## 5. Runtime Security

1. Read-only root filesystem where practical.
2. Dropped Linux capabilities.
3. Resource limits.
4. Network policies.
5. No privileged containers.

## 6. Related Documents

- `docs/11-security/README.md`
- `docs/11-security/container-and-infrastructure-security.md`
- `docker-architecture.md`
