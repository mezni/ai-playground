# Platform Glossary

## 1. Purpose

This glossary defines the key concepts and terminology used throughout the Agent Harness platform.

Its objectives are to:

- Establish consistent terminology across teams.
- Avoid ambiguity in architecture and implementation discussions.
- Clarify the boundaries between platform components.
- Provide a shared reference for product, engineering, security, and operations teams.

## 2. Platform and Architecture Concepts

### Agent Harness

The core platform responsible for defining, registering, configuring, executing, orchestrating, governing, and monitoring AI agents.

The harness provides common execution capabilities independently of the underlying agent framework.

### Agent Execution Platform

The complete enterprise platform built around the Agent Harness, including its frontend, control plane, execution infrastructure, integration layer, governance capabilities, and shared services.

### Control Plane

The platform layer responsible for managing and administering the system.

Responsibilities include:

- Agent and workflow registration.
- Configuration and version management.
- Identity and access management.
- Policy administration.
- Execution submission and management.
- Platform administration.

The control plane does not execute long-running agent workloads directly.

### Execution Plane

The distributed infrastructure responsible for running agents and workflows.

It includes execution workers, workflow engines, message brokers, and supporting runtime services.

### Agent Framework

A software framework that provides abstractions and mechanisms for implementing agent execution and orchestration.

Examples include LangGraph and Microsoft Agent Framework.

The harness integrates frameworks through adapters rather than exposing framework-specific APIs to the entire platform.

### Framework Adapter

A component that translates the platform's framework-independent contracts into the APIs and execution mechanisms of a specific agent framework.

Examples:

- LangGraph Adapter.
- Microsoft Agent Framework Adapter.

### LLM Gateway

A centralized service that provides controlled access to large language models.

Responsibilities include:

- Provider abstraction.
- Model routing.
- Authentication and credential management.
- Usage metering.
- Rate limiting.
- Model access policies.
- Cost tracking.

### Enterprise Integration Layer

A controlled boundary between the Agent Execution Platform and external enterprise systems.

It manages connectivity, credentials, authorization, connector lifecycle, and integration policies.

## 3. Agent Concepts

### Agent

A specialized execution unit designed to perform a defined responsibility using instructions, models, tools, context, and execution constraints.

An agent has an identity, a defined role, authorized capabilities, and input/output contracts.

### Agent Definition

A declarative, versioned specification describing how an agent should behave and operate.

It typically includes:

- Name and description.
- Role and responsibilities.
- Instructions.
- Model configuration.
- Available tools.
- Execution limits.
- Input and output contracts.
- Version information.

Agent definitions are configuration artifacts, not executable programs.

### Agent Runtime

The execution component responsible for running an agent according to its definition.

It loads configuration, prepares context, invokes the model, manages tool calls, enforces execution constraints, and produces structured results.

### Agent Registry

The centralized catalog used to register, discover, retrieve, and manage agent definitions and their versions.

### Agent Identity

The logical identity assigned to an agent when it performs operations within the platform.

Agent identity is distinct from the identity of the human who initiated an execution and from the workload identity of the service executing it.

### Agent Capability

A specific operation or responsibility an agent is permitted to perform.

Capabilities may include reading repository information, querying datasets, generating documentation, or invoking approved tools.

### Agent Version

A specific immutable revision of an agent definition and its associated configuration.

Versioning supports reproducibility, evaluation, auditing, and controlled releases.

### Agent Context

The information made available to an agent during execution.

Context may include task instructions, relevant business information, retrieved documents, execution metadata, and authorized conversation history.

### Agent Memory

An optional mechanism for retaining selected information across executions.

Memory must have explicit ownership, access controls, retention policies, and data governance rules. It is not equivalent to execution state.

## 4. Workflow and Execution Concepts

### Workflow

A defined sequence or graph of activities coordinating agents, tools, services, and human participants to accomplish a business objective.

A workflow can include conditional routing, parallel execution, retries, and approval steps.

### Orchestrator

The component responsible for coordinating agents and activities within a workflow.

It manages execution order, routing, delegation, handoffs, and workflow-level decisions.

### Workflow Engine

The technical component responsible for executing workflow definitions and maintaining workflow progress.

It may be implemented using a framework such as LangGraph or another compatible orchestration technology.

### Execution

A concrete instance of an agent or workflow being run.

Each execution has a unique identifier, lifecycle status, input, configuration references, timestamps, and associated results.

### Execution Lifecycle

The sequence of states an execution passes through, from creation to completion, failure, or cancellation.

Typical states include:

- CREATED
- QUEUED
- RUNNING
- WAITING_FOR_APPROVAL
- COMPLETED
- FAILED
- CANCELLED

### Handoff

The transfer of responsibility or execution context from one agent or workflow activity to another.

### Checkpoint

A persisted representation of workflow or execution state that allows an execution to resume or recover from an interruption.

### Execution Worker

A process responsible for consuming execution requests and running agent or workflow workloads.

Workers are designed to scale independently of the control plane.

### Durable Execution

An execution model in which workflow progress and relevant state are persisted so that processing can recover after failures or worker restarts.

### Idempotency

A property ensuring that repeating the same operation does not produce unintended duplicate effects.

Idempotency is particularly important when workers retry operations or message delivery occurs more than once.

## 5. Tools and Integration Concepts

### Tool

A callable capability exposed to an agent through a controlled interface.

Examples include:

- Reading a source-code repository.
- Executing an approved SQL query.
- Creating a Jira issue.
- Retrieving a document.
- Publishing an approved artifact.

### Tool Registry

The catalog containing available tool definitions, schemas, metadata, permissions, and execution requirements.

### Tool Execution Gateway

The enforcement component through which tool invocations are validated, authorized, controlled, executed, and audited.

Agents must not bypass this execution boundary.

### Connector

An integration component that provides connectivity to an external system.

Examples include GitHub, GitLab, Jira, SharePoint, and enterprise databases.

A connector may expose multiple tools.

### Model Context Protocol (MCP)

An open protocol that standardizes how applications and AI systems interact with external tools, resources, and prompts.

MCP is an interoperability protocol, not an authorization or security boundary.

The platform remains responsible for authentication, authorization, policy enforcement, and audit.

### MCP Client

A component that connects to an MCP server and discovers or invokes its exposed capabilities.

### MCP Server

A service that exposes tools, resources, or prompts through the MCP protocol.

### Integration Identity

The identity used by a connector or integration component to access an external system.

It may represent a service account, application identity, or delegated user identity.

### Credential Broker

A service that securely retrieves or issues credentials required for an authorized integration operation.

Credentials must not be embedded in agent definitions, prompts, or ordinary execution context.

## 6. Security and Governance Concepts

### Human Identity

The identity of a person interacting with the platform.

It is typically established through an enterprise identity provider using OpenID Connect or another supported authentication mechanism.

### Workload Identity

The identity assigned to a running platform service or workload.

It is used for service-to-service authentication and access to authorized resources.

### Authentication

The process of verifying the identity of a user, agent, service, or external system.

### Authorization

The process of determining whether an authenticated identity is permitted to perform a particular operation on a particular resource.

### Role-Based Access Control (RBAC)

An authorization model in which permissions are assigned through roles.

### Attribute-Based Access Control (ABAC)

An authorization model in which access decisions are based on attributes such as tenant, user, resource classification, environment, and operation.

### Policy

A versioned set of rules defining permitted, restricted, or prohibited platform behavior.

Policies may apply to users, agents, tools, workflows, integrations, data, or execution resources.

### Guardrail

A preventive or detective control designed to keep agent behavior and execution within defined boundaries.

Guardrails must be enforced by trusted platform components rather than relying exclusively on agent instructions.

### Policy Decision Point (PDP)

The component responsible for evaluating a request against applicable policies and producing an authorization or policy decision.

### Policy Enforcement Point (PEP)

The component that intercepts an operation and enforces the decision returned by the policy decision process.

### Policy Administration Point (PAP)

The component responsible for managing policy definitions, versions, configuration, and lifecycle.

### Human-in-the-Loop (HITL)

A mechanism that introduces human review, decision-making, or approval into an otherwise automated workflow.

### Separation of Duties

A security principle requiring certain sensitive operations to be performed or approved by different identities.

For example, an agent may create a pull request, while an authorized human approves its merge.

### Tenant Isolation

The controls ensuring that one tenant cannot access or affect another tenant's data, resources, executions, or configuration.

### Prompt Injection

An attack in which untrusted content attempts to manipulate an agent's instructions or behavior.

Prompt injection defenses must be combined with strict tool permissions, data boundaries, and execution controls.

### Data Classification

The categorization of information according to its sensitivity and applicable handling requirements.

### Audit Record

A durable record of a security-relevant or business-relevant operation, including who initiated it, what was requested, the decision taken, and the outcome.

## 7. Observability and Explainability Concepts

### Observability

The ability to understand the internal behavior and operational health of the platform through telemetry such as traces, logs, and metrics.

### Distributed Trace

A representation of an operation across multiple services and execution components, preserving causal relationships between operations.

### Span

An individual timed operation within a distributed trace.

A span may represent an agent invocation, LLM call, tool call, retrieval operation, or approval activity.

### Trace ID

A unique identifier used to correlate spans belonging to the same distributed execution path.

### Log

A timestamped record describing an event or condition within a system.

Logs provide detailed operational information but do not inherently represent the parent-child relationships captured by distributed traces.

### Metric

A numerical measurement collected over time to describe system behavior or performance.

Examples include execution duration, error rate, token consumption, and queue depth.

### Execution Event

A structured occurrence during an agent or workflow execution.

Examples include agent started, tool invoked, approval requested, execution failed, and execution completed.

### Explainability

The ability to understand and communicate why an agent or workflow produced an observable decision or action.

The platform should provide structured decision explanations, evidence references, routing information, and policy results rather than exposing hidden chain-of-thought.

### Correlation ID

An identifier used to associate related operations, requests, logs, traces, and events across system boundaries.

### OpenTelemetry

An open standard and ecosystem for generating, collecting, and exporting telemetry, including traces, metrics, and logs.

## 8. Evaluation and Continuous Improvement Concepts

### Agent Evaluation

The systematic assessment of an agent's quality, reliability, security, performance, and operational efficiency.

### Evaluation Dataset

A versioned collection of test cases used to assess agents or workflows.

Datasets may contain baseline, regression, adversarial, and edge-case scenarios.

### Evaluation Run

A recorded execution of an evaluation dataset against a specific agent, workflow, or candidate version.

### Evaluator

A component that assesses execution results against defined criteria.

Evaluators may use deterministic rules, reference comparisons, model-based judgments, or human feedback.

### Evaluation Metric

A measurable dimension used to assess execution quality.

Examples include task success rate, schema compliance, security violations, latency, and cost per successful execution.

### Regression

A measurable degradation in behavior or quality compared with an established baseline or previous version.

### Drift

A change in input characteristics, operating conditions, or observed system behavior that may affect agent performance over time.

### Candidate Version

A proposed revision of an agent, workflow, prompt, model configuration, or policy that has not yet been promoted to production.

### Continuous Improvement

A controlled process of identifying performance issues, generating improvement proposals, evaluating candidate changes, and promoting validated revisions.

### Release Gate

A set of mandatory conditions that a candidate must satisfy before being approved for deployment.

### Rollback

The controlled restoration of a previously validated version when a new release causes unacceptable degradation or operational problems.

## 9. Cost Management and FinOps Concepts

### FinOps

The practice of managing, optimizing, and governing technology expenditure through usage visibility, cost allocation, accountability, and continuous optimization.

### Usage Metering

The collection of quantitative information about platform resource consumption.

Examples include tokens, model calls, execution duration, tool invocations, storage, and infrastructure usage.

### Usage Event

A structured record describing a measurable resource consumption event.

Usage events provide the foundation for cost calculation and attribution.

### Cost Record

A calculated financial representation of resource consumption using applicable pricing information.

### Pricing Registry

A versioned catalog of provider and infrastructure pricing used by the cost calculation engine.

### Cost Allocation

The attribution of costs to tenants, projects, agents, workflows, users, or business domains.

### Budget

A financial limit assigned to a defined scope, such as a tenant, project, agent, or workflow.

### Quota

A limit on resource consumption or usage.

Examples include concurrent executions, tool calls, tokens, execution duration, and API requests.

### Showback

The reporting of consumption and associated costs to stakeholders without directly charging them.

### Chargeback

The allocation of costs to business units or customers for financial billing or internal cost recovery.

## 10. Data and State Concepts

### Platform Configuration

The centrally managed configuration controlling platform behavior, integrations, policies, and execution settings.

### Workflow State

The persisted information describing the current status and progress of a workflow.

### Execution State

The information associated with a particular agent or workflow execution, including status, context references, intermediate results, and checkpoints.

### Artifact

A file or structured output generated, consumed, or referenced during an execution.

Examples include source-code changes, reports, diagrams, and architecture documents.

### Knowledge Source

A controlled source of information made available to agents, such as documents, databases, repositories, or indexed enterprise content.

### Retrieval

The process of locating and obtaining relevant information from an authorized knowledge source.

### Data Retention

The period for which platform data, artifacts, telemetry, and audit records are stored.

### Data Residency

The geographic location in which data is stored or processed, according to applicable organizational and regulatory requirements.

## 11. Important Conceptual Distinctions

The following distinctions must be preserved throughout architecture and implementation:

| Concept A | Concept B | Distinction |
|---|---|---|
| Agent | Workflow | An agent performs a specialized responsibility; a workflow coordinates activities and agents. |
| Agent Definition | Agent Runtime | The definition describes the agent; the runtime executes it. |
| Tool | Connector | A tool is an invocable capability; a connector provides connectivity to an external system. |
| MCP | Authorization | MCP standardizes communication; the platform enforces security and permissions. |
| Agent Identity | Human Identity | The agent is the execution actor; the human may be the initiator or approver. |
| Control Plane | Execution Plane | The control plane manages the platform; the execution plane runs workloads. |
| Workflow Engine | Agent Runtime | The workflow engine coordinates activities; the agent runtime executes individual agents. |
| Trace | Log | A trace represents a correlated execution path; a log records an individual event or message. |
| Metric | Trace | A metric measures behavior over time; a trace explains an individual execution path. |
| Audit Record | Operational Log | An audit record provides a governed record of an action and its accountability. |
| Evaluation | Monitoring | Evaluation measures quality against criteria; monitoring observes live operational behavior. |
| Evaluation | Adaptation | Evaluation measures performance; adaptation proposes or applies controlled improvements. |
| Guardrail | Agent Instruction | A guardrail is an enforceable control; an instruction is guidance provided to an agent. |
| Checkpoint | Trace | A checkpoint persists recoverable execution state; a trace records execution behavior. |
| Usage Event | Cost Record | A usage event records consumption; a cost record calculates its financial value. |
| Authentication | Authorization | Authentication verifies identity; authorization determines permitted actions. |
| Approval | Execution | Approval authorizes a specific operation; it does not itself execute that operation. |

## 12. Naming and Terminology Standards

The following naming conventions should be used consistently:

- **Agent:** A specialized AI execution unit.
- **Agent Definition:** A declarative specification of an agent.
- **Agent Runtime:** The component executing an agent.
- **Workflow:** A coordinated business or technical process.
- **Workflow Engine:** The component executing workflow definitions.
- **Execution:** A concrete run of an agent or workflow.
- **Tool:** A callable capability.
- **Connector:** An integration with an external system.
- **Integration Layer:** The platform boundary for external connectivity.
- **Control Plane:** The management and administration layer.
- **Execution Plane:** The workload execution layer.
- **Policy:** A versioned set of governance rules.
- **Guardrail:** An enforceable control.
- **Evaluation:** A structured quality assessment.
- **Adaptation:** A controlled improvement process.

All architecture documents, API specifications, source-code modules, database entities, and user-interface labels should follow these definitions.

## 13. Governance of This Glossary

This glossary is a maintained architecture artifact.

New terms should be added when they:

- Introduce a new platform capability.
- Represent a distinct architectural responsibility.
- Are used inconsistently across teams.
- Have security, operational, or business implications.

Changes to existing definitions should be reviewed for consistency with the platform architecture and related documentation.

The glossary should be updated alongside significant architecture decisions and product capability changes.
