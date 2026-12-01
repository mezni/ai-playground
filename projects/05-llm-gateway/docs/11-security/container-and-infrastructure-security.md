# Container and Infrastructure Security

## 1. Purpose

Harden the production runtime independently of application security controls.

## 2. Container Security

1. Run as a non-root user.
2. Use minimal production images.
3. Use a read-only root filesystem where practical.
4. Drop unnecessary Linux capabilities.
5. Avoid privileged containers.
6. Set CPU, memory, and process limits.
7. Do not bake secrets into images.
8. Scan images before deployment.
9. Keep base images patched.
10. Restrict container-to-container network access.

## 3. Kubernetes Security

If deployed on Kubernetes:

1. Use dedicated service accounts.
2. Apply least-privilege RBAC.
3. Use NetworkPolicies.
4. Restrict Kubernetes Secret access.
5. Use workload identity integration where available.
6. Apply Pod Security Standards.
7. Separate production and non-production namespaces.
8. Restrict Kubernetes API access.
9. Monitor administrative and workload activity.

## 4. Infrastructure Identities

| System | Identity rule |
|---|---|
| Database | Least-privilege application role |
| Redis | Dedicated credentials |
| KMS | Scoped key-use identity |
| Secrets manager | Workload-specific access policy |
| Telemetry | Ingest-only identity where possible |
| Deployment | Separate build and deploy identities |

## 5. Runtime Restrictions

1. No shell in production image where practical.
2. No privileged debugging by default.
3. Read-only filesystem where practical.
4. Seccomp and apparmor profiles where supported.
5. Resource quotas and limits.

## 6. Production Access

1. Developers do not receive unrestricted production access by default.
2. Break-glass access is time-bound and audited.
3. Administrative access uses separate identities.
4. Production secrets differ from non-production secrets.

## 7. Verification

| Check | Requirement |
|---|---|
| Image scan | No critical issues |
| User ID | Non-root |
| Filesystem | Read-only where practical |
| Capabilities | Dropped |
| Network policy | Deny by default |
| Secret scan | No secrets in image |

## 8. Related Documents

- `network-security.md`
- `supply-chain-security.md`
- `incident-response.md`
