# ADR-022-11: Supply-Chain Security

## 1. Status

Proposed — 2026-11-29

## 2. Context

Rust dependencies, base images, CI/CD credentials, and build artifacts are part of the production attack surface.

## 3. Decision

Implement supply-chain controls:

1. Commit `Cargo.lock`.
2. Run `cargo audit` and `cargo deny` in CI.
3. Review dependency updates.
4. Scan container images.
5. Generate SBOMs.
6. Pin build inputs.
7. Sign production artifacts where supported.
8. Separate build and deploy credentials.
9. Require review for security-sensitive changes.

## 4. Consequences

### Positive

1. Known vulnerabilities detected earlier.
2. Reproducible builds.
3. Better artifact provenance.
4. Reduced malicious-dependency risk.

### Negative

1. CI gates can slow releases.
2. Dependency policy maintenance required.
3. Signing infrastructure required.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| No lockfile | Non-reproducible builds |
| Manual dependency review only | Insufficient scale |
| Unsigned artifacts | Deployment provenance unclear |

## 6. Security Trade-offs

Release velocity is traded for verifiable build integrity and vulnerability detection.

## 7. Related Documents

- `docs/11-security/supply-chain-security.md`
- `docs/11-security/container-and-infrastructure-security.md`
