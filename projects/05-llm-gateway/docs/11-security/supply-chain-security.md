# Supply-Chain Security

## 1. Purpose

Reduce risk from Rust dependencies, build inputs, container images, and deployment artifacts.

## 2. Controls

1. Commit `Cargo.lock` for deployable applications.
2. Review dependency updates.
3. Run `cargo audit` for RustSec advisories.
4. Use `cargo deny` for dependency and license policy.
5. Scan container images for vulnerabilities.
6. Generate a Software Bill of Materials (SBOM).
7. Pin and verify production build inputs.
8. Use signed build artifacts where supported.
9. Protect CI/CD credentials.
10. Require review for security-sensitive changes.
11. Keep base images and build tools patched.

## 3. Development Commands

```bash
cargo audit
cargo deny check
cargo test
cargo clippy --all-targets --all-features -- -D warnings
```

These checks complement, rather than replace, dependency review and secure release processes.

## 4. CI/CD Gates

| Gate | Failure behavior |
|---|---|
| Advisory scan | Block release on exploitable high severity |
| License policy | Block disallowed licenses |
| Lockfile drift | Block unexpected changes |
| Image scan | Block critical vulnerabilities |
| SBOM generation | Required for release |
| Signature | Required for production artifact |
| Test and lint | Required before promotion |

## 5. Artifact Provenance

1. Record source revision.
2. Record build environment.
3. Record dependency set.
4. Sign artifact.
5. Verify signature before deployment.

## 6. Deployment Credentials

1. Use environment-specific credentials.
2. No long-lived keys in CI logs.
3. Restrict production deployment permissions.
4. Separate build and deploy identities.
5. Audit deployments.

## 7. Related Documents

- `container-and-infrastructure-security.md`
- `docs/11-security/README.md`
