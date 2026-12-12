# Wasl — Bounded Contexts

## 1. Purpose

This document defines the bounded contexts of Wasl using Domain-Driven Design (DDD).

A bounded context establishes an explicit boundary within which a domain model and its language have a consistent meaning.

Each bounded context:

- Owns a specific business capability.
- Defines its own domain model.
- Controls its business invariants.
- Exposes explicit application contracts.
- Owns its persistence model.
- Communicates with other contexts through defined interfaces or events.

Wasl is initially implemented as a Modular Monolith. Bounded contexts are logical and code-level boundaries, not separate deployable microservices.

---

## 2. Bounded Context Overview

Wasl contains the following bounded contexts.

| ID | Bounded Context | Classification | Primary Responsibility |
|---|---|---|---|
| BC-01 | Identity & Access Management | Generic | User identity, authentication and authorization. |
| BC-02 | Project Management | Supporting | Project lifecycle and business context. |
| BC-03 | Requirements Management | Supporting | Requirements definition and traceability. |
| BC-04 | Architecture Assessment | Core | Evaluate architecture characteristics. |
| BC-05 | Rules Engine | Core | Evaluate governed architecture rules. |
| BC-06 | Architecture Recommendation | Core | Recommend patterns and technology options. |
| BC-07 | Architecture Design | Core | Model architecture structure and decisions. |
| BC-08 | Security Assessment | Supporting | Evaluate security risks and controls. |
| BC-09 | Governance & Compliance | Supporting | Evaluate governance and compliance requirements. |
| BC-10 | Cost Management | Supporting | Estimate architecture and operational costs. |
| BC-11 | Diagram Generation | Supporting | Generate architecture diagrams. |
| BC-12 | Document Generation | Supporting | Generate architecture documents. |
| BC-13 | Artifact Management | Core | Manage artifact identity, versions and traceability. |
| BC-14 | Safe Regeneration | Core | Propose controlled updates to generated artifacts. |
| BC-15 | Review & Approval | Supporting | Manage architecture review and approval. |
| BC-16 | Administration & Catalog Management | Generic | Manage platform catalogs and configuration. |

---

## 3. Context Responsibilities

### BC-01 — Identity & Access Management

**Purpose**

Manage user identities and secure access to Wasl.

**Responsibilities**

- User registration.
- Authentication.
- Session management.
- Password recovery.
- Profile management.
- Role management.
- Permission enforcement.
- Account activation and deactivation.
- Identity audit events.

**Owns**

- User.
- Role.
- Permission.
- Session.
- PasswordReset.

**Exposes**

- User identity lookup.
- Authentication operations.
- Authorization checks.
- User lifecycle operations.

**Does Not Own**

- Project ownership rules.
- Project-specific permissions.
- Architecture business data.

---

### BC-02 — Project Management

**Purpose**

Manage architecture projects and their business context.

**Responsibilities**

- Project creation.
- Project metadata.
- Project category.
- Project ownership.
- Business context.
- Project lifecycle.
- Project discovery.
- Workflow progress aggregation.

**Owns**

- Project.
- ProjectBusinessContext.
- ProjectStakeholder.
- ProjectLifecycleHistory.
- ProjectOwnerHistory.

**Exposes**

- Project creation and retrieval.
- Project metadata updates.
- Project lifecycle operations.
- Project access-policy integration.
- Project summary and workflow progress.

**Does Not Own**

- Requirements.
- Architecture decisions.
- Architecture diagrams.
- Artifact versioning.

Other contexts may reference ProjectId but must not manipulate the Project aggregate directly.

---

### BC-03 — Requirements Management

**Purpose**

Capture, organize and manage architecture requirements.

**Responsibilities**

- Functional requirements.
- Non-functional requirements.
- Business requirements.
- Technical constraints.
- Security requirements.
- Compliance requirements.
- Requirement prioritization.
- Requirement lifecycle.
- Requirement traceability.

**Owns**

- Requirement.
- RequirementCategory.
- RequirementPriority.
- RequirementStatus.
- RequirementRelationship.

**Exposes**

- Requirement creation and updates.
- Requirement retrieval.
- Requirement classification.
- Requirement traceability information.

**Does Not Own**

- Project lifecycle.
- Architecture assessment results.
- Architecture design decisions.

---

### BC-04 — Architecture Assessment

**Purpose**

Evaluate the architecture characteristics and constraints of a project.

**Responsibilities**

- Assessment templates.
- Assessment questionnaires.
- Assessment responses.
- Architecture complexity evaluation.
- Scalability evaluation.
- Availability evaluation.
- Performance evaluation.
- Integration complexity.
- Data characteristics.
- AI suitability assessment.
- Assessment results.

**Owns**

- Assessment.
- AssessmentTemplate.
- AssessmentQuestion.
- AssessmentResponse.
- AssessmentResult.

**Exposes**

- Assessment creation.
- Assessment completion.
- Assessment results.
- Structured assessment findings.

**Does Not Own**

- Recommendation decisions.
- Rule definitions.
- Technology catalogs.

---

### BC-05 — Rules Engine

**Purpose**

Evaluate architecture rules against project requirements, assessment results and architecture characteristics.

The rules engine is a central decision-support capability of Wasl.

**Responsibilities**

- Rule definitions.
- Rule conditions.
- Rule actions.
- Rule priorities.
- Rule categories.
- Rule versioning.
- Rule evaluation.
- Evaluation results.
- Explainability.
- Rule governance.

**Owns**

- Rule.
- RuleVersion.
- RuleCondition.
- RuleAction.
- RuleEvaluation.
- RuleEvaluationResult.

**Exposes**

- Rule evaluation.
- Evaluation explanations.
- Applicable rule results.
- Rule version information.

**Does Not Own**

- Requirements.
- Assessment responses.
- Architecture patterns.
- Technology catalog entries.

The rules engine consumes information through explicit contracts and produces evaluation results.

It must not directly access the internal repositories of other bounded contexts.

---

### BC-06 — Architecture Recommendation

**Purpose**

Generate explainable architecture pattern and technology recommendations.

**Responsibilities**

- Architecture pattern recommendation.
- Technology option recommendation.
- Recommendation scoring.
- Recommendation rationale.
- Trade-off analysis.
- Recommendation alternatives.
- Recommendation history.
- Recommendation traceability.

**Owns**

- ArchitectureRecommendation.
- PatternRecommendation.
- TechnologyRecommendation.
- RecommendationEvaluation.
- RecommendationRationale.

**Exposes**

- Pattern recommendations.
- Technology recommendations.
- Recommendation explanations.
- Recommendation alternatives.
- Recommendation history.

**Does Not Own**

- Rules definitions.
- Technology catalog administration.
- Architecture design implementation.
- Final approval of architecture decisions.

Recommendations are proposals, not approved decisions.

---

### BC-07 — Architecture Design

**Purpose**

Define the proposed structure and behavior of the architecture solution.

**Responsibilities**

- Architecture components.
- Component responsibilities.
- Interfaces and contracts.
- Component relationships.
- Data flows.
- Integration relationships.
- Architecture decisions.
- Architecture design versions.

**Owns**

- ArchitectureDesign.
- ArchitectureComponent.
- ComponentInterface.
- ComponentRelationship.
- ArchitectureDecision.

**Exposes**

- Architecture design information.
- Architecture component definitions.
- Architecture decision records.
- Structured architecture model.

**Does Not Own**

- Artifact version lifecycle.
- Diagram rendering.
- Document rendering.
- Recommendation rule evaluation.

The architecture model is the structured source for architecture diagrams and documentation.

---

### BC-08 — Security Assessment

**Purpose**

Evaluate architecture security risks and identify required security controls.

**Responsibilities**

- Security requirements evaluation.
- Threat identification.
- Security risk assessment.
- Security control recommendations.
- Security findings.
- Security assessment reporting.

**Owns**

- SecurityAssessment.
- SecurityRisk.
- SecurityFinding.
- SecurityControl.
- SecurityAssessmentResult.

**Exposes**

- Security assessment results.
- Security findings.
- Recommended controls.
- Security traceability information.

**Does Not Own**

- User authentication.
- Identity permissions.
- General compliance framework definitions.

---

### BC-09 — Governance & Compliance

**Purpose**

Evaluate architecture solutions against governance and compliance frameworks.

**Responsibilities**

- Compliance framework catalogs.
- Compliance requirements.
- Control mappings.
- Compliance assessments.
- Compliance findings.
- Governance rules.
- Compliance reporting.

**Owns**

- ComplianceFramework.
- ComplianceRequirement.
- ComplianceControlMapping.
- ComplianceAssessment.
- ComplianceFinding.

**Exposes**

- Applicable compliance requirements.
- Control mappings.
- Compliance assessment results.
- Governance findings.

**Does Not Own**

- Identity security controls.
- General architecture security assessments.
- Cost estimation.

Initial framework support may include:

- ISO 27001.
- SOC 2.
- GDPR.
- PCI-DSS.
- NIST.

Framework applicability must be determined by project context and scope.

---

### BC-10 — Cost Management

**Purpose**

Produce indicative infrastructure and operational cost estimates for proposed architectures.

**Responsibilities**

- Cost assumptions.
- Cost items.
- Resource estimation.
- Pricing inputs.
- Cost calculation.
- Monthly and annual estimates.
- Cost breakdown.
- Cost comparison.
- Cost estimation history.

**Owns**

- CostEstimate.
- CostEstimateVersion.
- CostItem.
- CostAssumption.
- PricingReference.

**Exposes**

- Cost estimates.
- Cost breakdowns.
- Cost assumptions.
- Estimation methodology.
- Pricing source information.

**Does Not Own**

- Cloud infrastructure deployment.
- Billing and payment.
- Architecture component definitions.

Cost estimates must identify assumptions, currency, pricing sources and estimation date. They are indicative estimates, not guaranteed commercial quotes.

---

### BC-11 — Diagram Generation

**Purpose**

Generate architecture diagrams from structured architecture information.

**Responsibilities**

- Diagram definitions.
- Diagram types.
- Diagram source generation.
- Mermaid rendering input.
- Diagram validation.
- Diagram metadata.

**Owns**

- Diagram.
- DiagramType.
- DiagramSource.
- DiagramGenerationResult.

**Exposes**

- Context diagrams.
- Container diagrams.
- Architecture diagrams.
- Diagram source and metadata.

**Does Not Own**

- Architecture component business rules.
- Artifact version lifecycle.
- Document generation.

Initial diagram formats use Mermaid.

---

### BC-12 — Document Generation

**Purpose**

Generate structured architecture documents from project and architecture information.

**Responsibilities**

- Document templates.
- Document generation.
- Document structure.
- Document formatting.
- Document output.
- Document generation metadata.

**Owns**

- Document.
- DocumentTemplate.
- DocumentSection.
- DocumentGenerationResult.

**Exposes**

- Architecture Recommendation document.
- High-Level Design document.
- Security Controls document.
- Cost Estimate document.
- Document generation metadata.

**Does Not Own**

- Source requirements.
- Architecture design decisions.
- Artifact version lifecycle.

Initial document formats include Markdown and DOCX.

---

### BC-13 — Artifact Management

**Purpose**

Manage the lifecycle, versioning and traceability of architecture artifacts.

This is one of Wasl's key differentiating capabilities.

**Responsibilities**

- Artifact registration.
- Artifact identity.
- Artifact type.
- Artifact lifecycle.
- Artifact versions.
- Source references.
- Dependency relationships.
- Version history.
- Artifact metadata.
- Change tracking.

**Owns**

- Artifact.
- ArtifactVersion.
- ArtifactSourceReference.
- ArtifactDependency.
- ArtifactChangeRecord.

**Exposes**

- Artifact registration.
- Artifact retrieval.
- Artifact version history.
- Source traceability.
- Artifact dependency information.
- Version comparison information.

**Does Not Own**

- Architecture design domain logic.
- Recommendation logic.
- Diagram rendering.
- Document rendering.
- Regeneration decision logic.

An artifact may be produced by another context, but Artifact Management owns its managed identity and version history.

---

### BC-14 — Safe Regeneration

**Purpose**

Manage controlled regeneration of architecture artifacts while protecting manual user changes.

**Responsibilities**

- Source change detection.
- Affected artifact identification.
- Dependency impact analysis.
- Regeneration execution coordination.
- Regeneration proposals.
- Version comparison.
- Diff generation.
- Proposal acceptance and rejection.
- Regeneration audit history.

**Owns**

- RegenerationRequest.
- RegenerationProposal.
- RegenerationChange.
- RegenerationDecision.

**Exposes**

- Regeneration proposals.
- Impact analysis.
- Change summaries.
- Diff information.
- Accept and reject operations.

**Does Not Own**

- Source requirement lifecycle.
- Artifact identity.
- Artifact version persistence.
- Diagram rendering.
- Document rendering.

Safe Regeneration coordinates generation capabilities and Artifact Management through explicit application contracts.

It must never silently overwrite an artifact version.

---

### BC-15 — Review & Approval

**Purpose**

Manage formal architecture review and approval.

**Responsibilities**

- Review creation.
- Review assignment.
- Review comments.
- Review findings.
- Approval decisions.
- Rejection decisions.
- Review history.
- Approval workflow.

**Owns**

- ArchitectureReview.
- ReviewAssignment.
- ReviewComment.
- ReviewFinding.
- ApprovalDecision.

**Exposes**

- Review status.
- Review findings.
- Approval decisions.
- Review history.

**Does Not Own**

- Artifact generation.
- Architecture design content.
- User authentication.
- Project lifecycle.

Approval must reference the specific artifact or version being reviewed.

---

### BC-16 — Administration & Catalog Management

**Purpose**

Manage platform-level catalogs and configuration used by Wasl.

**Responsibilities**

- Architecture pattern catalog.
- Technology catalog.
- Framework reference catalogs.
- Assessment template catalogs.
- Diagram template catalogs.
- Configurable reference data.
- Catalog lifecycle.
- Administrative settings.

**Owns**

- ArchitecturePatternCatalogEntry.
- TechnologyCatalogEntry.
- FrameworkCatalogEntry.
- CatalogVersion.
- PlatformConfiguration.

**Exposes**

- Catalog retrieval.
- Catalog administration.
- Catalog version information.
- Reference data.

**Does Not Own**

- Project-specific recommendations.
- Architecture design decisions.
- Rule evaluation results.
- User identities and sessions.

---

## 4. Context Map

The following diagram illustrates the logical relationships between Wasl's bounded contexts.

```mermaid
flowchart TD
    ID[Identity & Access Management]
    PM[Project Management]
    RM[Requirements Management]
    AA[Architecture Assessment]
    RE[Rules Engine]
    AR[Architecture Recommendation]
    AD[Architecture Design]
    SA[Security Assessment]
    GC[Governance & Compliance]
    CM[Cost Management]
    DG[Diagram Generation]
    DOC[Document Generation]
    AM[Artifact Management]
    SR[Safe Regeneration]
    RA[Review & Approval]
    AC[Administration & Catalogs]

    ID -->|Identity and authorization contracts| PM
    PM -->|Project context| RM
    PM -->|Project context| AA

    RM -->|Requirements| AA
    AA -->|Assessment results| RE
    RM -->|Requirements| RE
    AC -->|Catalog references| RE

    RE -->|Evaluation results| AR
    AC -->|Pattern and technology catalogs| AR

    AR -->|Recommendations| AD
    RM -->|Requirements| AD
    PM -->|Project context| AD

    AD -->|Architecture model| SA
    AD -->|Architecture model| GC
    AD -->|Architecture model| CM
    AD -->|Architecture model| DG
    AD -->|Architecture model| DOC

    SA -->|Security findings| DOC
    GC -->|Compliance findings| DOC
    CM -->|Cost estimates| DOC

    DG -->|Generated diagram| AM
    DOC -->|Generated document| AM
    AD -->|Architecture artifacts| AM
    AR -->|Recommendation artifacts| AM

    RM -->|Source changes| SR
    AD -->|Source changes| SR
    AM -->|Versions and dependencies| SR
    SR -->|Regeneration proposal| AM

    AM -->|Versioned artifacts| RA
    RA -->|Approval decision| AM
```

The diagram represents conceptual data and collaboration flows. It does not imply direct database access or synchronous HTTP communication between contexts.

---

## 5. Context Integration Patterns

Within the Modular Monolith, bounded contexts communicate through explicit interfaces.

### 5.1 Synchronous Application Contracts

Use application-level interfaces when a context requires an immediate response from another context.

Examples:

- Project Management retrieves an identity reference.
- Architecture Recommendation retrieves catalog entries.
- Diagram Generation retrieves an architecture model.
- Review & Approval verifies an artifact version.

### 5.2 Domain Events

Use domain events to communicate business facts and trigger downstream processes.

Examples:

| Event | Producer | Potential Consumer |
|---|---|---|
| ProjectCreated | Project Management | Requirements Management |
| RequirementUpdated | Requirements Management | Architecture Assessment, Safe Regeneration |
| AssessmentCompleted | Architecture Assessment | Rules Engine |
| RecommendationGenerated | Architecture Recommendation | Architecture Design |
| ArchitectureDesignUpdated | Architecture Design | Diagram Generation, Document Generation, Safe Regeneration |
| ArtifactVersionCreated | Artifact Management | Review & Approval |
| RegenerationAccepted | Safe Regeneration | Artifact Management |
| ArtifactApproved | Review & Approval | Project Management, Artifact Management |

Events must be published only after the originating business transaction succeeds.

For reliable asynchronous processing, evaluate the Transactional Outbox pattern before introducing background event consumers.

### 5.3 Shared Contracts

Cross-context contracts should contain only the information required by consumers.

Examples:

- ProjectReference.
- UserReference.
- RequirementReference.
- ArchitectureModelSnapshot.
- ArtifactReference.
- ArtifactVersionReference.
- RuleEvaluationResult.

Do not expose internal ORM entities or aggregate implementations across context boundaries.

---

## 6. Data Ownership and Persistence Boundaries

Each bounded context owns its data.

Initial logical PostgreSQL schema allocation:

| Bounded Context | PostgreSQL Schema |
|---|---|
| Identity & Access Management | `identity` |
| Project Management | `projects` |
| Requirements Management | `requirements` |
| Architecture Assessment | `assessment` |
| Rules Engine | `rules` |
| Architecture Recommendation | `recommendations` |
| Architecture Design | `architecture` |
| Security Assessment | `security` |
| Governance & Compliance | `governance` |
| Cost Management | `costing` |
| Diagram Generation | `diagrams` |
| Document Generation | `documents` |
| Artifact Management | `artifacts` |
| Safe Regeneration | `regeneration` |
| Review & Approval | `reviews` |
| Administration & Catalog Management | `administration` |

### Data Ownership Rules

1. Each context is responsible for its own tables.
2. Other contexts must not directly read or update its tables.
3. Cross-context references should use stable identifiers.
4. Cross-context data access must use application contracts.
5. Database transactions should remain within a bounded context whenever possible.
6. Cross-context business processes should use explicit coordination.
7. Eventual consistency is acceptable where immediate consistency is not a business invariant.

The initial implementation may use one PostgreSQL database with separate schemas. This does not mean the database is shared without boundaries.

---

## 7. Bounded Context to Backend Module Mapping

Each bounded context maps to a backend module.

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

Each module follows the Clean Architecture dependency direction:

```text
module/
├── domain/
├── application/
├── infrastructure/
└── presentation/
```

The module owns its domain model and application use cases.

### Module Dependency Rules

- A module may not import another module's domain entities or repositories directly.
- Cross-context interactions must use explicit application interfaces or published contracts.
- Domain events must be independent of transport and persistence infrastructure.
- API endpoints must not contain domain business logic.
- Infrastructure must implement ports defined by the inner layers.
- Circular module dependencies are prohibited.
- A module must not access another context's PostgreSQL schema directly.

---

## 8. Core Domain Prioritization

The following capabilities deserve particular attention because they differentiate Wasl.

| Capability | Strategic Importance | Reason |
|---|---|---|
| Rules Engine | Very High | Makes recommendations deterministic and explainable. |
| Architecture Recommendation | Very High | Converts requirements and assessments into actionable architecture options. |
| Architecture Design | Very High | Structures the actual proposed solution. |
| Artifact Management | Very High | Preserves artifact identity, versions and traceability. |
| Safe Regeneration | Very High | Protects manual work and enables controlled updates. |
| Architecture Assessment | High | Provides structured inputs for architecture decisions. |

These capabilities should receive strong domain modeling, explicit invariants and comprehensive automated tests.

---

## 9. Bounded Context Evolution

The initial architecture is a Modular Monolith.

A bounded context is not automatically a future microservice.

Consider extracting a context only when there is a clear operational or organizational reason, such as:

- Independent scaling requirements.
- Independent deployment requirements.
- Distinct availability or security boundaries.
- Independent ownership by a team.
- Significant runtime isolation requirements.

Potential future extraction candidates include:

- Rules Engine.
- Diagram Generation.
- Document Generation.
- Safe Regeneration.

These are possibilities, not current architectural commitments.

---

## 10. Open Design Questions

The following questions require resolution during detailed domain modeling:

1. Should Architecture Decision Records belong exclusively to Architecture Design or have a separate Architecture Decision context?
2. Should Rules Engine and Recommendation be separate contexts or a single decision-support context?
3. Should Security Assessment and Governance & Compliance remain separate contexts?
4. Should Diagram Generation and Document Generation share a common generation infrastructure without sharing their domain models?
5. Should Artifact Management own artifact content storage or only metadata and version references?
6. Should Safe Regeneration coordinate generation directly or use a separate background job orchestration capability?
7. Should project-level access policies eventually be owned by Project Management or remain part of Identity & Access Management?

These questions should be resolved using explicit ADRs and domain modeling exercises.

---

## 11. Definition of Done

- All bounded contexts are identified.
- Responsibilities and ownership are defined.
- Core, supporting and generic domains are classified.
- Context relationships are documented.
- Integration patterns are defined.
- Persistence ownership is established.
- Backend module boundaries are identified.
- Cross-context dependency rules are documented.
- Open design questions are recorded.

