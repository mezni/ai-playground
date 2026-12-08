Status: Draft v0.1 | Based on: `deployment.md` v0.1, `ci-cd.md` v0.1, `api-spec.md` v0.1, `workflow-spec.md` v0.1, `roadmap.md` v0.1 | Owner: [TBD] | Last reviewed: 2026-12-04

release-process.md defines how malga-flow versions, tags, documents, deprecates, and ships changes. It covers the platform, API, workflow spec, and node types separately because they evolve at different speeds. Deployment steps live in `deployment.md`; pipeline gates live in `ci-cd.md`; user-visible changes are recorded in `CHANGELOG.md`.

---

## 1. Versioning Model

malga-flow has four independently versioned contracts.

| Contract | Format | Example | Compatibility Rule |
|---|---|---|---|
| **Platform release** | SemVer `vMAJOR.MINOR.PATCH` | `v1.4.2` | Major = breaking operational/API behavior; minor = backward-compatible features; patch = fixes. |
| **HTTP API** | Path segment `vN` | `/api/v1` | Additive fields are non-breaking; removal or semantic change requires a new path version (`api-spec.md` §1.1). |
| **Workflow spec** | `spec_version` `MAJOR.MINOR` | `"1.0"` | Major = incompatible schema; minor = additive fields. Validators reject unknown versions (`workflow-spec.md` §3). |
| **Node type** | Per-node `version` in the manifest | `2.1.0` | Additive config is minor; a breaking config/schema change is major and requires a migration note. |

The platform SemVer is a release label. The API and spec versions are contracts; they do not automatically bump with every platform release.

### 1.1 Pre-1.0

Before `v1.0.0`, minor releases may include breaking changes. Every breaking change must:

- Be called out in `CHANGELOG.md` under **Changed** or **Removed**.
- Include a migration note and, where possible, a compatibility shim.
- Be reviewed by the API/spec owner, not only the implementing engineer.

### 1.2 What Counts as Breaking

- Removing or renaming an API field, endpoint, error code, or enum value.
- Changing a default that alters execution, cost, security, or approval behavior.
- Changing workflow spec validation so a previously valid document is rejected.
- Changing node config semantics without a migration path.
- Changing idempotency, retry, or approval-expiry behavior.

Adding an optional field, a new node type, a new endpoint, or a new error code is non-breaking.

---

## 2. Release Types

| Type | When | Version Bump | Approval | Notes |
|---|---|---|---|---|
| **Major** | Breaking API/spec/behavior change | `MAJOR.0.0` | Engineering lead + product + security (if security-impacting) | Requires a migration guide and deprecation window. |
| **Minor** | New backward-compatible feature | `x.MINOR.0` | Release owner + one reviewer | Normal cadence. |
| **Patch** | Bug/security fix, no new behavior | `x.y.PATCH` | Release owner | Can ship without a feature flag if low risk. |
| **Hotfix** | Production incident fix | Next patch | IC + release owner; security if applicable | Branch from the production tag; same gates, reduced scope allowed only for non-security suites. |
| **Docs-only** | Documentation changes | No platform bump | Docs reviewer | Recorded in `CHANGELOG.md` under **Documentation**. |
| **Pre-release** | Staging/cohort validation | `-rc.N` / `-beta.N` | Release owner | Never promoted by digest without re-verification. |

Security fixes may be released privately and disclosed after remediation, following the security policy.

---

## 3. Branching and Tagging

- `main` is always releasable and protected (`ci-cd.md` §2).
- Release tags are annotated `vMAJOR.MINOR.PATCH` on a green `main` commit.
- A hotfix branch is cut from the production tag, fixed, tested, released as the next patch, then merged back to `main`.
- Tags are immutable. A bad release gets a new patch tag; it is never re-pointed.
- The tag message includes the release type, a one-line summary, and a link to the release notes/PR.
- Image digests are recorded in the release record and are the source of truth for what ran (`deployment.md` §4).

---

## 4. Release Checklist

### 4.1 Before the Release

- [ ] The change is merged to `main` and all CI gates pass (`ci-cd.md` §4).
- [ ] `CHANGELOG.md` has an entry under the release version with the correct category.
- [ ] Breaking changes have a migration note and deprecation plan.
- [ ] API/spec/OpenAPI diffs are reviewed; no unintended breaking change.
- [ ] Database migration is expand/contract and compatible with the previous image.
- [ ] Eval regression and security scans pass; exceptions are owned and time-bound.
- [ ] Feature flags/defaults are set for the intended rollout cohort.
- [ ] Release notes, rollback owner, and on-call coverage are ready.
- [ ] Staging verification is green on the candidate digest.

### 4.2 During the Release

- [ ] Create and push the annotated tag.
- [ ] Promote the staging digest (never rebuild).
- [ ] Follow `deployment.md` §6.2 in order; stop on the first failed step.
- [ ] Canary/observe error rate, latency, queue depth, budgets, approvals, and security signals.
- [ ] Widen the rollout only after the observation window passes.
- [ ] Record the digest, approver, migration state, and verification result.

### 4.3 After the Release

- [ ] Publish release notes and update the status page/changelog links.
- [ ] Confirm dashboards/alerts cover the new surface.
- [ ] Announce to support/on-call with any known issues or workarounds.
- [ ] Watch the SLO/error budget for the next 24–48 hours.
- [ ] Schedule cleanup of any temporary flags or compatibility shims.

---

## 5. Release Notes

Release notes are written for builders and operators, not only for the team that wrote the code.

### 5.1 Format

```markdown
## v1.4.0 — 2026-12-04

### Added
- New `action.vector_query` filter operators and citations.

### Changed
- Agent fallback now triggers after the primary timeout, not only on provider error.

### Fixed
- Approval escalation now starts a fresh expiry window.

### Deprecated
- `spec_version: "1.0"` field `legacy_retry` (removal in v1.6).

### Security
- Rotated webhook HMAC secrets are rejected immediately (no grace period).
```

### 5.2 Rules

- Use the categories in `CHANGELOG.md`: Added, Changed, Deprecated, Removed, Fixed, Security, Documentation.
- Name the affected contract (API, spec, node type) and any action the reader must take.
- Link to migration notes and relevant docs.
- Never include secrets, customer data, internal hostnames, or exploit details before disclosure.
- Call out behavior changes that affect cost, approvals, retries, or security prominently.

---

## 6. Deprecation Policy

| Step | Timing | Requirement |
|---|---|---|
| Announce | At least one minor release before removal | Docs, changelog, and in-product warning where applicable. |
| Mark | Immediately | Return `Deprecation` and `Sunset` headers for API endpoints/fields (`api-spec.md` §1.1); mark spec fields deprecated in the schema. |
| Support | Minimum one minor release; longer for widely used contracts | Continue to accept/execute the old form. |
| Remove | After the sunset date and a major/minor boundary as appropriate | Requires a new major API/spec version for breaking removal. |
| Migrate | Before removal | Provide a migration guide and, where feasible, a validator warning with the replacement. |

Deprecation is not a silent behavior change. If a deprecated path is unsafe, disable it immediately with a security note and incident review.

### 6.1 Spec and Node Migrations

- Older `spec_version` documents remain importable for at least one major platform release, with a warning.
- A node type major version may coexist with the previous version until workflows are migrated; the catalog marks both.
- Migrations are deterministic and tested with round-trip fixtures (`workflow-spec.md` §4).
- A migration never silently changes execution semantics; it reports a diff and requires review for behavior changes.

---

## 7. Hotfix Process

1. Declare the incident and confirm the fix is necessary (not a configuration change).
2. Cut a hotfix branch from the production tag.
3. Apply the smallest safe fix with a regression test.
4. Run the required gates: unit/contract, core integration, security scans, and eval smoke for affected AI behavior. Do not skip security or permission checks.
5. Get IC + release-owner approval; security approval for security fixes.
6. Tag the next patch, promote by digest, and verify the fix in production.
7. Merge back to `main`; add a changelog entry and post-incident action items.
8. If the fix changes behavior, update docs and release notes immediately.

Hotfixes do not bypass the deploy freeze for unrelated changes; only the incident fix ships.

---

## 8. Communication and Ownership

| Audience | What They Need | Channel |
|---|---|---|
| Builders | Behavior changes, migration steps, new nodes/fields | Release notes, docs, in-product notice |
| Operators/on-call | Rollout, known issues, rollback plan, alerts | Release announcement, handoff |
| Approvers | Changes to approval UX/expiry/escalation | Release notes, in-app notice |
| Admins | Credentials, budgets, RBAC, audit changes | Admin notice, docs |
| Support | Customer-visible changes and workarounds | Support brief |
| Security/Legal | Security fixes, breach/notification implications | Restricted channel |

The release owner is accountable for the release record, notes, and follow-ups. The on-call engineer is accountable for post-release monitoring during their shift.

---

## 9. Revision Notes (v0.1)

- Initial release-process specification covering the four versioned contracts, pre-1.0 rules, release types, branching/tagging, the release checklist, release-note format, deprecation policy, hotfix process, and communication.
- Aligns with `deployment.md` promotion/rollback, `ci-cd.md` gates, `api-spec.md` deprecation headers, and `workflow-spec.md` version validation.
- The platform SemVer label is distinct from the API path version and the workflow `spec_version`; each has its own compatibility rule.
