# malga-flow

**Build, run, and operate workflows that combine deterministic steps and AI agents.**

malga-flow is a platform for technical builders to design automated workflows on a visual canvas where a step can be an API call, a condition, a human approval, or an AI agent or crew. It is built to be reliable in production: durable runs, hard limits, approvals for risky actions, full tracing, and cost control.

> **Status: specification baseline (Draft v0.1).** This repository currently contains the product, architecture, contracts, operations, and guides for v1. There is no runnable application yet. The specifications are the source of truth and are being implemented milestone by milestone (see [`docs/roadmap.md`](docs/roadmap.md)). Guides that describe the target experience are labeled as such.

**One-line pitch:** *n8n's reliability and integrations, plus CrewAI's role-based agents, in one visual, production-ready system.*

---

## Why it exists

Workflow tools are good at triggers and integrations but weak at open-ended reasoning. Agent frameworks are good at reasoning but have no triggers, operations layer, visual debugging, cost caps, or approvals. Teams glue the two together and end up with brittle, unobserved automation that cannot be trusted at 2 a.m.

malga-flow is the single system for both: deterministic steps by default, bounded agents where judgment is needed, and an operations layer around every run.

| Principle | What it means |
|---|---|
| **Workflow first, agent where needed** | Deterministic nodes are the default; agents are for ambiguity. |
| **Bounded by design** | Every run, agent, loop, and sub-workflow has step, time, and cost limits. |
| **Safe by default** | Risky writes require approval; credentials never appear in specs, logs, or UI. |
| **Observable by default** | If it ran, you can see inputs, outputs, tool calls, cost, and latency per node. |
| **One source of truth** | Canvas, API, and engine share one versioned YAML/JSON workflow spec. |
| **Extensible** | A new node or tool is one module implementing a documented interface. |

---

## Start here

| I want to… | Read |
|---|---|
| Understand the product and scope | [`docs/product.md`](docs/product.md) |
| Build my first workflow | [`docs/getting-started.md`](docs/getting-started.md) |
| Use the editor, runs, approvals, and credentials | [`docs/user-guide.md`](docs/user-guide.md) |
| Design a bounded agent or crew | [`docs/agent-building-guide.md`](docs/agent-building-guide.md) |
| Add a new node or tool | [`docs/integration-guide.md`](docs/integration-guide.md) |
| Copy a reference workflow | [`docs/template-library.md`](docs/template-library.md) |
| Contribute | [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) |

### Quickstart (docs-first)

1. Read [`docs/product.md`](docs/product.md) §1–§8 for the pitch, scope, and non-goals.
2. Read [`docs/getting-started.md`](docs/getting-started.md) for the ten-minute walkthrough.
3. Read the canonical example in [`docs/workflow-spec.md`](docs/workflow-spec.md) §1 to see a complete workflow.
4. Skim [`docs/glossary.md`](docs/glossary.md) so the terms in every other document make sense.
5. For the implementation plan, read [`docs/roadmap.md`](docs/roadmap.md) and [`docs/architecture.md`](docs/architecture.md).

Once the code is scaffolded, this section will be replaced with install, configuration, and local-run commands.

---

## Documentation map

### Product and planning

| Document | Contents |
|---|---|
| [`docs/product.md`](docs/product.md) | Vision, problem, personas, use cases, scope, requirements, metrics, risks, decisions |
| [`docs/user-stories.md`](docs/user-stories.md) | Acceptance-criteria stories for builders, operators, approvers, admins, security, and quality |
| [`docs/roadmap.md`](docs/roadmap.md) | Milestones M0–M6, dependencies, decision gates, post-v1 plan, scope flexibility |
| [`docs/glossary.md`](docs/glossary.md) | Canonical terms and naming rules |

### Contracts

| Document | Contents |
|---|---|
| [`docs/workflow-spec.md`](docs/workflow-spec.md) | Canonical YAML/JSON schema, node/agent/crew/edge contracts, validation, versioning |
| [`docs/node-spec.md`](docs/node-spec.md) | `NodePlugin` protocol, ports, config schemas, error semantics, extension contract |
| [`docs/node-catalog.md`](docs/node-catalog.md) | Trigger, action, logic, AI, and control node reference |
| [`docs/execution-model.md`](docs/execution-model.md) | Durable run/node states, scheduling, retries, suspend/resume, idempotency, replay |
| [`docs/agent-and-crew-spec.md`](docs/agent-and-crew-spec.md) | Agent and sequential crew schemas, tools, budgets, tracing, memory |
| [`docs/expression-language.md`](docs/expression-language.md) | CEL `{{ ... }}` syntax, namespaces, types, functions, limits, diagnostics |
| [`docs/api-spec.md`](docs/api-spec.md) | REST, SSE/WebSocket, auth/RBAC, errors, workflows, runs, approvals, credentials, budgets, audit |
| [`docs/data-model.md`](docs/data-model.md) | PostgreSQL schema, invariants, RLS, indexes, partitioning, retention, migrations |
| [`docs/ui-spec.md`](docs/ui-spec.md) | Editor, inspector, live runs, approvals inbox, states, accessibility |

### Architecture and decisions

| Document | Contents |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | System topology, trust boundaries, execution flows, deployment, scaling |
| [`docs/adr/README.md`](docs/adr/README.md) | ADR index and format |
| [`docs/adr/001-durable-execution-engine.md`](docs/adr/001-durable-execution-engine.md) | Temporal as the durable-execution engine (accepted) |
| [`docs/adr/002-primary-datastore-postgresql.md`](docs/adr/002-primary-datastore-postgresql.md) | PostgreSQL as the primary datastore with tenant isolation |
| [`docs/adr/003-sandbox-execution-technology.md`](docs/adr/003-sandbox-execution-technology.md) | gVisor/runsc sandbox (proposed; confirm in M0) |
| [`docs/adr/004-expression-engine.md`](docs/adr/004-expression-engine.md) | CEL as the expression engine |

### Security and quality

| Document | Contents |
|---|---|
| [`docs/security-privacy-compliance-spec.md`](docs/security-privacy-compliance-spec.md) | Threat model, security policy, credentials, privacy/data policy, compliance, tenancy |
| [`docs/quality-eval-prompts-slo-cost-spec.md`](docs/quality-eval-prompts-slo-cost-spec.md) | Test strategy, eval plan, prompt guide, performance/SLOs, cost model |

### Operations

| Document | Contents |
|---|---|
| [`docs/deployment.md`](docs/deployment.md) | Environments, config/secrets, migrations, release steps, rollback |
| [`docs/ci-cd.md`](docs/ci-cd.md) | Pipeline stages, gates (lint, tests, evals, scans), promotion rules |
| [`docs/observability.md`](docs/observability.md) | Trace/span conventions, metrics, dashboards, alert rules |
| [`docs/runbook.md`](docs/runbook.md) | Provider outage, stuck runs, queue backlog, credential leak, runaway cost |
| [`docs/on-call.md`](docs/on-call.md) | Rotation, escalation, severity levels, post-incident template |
| [`docs/disaster-recovery.md`](docs/disaster-recovery.md) | Backup schedule, restore tests, RTO/RPO |
| [`docs/release-process.md`](docs/release-process.md) | Versioning, deprecation policy, release notes |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Release history |

### Guides

| Document | Contents |
|---|---|
| [`docs/getting-started.md`](docs/getting-started.md) | Build your first workflow in ten minutes |
| [`docs/user-guide.md`](docs/user-guide.md) | Editor, runs, debugging, approvals, credentials, budgets, audit |
| [`docs/agent-building-guide.md`](docs/agent-building-guide.md) | Designing agents and crews, tools, prompts, evals |
| [`docs/integration-guide.md`](docs/integration-guide.md) | Write a new node or tool, with templates |
| [`docs/template-library.md`](docs/template-library.md) | Copyable reference workflows (design preview; post-v1) |

---

## Repository layout

```
malga-flow/
├── README.md                     # this file
├── CONTRIBUTING.md               # contribution process and standards
├── CODE_OF_CONDUCT.md            # community behavior
└── docs/
    ├── product.md                # what and why
    ├── user-stories.md           # acceptance criteria
    ├── roadmap.md                # milestones and sequencing
    ├── glossary.md               # canonical terms
    ├── workflow-spec.md          # canonical workflow contract
    ├── node-spec.md              # node extension contract
    ├── node-catalog.md           # node reference
    ├── execution-model.md        # runtime semantics
    ├── agent-and-crew-spec.md    # agent/crew contract
    ├── expression-language.md    # CEL expressions
    ├── api-spec.md               # HTTP/streaming contract
    ├── data-model.md             # database schema and RLS
    ├── ui-spec.md                # frontend behavior
    ├── architecture.md           # topology and flows
    ├── security-privacy-compliance-spec.md
    ├── quality-eval-prompts-slo-cost-spec.md
    ├── deployment.md … CHANGELOG.md  # operations
    ├── getting-started.md … template-library.md  # guides
    └── adr/                      # architecture decision records
```

There is no `src/` yet. Implementation begins at M1 after the M0 contracts are reviewed; ADR-001 (Temporal) is already accepted. See [`docs/roadmap.md`](docs/roadmap.md).

---

## v1 scope at a glance

**Included:** signed webhook, schedule, manual, and chat triggers; HTTP, database, email, Slack, sandboxed code, sub-workflow, and vector-query actions; if/else, switch, merge, for-each, and wait logic; LLM call, classifier, extractor, agent, and sequential crew; human approval and error handling; durable Temporal execution; immutable workflow versions; visual editor; run history and replay; RBAC, credential vault, audit log, sandboxing; per-run/workflow/tenant budgets; workflow-level evals in CI.

**Deliberately deferred:** hierarchical/parallel crews, built-in RAG ingestion, long-term cross-run agent memory, template library, event/queue triggers, SSO/SAML, collaborative editing, dev-to-prod promotion in the UI, multi-region active-active.

See [`docs/product.md`](docs/product.md) §8 for the authoritative list.

---

## Decisions that still need an owner

These are intentionally open and tracked in [`docs/product.md`](docs/product.md) §17:

- Single-tenant or multi-tenant at launch (default: design multi-tenant, launch single-tenant).
- Which one or two use cases define the MVP.
- Approved LLM providers/models and compliance targets.
- Confirm ADR-003 (gVisor) in M0.
- Cloud-hosted only or also self-hosted.
- Default approval expiry behavior (default: `reject`).
- Pricing/licensing model and project license.

`Owner: [TBD]` in document headers is intentional where no owner has been assigned.

---

## Contributing and security

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a PR. It covers documentation standards, ADRs, commit/PR conventions, review, and local checks. All participants follow the [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

**Do not report security vulnerabilities or leaked credentials in a public issue.** Use the private channel described in `CONTRIBUTING.md` §7. For an active incident, follow [`docs/runbook.md`](docs/runbook.md).

---

## License

**[TBD]** — no license has been chosen yet. Do not assume contribution or usage terms until the license is published.
