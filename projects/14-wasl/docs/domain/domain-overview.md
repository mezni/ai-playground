# Wasl — Domain Overview

## 1. Purpose

This document describes the business domain of Wasl using Domain-Driven Design (DDD).

It establishes:

- The overall business domain.
- The core domain and supporting domains.
- The ubiquitous language.
- The main business capabilities.
- Domain modeling principles.
- The relationship between the domain and the software architecture.

This document is the foundation for defining bounded contexts, aggregates, entities, value objects, domain events and domain services.

---

## 2. Domain Overview

### 2.1 What Is Wasl?

Wasl is a solution architecture design platform that guides architects through the process of transforming business needs into structured, explainable and traceable architecture solutions.

It supports four categories of architecture initiatives:

1. Traditional Solution.
2. AI Enhancement.
3. AI Solution.
4. Agentic AI.

Wasl provides a structured architecture workflow covering:

- Business context and requirements.
- Architecture assessment.
- Architecture pattern selection.
- Technology recommendations.
- Security and compliance assessment.
- Cost estimation.
- Architecture diagrams.
- Architecture documentation.
- Review and approval.
- Artifact management and safe regeneration.

### 2.2 Domain Problem

Architecture design requires architects to combine business knowledge, technical expertise, architecture principles, security requirements and technology decisions.

This process is often fragmented across documents, spreadsheets, diagrams and disconnected tools.

Wasl addresses this problem by providing a unified architecture workspace with standardized workflows and explainable recommendations.

### 2.3 Domain Statement

Wasl transforms business requirements into governed, documented and traceable solution architectures through a structured architecture design process.

---

## 3. Domain Classification

Using DDD strategic design, Wasl's domain can be classified into three categories.

### 3.1 Core Domain

The core domain represents the capabilities that differentiate Wasl and deliver its primary business value.

| Domain | Description |
|---|---|
| Architecture Assessment | Evaluates project requirements, constraints and architectural characteristics. |
| Rules Engine | Evaluates architecture rules and produces explainable outcomes. |
| Architecture Recommendation | Recommends suitable architecture patterns and technology options. |
| Architecture Design | Structures architecture decisions and architecture components. |
| Artifact Management | Maintains versioned, traceable architecture artifacts. |
| Safe Regeneration | Regenerates artifacts while preserving user modifications and supporting controlled acceptance. |

These capabilities form the primary domain of Wasl.

### 3.2 Supporting Domains

Supporting domains enable the core architecture workflow.

| Domain | Description |
|---|---|
| Project Management | Organizes architecture initiatives and business context. |
| Requirements Management | Captures and structures functional and non-functional requirements. |
| Security Assessment | Evaluates security risks and recommends controls. |
| Governance & Compliance | Maps architecture decisions to governance and compliance requirements. |
| Cost Management | Estimates infrastructure and operational costs. |
| Diagram Generation | Produces architecture diagrams. |
| Document Generation | Produces structured architecture documents. |
| Review & Approval | Supports architecture review and approval workflows. |

### 3.3 Generic Domains

Generic domains provide common capabilities that are not unique to Wasl.

| Domain | Description |
|---|---|
| Identity & Access Management | Authentication, sessions, roles and permissions. |
| Administration & Catalog Management | Manages reference catalogs, configuration and platform settings. |

---

## 4. Main Domain Concepts

### 4.1 Project

A Project represents an architecture initiative being designed and managed in Wasl.

A project contains:

- Project identity and metadata.
- Project category.
- Project owner.
- Business context.
- Requirements.
- Architecture assessments.
- Architecture decisions and designs.
- Recommendations.
- Security assessments.
- Cost estimates.
- Diagrams.
- Documents.
- Reviews and approvals.
- Versioned artifacts.

### 4.2 Business Context

Business Context describes the business problem and objectives that motivate an architecture initiative.

It includes:

- Business problem.
- Business objectives.
- Business domain.
- Stakeholders.
- Expected outcomes.
- Business constraints.
- Success measures.

### 4.3 Requirement

A Requirement describes a capability, behavior, quality attribute or constraint that the proposed solution must satisfy.

Initial requirement categories:

- Functional Requirement.
- Non-Functional Requirement.
- Business Requirement.
- Technical Constraint.
- Security Requirement.
- Compliance Requirement.

Requirements must be traceable to relevant architecture decisions and artifacts.

### 4.4 Architecture Assessment

An Architecture Assessment evaluates a project's characteristics against defined criteria.

It may evaluate:

- Complexity.
- Scalability.
- Availability.
- Performance.
- Security.
- Integration requirements.
- Data characteristics.
- AI suitability.
- Operational complexity.

The assessment provides structured input for architecture recommendations.

### 4.5 Architecture Recommendation

An Architecture Recommendation represents a proposed architecture pattern or technology option.

A recommendation should contain:

- Recommended option.
- Supporting rationale.
- Applicable requirements.
- Evaluation criteria.
- Trade-offs.
- Risks.
- Rule evaluation results.
- Confidence or suitability indicators where supported by the evaluation method.

Recommendations are decision-support outputs. They do not automatically become approved architecture decisions.

### 4.6 Architecture Design

Architecture Design describes the proposed structure and behavior of a solution.

It includes:

- Architecture components.
- Responsibilities.
- Interfaces.
- Interactions.
- Data flows.
- Integration relationships.
- Architecture decisions.
- Deployment considerations.

### 4.7 Architecture Artifact

An Architecture Artifact is a managed output associated with a project.

Examples:

- Architecture Recommendation.
- Architecture Decision Record.
- Context Diagram.
- Container Diagram.
- Security Assessment.
- Cost Estimate.
- High-Level Design document.

Artifacts have versions, lifecycle states and traceability relationships.

### 4.8 Artifact Version

An Artifact Version represents a specific persisted state of an artifact.

It supports:

- Version history.
- Source traceability.
- Change tracking.
- Comparison.
- Regeneration.
- Restoration where supported.

### 4.9 Regeneration Proposal

A Regeneration Proposal represents a proposed update to an existing artifact based on changes to its source information or generation rules.

It contains:

- Target artifact.
- Current version.
- Proposed version.
- Source changes.
- Generation rule version.
- Change summary.
- Diff information.
- Acceptance or rejection status.

A regeneration proposal must never silently overwrite an existing artifact.

---

## 5. Ubiquitous Language

The following terms should have consistent meanings throughout the Wasl codebase and documentation.

| Term | Definition |
|---|---|
| Project | An architecture initiative managed in Wasl. |
| Project Category | Classification of an architecture initiative. |
| Business Context | Business problem, objectives, stakeholders and constraints. |
| Requirement | A functional, quality, business or technical need. |
| Assessment | Structured evaluation of architecture characteristics. |
| Architecture Pattern | A reusable structural approach to designing a solution. |
| Technology Option | A candidate technology or platform for an architecture capability. |
| Recommendation | An explainable proposal generated from requirements, assessments and rules. |
| Architecture Decision | A recorded decision about an architecture concern. |
| Architecture Component | A logical element of the proposed architecture. |
| Architecture Diagram | A visual representation of architecture elements and relationships. |
| Architecture Artifact | A managed architecture output. |
| Artifact Version | An immutable historical version of an artifact. |
| Source Reference | A reference to information used to generate or update an artifact. |
| Regeneration | The process of producing an updated artifact from its sources. |
| Regeneration Proposal | A candidate update awaiting user acceptance or rejection. |
| Rule | A governed condition and action used to evaluate architecture information. |
| Rule Evaluation | Execution of a rule against a defined input context. |
| Security Control | A safeguard that addresses a security requirement or risk. |
| Compliance Framework | A framework used to evaluate governance or compliance requirements. |
| Cost Estimate | An indicative estimate of infrastructure and operational costs. |
| Review | An evaluation of architecture work by an authorized reviewer. |
| Approval | A formal acceptance of an artifact or architecture deliverable. |

Avoid using the same term to represent different domain concepts.

---

## 6. Core Business Workflow

The primary Wasl domain workflow is:

1. Create Project.
2. Capture Business Context.
3. Define Requirements.
4. Assess Architecture Characteristics.
5. Evaluate Architecture Rules.
6. Recommend Architecture Patterns.
7. Recommend Technologies.
8. Design the Architecture.
9. Assess Security and Compliance.
10. Estimate Costs.
11. Generate Architecture Diagrams.
12. Generate Architecture Documents.
13. Review and Approve Artifacts.
14. Manage Artifact Versions and Regeneration.

### Mermaid Workflow

```mermaid
flowchart TD
    A[Create Project] --> B[Business Context]
    B --> C[Requirements]
    C --> D[Architecture Assessment]
    D --> E[Rules Evaluation]
    E --> F[Pattern Recommendations]
    F --> G[Technology Recommendations]
    G --> H[Architecture Design]
    H --> I[Security and Compliance]
    H --> J[Cost Estimation]
    H --> K[Diagram Generation]
    H --> L[Document Generation]
    I --> M[Review and Approval]
    J --> M
    K --> M
    L --> M
    M --> N[Artifact Management]
    N --> O[Safe Regeneration]
```

This workflow represents the logical business process. Individual capabilities may be revisited when requirements or architecture decisions change.

---

## 7. Domain Relationships

A Project is the central business reference for architecture work.

The following relationships describe the logical domain:

- A Project has a Business Context.
- A Project contains Requirements.
- A Project has Architecture Assessments.
- An Assessment produces evaluation results.
- The Rules Engine evaluates architecture information.
- Recommendations propose architecture patterns and technologies.
- Architecture Design records the proposed solution structure and decisions.
- Security Assessment evaluates security risks and controls.
- Cost Management produces cost estimates.
- Diagram Generation produces architecture diagrams.
- Document Generation produces architecture documents.
- Artifact Management maintains artifact versions and traceability.
- Safe Regeneration proposes controlled updates to artifacts.
- Review & Approval governs the acceptance of architecture deliverables.

These are logical relationships, not necessarily direct database relationships or object references.

---

## 8. Domain Modeling Principles

Wasl follows these DDD principles:

### 8.1 Bounded Context Ownership

Each bounded context owns its domain model, business rules and language.

A context must not directly manipulate another context's aggregates or internal database tables.

### 8.2 Aggregate Boundaries

Aggregates protect business invariants.

An aggregate should:

- Have one aggregate root.
- Control its internal state transitions.
- Enforce domain invariants.
- Be modified through explicit operations.
- Avoid unnecessarily large transaction boundaries.

### 8.3 Domain Events

Domain events communicate significant business occurrences.

Examples:

- ProjectCreated.
- RequirementCreated.
- AssessmentCompleted.
- RecommendationGenerated.
- ArchitectureDecisionRecorded.
- ArtifactVersionCreated.
- RegenerationProposed.
- RegenerationAccepted.
- ArtifactApproved.

Events must represent facts that have occurred, not commands requesting future work.

### 8.4 Explicit Business Rules

Business rules belong in the domain or application layer according to their responsibility.

They must not be scattered across API controllers, frontend components or persistence models.

### 8.5 Traceability

Important architecture outputs must preserve relationships to their source information.

For example:

Requirement → Assessment → Rule Evaluation → Recommendation → Architecture Decision → Artifact Version.

Traceability must be maintained when source information changes.

### 8.6 Safe Regeneration

Generated artifacts must preserve manual modifications.

Regeneration must:

1. Identify changed sources.
2. Identify affected artifacts.
3. Generate a proposed version.
4. Compare the proposal with the current version.
5. Display changes to the user.
6. Accept or reject the proposal explicitly.
7. Preserve version history.

---

## 9. Domain and Application Architecture

Wasl uses a Modular Monolith with DDD and Clean Architecture.

Each bounded context is implemented as an independent backend module.

```text
backend/
└── app/
    ├── identity/
    ├── projects/
    ├── requirements/
    ├── assessment/
    ├── rules_engine/
    ├── recommendations/
    ├── architecture_design/
    ├── security/
    ├── governance/
    ├── costing/
    ├── diagrams/
    ├── documents/
    ├── artifacts/
    ├── regeneration/
    ├── reviews/
    └── administration/
```

Each module follows:

```text
module/
├── domain/
│   ├── entities/
│   ├── value_objects/
│   ├── aggregates/
│   ├── events/
│   ├── services/
│   └── repositories/
├── application/
│   ├── commands/
│   ├── queries/
│   ├── handlers/
│   ├── services/
│   └── dto/
├── infrastructure/
│   ├── persistence/
│   ├── repositories/
│   └── integrations/
└── presentation/
    ├── api/
    └── schemas/
```

The actual structure can be adjusted where a context does not require every directory.

### Dependency Rules

- Domain does not depend on Application, Infrastructure or Presentation.
- Application depends on Domain.
- Infrastructure implements interfaces defined by inner layers.
- Presentation delegates use cases to Application.
- Cross-context communication uses explicit application contracts or domain-event integration.
- A context must not import another context's internal infrastructure or domain implementation.

---

## 10. Domain Evolution

The initial Wasl release uses deterministic, rules-based recommendations.

Future domain capabilities may include:

- AI-assisted architecture recommendations.
- Architecture knowledge repository.
- Pattern marketplace.
- Multi-agent architecture design.
- Enterprise architecture portfolio management.
- Collaborative architecture design.

Future AI capabilities must integrate through explicit domain boundaries and must not bypass the existing traceability, governance and approval rules.

---

## 11. Open Domain Questions

The following decisions require further refinement during detailed domain modeling:

1. Should projects support multiple owners or only one primary owner?
2. Should project-level Editor and Viewer permissions be introduced in the MVP?
3. Which requirements should be mandatory for each project category?
4. Should architecture decisions have their own bounded context or remain part of Architecture Design?
5. Should rules be versioned independently from recommendation results?
6. What is the exact relationship between an artifact, an artifact version and a generated document?
7. Should review and approval apply to individual artifacts, project milestones or both?
8. How should deleted or superseded source information affect traceability?

These questions should be resolved through explicit architectural decisions and domain specifications.

---

## 12. Definition of Done

- Core domain and supporting domains are identified.
- Ubiquitous language is defined.
- Main domain concepts are documented.
- Primary business workflow is documented.
- Domain relationships are identified.
- DDD modeling principles are established.
- Domain boundaries are consistent with the bounded-context document.
- Open questions are recorded for future decisions.

