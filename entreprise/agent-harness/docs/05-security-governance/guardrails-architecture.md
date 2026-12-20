# Guardrails Architecture

**Document ID:** DOC-27  
**Status:** Proposed  
**Version:** 1.0  
**Classification:** Internal

## 1. Purpose

This document defines the guardrails architecture for the Agent Harness platform.

The architecture provides a consistent mechanism to prevent, detect, and contain unsafe agent behavior throughout the execution lifecycle.

Objectives:

- Prevent unauthorized or unsafe operations.
- Protect sensitive enterprise data.
- Mitigate prompt injection and malicious inputs.
- Enforce agent responsibilities and execution boundaries.
- Validate LLM outputs and tool arguments.
- Control workflow transitions and sensitive actions.
- Enforce operational and financial limits.
- Provide explainable and auditable guardrail decisions.
- Support tenant-specific policies.
- Enable continuous testing and improvement of guardrails.

## 2. Design Principles

1. Guardrails must be enforced independently of agent instructions.
2. Critical controls must be deterministic wherever possible.
3. Security-sensitive operations must use centralized enforcement points.
4. All external content must be considered untrusted.
5. Guardrails must apply consistently across supported agent frameworks.
6. Guardrail decisions must be traceable and auditable.
7. Policies must be versioned and testable.
8. Failure of critical controls must result in safe behavior.
9. Guardrails must not unnecessarily prevent legitimate business operations.
10. Every exception must have an owner, scope, and expiration.
11. Evaluation must measure guardrail effectiveness.
12. Agents must not modify their own production security boundaries.

## 3. Guardrails Architecture Overview

The platform implements guardrails across the complete agent execution lifecycle.

### 3.1 Logical Architecture

```mermaid id="g1xq4p"
flowchart TB
    USER["User / External Input"]

    subgraph CONTROL["Control Plane"]
        API["API Input Validation"]
        POLICY["Policy Management"]
        CONFIG["Guardrail Configuration"]
    end

    subgraph GUARDRAILS["Guardrails Enforcement"]
        INPUT["Input Guardrails"]
        AGENT["Agent Guardrails"]
        LLM["LLM Guardrails"]
        TOOL["Tool Guardrails"]
        DATA["Data Protection"]
        OUTPUT["Output Guardrails"]
        WORKFLOW["Workflow Guardrails"]
        LIMITS["Operational Limits"]
    end

    subgraph EXECUTION["Agent Execution"]
        RUNTIME["Agent Runtime"]
        MODEL["LLM Gateway"]
        GATEWAY["Tool Execution Gateway"]
        ORCH["Workflow Engine"]
    end

    subgraph INTEGRATION["Integration Layer"]
        CONNECTOR["Connector Services"]
        SYSTEMS["Enterprise Systems"]
    end

    USER --> API
    API --> INPUT
    INPUT --> RUNTIME
    RUNTIME --> AGENT
    RUNTIME --> LLM
    LLM --> MODEL
    RUNTIME --> TOOL
    TOOL --> GATEWAY
    GATEWAY --> DATA
    GATEWAY --> CONNECTOR
    CONNECTOR --> SYSTEMS
    RUNTIME --> OUTPUT
    ORCH --> WORKFLOW
    RUNTIME --> LIMITS

    POLICY --> CONFIG
    CONFIG --> INPUT
    CONFIG --> AGENT
    CONFIG --> LLM
    CONFIG --> TOOL
    CONFIG --> DATA
    CONFIG --> OUTPUT
    CONFIG --> WORKFLOW
    CONFIG --> LIMITS
```

The architecture separates policy definition from runtime enforcement.

A policy may be centrally administered, but its enforcement occurs at the relevant boundary.

## 4. Guardrails Categories

The platform defines eight guardrail categories.

| Category | Responsibility | Enforcement location |
|---|---|---|
| Input Guardrails | Validate incoming requests and external content | API and Runtime |
| Agent Guardrails | Restrict agent behavior and responsibilities | Agent Runtime |
| LLM Guardrails | Control model usage and interaction | LLM Gateway |
| Tool Guardrails | Restrict tool invocation and execution | Tool Execution Gateway |
| Data Guardrails | Protect sensitive information | Runtime, Gateway, Integration Layer |
| Output Guardrails | Validate generated responses and artifacts | Runtime and API |
| Workflow Guardrails | Enforce workflow rules and approvals | Workflow Engine |
| Operational Guardrails | Control resources, time, concurrency, and cost | Runtime, Workers, FinOps |

## 5. Input Guardrails

Input guardrails validate all information entering an agent execution.

Sources include:

- User requests.
- API payloads.
- Repository files.
- Documents.
- Database records.
- Web content.
- MCP tool responses.
- Enterprise system events.
- Previous execution artifacts.

### 5.1 Controls

- Schema validation.
- Input size limits.
- Content-type validation.
- Malformed input rejection.
- Sensitive-data detection.
- Prompt injection detection.
- Untrusted content classification.
- File type and upload validation.
- Context size limits.
- Tenant and resource validation.

### 5.2 Prompt Injection Protection

The platform must distinguish between trusted instructions and untrusted content.

Examples of untrusted content:

- README files.
- Code comments.
- External web pages.
- Jira descriptions.
- Documents retrieved through RAG.
- MCP tool responses.

Prompt injection detection is a supplementary control, not a security boundary. The strongest defense is restricting what the agent can execute.

## 6. Agent Guardrails

Agent guardrails enforce the responsibilities and restrictions associated with an agent definition.

### 6.1 Agent Constraints

Each agent definition must declare:

- Role and responsibilities.
- Allowed capabilities.
- Prohibited operations.
- Execution limits.
- Input contract.
- Output contract.
- Delegation restrictions.
- Required approval conditions.

Example:

```yaml
---
name: code-reviewer
version: "1.0"

responsibilities:
  - Review pull requests.
  - Identify security and quality issues.
  - Produce structured review findings.

capabilities:
  - repository.read
  - pull_request.read
  - pull_request.comment

restrictions:
  - pull_request.merge
  - repository.delete

limits:
  max_iterations: 10
  max_tool_calls: 20
  max_execution_duration_seconds: 600

output:
  schema: code-review-result-v1
---
```

The definition describes intended capabilities. The runtime and Tool Execution Gateway independently enforce the actual permissions.

### 6.2 Agent Runtime Controls

- Maximum execution iterations.
- Maximum tool calls.
- Maximum delegation depth.
- Maximum parallel agent executions.
- Maximum context size.
- Execution timeout.
- Allowed agent-to-agent communication.
- Restricted access to internal runtime state.

An agent must not be able to expand its own capabilities by changing its instructions or requesting a new definition.

## 7. LLM Guardrails

LLM guardrails control model interaction.

### 7.1 Model Access Controls

- Approved provider and model registry.
- Tenant-specific provider restrictions.
- Model capability classification.
- Context and token limits.
- Request timeout.
- Rate limits.
- Model fallback policy.
- Provider data handling requirements.
- Model version tracking.

### 7.2 Prompt Construction

The platform must:

- Separate system instructions from external content.
- Identify untrusted retrieved content.
- Apply approved prompt templates.
- Version prompt templates.
- Avoid placing credentials in prompts.
- Minimize sensitive context.
- Record prompt template identifiers and versions.

Raw prompt capture must be configurable and subject to data-protection policies.

### 7.3 Model Output

LLM output must never be treated as inherently trusted.

Before an output is used for an operation:

- Validate its structure.
- Validate arguments against schemas.
- Check the requested operation against authorization policy.
- Apply data-protection controls.
- Require approval when applicable.

## 8. Tool Guardrails

Tool guardrails are among the most important security controls in the platform.

Every tool operation must pass through the Tool Execution Gateway.

### 8.1 Mandatory Execution Controls

1. Resolve the registered tool.
2. Validate tool status and version.
3. Validate input schema.
4. Validate agent capability.
5. Validate user delegation, when applicable.
6. Evaluate authorization policy.
7. Check risk classification.
8. Validate approval requirements.
9. Enforce rate and execution limits.
10. Execute through the controlled integration boundary.
11. Validate and redact the response.
12. Record the operation and outcome.

### 8.2 Tool Risk Classification

| Risk | Example | Control |
|---|---|---|
| Low | Read repository metadata | Standard authorization |
| Medium | Create Jira issue | Authorization and audit |
| High | Push changes or update configuration | Enhanced policy checks |
| Critical | Merge PR or deploy production | Explicit approval and final target-system enforcement |

Risk classifications must be configurable by tenant and operation.

### 8.3 Tool Restrictions

Agents must not:

- Execute arbitrary shell commands without an approved sandbox.
- Access unrestricted network destinations.
- Read arbitrary filesystem paths.
- Access secrets directly.
- Bypass the Integration Layer.
- Modify their own permissions.
- Execute unregistered tools.

## 9. Data Protection Guardrails

Data protection controls prevent unauthorized exposure or manipulation of enterprise data.

### 9.1 Data Classification

Suggested classification levels:

| Classification | Description |
|---|---|
| Public | Approved for public disclosure |
| Internal | Intended for internal use |
| Confidential | Restricted business information |
| Restricted | Highly sensitive or regulated information |

The actual classification taxonomy must align with enterprise information-security policies.

### 9.2 Controls

- PII detection.
- Secret detection.
- Data minimization.
- Data masking and redaction.
- Tenant isolation.
- Access control.
- Provider-specific data restrictions.
- Retention and deletion policies.
- Encryption in transit and at rest.

### 9.3 Data Flow Enforcement

Sensitive data must be classified and checked before:

- Sending it to an LLM provider.
- Returning it to a user.
- Storing it in an artifact.
- Including it in logs or traces.
- Passing it to an external connector.

## 10. Output Guardrails

Output guardrails validate information returned by agents and workflows.

### 10.1 Controls

- JSON and schema validation.
- Required-field validation.
- Content validation.
- Sensitive-data detection.
- Secret redaction.
- Unsupported claim detection where evidence is required.
- Business rule validation.
- Artifact integrity checks.
- Output size limits.

### 10.2 Structured Output Example

```json
{
  "status": "completed",
  "findings": [
    {
      "severity": "high",
      "category": "security",
      "description": "Potential SQL injection vulnerability",
      "evidence_reference": "file:src/repository.py"
    }
  ]
}
```

The runtime must validate the output against the registered output schema.

A valid schema does not prove that the content is factually correct. Domain-specific evaluation and evidence checks are separate responsibilities.

## 11. Workflow Guardrails

Workflow guardrails control transitions and coordination between agents.

### 11.1 Controls

- Allowed state transitions.
- Agent delegation permissions.
- Maximum workflow duration.
- Maximum retry count.
- Approval gates.
- Separation of duties.
- Restricted parallel execution.
- Cancellation and recovery rules.
- Workflow-level cost budgets.
- Approval expiration.

### 11.2 Example

For a developer pull-request workflow:

```text
CREATED
   |
IMPLEMENTING
   |
PR_OPENED
   |
REVIEWING
   |
REVIEW_COMPLETED
   |
HUMAN_VALIDATION
   |
APPROVED
   |
MERGE_PENDING
   |
MERGED
```

The workflow engine must reject invalid transitions.

Approval does not automatically mean that the pull request has been merged. The final merge operation must be separately authorized and checked against current repository state and branch-protection policies.

## 12. Operational Guardrails

Operational guardrails prevent resource exhaustion and uncontrolled execution costs.

### 12.1 Limits

| Limit | Example initial value |
|---|---:|
| Maximum agent iterations | 15 |
| Maximum tool calls | 30 |
| Maximum execution duration | 10 minutes |
| Maximum tokens per execution | 50,000 |
| Maximum workflow cost | $5 |
| Maximum concurrent executions per agent | 5 |
| Maximum retries | 3 |

These are illustrative defaults, not universal production limits. Actual values must be established through performance tests and business requirements.

### 12.2 Enforcement

- Token budget enforcement.
- Execution timeout.
- Tool call quota.
- Tenant concurrency quota.
- Rate limiting.
- Cost admission control.
- Queue backpressure.
- Retry limits.
- Circuit breakers.
- Worker resource limits.

Budget checks must occur during execution, not only after the workflow completes.

## 13. Guardrail Policy Model

Guardrails are driven by centrally managed policies.

Example:

```yaml
policy:
  id: production-deployment-guardrail
  version: "1.0"
  enabled: true

  scope:
    tenant: "*"
    environment: production

  action: deployment.execute

  controls:
    authorization_required: true
    approval_required: true
    max_retries: 1
    require_security_evaluation: true

  enforcement:
    on_failure: deny
```

### 13.1 Policy Lifecycle

1. Create policy.
2. Validate syntax and schema.
3. Execute automated policy tests.
4. Perform security review.
5. Approve policy.
6. Activate policy.
7. Monitor enforcement decisions.
8. Revise or roll back when required.

Agent executions must reference the applicable policy version for traceability.

## 14. Enforcement and Failure Behavior

| Situation | Expected behavior |
|---|---|
| Malformed input | Reject request |
| Prompt injection detected | Flag, isolate, or reject according to risk policy |
| Unauthorized tool | Deny |
| Invalid tool arguments | Reject |
| Required approval missing | Block operation |
| Sensitive data exposure detected | Redact or block |
| Invalid output schema | Reject or request controlled regeneration |
| Execution limit exceeded | Stop execution |
| Policy service unavailable | Fail closed for protected operations |
| Connector unavailable | Apply bounded retry or fail safely |
| Cost budget exhausted | Block additional billable execution |
| Invalid workflow transition | Reject transition |

The platform must not silently bypass a failed critical guardrail to maintain workflow availability.

## 15. Guardrail Decision Record

Each important guardrail decision should generate a structured record.

```yaml
guardrail_decision:
  decision_id: guardrail-001
  execution_id: execution-123
  tenant_id: tenant-001

  category: tool
  operation: pull_request.merge

  result: denied
  reason_code: APPROVAL_REQUIRED

  policy_id: production-deployment-guardrail
  policy_version: "1.0"

  agent_id: developer-agent
  timestamp: "2026-12-19T14:00:00Z"

  trace_id: trace-123
```

The record must not contain unredacted secrets or unnecessary sensitive payloads.

Guardrail decisions should be correlated with:

- Execution traces.
- Authorization decisions.
- Workflow state transitions.
- Audit events.
- Cost and usage records.

## 16. Backend Architecture

Suggested package structure:

```text
backend/src/agent_harness/
└── governance/
    ├── policies/
    │   ├── policy_engine.py
    │   ├── policy_registry.py
    │   ├── policy_evaluator.py
    │   └── policy_version.py
    │
    ├── guardrails/
    │   ├── input_guardrails.py
    │   ├── prompt_injection.py
    │   ├── agent_guardrails.py
    │   ├── llm_guardrails.py
    │   ├── tool_guardrails.py
    │   ├── data_guardrails.py
    │   ├── output_guardrails.py
    │   ├── workflow_guardrails.py
    │   └── operational_guardrails.py
    │
    ├── data_protection/
    │   ├── data_classifier.py
    │   ├── pii_detector.py
    │   ├── secret_scanner.py
    │   └── data_redactor.py
    │
    ├── approvals/
    │   ├── approval_service.py
    │   └── approval_repository.py
    │
    ├── limits/
    │   ├── execution_limits.py
    │   ├── rate_limiter.py
    │   └── budget_enforcer.py
    │
    └── audit/
        └── guardrail_audit.py
```

The policy engine should remain independent of LangGraph and other agent frameworks.

Framework-specific adapters may invoke guardrail interfaces, but enforcement must remain in platform-controlled boundaries.

## 17. Frontend Capabilities

The frontend should expose a dedicated Guardrails & Governance module.

### 17.1 Security Policies

- Policy catalogue.
- Policy versions.
- Policy activation and deactivation.
- Policy scope.
- Policy testing.
- Policy change history.

### 17.2 Agent Guardrails

- Agent capability restrictions.
- Allowed and prohibited tools.
- Execution limits.
- Agent policy assignments.

### 17.3 Tool Security

- Tool registry.
- Operation risk classifications.
- Tool permissions.
- Approval requirements.
- Connector access restrictions.

### 17.4 Data Protection

- Data classification policies.
- Sensitive-data detection.
- Redaction configuration.
- Provider restrictions.
- Retention settings.

### 17.5 Monitoring

- Guardrail decisions.
- Blocked operations.
- Policy violations.
- Repeated failed attempts.
- Guardrail effectiveness metrics.

Sensitive policy changes must require appropriate administrative privileges and audit records.

## 18. Observability and Metrics

Guardrails must be measurable.

Suggested metrics:

| Metric | Purpose |
|---|---|
| Guardrail evaluations | Total evaluation volume |
| Blocked operations | Number of rejected operations |
| Prompt injection detections | Detection activity |
| Unauthorized tool attempts | Security monitoring |
| Sensitive data detections | Data protection monitoring |
| Approval rejection rate | Approval workflow monitoring |
| Policy evaluation latency | Runtime performance |
| Policy service errors | Reliability |
| Budget enforcement events | Financial governance |
| False-positive rate | Guardrail effectiveness |

Metrics must be interpreted carefully. A higher blocked-operation count does not necessarily mean better security.

## 19. Testing Strategy

Testing must cover:

- Unit tests for individual guardrails.
- Integration tests for enforcement boundaries.
- Policy tests.
- Adversarial prompt injection tests.
- Tool authorization tests.
- Cross-tenant isolation tests.
- Sensitive-data detection tests.
- Output schema tests.
- Workflow transition tests.
- Load and rate-limit tests.
- Failure and recovery tests.

Security-critical guardrails must have deterministic tests wherever possible.

LLM-based detection should be evaluated against curated adversarial datasets and should not be the sole control for privileged operations.

## 20. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| GR-001 | Validate incoming requests | Must |
| GR-002 | Detect and handle prompt injection | Must |
| GR-003 | Enforce agent capabilities | Must |
| GR-004 | Validate all tool arguments | Must |
| GR-005 | Authorize every sensitive tool operation | Must |
| GR-006 | Enforce tenant-specific policies | Must |
| GR-007 | Protect sensitive information | Must |
| GR-008 | Validate agent outputs | Must |
| GR-009 | Enforce human approval gates | Must |
| GR-010 | Enforce workflow state transitions | Must |
| GR-011 | Enforce execution limits | Must |
| GR-012 | Enforce cost and usage limits | Must |
| GR-013 | Version and audit policies | Must |
| GR-014 | Record guardrail decisions | Must |
| GR-015 | Support policy testing before activation | Must |
| GR-016 | Support emergency revocation | Must |
| GR-017 | Support policy simulation | Should |
| GR-018 | Provide guardrail monitoring dashboards | Should |
| GR-019 | Support tenant-specific guardrail configuration | Should |
| GR-020 | Support controlled policy exceptions | Should |

## 21. Implementation Roadmap

### Phase 1 — Minimum Security Enforcement

- Input validation.
- Agent capability restrictions.
- Tool authorization.
- Execution limits.
- Default-deny behavior.
- Basic audit events.

### Phase 2 — Data and Workflow Protection

- Sensitive-data detection.
- Output validation.
- Approval integration.
- Workflow transition enforcement.
- Tenant-specific policies.

### Phase 3 — Advanced Guardrails

- Prompt injection detection.
- Advanced data classification.
- Policy simulation.
- Risk-based tool controls.
- Guardrail dashboards.

### Phase 4 — Continuous Governance

- Automated adversarial evaluation.
- Policy regression testing.
- Guardrail effectiveness analysis.
- Controlled policy optimization.
- Security posture reporting.

## 22. Definition of Done

The guardrails architecture is ready for production review when:

- All eight guardrail categories have defined enforcement points.
- Critical controls do not depend on agent instructions.
- All sensitive tool operations pass through controlled authorization.
- Tenant isolation is enforced.
- Approval requirements are enforced by the workflow and execution boundaries.
- Data protection controls are operational.
- Resource and cost limits are enforced during execution.
- Policies are versioned and auditable.
- Critical guardrail failures fail safely.
- Automated security tests cover critical attack paths.

---

**End of Document**
