# ADR-023-02: Docker Multi-Stage Build Strategy

## 1. Status

Proposed — 2026-11-29

## 2. Governance Decision

Records `ADR-023-02` from the Step 23 deployment decision list.

## 3. Context

Production images must be reproducible, small, scan-friendly, and free of build tooling and secrets.

## 4. Decision

Use multi-stage Docker builds:

1. Build Rust binaries in a builder stage.
2. Build frontend assets in a Node builder stage.
3. Copy only release artifacts into minimal runtime images.
4. Run containers as non-root users.
5. Install only required runtime dependencies such as CA certificates.
6. Pin production base images by version or digest.
7. Deploy images by immutable digest.

## 5. Consequences

### Positive

1. Smaller runtime images.
2. Reduced attack surface.
3. Reproducible builds.
4. Clear separation between build and runtime dependencies.

### Negative

1. Dockerfiles require maintenance.
2. Base-image updates require pipeline automation.
3. Cross-compilation strategy is needed for non-native targets.

## 6. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Single-stage builder image | Large attack surface |
| Runtime builds from source | Non-reproducible and slow startup |
| Deploying raw binaries without images | Poor environment consistency |
| Root runtime container | Unnecessary privilege |

## 7. Related Documents

- `docs/12-deployment/docker-architecture.md`
- `docs/12-deployment/artifact-versioning.md`
- `docs/11-security/container-and-infrastructure-security.md`
