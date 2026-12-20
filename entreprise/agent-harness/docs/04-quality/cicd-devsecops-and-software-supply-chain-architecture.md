# CI/CD, DevSecOps & Software Supply Chain Architecture

**Document ID:** DOC-69  
**Status:** Proposed  
**Version:** 1.0  
**Category:** DevSecOps  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the Continuous Integration (CI), Continuous Delivery/Deployment (CD), DevSecOps, and software supply chain architecture for the Agent Harness.

The objectives are to:

1. Establish a standardized development and delivery process.
2. Automate build, test, validation, and deployment.
3. Integrate security controls throughout the software lifecycle.
4. Protect source code, dependencies, build infrastructure, and release artifacts.
5. Establish artifact provenance and integrity.
6. Securely manage secrets and environment configuration.
7. Govern application and infrastructure changes.
8. Validate agent definitions, workflows, policies, and model configurations.
9. Support controlled promotion between environments.
10. Provide auditable release evidence and rollback capabilities.

## 2. Architecture Principles

| Principle | Description |
|---|---|
| Security by design | Security checks are integrated into every delivery stage. |
| Immutable artifacts | Build once and promote the same artifact across environments. |
| Least privilege | CI/CD identities receive only the permissions required. |
| Reproducible builds | Build inputs and dependencies are controlled and traceable. |
| Verified provenance | Production artifacts must have trusted origin and integrity evidence. |
| Automated quality gates | Mandatory checks cannot be bypassed by ordinary release workflows. |
| Separation of duties | Development, approval, and production deployment responsibilities are appropriately separated. |
| Configuration governance | Runtime configuration and agent definitions are versioned and validated. |
| Infrastructure as Code | Infrastructure changes are reviewed and reproducible. |
| Auditable releases | Every release has traceable source, build, validation, and deployment evidence. |

## 3. CI/CD Architecture Overview

The delivery architecture consists of six stages:

1. Source control.
2. Continuous integration.
3. Security and quality validation.
4. Artifact packaging and signing.
5. Environment promotion.
6. Deployment verification and monitoring.

```mermaid
flowchart TB
    DEV["Developer"]
    SCM["Source Control"]
    PR["Pull Request"]
    CI["CI Pipeline"]
    TEST["Automated Tests"]
    SEC["Security Validation"]
    BUILD["Build and Package"]
    SBOM["SBOM and Provenance"]
    SIGN["Artifact Signing"]
    REG["Artifact Registry"]
    PROMOTE["Release Promotion"]
    STAGE["Staging"]
    PROD["Production"]
    MON["Monitoring and Rollback"]

    DEV --> SCM
    SCM --> PR
    PR --> CI
    CI --> TEST
    TEST --> SEC
    SEC --> BUILD
    BUILD --> SBOM
    SBOM --> SIGN
    SIGN --> REG
    REG --> PROMOTE
    PROMOTE --> STAGE
    STAGE --> PROD
    PROD --> MON
```

A release must not bypass mandatory security and quality gates.

## 4. Source Control Strategy

Git is the source control foundation.

The repository should contain:

- Backend application.
- Frontend application.
- Agent definitions.
- Workflow definitions.
- Tool contracts.
- Policy definitions.
- Evaluation datasets and configurations.
- Infrastructure as Code.
- Deployment manifests.
- Database migrations.
- Automated tests.
- Documentation.
- CI/CD pipeline definitions.

### 4.1 Branching Strategy

Recommended initial approach: trunk-based development with short-lived feature branches.

| Branch | Purpose |
|---|---|
| `main` | Protected, releasable branch |
| `feature/*` | Feature implementation |
| `fix/*` | Non-production fixes |
| `hotfix/*` | Urgent production fixes |

Long-lived release branches should only be introduced when an explicit maintenance or support requirement justifies them.

### 4.2 Pull Request Controls

Every pull request must:

- Reference a requirement or issue.
- Describe the change.
- Include relevant tests.
- Pass automated checks.
- Receive required review.
- Contain no committed secrets.
- Include documentation updates when necessary.

Protected branches should enforce:

- Required reviews.
- Successful CI checks.
- No direct unauthorized pushes.
- Restricted force pushes.
- Required status checks.
- Appropriate CODEOWNERS rules.

### 4.3 CODEOWNERS

Sensitive areas should have designated reviewers.

Examples:

| Area | Required Ownership |
|---|---|
| Authentication and IAM | Security / Platform Engineering |
| Authorization and guardrails | Security Engineering |
| Agent Runtime | AI Platform |
| Workflow Engine | Agent Platform |
| Integration Layer | Integration Engineering |
| FinOps | Platform FinOps |
| Infrastructure | Platform Operations |
| Database migrations | Data Platform |
| CI/CD pipelines | DevSecOps |

## 5. Repository and Artifact Governance

The source repository and artifact registry must be governed independently.

### 5.1 Source Governance

Controls include:

- Repository access management.
- Protected branches.
- Signed commits where required.
- Pull request review.
- Secret scanning.
- Dependency review.
- Change traceability.

### 5.2 Artifact Governance

The artifact registry stores:

- Backend container images.
- Frontend assets or images.
- Worker images.
- Integration adapter images.
- Evaluation runner images.
- Sandbox base images.
- Deployment packages.

Each release artifact must have:

- Unique immutable identifier.
- Version.
- Content digest.
- Source revision.
- Build metadata.
- SBOM reference.
- Signature.
- Provenance.
- Validation results.

Mutable tags must not be the sole basis for production deployment. Deployments should reference immutable digests.

## 6. Continuous Integration Architecture

CI validates every relevant source change.

### 6.1 CI Stages

#### Stage 1 — Source Validation

- Repository structure checks.
- Formatting.
- Linting.
- Type checking.
- Documentation validation.
- Configuration syntax checks.

#### Stage 2 — Unit and Component Testing

- Backend unit tests.
- Frontend unit tests.
- Domain tests.
- Agent definition tests.
- Workflow definition tests.

#### Stage 3 — Integration Testing

- Database integration tests.
- Broker integration tests.
- API contract tests.
- Tool Gateway tests.
- Integration adapter tests.

#### Stage 4 — Security Validation

- Secret scanning.
- Static Application Security Testing (SAST).
- Software Composition Analysis (SCA).
- Infrastructure as Code scanning.
- Container scanning.
- License policy checks.

#### Stage 5 — Build

- Build backend packages.
- Build frontend assets.
- Build container images.
- Generate build metadata.

#### Stage 6 — Artifact Validation

- Generate SBOM.
- Verify artifact contents.
- Generate provenance.
- Sign artifacts.
- Publish to approved registry.

## 7. DevSecOps Security Controls

Security must be integrated throughout the pipeline.

### 7.1 Static Application Security Testing

SAST should detect:

- Injection vulnerabilities.
- Insecure deserialization.
- Unsafe subprocess execution.
- Hardcoded credentials.
- Insecure cryptography.
- Path traversal.
- Authentication weaknesses.
- Authorization weaknesses.

### 7.2 Software Composition Analysis

SCA should identify:

- Vulnerable dependencies.
- Unmaintained packages.
- License risks.
- Dependency confusion risks.
- Transitive dependency vulnerabilities.

Dependencies should be pinned or constrained using controlled lockfiles.

For Python, use `uv` and commit the appropriate lockfile.

### 7.3 Secret Scanning

Scan:

- Source code.
- Git history where appropriate.
- Configuration files.
- Build artifacts.
- Container layers.

Secrets must not be stored in:

- Source repositories.
- Agent definitions.
- Workflow definitions.
- Docker images.
- CI logs.
- Frontend environment variables exposed to browsers.

If a secret is committed, revoke or rotate it. Removing the text from the latest commit alone is insufficient.

### 7.4 Container Security

Validate:

- Trusted base images.
- Minimal image contents.
- Non-root execution.
- Read-only filesystem where practical.
- No privileged containers.
- No unnecessary Linux capabilities.
- No embedded secrets.
- Vulnerability scan results.
- Image signature and provenance.

### 7.5 Infrastructure as Code Security

Validate:

- Network exposure.
- Storage encryption.
- IAM permissions.
- Public endpoints.
- Security group rules.
- Secrets references.
- Logging configuration.
- Backup settings.
- Resource limits.

Infrastructure plans must be reviewed before production application.

## 8. Software Bill of Materials (SBOM)

Every production release must have a Software Bill of Materials.

The SBOM identifies software components and dependencies contained in the artifact.

Recommended formats:

- CycloneDX.
- SPDX.

The SBOM should identify:

- Component name.
- Version.
- Package identifier.
- Dependency relationships.
- License.
- Known vulnerability references where available.

SBOM generation should occur during the build pipeline.

The SBOM must be retained and linked to the exact artifact digest.

## 9. Build Provenance and Artifact Signing

The platform must establish trust in build outputs.

### 9.1 Build Provenance

Provenance should record:

- Source repository.
- Commit SHA.
- Build pipeline identity.
- Build timestamp.
- Builder identity.
- Build inputs.
- Dependency versions.
- Build parameters.
- Artifact digest.
- Test and validation references.

### 9.2 Artifact Signing

Sign production artifacts using an approved signing mechanism.

Possible technologies include:

- Sigstore Cosign.
- Cloud-native artifact signing services.
- Enterprise-managed signing infrastructure.

Signing keys must be protected through an approved key-management system.

### 9.3 Deployment Verification

Before deployment, verify:

1. Artifact signature.
2. Artifact digest.
3. Trusted builder provenance.
4. Approved source revision.
5. Required SBOM.
6. Required security and quality evidence.
7. Release authorization.

An artifact that fails verification must not be deployed.

## 10. Dependency and Build Reproducibility

The build process must minimize uncontrolled variability.

Requirements:

- Lock dependency versions.
- Pin container base images by digest where practical.
- Use controlled package registries.
- Record build tool versions.
- Avoid downloading arbitrary dependencies during production startup.
- Validate dependency provenance.
- Rebuild from approved source and dependency inputs.

Build environments should be isolated from production runtime credentials.

## 11. Environment Promotion Strategy

The same artifact should be promoted through environments.

Recommended flow:

```mermaid
flowchart LR
    DEV["Development"]
    TEST["Test"]
    STAGE["Staging"]
    PROD["Production"]

    DEV --> TEST
    TEST --> STAGE
    STAGE --> PROD
```

### 11.1 Environment Controls

| Environment | Purpose | Release Controls |
|---|---|---|
| Development | Feature integration | Automated checks |
| Test | Functional and integration validation | Automated quality gates |
| Staging | Production-like validation | Release approval |
| Production | Live execution | Formal promotion and monitoring |

Each environment must have separate:

- Credentials.
- Secrets.
- Configuration.
- Network access.
- Data.
- Resource policies.

### 11.2 Configuration Promotion

Configuration changes must be promoted using versioned manifests.

Examples:

- Agent definitions.
- Workflow definitions.
- Model profiles.
- Tool definitions.
- Guardrail policies.
- Evaluation configurations.

Production configuration must be validated against the target environment.

A configuration promotion must not silently change the behavior of already-running executions.

## 12. Agent and Workflow Configuration Delivery

Agent definitions and workflow definitions are part of the software supply chain.

They require appropriate delivery controls even when they are not compiled into application binaries.

### 12.1 Agent Definition Pipeline

1. Developer creates or modifies an agent definition.
2. YAML syntax is validated.
3. Schema validation runs.
4. Tool references are checked.
5. Security policies are evaluated.
6. Agent regression tests run.
7. Evaluation evidence is generated.
8. Definition is versioned and published.
9. Promotion is approved.
10. Production execution pins the approved version.

### 12.2 Workflow Definition Pipeline

Validate:

- Graph structure.
- Node compatibility.
- Branch conditions.
- Loop bounds.
- Tool permissions.
- Approval requirements.
- Resource limits.
- Referenced agent versions.
- Execution compatibility.

### 12.3 Policy Delivery

Guardrail and authorization policy changes require stronger governance.

Requirements:

- Versioned policies.
- Policy test suites.
- Security review.
- Candidate validation.
- Controlled activation.
- Rollback capability.
- Immutable audit history.

A policy release must not weaken mandatory platform security controls through an environment overlay.

## 13. Model and Prompt Configuration Delivery

Model profiles and prompt templates also require release governance.

Validate:

- Supported provider.
- Approved model.
- Data classification restrictions.
- Token limits.
- Budget limits.
- Provider capabilities.
- Prompt template version.
- Regression evaluation.
- Security evaluation.

Model or prompt changes should be compared against approved evaluation baselines.

A model alias must resolve to a versioned and auditable configuration during an execution.

## 14. Infrastructure as Code Delivery

Infrastructure must be managed using version-controlled Infrastructure as Code.

Recommended baseline:

- Terraform or OpenTofu.
- Helm for Kubernetes workloads where applicable.
- Environment-specific variable and configuration management.

### 14.1 Infrastructure Pipeline

1. Validate syntax.
2. Format configuration.
3. Run static policy checks.
4. Generate plan.
5. Review plan.
6. Approve change.
7. Apply change.
8. Verify deployed infrastructure.
9. Record evidence.

### 14.2 Infrastructure Security

Enforce:

- Private networking.
- Restricted ingress and egress.
- Encryption at rest and in transit.
- Least-privilege IAM.
- Centralized logging.
- Backup configuration.
- Resource quotas.
- Secret references.
- Approved regions and residency constraints.

Avoid manual production infrastructure changes outside the governed process, except documented emergency procedures.

## 15. Deployment Strategy

Production deployments should support controlled release patterns.

### 15.1 Rolling Deployment

Gradually replace existing application instances.

Suitable when:

- Backward compatibility exists.
- Database migrations are compatible.
- Worker execution versions are controlled.

### 15.2 Blue-Green Deployment

Maintain two deployment environments and switch traffic after validation.

Useful for higher-risk service changes where infrastructure supports it.

### 15.3 Canary Deployment

Release to a small traffic or tenant segment.

Monitor:

- Error rate.
- Latency.
- Workflow success.
- Security alerts.
- Cost anomalies.
- Queue behavior.

Expand only when validation succeeds.

### 15.4 Worker Version Compatibility

Agent and workflow workers require additional care.

Running executions must preserve compatible:

- Workflow engine version.
- Agent runtime version.
- Agent definition version.
- Tool contract versions.
- Checkpoint schema.

Do not silently migrate active execution state to an incompatible runtime.

## 16. Database Migration Delivery

Database migrations must be treated as controlled releases.

Requirements:

- Versioned migration files.
- Automated migration tests.
- Backward-compatible rollout where possible.
- Backup and recovery plan.
- Explicit ownership.
- Production approval for high-risk changes.

Use expand-and-contract migration strategies:

1. Add compatible schema.
2. Deploy compatible application code.
3. Migrate data.
4. Verify consistency.
5. Remove obsolete schema in a later release.

Do not combine irreversible data transformations with application deployment without an explicit recovery strategy.

## 17. CI/CD Identity and Secrets

CI/CD pipelines require their own workload identities.

### 17.1 Pipeline Identity

Each pipeline should have:

- Unique identity.
- Environment-specific permissions.
- Limited lifetime credentials.
- Restricted deployment scope.
- Audit trail.

Prefer workload identity federation or short-lived credentials over long-lived static secrets.

### 17.2 Secrets Management

Secrets must be retrieved from an approved secrets manager.

Examples:

- Cloud secrets manager.
- Enterprise vault.
- Kubernetes external secrets integration.

Never expose production secrets to pull request pipelines originating from untrusted branches or forks.

### 17.3 Deployment Authorization

Production deployment should require:

- Authorized release identity.
- Approved release manifest.
- Verified artifact.
- Successful quality gates.
- Required human approval.

## 18. Release Management

A release is an approved collection of compatible application and configuration versions.

A release manifest should identify:

```yaml
release:
  id: "release-2026-001"
  source_revision: "approved-commit-sha"

  services:
    api:
      image_digest: "sha256:..."
    agent_worker:
      image_digest: "sha256:..."
    workflow_worker:
      image_digest: "sha256:..."

  configuration:
    agent_definitions:
      - id: "developer-agent"
        version: "1.2.0"
    workflows:
      - id: "software-delivery"
        version: "1.1.0"
    policies:
      - id: "default-security-policy"
        version: "2.0.0"

  evidence:
    sbom: "sbom-reference"
    provenance: "provenance-reference"
    evaluation: "evaluation-run-reference"
```

This is an illustrative manifest. The final schema should be formally defined and validated.

The release manifest must be immutable after approval. Any change requires a new manifest and renewed validation.

## 19. Rollback Strategy

Rollback must be planned before production deployment.

### 19.1 Application Rollback

Restore the previous verified artifact when safe.

### 19.2 Configuration Rollback

Re-promote the previous approved configuration version.

### 19.3 Infrastructure Rollback

Revert infrastructure changes through a reviewed infrastructure plan.

### 19.4 Database Rollback

Database rollback is not always a simple reversal.

Use backward-compatible migrations and recovery procedures.

### 19.5 Agent Execution Safety

Rollback must not:

- Duplicate external operations.
- Revoke already valid business transactions without reconciliation.
- Replace the version of an active execution silently.
- Bypass approval requirements.
- Reintroduce revoked permissions.

External side effects must be reconciled independently.

## 20. Supply Chain Threat Model

| Threat | Mitigation |
|---|---|
| Malicious dependency | SCA, trusted registries, lockfiles |
| Compromised build runner | Ephemeral isolated runners, restricted identity |
| Artifact tampering | Immutable digests and signatures |
| Secret leakage | Secret scanning and centralized secret management |
| Dependency confusion | Approved registries and package source controls |
| Unauthorized release | Protected branches and release approvals |
| Malicious infrastructure change | IaC review and policy validation |
| Compromised agent definition | Schema, security, and behavior validation |
| Unauthorized policy weakening | Policy governance and security review |
| Untrusted build artifact | Provenance verification |
| Compromised deployment identity | Short-lived workload identity and least privilege |
| Vulnerable container image | Image scanning and controlled base images |

## 21. Pipeline Observability and Audit

Every pipeline execution must produce traceable evidence.

Capture:

- Pipeline ID.
- Repository.
- Commit SHA.
- Triggering identity.
- Build identity.
- Build timestamp.
- Test results.
- Security findings.
- SBOM reference.
- Provenance reference.
- Artifact digest.
- Signature verification.
- Release approval.
- Deployment target.
- Deployment result.

Production deployments must be correlated with the platform's administrative audit records.

Pipeline logs must not expose secrets or sensitive customer data.

## 22. Frontend and Administrative Capabilities

The platform administration interface may expose release and configuration governance capabilities.

### Release Dashboard

- Release history.
- Current environment versions.
- Release status.
- Deployment health.
- Rollback history.

### Configuration Promotion

- Agent definition versions.
- Workflow versions.
- Model profiles.
- Policy versions.
- Validation status.
- Promotion approvals.

### Security and Compliance

- Artifact signature status.
- SBOM availability.
- Vulnerability findings.
- Provenance verification.
- Release evidence.

### Deployment Monitoring

- Deployment progress.
- Canary metrics.
- Service health.
- Active rollout.
- Rollback status.

The platform UI must not become an unrestricted replacement for the underlying CI/CD authorization model.

## 23. DevSecOps Requirements

| ID | Requirement | Priority |
|---|---|---|
| DSC-001 | Maintain protected source branches. | Must |
| DSC-002 | Require reviewed pull requests. | Must |
| DSC-003 | Automate CI validation. | Must |
| DSC-004 | Automate unit and integration tests. | Must |
| DSC-005 | Integrate SAST. | Must |
| DSC-006 | Integrate software composition analysis. | Must |
| DSC-007 | Integrate secret scanning. | Must |
| DSC-008 | Scan container images. | Must |
| DSC-009 | Validate infrastructure as code. | Must |
| DSC-010 | Generate SBOM for production artifacts. | Must |
| DSC-011 | Generate build provenance. | Must |
| DSC-012 | Sign production artifacts. | Must |
| DSC-013 | Verify artifacts before deployment. | Must |
| DSC-014 | Use immutable artifact references. | Must |
| DSC-015 | Use short-lived pipeline credentials where possible. | Must |
| DSC-016 | Separate environment credentials. | Must |
| DSC-017 | Promote the same verified artifact across environments. | Must |
| DSC-018 | Validate agent definitions before promotion. | Must |
| DSC-019 | Validate workflow definitions before promotion. | Must |
| DSC-020 | Govern policy changes. | Must |
| DSC-021 | Govern model and prompt configuration changes. | Must |
| DSC-022 | Automate infrastructure validation. | Must |
| DSC-023 | Support controlled production deployments. | Must |
| DSC-024 | Maintain rollback procedures. | Must |
| DSC-025 | Preserve release audit evidence. | Must |
| DSC-026 | Validate active execution compatibility during deployment. | Must |
| DSC-027 | Prevent untrusted pull request pipelines from accessing production secrets. | Must |
| DSC-028 | Support release manifest versioning and integrity validation. | Must |

## 24. Implementation Roadmap

### Phase 1 — CI Foundation

- Establish repository protection.
- Define pull request workflow.
- Add formatting and linting.
- Add type checking.
- Add backend and frontend unit tests.
- Build application artifacts.

### Phase 2 — DevSecOps

- Add secret scanning.
- Add SAST.
- Add SCA.
- Add container scanning.
- Add infrastructure scanning.
- Establish dependency lockfiles.

### Phase 3 — Supply Chain Security

- Generate SBOM.
- Generate provenance.
- Sign artifacts.
- Verify signatures.
- Establish immutable registry practices.

### Phase 4 — Controlled Deployment

- Implement environment promotion.
- Separate deployment identities.
- Add staging validation.
- Add production approvals.
- Implement rollback procedures.

### Phase 5 — Agent and Configuration Governance

- Validate agent definitions in CI.
- Validate workflow definitions.
- Evaluate policy changes.
- Evaluate model and prompt changes.
- Implement release manifests.
- Correlate release evidence with execution versions.

### Phase 6 — Enterprise DevSecOps

- Advanced supply chain policies.
- Automated vulnerability remediation workflows.
- Canary analysis.
- Deployment risk scoring.
- Continuous compliance evidence.
- Enterprise release integrations.

## 25. Definition of Done

The DevSecOps capability is complete when:

- Source control is governed.
- Pull requests are validated.
- CI is automated.
- Security scanning is integrated.
- Dependencies are controlled.
- Secrets are protected.
- Production artifacts have SBOMs.
- Production artifacts have verifiable provenance.
- Artifact signatures are checked.
- Environments are isolated.
- Releases are promoted through controlled gates.
- Agent and workflow configuration changes are validated.
- Infrastructure changes are reviewed.
- Production deployment is auditable.
- Rollback procedures are tested.

## 26. Open Decisions

| Decision | Status |
|---|---|
| CI/CD platform | To select |
| Artifact registry | To select |
| Container registry | To select |
| SAST tooling | To select |
| SCA tooling | To select |
| Secret scanning | To select |
| SBOM format | CycloneDX or SPDX |
| Artifact signing | Cosign or enterprise signing service |
| Build provenance standard | To select |
| Deployment strategy | Rolling, blue-green, or canary by service |
| Infrastructure as Code | Terraform or OpenTofu |
| Release approval model | To define |
| Policy-as-code tooling | To evaluate |
| Vulnerability exception process | To define |

---

**Architecture decision:** The Agent Harness will adopt a secure, automated, and auditable CI/CD architecture. All production artifacts must be traceable to approved source revisions, validated through quality and security gates, accompanied by SBOM and provenance evidence, signed, and verified before deployment. Agent definitions, workflows, policies, and model configurations will be governed as versioned release assets alongside application code.
