# Release Management

## 1. Purpose

Define release ownership, approval, metadata, and rollback authority.

## 2. Operational Decisions

| Concern | Required decision |
|---|---|
| Release ownership | Who approves and executes releases? |
| Deployment window | Continuous or scheduled |
| Rollback authority | Who can trigger rollback? |
| Incident ownership | Who is on call? |
| Configuration changes | Who publishes production config? |
| Database recovery | Who can restore production data? |
| Security response | Who handles credential compromise? |
| Capacity management | Who reviews growth? |

## 3. Release Metadata

```text
Release
├── release_id
├── application_version
├── git_commit
├── container_image_digest
├── database_migration_version
├── configuration_compatibility
├── build_timestamp
├── deployment_environment
├── deployment_actor
└── deployment_status
```

## 4. Release Record Availability

Keep release metadata available to:

1. Admin Web operational dashboard.
2. Incident responders.
3. Audit logs.
4. Deployment verification tooling.

## 5. Approval Policy

1. Normal releases require automated checks and reviewer approval.
2. Emergency releases require documented approval path.
3. Production infra changes require reviewed Terraform plan.
4. Database contract changes require migration plan approval.

## 6. Rollback

1. Redeploy known-good digest.
2. Verify migration compatibility.
3. Verify configuration compatibility.
4. Record rollback.
5. Open incident review when customer impact occurred.

## 7. Related Documents

- `artifact-versioning.md`
- `ci-cd-architecture.md`
- `deployment-observability.md`
