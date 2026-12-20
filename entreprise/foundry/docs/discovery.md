# Foundry — Discovery

## 1. Why Not LangGraph Alone

You should not use LangGraph alone because LangGraph solves primarily the workflow orchestration problem, whereas your Agent Harness is intended to solve the broader agent execution, governance, integration, and operational management problem.

This is an important architectural distinction.

Your product definition already makes the right architectural choice:
**Use LangGraph as the workflow execution engine, behind a harness-owned abstraction.**

### 1.1 LangGraph vs Agent Harness: different responsibilities

Think about the two technologies this way:
- **LangGraph**: How do agents collaborate and execute workflows?
- **Agent Harness**: How are agents defined, executed, governed, secured, monitored, and integrated?

**Your platform — Agent Harness**

The complete execution and governance environment.

- **Agent Runtime** — Execute individual agents, manage LLM calls and tools.
- **Agent Registry** — Load and manage Markdown/YAML definitions.
- **Security & Governance** — Authorization, policies, permissions and audit.
- **Tool & MCP Manager** — Discover, authorize and execute integrations.
- **Context Manager** — Manage state, context and memory.
- **Observability** — Tracing, metrics, costs and execution history.

**Orchestration Adapter (Pluggable)**

- **LangGraph** — Sequential • Parallel • Conditional • Supervisor • Human approval workflows

**External systems**

- LLM Providers · Enterprise Systems · MCP Servers

LangGraph is an important component, but it should not own the entire platform.

### 1.2 What happens if you use LangGraph only?

You can absolutely build an agentic application using LangGraph alone.

However, you will need to implement or integrate several additional capabilities around it.

| Capability | LangGraph | Your Harness |
|---|---|---|
| Workflow orchestration | Native | Delegates to LangGraph |
| Sequential execution | Native | Exposes generic interface |
| Parallel execution | Native | Exposes generic interface |
| Conditional routing | Native | Exposes generic interface |
| Agent definitions in Markdown | Custom | Native harness feature |
| Agent registry | Custom | Native harness feature |
| Generic agent runtime | Application-specific | Native harness feature |
| Multi-LLM provider abstraction | Additional integration | Centralized |
| Central tool registry | Application-specific | Centralized |
| MCP management | Integration required | Centralized |
| Enterprise authorization | Must be implemented | Centralized |
| Tenant isolation | Must be implemented | Centralized |
| Lifecycle hooks | Some framework mechanisms | Unified lifecycle |
| Cost management | Additional implementation | Centralized |
| Governance and audit | Additional implementation | Centralized |

**Important:** LangGraph provides some capabilities that overlap with your harness, including state management, persistence/checkpointing, interrupts, streaming and execution control. You should reuse those capabilities instead of rebuilding them unnecessarily.

The difference is ownership and architectural boundaries.

### 1.3 Five important reasons not to depend exclusively on LangGraph

#### Reason 1 — Agent definitions should be independent of orchestration

Imagine you have 30 agents:

```
definitions/
├── software-engineering/
│   ├── requirements-analyst.md
│   ├── architect.md
│   ├── developer.md
│   ├── code-reviewer.md
│   └── tester.md
│
└── business-intelligence/
    ├── data-analyst.md
    ├── sql-expert.md
    ├── data-modeler.md
    └── report-builder.md
```

Each agent contains:
- Role
- Responsibilities
- Instructions
- Model configuration
- Available tools
- Execution constraints

You don't want to create a dedicated LangGraph implementation for every agent.

Instead:

```
Markdown Definition
       |
       v
   Agent Loader
       |
       v
   Agent Registry
       |
       v
   Generic Agent Runtime
       |
       v
    LLM + Tools
```

The runtime interprets the definition.

Adding a new agent should not require writing a new Python runtime class.

This is one of the most important objectives of your product.

#### Reason 2 — Security must be independent of the workflow

Consider a Software Engineering agent that wants to execute:

```
delete_repository()
```

LangGraph can control which nodes execute, but your enterprise security model needs more.

You need to verify:
1. Who initiated the execution?
2. Which tenant owns the repository?
3. Does the agent have permission?
4. Does the user have permission?
5. Is the operation allowed by organizational policy?
6. Is human approval required?

The execution should follow:

```
Agent requests tool
       |
       v
Tool Registry
       |
       v
Authorization Service
       |
       v
Policy Engine
       |
       v
Approval Required?
       |
    Yes / No
       |
       v
Tool Executor
       |
       v
External System
```

The critical principle:

> LangGraph can orchestrate an action, but it must not be the authority that authorizes the action.

This is especially important for production environments.

#### Reason 3 — You need a reusable integration layer

Imagine your harness supports:
- GitHub
- GitLab
- Jira
- Azure DevOps
- PostgreSQL
- SQL Server
- SharePoint

You don't want each agent or LangGraph workflow to implement its own connection management.

Instead:

```
                 Agent Runtime
                       |
                       v
                 Tool Registry
                       |
                       v
                 MCP Manager
                       |
          +------------+------------+
          |            |            |
       GitHub         Jira       PostgreSQL
       MCP Server   MCP Server   MCP Server
```

The harness owns:
- MCP connections.
- Tool discovery.
- Input validation.
- Authorization.
- Execution timeouts.
- Audit records.

LangGraph only needs to invoke the tools exposed by the harness.

#### Reason 4 — You want to change orchestration technology later

Today you choose LangGraph.

Tomorrow, you might want to evaluate:
- Semantic Kernel
- A custom Python orchestration engine
- Another workflow engine

If your entire application depends directly on LangGraph, changing technology becomes expensive.

Instead, introduce an abstraction:

```python
class OrchestrationEngine:
    async def execute(self, workflow, context):
        raise NotImplementedError
```

Then implement:

```
OrchestrationEngine
        |
        +---- LangGraphAdapter
        |
        +---- CustomEngineAdapter
        |
        +---- SemanticKernelAdapter
```

Your application and Agent Runtime interact with your abstraction, not directly with LangGraph.

This is the architectural application of the Adapter and Dependency Inversion principles.

You don't need to implement all three adapters. Start with LangGraph.

#### Reason 5 — Agent lifecycle is bigger than workflow execution

Consider the execution of one agent.

**Before execution:**
- Validate the agent definition.
- Resolve model configuration.
- Verify identity.
- Check permissions.
- Initialize execution context.

**During execution:**
- Call the LLM.
- Validate tool requests.
- Execute authorized tools.
- Track tokens and costs.
- Record events.

**After execution:**
- Validate output.
- Store execution results.
- Record audit events.
- Release resources.

LangGraph does not need to own this entire lifecycle.

Your harness should.

### 1.4 Concrete example: Software Engineering workflow

Imagine a developer submits a request:

> "Implement user authentication in my application."

Your harness receives the request and executes a workflow.

```mermaid
flowchart TD
    A[Application Request] --> B[Agent Harness API]
    B --> C[Identity & Authorization]
    C --> D[Agent Registry]
    D --> E[Agent Runtime]
    E --> F[Orchestration Adapter]
    F --> G[LangGraph Workflow]

    G --> H[Requirements Analyst]
    G --> I[Solution Architect]
    G --> J[Developer Agent]
    G --> K[Code Reviewer]
    G --> L[Tester Agent]

    H --> M[Tool Registry]
    I --> M
    J --> M
    K --> M
    L --> M

    M --> N[Authorization & Policy Engine]
    N --> O[MCP Manager]
    O --> P[GitHub / Jira / CI-CD]

    E --> Q[Workflow State]
    Q --> R[PostgreSQL]
    E --> S[Observability]
```

Notice the separation:
- LangGraph coordinates the agents.
- The harness executes the agents.
- The harness controls access to tools.
- The harness manages integrations.
- The harness provides observability.

This makes the solution reusable for Business Intelligence workflows without rewriting the execution infrastructure.

### 1.5 What should you implement yourself vs reuse?

This is where I would be particularly careful. Don't build a second LangGraph.

| Component | Recommendation |
|---|---|
| Agent Loader | Build |
| Agent Registry | Build |
| Generic Agent Runtime | Build |
| LLM Provider Adapter | Build an abstraction; reuse provider SDKs |
| Workflow Orchestration | Use LangGraph |
| Workflow State | Use LangGraph checkpointing with a harness-owned state interface |
| Tool Registry | Build |
| MCP Client | Use official MCP SDK |
| MCP Server | Use FastMCP where appropriate |
| Authorization | Build/integrate enterprise IAM |
| Policy Engine | Build or integrate |
| Hooks | Build a unified lifecycle mechanism |
| Distributed Tracing | Use OpenTelemetry |
| Persistent Storage | PostgreSQL |

### 1.6 My architectural recommendation

I recommend this implementation strategy:

**Phase 1 — Establish the harness foundation**

Build first:
- Configuration management
- Markdown/YAML loader
- Agent registry
- Generic runtime
- LLM provider abstraction
- Internal tool registry
- Basic execution lifecycle

**Phase 2 — Introduce LangGraph**
- LangGraph adapter
- Sequential workflows
- Parallel workflows
- Conditional routing
- Supervisor pattern
- Checkpointing and recovery

**Phase 3 — Enterprise capabilities**
- MCP integration
- Identity propagation
- Authorization and policy enforcement
- Human approval
- Audit trail
- OpenTelemetry
- Cost tracking

**Phase 4 — Extensibility**
- Multiple LLM providers
- Additional orchestration adapters if justified
- Agent versioning
- Evaluation framework
- Advanced routing

### 1.7 Final architectural decision

Here is the distinction I would document as an ADR (Architecture Decision Record):

| Question | Decision |
|---|---|
| Will we use LangGraph? | Yes |
| Will LangGraph be the core of the harness? | No |
| Will LangGraph execute workflows? | Yes |
| Will agents depend directly on LangGraph? | No |
| Will the harness own agent execution? | Yes |
| Will the harness own security and governance? | Yes |
| Can we replace LangGraph? | Yes, through an adapter |

**My conclusion:**

> LangGraph is an orchestration framework. Your Agent Harness is an execution and governance platform.

Using LangGraph alone would be reasonable if you were building one application with a limited number of workflows. But your stated ambition is to build a reusable foundation supporting Software Engineering, Business Intelligence, Enterprise Architecture and other agentic applications.

That broader objective justifies the harness.

One important constraint: keep the harness thin. Reuse LangGraph's checkpointing, interrupts, streaming and workflow execution instead of duplicating them.

**The architectural principle to retain:**

> Own the agent lifecycle, security boundaries, integration contracts and execution governance. Delegate workflow orchestration to LangGraph.

That gives you the benefits of LangGraph without making your entire platform dependent on it.

---

## 2. Foundry — Agent Execution Platform

### Product vision

A reusable, secure, and extensible platform for defining, executing, orchestrating, and governing intelligent agents across enterprise applications.

**Tagline:**

> Build agents. Orchestrate intelligence. Govern execution.

### Repository identity

```
foundry/
├── definitions/
│   └── agents/
│       ├── software-engineering/
│       └── business-intelligence/
├── src/
│   └── foundry/
│       ├── definitions/
│       ├── runtime/
│       ├── orchestration/
│       ├── llm/
│       ├── tools/
│       ├── mcp/
│       ├── context/
│       ├── hooks/
│       ├── security/
│       └── observability/
├── tests/
├── docs/
├── pyproject.toml
└── README.md
```

### Product positioning

| Element | Decision |
|---|---|
| Product | Foundry |
| Category | Agent Execution Platform |
| Architecture | Modular Python framework |
| Agent definitions | Markdown + YAML |
| Runtime | Generic Python runtime |
| Orchestration | LangGraph adapter |
| LLM integration | Provider abstraction |
| Integration | MCP |
| API | FastAPI |
| Persistence | PostgreSQL |
| Package | `foundry` |

**Important architectural principle:**

> Foundry owns the agent lifecycle, execution governance, security and integration boundaries. LangGraph provides workflow orchestration.

Use Foundry consistently in future project architecture, documentation, implementation steps, repository paths and Git commit messages.

---

## 3. Documents to Produce and Build Plan

For Foundry — Agent Execution Platform, treat this as a product and platform engineering project, not simply a Python framework implementation.

Produce documentation progressively, alongside implementation. The objective is to have enough architecture, requirements, security and operational documentation to make Foundry maintainable, reusable and production-ready.

**Recommendation:** organize the project into **8 phases**, approximately **40 implementation steps**, and **25 core documents**.

### 3.1 Documentation structure

```
foundry/
├── docs/
│   ├── product/
│   ├── requirements/
│   ├── architecture/
│   ├── adr/
│   ├── domain/
│   ├── security/
│   ├── development/
│   ├── testing/
│   ├── operations/
│   └── api/
├── definitions/
├── src/
│   └── foundry/
├── tests/
├── scripts/
├── infrastructure/
├── pyproject.toml
└── README.md
```

### 3.2 Documents to produce (25 core documents)

#### Phase 1 — Product definition (5 documents)

| # | Document | Purpose |
|---|---|---|
| 1 | `product-vision.md` | Vision, objectives and positioning |
| 2 | `product.md` | Complete product definition and scope |
| 3 | `personas.md` | Target users and stakeholders |
| 4 | `use-cases.md` | Main business scenarios |
| 5 | `roadmap.md` | MVP and future capabilities |

#### Phase 2 — Requirements engineering (3 documents)

| # | Document | Purpose |
|---|---|---|
| 6 | `functional-requirements.md` | Functional requirements |
| 7 | `non-functional-requirements.md` | Performance, reliability, scalability |
| 8 | `user-stories.md` | User stories and acceptance criteria |

#### Phase 3 — Architecture and design (5 documents)

| # | Document | Purpose |
|---|---|---|
| 9 | `architecture-overview.md` | Logical and physical architecture |
| 10 | `component-design.md` | Responsibilities and interfaces |
| 11 | `execution-lifecycle.md` | Agent execution lifecycle |
| 12 | `data-architecture.md` | State, persistence and data management |
| 13 | `integration-architecture.md` | LLM providers, MCP and external systems |

Architecture diagrams should include:
- Context diagram
- Container diagram
- Component diagrams
- Agent execution sequence
- Tool execution sequence
- Multi-agent orchestration
- Deployment architecture

#### Phase 4 — Architecture decisions (3 documents)

| # | Document | Purpose |
|---|---|---|
| 14 | `ADR-001-orchestration-engine.md` | LangGraph behind an adapter |
| 15 | `ADR-002-agent-definition-format.md` | Markdown + YAML |
| 16 | `ADR-003-runtime-and-provider-abstraction.md` | Generic runtime and LLM adapters |

Additional ADRs should be created when significant decisions arise, particularly for persistence, security, MCP and tenancy.

#### Phase 5 — Security and governance (3 documents)

| # | Document | Purpose |
|---|---|---|
| 17 | `security-architecture.md` | Security architecture and trust boundaries |
| 18 | `authorization-model.md` | Identity, RBAC and tool permissions |
| 19 | `security-threat-model.md` | Threats, mitigations and residual risks |

This phase is essential. Foundry must never allow an agent to authorize its own actions.

#### Phase 6 — Development standards (2 documents)

| # | Document | Purpose |
|---|---|---|
| 20 | `development-guide.md` | Coding conventions and project structure |
| 21 | `agent-development-guide.md` | How to define and extend agents |

#### Phase 7 — Testing and quality (2 documents)

| # | Document | Purpose |
|---|---|---|
| 22 | `testing-strategy.md` | Unit, integration, security and E2E testing |
| 23 | `evaluation-strategy.md` | Agent quality, accuracy and regression evaluation |

#### Phase 8 — Operations and deployment (2 documents)

| # | Document | Purpose |
|---|---|---|
| 24 | `deployment-guide.md` | Infrastructure and deployment |
| 25 | `operations-runbook.md` | Monitoring, incidents, recovery and maintenance |

**Total: 25 core documents.** Some ADRs and operational procedures will grow as the platform evolves.

### 3.3 Implementation roadmap — 40 steps

Organize delivery into eight phases with a clear deliverable at the end of each phase.

| Phase | Name | Steps | Focus |
|---|---|---:|---|
| 01 | Product definition | 4 | Vision, scope and requirements |
| 02 | Architecture and technical design | 6 | Architecture, interfaces and ADRs |
| 03 | Project foundation | 5 | Repository, configuration and CI/CD |
| 04 | Agent runtime | 6 | Definitions, registry and execution |
| 05 | Orchestration | 5 | LangGraph and workflow management |
| 06 | Tools, MCP and security | 6 | Integrations and governance |
| 07 | Testing and observability | 5 | Quality, tracing and evaluation |
| 08 | Production readiness | 3 | Deployment and operational validation |

#### Phase 1 — Product definition (4 steps)

| Step | Deliverable |
|---|---|
| 01 | Finalize product vision and objectives |
| 02 | Define personas and use cases |
| 03 | Establish MVP scope and priorities |
| 04 | Define functional and non-functional requirements |

**Exit criteria:** A clear and approved product scope.

#### Phase 2 — Architecture and technical design (6 steps)

| Step | Deliverable |
|---|---|
| 05 | Define architecture principles and boundaries |
| 06 | Design the logical architecture |
| 07 | Define module responsibilities and interfaces |
| 08 | Design agent execution lifecycle |
| 09 | Design state, persistence and integration architecture |
| 10 | Document and validate architectural decisions |

**Exit criteria:** Architecture baseline approved and implementation-ready.

#### Phase 3 — Project foundation (5 steps)

| Step | Deliverable |
|---|---|
| 11 | Initialize `foundry` repository |
| 12 | Configure Python project using `uv` |
| 13 | Establish package structure and configuration |
| 14 | Configure logging, error handling and testing |
| 15 | Configure CI pipeline, linting and quality checks |

**Exit criteria:** A working, tested and maintainable Python foundation.

#### Phase 4 — Agent runtime (6 steps)

| Step | Deliverable |
|---|---|
| 16 | Implement Markdown/YAML agent loader |
| 17 | Implement agent definition validator |
| 18 | Implement agent registry |
| 19 | Implement LLM provider abstraction |
| 20 | Implement generic agent runtime |
| 21 | Implement tool-calling execution loop |

**Exit criteria:** You can define a new agent in Markdown and execute it without creating a dedicated runtime class.

#### Phase 5 — Orchestration (5 steps)

| Step | Deliverable |
|---|---|
| 22 | Define orchestration interfaces |
| 23 | Implement LangGraph adapter |
| 24 | Implement sequential workflows |
| 25 | Implement parallel and conditional workflows |
| 26 | Implement supervisor, interrupts and workflow persistence |

**Exit criteria:** Multiple agents can collaborate through configurable workflows.

#### Phase 6 — Tools, MCP and security (6 steps)

| Step | Deliverable |
|---|---|
| 27 | Implement centralized tool registry |
| 28 | Implement tool executor and validation |
| 29 | Implement MCP client manager |
| 30 | Implement MCP discovery and invocation |
| 31 | Implement identity propagation and authorization |
| 32 | Implement policy enforcement, approval and audit |

**Exit criteria:** Agents can access enterprise capabilities under controlled permissions.

#### Phase 7 — Testing and observability (5 steps)

| Step | Deliverable |
|---|---|
| 33 | Implement unit and integration tests |
| 34 | Implement workflow and agent evaluation |
| 35 | Integrate OpenTelemetry tracing |
| 36 | Implement metrics, execution history and cost tracking |
| 37 | Perform security, reliability and performance testing |

**Exit criteria:** Execution is measurable, traceable and sufficiently tested.

#### Phase 8 — Production readiness (3 steps)

| Step | Deliverable |
|---|---|
| 38 | Build Docker deployment and infrastructure configuration |
| 39 | Implement production configuration, secrets and operational monitoring |
| 40 | Execute production-readiness validation and release |

**Exit criteria:** Foundry is deployable, observable, recoverable and secure.

### 3.4 Recommended implementation milestones

Don't wait until all 40 steps are complete to have something working.

1. **Milestone 1 — First working agent** (Step 21)  
   Load a Markdown definition, call an LLM and execute a tool.
2. **Milestone 2 — Multi-agent platform** (Step 26)  
   Run several agents in a coordinated LangGraph workflow.
3. **Milestone 3 — Governed agent platform** (Step 32)  
   Add MCP, authorization, policies and audit.
4. **Milestone 4 — Production-ready platform** (Step 40)  
   Complete testing, deployment and operational readiness.

### 3.5 Which documents should you produce first?

Do not create all 25 documents before writing code. That creates unnecessary documentation overhead.

Start with these 10 foundational documents:

| Order | Document | Priority |
|---:|---|---|
| 1 | `product.md` | Essential |
| 2 | `functional-requirements.md` | Essential |
| 3 | `non-functional-requirements.md` | Essential |
| 4 | `architecture-overview.md` | Essential |
| 5 | `component-design.md` | Essential |
| 6 | `execution-lifecycle.md` | Essential |
| 7 | `security-architecture.md` | Essential |
| 8 | `development-guide.md` | Essential |
| 9 | `testing-strategy.md` | Essential |
| 10 | `roadmap.md` | Essential |

The existing Agent Harness Product Definition is a good starting point: it covers product vision, scope, architecture, functional requirements, NFRs, technology stack and MVP. Evolve that document into Foundry's `product.md`, rather than starting from zero.

### 3.6 Suggested development workflow

For every implementation step, follow the same process:

1. Understand the requirement
2. Review architecture and dependencies
3. Define implementation scope
4. Implement the functionality
5. Write automated tests
6. Review security and quality
7. Update documentation
8. Provide Git commit message
9. Move to next step

This will keep the project structured and prevent architectural inconsistencies.

### 3.7 Technology baseline

| Area | Technology |
|---|---|
| Language | Python |
| Package management | `uv` |
| API | FastAPI |
| Data validation | Pydantic |
| Orchestration | LangGraph |
| LLM integration | Provider adapters |
| MCP | Official MCP SDK |
| MCP server development | FastMCP |
| Database | PostgreSQL |
| Cache | Redis, when required |
| Observability | OpenTelemetry |
| Testing | pytest |
| Containers | Docker |

### 3.8 One important recommendation

Keep three architectural boundaries clear throughout implementation:

1. **Agent layer** — What an agent does — Markdown/YAML definitions.
2. **Execution layer** — How an agent runs — Foundry runtime.
3. **Orchestration layer** — How agents collaborate — LangGraph adapter.

Do not mix these responsibilities.

This is what will make Foundry reusable across different domains and applications.
