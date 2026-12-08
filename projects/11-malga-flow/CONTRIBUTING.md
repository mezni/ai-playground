# Contributing to malga-flow

Thank you for helping improve malga-flow. This repository is currently a **specification baseline**: it contains the product, architecture, contracts, operations, and guides that the implementation will be built against. Code contributions will follow the same process once the repository is scaffolded.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 1. Ways to Contribute

| Contribution | Start here |
|---|---|
| Report a bug or contradiction | Open an issue with the document/section and the conflicting statements. |
| Propose a product or scope change | Open an issue or discussion first; update `docs/product.md` and `docs/roadmap.md` if accepted. |
| Propose an architectural decision | Write an ADR in `docs/adr/` using the existing format; do not bury a decision in a spec. |
| Improve a specification | Open a PR with the rationale and cross-references. |
| Add a guide or example | Follow `docs/integration-guide.md` for nodes/tools and `docs/template-library.md` for templates. |
| Report a security issue | **Do not open a public issue.** Follow §7. |

For large changes, open an issue or discussion before writing. Contracts (`docs/workflow-spec.md`, `docs/node-spec.md`, `docs/api-spec.md`, `docs/data-model.md`, `docs/expression-language.md`) are expensive to change after implementation starts; explain the migration path.

---

## 2. Documentation Standards

All documents in `docs/` follow these rules.

### 2.1 Status Header

Every spec/guide starts with:

```
Status: Draft v0.1 | Based on: `...` | Owner: [TBD] | Last reviewed: YYYY-MM-DD
```

- Bump the version for material changes; update `Last reviewed`.
- Keep `Owner: [TBD]` only when ownership is genuinely unassigned; do not invent a person.
- Mark target-state docs clearly (for example “target v1 behavior; verify in M3”).

### 2.2 Canonical Terms

Use the exact terms in [`docs/glossary.md`](docs/glossary.md): **Workflow**, **Trigger**, **Node**, **Run**, **Agent**, **Crew**, **Credential**, **Approval**. Do not use `flow`, `pipeline`, `process`, `job`, `task` (except inside a Crew), or `instance` as substitutes.

### 2.3 Links and References

- Use relative links for files, with the `.md` extension: `[workflow spec](docs/workflow-spec.md)`.
- Do not reference a file that does not exist. If a topic is a section of a consolidated document, link to the document and name the section.
- Prefer durable section anchors over line numbers.
- Run the docs link check before opening a PR (CI will run it once configured).

### 2.4 Writing Style

- Lead with the decision or behavior, then the rationale.
- Use tables for matrices and ordered lists for procedures.
- Define acronyms on first use.
- State assumptions and `[TBD]` decisions explicitly.
- Avoid marketing language in specifications; be precise about limits, defaults, and failure behavior.
- Never include real secrets, customer data, internal hostnames, or unredacted personal data in examples.

### 2.5 Specifications vs. Guides

- **Specifications** define contracts and are normative (`must`, `must not`, `default`).
- **Guides** explain how to use the product and may reference target-state behavior; label them if the feature is not built.
- If a guide and a spec disagree, the spec wins; fix the guide.

---

## 3. Architecture Decision Records (ADRs)

ADRs live in `docs/adr/` and use the existing structure: Status, Context, Decision, Consequences, Alternatives, References.

- One decision per ADR; number sequentially.
- Status is `Proposed`, `Accepted`, `Superseded`, or `Rejected`.
- Superseding an ADR links both records; do not rewrite history.
- Security-, data-, or contract-affecting decisions need review from the relevant owner.
- A decision that changes a public contract also updates the spec, changelog, and migration notes.

---

## 4. Change Process

1. **Open an issue/discussion** for non-trivial changes; state the problem, options, and recommendation.
2. **Create a branch** with a short descriptive name (`docs/fix-approval-escalation`, `feat/order-lookup-node`).
3. **Make the change** with tests/docs/changelog as appropriate.
4. **Run the checks** locally (see §5).
5. **Open a PR** using the template; link the issue and describe behavior changes.
6. **Address review**; keep the PR focused. Split unrelated changes.
7. **Squash/rebase** to a clean history; the maintainer merges.

### 4.1 Commit Messages

Use imperative, scoped messages:

```
docs: align approval expiry with escalate behavior
feat(nodes): add read-only order lookup node
fix(api): return 404 for cross-tenant ids
```

Reference the issue/story when relevant. Avoid "fix stuff" or mixed commits.

### 4.2 Pull Request Checklist

- [ ] The change is scoped and described.
- [ ] Specs/guides/glossary are consistent; no contradictory statements.
- [ ] Links resolve; no phantom files.
- [ ] Status header/date updated where required.
- [ ] `docs/CHANGELOG.md` updated for user-visible or contract changes.
- [ ] ADR added/updated for architectural decisions.
- [ ] Tests/evals added or updated (when code exists).
- [ ] No secrets, personal data, or customer identifiers.
- [ ] Security implications considered (auth, RBAC, tenant isolation, budgets, sandbox, approvals).

---

## 5. Local Checks

The repository is docs-first; there is no code pipeline yet. Once code is scaffolded, the pipeline in [`docs/ci-cd.md`](docs/ci-cd.md) becomes the source of truth.

Recommended before a docs PR:

```bash
# From the repository root
# 1. Verify relative Markdown links resolve.
# 2. Verify status headers contain a review date.
# 3. Check whitespace errors.
git diff --check
```

Do not add a link checker that requires network access for every doc; prefer a pinned local tool or a CI job with a cached index.

### 5.1 Code Checks (Once Scaffolded)

| Area | Expected check |
|---|---|
| Python | Ruff, mypy, pytest |
| TypeScript/React | ESLint, `tsc --noEmit`, Vitest/Playwright |
| Workflow schema | Validator round-trip and node catalog drift |
| API | OpenAPI breaking-change check |
| Security | Secret scan, dependency/container scan, SBOM |
| Evals | Golden smoke/regression with blocking safety assertions |

See `docs/ci-cd.md` §3 for stage details and `docs/quality-eval-prompts-slo-cost-spec.md` §1 for test scope.

---

## 6. Review Guidelines

Reviewers should check:

- **Correctness:** does the change match the product requirements and existing contracts?
- **Consistency:** terms, states, limits, and cross-references agree across documents.
- **Safety:** does it weaken approvals, budgets, tenant isolation, sandboxing, or credential handling?
- **Testability:** is the behavior observable and covered by a test or eval?
- **Migration:** does it break existing workflows, specs, or API clients? Is there a deprecation path?
- **Clarity:** can a new engineer implement from this without asking?

Review the change, not the person. If a decision is disputed, move it to an ADR rather than a long comment thread.

---

## 7. Security

Do **not** open a public issue for a vulnerability, leaked credential, or cross-tenant concern. Report it privately to the maintainers/security owner through the channel listed in the repository security policy (or the private contact configured by the organization). Include:

- Affected component/version.
- Reproduction steps or a proof of concept.
- Impact and any known exploitation.
- Whether a secret or personal data is involved.

Do not test against production tenants or data. Follow [`docs/runbook.md`](docs/runbook.md) §6 for a suspected credential leak and [`docs/security-privacy-compliance-spec.md`](docs/security-privacy-compliance-spec.md) for the security/privacy policy.

---

## 8. Licensing and Attribution

The project license is **[TBD]** (see `docs/product.md` §17). Until a license is chosen, do not assume contribution terms; maintainers will publish the license and any contributor agreement before accepting external code. Documentation contributions are made under the repository's eventual license.

Do not add third-party code, assets, or templates with incompatible licenses. Record attribution and license text where required.

---

## 9. Recognition

Contributors are credited in release notes and the changelog for material changes. Security reports are credited only with the reporter's permission.

Thank you for making malga-flow safer, clearer, and more useful.
