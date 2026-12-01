# Infrastructure as Code

## 1. Purpose

Define reproducible infrastructure provisioning with Terraform.

## 2. Terraform Structure

```text
deploy/
└── terraform/
    ├── modules/
    │   ├── network/
    │   ├── kubernetes/
    │   ├── postgres/
    │   ├── redis/
    │   ├── secrets/
    │   ├── observability/
    │   └── container-registry/
    └── environments/
        ├── dev/
        │   ├── main.tf
        │   ├── variables.tf
        │   └── outputs.tf
        ├── staging/
        └── production/
```

## 3. Rules

1. Infrastructure definitions are versioned.
2. Production and non-production state are separate.
3. Remote state is encrypted, versioned, and locked.
4. No plaintext credentials in Terraform files or state inputs.
5. Plans are reviewed before apply.
6. Production applies require approval.
7. Module interfaces are documented.

## 4. Infrastructure Lifecycle

```mermaid
flowchart LR
    Change[Infrastructure change] --> Validate[Format and validate]
    Validate --> Plan[Terraform plan]
    Plan --> Review{Approved?}
    Review -- No --> Revise[Revise change]
    Review -- Yes --> Apply[Terraform apply]
    Apply --> Verify[Verify infrastructure]
    Verify --> Record[Record change]
```

## 5. Validation Commands

```bash
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

## 6. Ownership

1. Infrastructure changes require code review.
2. Production plan output is reviewed.
3. Secrets are injected through the secrets manager.
4. Drift is detected and investigated.

## 7. Related Documents

- `technology-stack.md`
- `production-security.md`
- `release-management.md`
