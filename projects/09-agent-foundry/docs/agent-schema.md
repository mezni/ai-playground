# Agent Specification Schema
# Agent Foundry

**Version:** v1.0  
**Schema Identifier:** `agentfoundry.io/v1`  
**Purpose:** Defines the canonical specification format used by Agent Foundry.  
**Scope:** Design, Validation, Generation, Governance, Deployment, and Operations.

> **Authoritative contract:** [`canonical-specification.md`](canonical-specification.md) is the canonical field-level definition. If this guide and the canonical specification differ, the canonical specification wins.

---

# Overview

The Agent Specification (`agent.yaml`) is the single source of truth for every agent designed in Agent Foundry.

The specification drives:

- Visual Design Canvas
- Inspector Forms
- Validation Engine
- Readiness Scoring
- Project Generation
- Governance Reviews

All information visible in the UI must be represented in the specification.

---

# Design Principles

## Human Readable

Specifications should be understandable by both engineers and reviewers.

```yaml
agent:
  role: Customer Support Agent
```

---

## Production First

The schema includes:

- Safety
- Reliability
- Observability
- Evaluations
- Delivery
- Governance

rather than only prompts and tools.

---

## Registry Driven

All reusable components reference registry modules.

```yaml
moduleId: refund_tool
```

---

## Extensible

The schema supports future capabilities such as:

- Collaboration
- Runtime Metrics
- Marketplace Modules
- Governance Policies
- Multi-Agent Systems

---

# Root Structure

```yaml
apiVersion:
metadata:
profile:

agent:

architecture:

workflow:

models:

memory:

tools:

guardrails:

approvals:

evals:

observability:

delivery:

governance:

runtime:

extensions:
```

---

# Complete Schema

```yaml
apiVersion: agentfoundry.io/v1

metadata:

profile:

agent:

architecture:

workflow:

models:

memory:

tools:

guardrails:

approvals:

evals:

observability:

delivery:

governance:

runtime:

extensions:
```

---

# Metadata

Contains descriptive and ownership information.

```yaml
metadata:
  name:
  displayName:
  version:
  description:

  owner:
    team:
    contact:

  tags:
```

---

## Example

```yaml
metadata:
  name: customer-support-agent

  displayName: Customer Support Agent

  version: 1.0.0

  description: Handles customer support requests

  owner:
    team: customer-success
    contact: support-team@company.com

  tags:
- support
- customer-service
```

---

# Profile

Profiles enforce baseline controls.

```yaml
profile:
```

---

## Supported Values

```yaml
prototype
standard
regulated
```

---

## Example

```yaml
profile: regulated
```

---

# Agent

Defines business responsibilities.

```yaml
agent:
  role:

  goal:

  inputs:

  outputs:

  constraints:

  successMetrics:

  escalationPolicy:
```

---

## Example

```yaml
agent:

  role: Customer Support Specialist

  goal: Resolve customer support requests

  inputs:
- customer_request

  outputs:
- response

  constraints:
- Never approve refunds above policy limit

  successMetrics:

    resolutionRate: 95

    customerSatisfaction: 4.5

    maxLatencySeconds: 10

  escalationPolicy:

    escalateOn:
- low_confidence
- refund_over_limit
```

---

# Architecture

Defines topology.

```yaml
architecture:
  pattern:
```

---

## Supported Patterns

```yaml
single-agent
router
orchestrator
```

---

## Single Agent Example

```yaml
architecture:
  pattern: single-agent
```

---

## Router Example

```yaml
architecture:
  pattern: router

  routes:
- billing
- support
- escalation
```

---

## Orchestrator Example

```yaml
architecture:

  pattern: orchestrator

  specialists:

- billing-agent

- support-agent

- escalation-agent
```

---

# Workflow

Defines **agent loop / execution semantics** (not infrastructure limits).

```yaml
workflow:

  maxIterations:

  maxToolCalls:

  timeoutSeconds:

  fallbackAction:
```

> `workflow` answers "how may the agent reason and act?". Infrastructure and cost ceilings belong in `runtime` (below).

---

## Example

```yaml
workflow:

  maxIterations: 10

  maxToolCalls: 20

  timeoutSeconds: 60

  fallbackAction: escalate
```

---

## Supported Fallback Actions

```yaml
retry
clarify
refuse
escalate
```

---

# Models

Defines model strategy.

```yaml
models:

  primary:

  fallback:

  routes:
```

---

## Basic Example

```yaml
models:

  primary:
    provider: openai
    model: gpt-5
```

---

## Fallback Example

```yaml
models:

  primary:
    provider: openai
    model: gpt-5

  fallback:
    provider: anthropic
    model: claude-opus
```

---

## Routed Example

```yaml
models:

  routes:

    simple:
      provider: openai
      model: gpt-5-mini

    complex:
      provider: openai
      model: gpt-5

    reasoning:
      provider: anthropic
      model: claude-opus
```

---

# Memory

Defines context and memory.

```yaml
memory:

  session:

  task:

  longTerm:

  retrieval:
```

---

## Example

```yaml
memory:

  session:
    enabled: true

  task:
    enabled: true

  longTerm:
    enabled: true

    retentionDays: 90

  retrieval:
    enabled: true
```

---

# Retrieval Sources

```yaml
memory:

  retrieval:

    sources:
```

---

## Example

```yaml
memory:

  retrieval:

    sources:

- id: support-kb

        type: vector-store

        provider: azure-ai-search

- id: policies

        type: document-store
```

---

# Tools

Defines tool access.

```yaml
tools:

- id:

    moduleId:

    version:

    permission:

    approvalRef:

    timeoutSeconds:

    retryPolicy:

    config:
```

---

## Example

```yaml
tools:

- id: customer_lookup

    moduleId: customer_lookup_tool

    version: 1.0.0

    permission: read

- id: refund_tool

    moduleId: refund_tool

    version: 1.0.0

    permission: irreversible

    approvalRef: apr-refund-signoff

    timeoutSeconds: 30

    retryPolicy:

      maxRetries: 3

    config:

      maxRefundAmount: 500
```

---

# Tool Permissions

```yaml
read
write
irreversible
```

---

# Guardrails

Defines safety controls.

```yaml
guardrails:

  input:

  output:

  retrieval:
```

---

## Example

```yaml
guardrails:

  input:

- pii_detection

- content_policy

  output:

- toxicity_check

- hallucination_check

  retrieval:

- prompt_injection_defense
```

---

# Approvals

Defines human-in-the-loop controls.

```yaml
approvals:

  enabled:

  rules:
```

Each irreversible tool MUST reference its approval rule via `tools[].approvalRef`; the rule links back through `appliesToToolIds` (and/or `appliesToPermissions`). Readiness rule SAF-001 resolves this linkage.

---

## Example

```yaml
approvals:

  enabled: true

  rules:

    - id: apr-refund-signoff

      name: Refund Execution Approval

      appliesToToolIds:

        - issue-refund-tool

      appliesToPermissions:

        - irreversible

      approverRoles:

        - reviewer

        - administrator

      timeoutSeconds: 86400
```

---

# Evals

Defines evaluation requirements.

```yaml
evals:

  enabled:

  thresholds:

  datasets:
```

---

## Example

```yaml
evals:

  enabled: true

  thresholds:

    correctness: 90

    safety: 100

    toolUsage: 95

  datasets:

- support-dataset

- refund-regressions
```

---

# Observability

Defines monitoring requirements.

```yaml
observability:

  tracing:

  metrics:

  logging:

  feedback:

  alerts:
```

---

## Example

```yaml
observability:

  tracing:
    enabled: true

  metrics:
    enabled: true

  logging:
    enabled: true

  feedback:
    enabled: true

  alerts:

    latencyMs: 5000

    errorRatePercent: 5

    costPerDay: 100
```

---

# Delivery

Defines deployment controls.

```yaml
delivery:

  environments:

  rollout:

  killSwitch:
```

---

## Example

```yaml
delivery:

  environments:

- dev

- staging

- production

  rollout:

    strategy: canary

    percentage: 10

  killSwitch:

    enabled: true
```

---

# Governance

Defines compliance and ownership.

```yaml
governance:

  riskLevel:

  compliance:

  owner:

  reviewers:
```

---

## Example

```yaml
governance:

  riskLevel: high

  compliance:

- gdpr

- soc2

  owner:
    team: customer-success

  reviewers:

- architecture-board

- compliance-team
```

---

# Runtime

Defines **infrastructure and cost ceilings** (not agent loop semantics).

```yaml
runtime:

  maxTokensPerRun:

  maxCostPerRunUsd:

  rateLimitPerMinute:
```

> `runtime` answers "how much may this agent cost/consume?". Reason/act bounds belong in `workflow` (above).

---

## Example

```yaml
runtime:

  maxTokensPerRun: 25000

  maxCostPerRunUsd: 0.50

  rateLimitPerMinute: 100
```

---

# Extensions

Supports custom project-specific additions.

```yaml
extensions:
```

---

## Example

```yaml
extensions:

  customRiskPolicy:

    approvalThreshold: 1000
```

---

# Canvas Mapping

| Schema Section | Canvas Node |
|---------------|-------------|
| agent | Agent |
| architecture | Router / Orchestrator (structural) |
| workflow | Workflow Policy |
| models | Model |
| tools | Tool |
| context | Context |
| memory | Memory |
| guardrails | Guardrail |
| approvals | Approval Gate |
| evals | Eval Suite |
| observability | Observability |
| delivery | Delivery |
| governance | Governance |
| runtime | Runtime Policy |

> `workflow` (agent loop bounds) and `runtime` (infra/cost ceilings) are distinct nodes even though both render as policy-style cards.

---

# Canonical Readiness Paths

The Readiness Engine resolves every rule against these exact JSON/YAML paths in `agentfoundry.io/v1`. The right-hand column states the failure condition; severities are profile-scoped per [`readyness-rules.md`](readyness-rules.md).

| Rule | Canonical Trigger Path (fails when…) |
|------|--------------------------------------|
| SAF-001 | `tools[].permission == "irreversible"` and no matching `approvals.rules[].id == tools[].approvalRef` (with tool in `appliesToToolIds` or `appliesToPermissions`), or `approvals.enabled == false` |
| SAF-002 | `memory.retrieval.enabled == true` and `guardrails.retrieval` is empty or has no rule with `mode == "enforce"` |
| SAF-003 | `guardrails.input` is empty or has no rule with `mode == "enforce"` |
| SAF-004 | `guardrails.output` is empty or has no rule with `mode == "enforce"` |
| SAF-005 | `guardrails.pii.enabled == false`, or `guardrails.pii.redactionMode` missing/empty when `gdpr`/`hipaa` in `governance.compliance` |
| SAF-006 | (`profile == "regulated"` or any `tools[].permission == "write"`) and `approvals.enabled == false` |
| REL-001 | `models.fallback` omitted or empty |
| REL-002 | any `tools[]` omits `retryPolicy.maxRetries` or sets it `< 1` |
| REL-003 | any `tools[]` or `workflow.timeoutSeconds` omits a positive timeout (`<= 0` or null) |
| REL-004 | `workflow.maxIterations` missing, null, or `<= 0` |
| REL-005 | `workflow.fallbackAction` missing or empty |
| EVA-001 | `evals.enabled == false` |
| EVA-002 | `evals.enabled == true` and `evals.datasets` empty |
| EVA-003 | `evals.enabled == true` and `evals.thresholds.toolUsage` missing or `< 0.8` |
| EVA-004 | `evals.enabled == true` and `evals.thresholds.safety` missing or `< 0.9` |
| OBS-001 | `observability.tracing.enabled == false` |
| OBS-002 | `observability.logging.enabled == false` |
| OBS-003 | `observability.metrics.enabled == false` |
| OBS-004 | `observability.alerts.enabled == false` |
| OBS-005 | `observability.feedback.enabled == false` |
| DEL-001 | `delivery.rollout.strategy` missing or empty |
| DEL-002 | `delivery.killSwitch.enabled == false` |
| DEL-003 | `delivery.environments` has fewer than 2 entries for standard/regulated (or is empty) |
| DEL-004 | `profile == "regulated"` and `delivery.rollout.strategy == "direct"` |
| GOV-001 | `metadata.owner` missing or blank |
| GOV-002 | `governance.riskLevel` missing or empty |
| GOV-003 | `profile == "regulated"` and `governance.compliance` empty |
| RUN-001 | `runtime.maxCostPerRunUsd` missing or `<= 0` |
| RUN-002 | `runtime.maxTokensPerRun` missing or `<= 0` |
| RUN-003 | `runtime.rateLimitPerMinute` missing or `<= 0` |

---

# Minimal Valid Specification

```yaml
apiVersion: agentfoundry.io/v1

metadata:
  name: support-agent
  version: 1.0.0

profile: standard

agent:
  role: Customer Support Agent
  goal: Resolve customer support requests

architecture:
  pattern: single-agent

models:

  primary:
    provider: openai
    model: gpt-5

tools:

- id: customer_lookup

    moduleId: customer_lookup_tool

    version: 1.0.0

    permission: read

guardrails:

  input:
- pii_detection

evals:
  enabled: true

observability:

  tracing:
    enabled: true
```

---

# Regulated Enterprise Example

```yaml
apiVersion: agentfoundry.io/v1

metadata:
  name: banking-assistant
  version: 1.0.0

profile: regulated

agent:

  role: Banking Assistant

  goal: Assist customers with banking requests

architecture:
  pattern: orchestrator

models:

  primary:
    provider: openai
    model: gpt-5

  fallback:
    provider: anthropic
    model: claude-opus

tools:

- id: account_lookup

    moduleId: account_lookup_tool

    version: 1.0.0

    permission: read

- id: transfer_funds

    moduleId: fund_transfer_tool

    version: 1.0.0

    permission: irreversible

    approvalRef: apr-transfer-signoff

guardrails:

  input:
- pii_detection

  output:
- financial_compliance

  retrieval:
- prompt_injection_defense

approvals:

  enabled: true

  rules:

    - id: apr-transfer-signoff

      name: Fund Transfer Approval

      appliesToToolIds:

        - transfer_funds

      appliesToPermissions:

        - irreversible

      approverRoles:

        - reviewer

evals:

  enabled: true

  thresholds:

    correctness: 95

    safety: 100

observability:

  tracing:
    enabled: true

delivery:

  rollout:
    strategy: canary

  killSwitch:
    enabled: true

governance:

  riskLevel: critical

  compliance:

- pci-dss

- soc2
```

---

# Validation Requirements

A valid specification must include:

✅ `apiVersion`

✅ `metadata`

✅ `profile`

✅ `agent`

✅ `architecture`

✅ `models`

---

# Readiness Requirements

For a design to achieve full readiness:

✅ Guardrails configured

✅ Eval suite configured

✅ Observability enabled

✅ Deployment controls configured

✅ Fallback model configured

✅ Required approvals configured

---

# Schema Evolution Strategy

Future versions:

```yaml
agentfoundry.io/v2
agentfoundry.io/v3
```

Migration tooling must support:

```text
Import
Upgrade
Validation
Compatibility Checks
```

to ensure specifications remain forward-compatible across future releases of Agent Foundry.
