# Wasl — User Stories

## 1. Purpose

This document provides the central user story backlog for Wasl.

It organizes product capabilities by epic and provides traceability between user stories and their detailed specifications.

## 2. User Story Format

Each user story follows this format:

> As a [user], I want [capability], so that [business value].

Priority:
- **Must:** Required for MVP.
- **Should:** Important for MVP or early release.
- **Could:** Future enhancement.

Detailed acceptance criteria are maintained in the corresponding epic specification.

---

## 3. EP-01 — Identity & Access Management

**Description:** Manage user identity, authentication, authorization, and account lifecycle.

| ID | User Story | Priority |
|---|---|---|
| US-001 | As a visitor, I want to register an account so that I can access Wasl. | Must |
| US-002 | As a user, I want to log in and log out securely so that I can access my account. | Must |
| US-003 | As a user, I want to reset my password so that I can recover account access. | Must |
| US-004 | As a user, I want to manage my profile so that my information remains up to date. | Must |
| US-005 | As an administrator, I want to assign and remove roles so that application access is controlled. | Must |
| US-006 | As an administrator, I want to deactivate and reactivate users so that I can manage account access. | Must |

## 4. EP-02 — Project Management

**Description:** Create and manage architecture projects and their business context.

| ID | User Story | Priority |
|---|---|---|
| US-007 | As an architect, I want to create a project so that I can start an architecture initiative. | Must |
| US-008 | As an architect, I want to select a project category so that the appropriate workflow is applied. | Must |
| US-009 | As an architect, I want to define business context so that architecture decisions align with business objectives. | Must |
| US-010 | As an architect, I want to update project information so that project details remain accurate. | Must |
| US-011 | As an architect, I want to search and filter projects so that I can find relevant projects. | Must |
| US-012 | As an architect, I want to archive and restore projects so that completed or inactive projects remain accessible. | Must |
| US-013 | As an architect, I want to track project progress so that I understand the status of architecture activities. | Must |

## 5. EP-03 — Requirements Management

**Description:** Capture, organize, prioritize, and manage project requirements.

| ID | User Story | Priority |
|---|---|---|
| US-014 | As an architect, I want to create functional requirements so that system capabilities are documented. | Must |
| US-015 | As an architect, I want to create non-functional requirements so that quality attributes are defined. | Must |
| US-016 | As an architect, I want to define business requirements so that technical design reflects business needs. | Must |
| US-017 | As an architect, I want to categorize requirements so that they are organized consistently. | Must |
| US-018 | As an architect, I want to prioritize requirements so that important needs are addressed first. | Must |
| US-019 | As an architect, I want to define requirement dependencies so that related requirements are understood. | Should |
| US-020 | As an architect, I want to update requirements so that changes can be reflected in the project. | Must |
| US-021 | As an architect, I want to track requirement status so that implementation and design progress are visible. | Must |
| US-022 | As an architect, I want to link requirements to architecture decisions so that decisions remain traceable. | Must |
| US-023 | As an architect, I want to review requirement completeness so that important information is not missed. | Must |

## 6. EP-04 — Architecture Assessment

**Description:** Evaluate project requirements and identify architectural characteristics and constraints.

| ID | User Story | Priority |
|---|---|---|
| US-024 | As an architect, I want to assess scalability requirements so that the architecture can handle expected growth. | Must |
| US-025 | As an architect, I want to assess availability and reliability requirements so that service continuity is addressed. | Must |
| US-026 | As an architect, I want to assess performance requirements so that response-time expectations are considered. | Must |
| US-027 | As an architect, I want to assess integration requirements so that system interactions are understood. | Must |
| US-028 | As an architect, I want to assess data requirements so that appropriate data management approaches are selected. | Must |
| US-029 | As an architect, I want to assess operational complexity so that the architecture can be operated effectively. | Must |
| US-030 | As an architect, I want to generate an assessment summary so that architectural concerns are visible. | Must |

## 7. EP-05 — Rules Engine

**Description:** Evaluate architecture rules and generate deterministic, explainable results.

| ID | User Story | Priority |
|---|---|---|
| US-031 | As an administrator, I want to define architecture rules so that recommendations follow standardized criteria. | Must |
| US-032 | As an administrator, I want to configure rule conditions so that rules are evaluated against project information. | Must |
| US-033 | As an administrator, I want to configure rule actions so that rules can generate recommendations and warnings. | Must |
| US-034 | As an architect, I want rules to be evaluated against project requirements so that recommendations are consistent. | Must |
| US-035 | As an architect, I want to understand why a rule was triggered so that results are explainable. | Must |
| US-036 | As an administrator, I want to version rules so that previous evaluations remain reproducible. | Must |
| US-037 | As an administrator, I want to activate and deactivate rules so that rule execution can be governed. | Must |

## 8. EP-06 — Architecture Pattern Recommendation

**Description:** Recommend appropriate architecture patterns based on project requirements and assessment results.

| ID | User Story | Priority |
|---|---|---|
| US-038 | As an architect, I want to receive architecture pattern recommendations so that I can identify suitable design approaches. | Must |
| US-039 | As an architect, I want to understand recommendation reasoning so that I can evaluate the proposed patterns. | Must |
| US-040 | As an architect, I want to compare architecture patterns so that I can understand their trade-offs. | Must |
| US-041 | As an architect, I want to review pattern benefits and limitations so that I can make informed decisions. | Must |
| US-042 | As an architect, I want to select an architecture pattern so that it becomes part of the project design. | Must |
| US-043 | As an architect, I want to override a recommendation so that project-specific considerations can be applied. | Should |

## 9. EP-07 — Technology Recommendation

**Description:** Recommend and evaluate technologies for architecture solutions.

| ID | User Story | Priority |
|---|---|---|
| US-044 | As an architect, I want technology recommendations so that I can identify suitable implementation technologies. | Must |
| US-045 | As an architect, I want recommendations grouped by technology category so that options are easy to evaluate. | Must |
| US-046 | As an architect, I want to compare technologies so that I can understand their differences. | Must |
| US-047 | As an architect, I want to see technology compatibility so that selected components work together. | Must |
| US-048 | As an architect, I want to understand technology trade-offs so that I can make informed selections. | Must |
| US-049 | As an architect, I want to select technologies so that they become part of the architecture design. | Must |
| US-050 | As an architect, I want to override technology recommendations so that organizational standards and project constraints can be respected. | Should |

## 10. EP-08 — Architecture Design

**Description:** Define the logical architecture and its components and interactions.

| ID | User Story | Priority |
|---|---|---|
| US-051 | As an architect, I want to define architecture components so that the solution structure is documented. | Must |
| US-052 | As an architect, I want to define component responsibilities so that system boundaries are clear. | Must |
| US-053 | As an architect, I want to define component interactions so that communication between components is understood. | Must |
| US-054 | As an architect, I want to define external system integrations so that dependencies are documented. | Must |
| US-055 | As an architect, I want to define deployment considerations so that infrastructure requirements are captured. | Must |
| US-056 | As an architect, I want to record architecture decisions so that design rationale is preserved. | Must |
| US-057 | As an architect, I want to review the architecture design so that it is consistent with requirements. | Must |

## 11. EP-09 — Security Assessment

**Description:** Identify security risks and recommend appropriate security controls.

| ID | User Story | Priority |
|---|---|---|
| US-058 | As a security architect, I want to assess architecture security risks so that potential threats are identified. | Must |
| US-059 | As a security architect, I want to identify applicable security controls so that security requirements are addressed. | Must |
| US-060 | As a security architect, I want to assess authentication and authorization so that access is appropriately protected. | Must |
| US-061 | As a security architect, I want to assess data protection so that sensitive information is protected. | Must |
| US-062 | As a security architect, I want to assess infrastructure security so that deployment risks are addressed. | Must |
| US-063 | As a security architect, I want to identify security gaps so that mitigation actions can be defined. | Must |
| US-064 | As a security architect, I want to generate a security assessment report so that findings can be reviewed. | Must |

## 12. EP-10 — Governance & Compliance

**Description:** Evaluate architecture against organizational standards and compliance requirements.

| ID | User Story | Priority |
|---|---|---|
| US-065 | As an enterprise architect, I want to define architecture principles so that projects follow enterprise standards. | Should |
| US-066 | As an enterprise architect, I want to define approved technologies so that technology choices remain governed. | Should |
| US-067 | As an architect, I want to identify governance violations so that non-compliant decisions are visible. | Should |
| US-068 | As a security architect, I want to map security controls to compliance frameworks so that compliance coverage can be evaluated. | Should |
| US-069 | As an architect, I want to request an architecture exception so that justified deviations can be reviewed. | Should |
| US-070 | As an enterprise architect, I want to review governance results so that architecture compliance can be evaluated. | Should |

## 13. EP-11 — Cost Estimation

**Description:** Estimate solution infrastructure and service costs.

| ID | User Story | Priority |
|---|---|---|
| US-071 | As an architect, I want to select a cloud provider and region so that costs reflect the deployment environment. | Must |
| US-072 | As an architect, I want to estimate compute costs so that infrastructure expenses are understood. | Must |
| US-073 | As an architect, I want to estimate storage and networking costs so that infrastructure costs are more complete. | Must |
| US-074 | As an architect, I want to estimate managed service costs so that platform expenses are included. | Must |
| US-075 | As an AI architect, I want to estimate AI and LLM consumption costs so that AI operating expenses are considered. | Must |
| US-076 | As an architect, I want to compare cost scenarios so that I can evaluate different architecture options. | Should |
| US-077 | As an architect, I want to generate a cost estimate report so that stakeholders can review expected expenses. | Must |

## 14. EP-12 — Diagram Generation

**Description:** Generate architecture diagrams from project architecture information.

| ID | User Story | Priority |
|---|---|---|
| US-078 | As an architect, I want to generate a system context diagram so that system boundaries and external actors are visible. | Must |
| US-079 | As an architect, I want to generate a container diagram so that application components and dependencies are visible. | Must |
| US-080 | As an architect, I want to generate Mermaid source so that diagrams are versionable and editable. | Must |
| US-081 | As an architect, I want to preview diagrams so that I can review their correctness. | Must |
| US-082 | As an architect, I want to edit Mermaid source so that I can customize generated diagrams. | Must |
| US-083 | As an architect, I want to regenerate diagrams when architecture changes so that diagrams remain current. | Must |
| US-084 | As an architect, I want to maintain diagram versions so that previous designs can be recovered. | Must |

## 15. EP-13 — Document Generation

**Description:** Generate architecture documentation from approved project information.

| ID | User Story | Priority |
|---|---|---|
| US-085 | As an architect, I want to generate an architecture recommendation document so that proposed architecture decisions are documented. | Must |
| US-086 | As a security architect, I want to generate security controls documentation so that security requirements are communicated. | Must |
| US-087 | As an architect, I want to generate a cost estimate document so that expected expenses are communicated. | Must |
| US-088 | As an architect, I want to generate a High-Level Design document so that the solution architecture is documented. | Must |
| US-089 | As an architect, I want to customize document content so that project-specific information is included. | Must |
| US-090 | As an architect, I want to regenerate documents when source information changes so that documentation remains consistent. | Must |
| US-091 | As an architect, I want to maintain document versions so that previous documentation can be recovered. | Must |

## 16. EP-14 — Artifact Management

**Description:** Manage architecture artifacts, versions, relationships, and traceability.

| ID | User Story | Priority |
|---|---|---|
| US-092 | As an architect, I want to view project artifacts so that all generated deliverables are accessible. | Must |
| US-093 | As an architect, I want to maintain artifact versions so that changes can be tracked. | Must |
| US-094 | As an architect, I want to trace artifacts to requirements so that their business justification is visible. | Must |
| US-095 | As an architect, I want to trace artifacts to architecture decisions so that design dependencies are clear. | Must |
| US-096 | As an architect, I want to identify artifact dependencies so that the impact of changes can be understood. | Must |
| US-097 | As an architect, I want to identify stale artifacts so that outdated deliverables can be corrected. | Must |
| US-098 | As an architect, I want to preserve manual artifact edits so that my customizations are not lost. | Must |
| US-099 | As an architect, I want to compare artifact versions so that I can understand changes. | Must |
| US-100 | As an architect, I want to restore previous artifact versions so that I can recover earlier work. | Must |

## 17. EP-15 — Safe Regeneration

**Description:** Regenerate artifacts safely while preserving user modifications and history.

| ID | User Story | Priority |
|---|---|---|
| US-101 | As an architect, I want to detect source changes so that impacted artifacts can be identified. | Must |
| US-102 | As an architect, I want to identify affected artifacts so that regeneration can be targeted. | Must |
| US-103 | As an architect, I want to generate a regeneration proposal so that I can review changes before applying them. | Must |
| US-104 | As an architect, I want to compare proposed and existing artifacts so that differences are visible. | Must |
| US-105 | As an architect, I want to accept regeneration proposals so that approved changes can be applied. | Must |
| US-106 | As an architect, I want to reject regeneration proposals so that existing artifacts remain unchanged. | Must |
| US-107 | As an architect, I want to preserve manual edits during regeneration so that custom work is not lost. | Must |
| US-108 | As an architect, I want to resolve regeneration conflicts so that conflicting changes can be handled explicitly. | Must |
| US-109 | As an architect, I want to maintain regeneration history so that previous regeneration decisions remain traceable. | Must |

## 18. EP-16 — Review & Approval

**Description:** Review architecture deliverables and manage approval status.

| ID | User Story | Priority |
|---|---|---|
| US-110 | As an architect, I want to submit architecture artifacts for review so that they can be evaluated. | Must |
| US-111 | As a reviewer, I want to review architecture artifacts so that their quality and completeness can be assessed. | Must |
| US-112 | As a reviewer, I want to add review comments so that required improvements are communicated. | Must |
| US-113 | As an architect, I want to address review comments so that identified issues can be resolved. | Must |
| US-114 | As a reviewer, I want to approve architecture artifacts so that they become formally accepted. | Must |
| US-115 | As a reviewer, I want to reject architecture artifacts so that incomplete work is returned for correction. | Must |
| US-116 | As an architect, I want to view approval history so that review decisions remain traceable. | Must |

## 19. EP-17 — Export & Reporting

**Description:** Export architecture deliverables and provide project reports.

| ID | User Story | Priority |
|---|---|---|
| US-117 | As an architect, I want to export documents so that I can share deliverables with stakeholders. | Should |
| US-118 | As an architect, I want to export diagrams so that architecture visuals can be reused. | Should |
| US-119 | As an architect, I want to export a complete architecture package so that all project deliverables can be shared together. | Should |
| US-120 | As an architect, I want to generate a project summary so that stakeholders can understand project status. | Should |
| US-121 | As an architect, I want to generate an architecture review report so that review outcomes can be communicated. | Should |

## 20. EP-18 — Administration & Catalog Management

**Description:** Manage reusable architecture patterns, technologies, security controls, cost profiles, and application configuration.

| ID | User Story | Priority |
|---|---|---|
| US-122 | As an administrator, I want to manage architecture patterns so that recommendations use a maintained catalog. | Must |
| US-123 | As an administrator, I want to manage technology catalog entries so that technology recommendations remain current. | Must |
| US-124 | As an administrator, I want to manage security controls so that security assessments use approved controls. | Must |
| US-125 | As an administrator, I want to manage cost profiles so that cost estimates use configured pricing assumptions. | Must |
| US-126 | As an administrator, I want to manage project category configurations so that workflows can be tailored by category. | Must |
| US-127 | As an administrator, I want to manage architecture templates so that reusable design guidance is available. | Should |
| US-128 | As an administrator, I want to configure application settings so that platform behavior can be managed. | Must |

---

## 21. Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-001 | Performance | 95% of standard API requests under 500 ms at the defined test load. |
| NFR-002 | Security | Authentication, authorization, and sensitive data protection. |
| NFR-003 | Reliability | Prevent accidental loss or corruption of project artifacts. |
| NFR-004 | Maintainability | Modular architecture using DDD and Clean Architecture. |
| NFR-005 | Extensibility | Support new project categories, rules, and technology catalogs. |
| NFR-006 | Auditability | Record important user, project, and artifact operations. |
| NFR-007 | Reproducibility | Reproduce recommendations using original rule versions and source data. |
| NFR-008 | Usability | Guided workflows with clear progress and actionable feedback. |
| NFR-009 | Data Integrity | Enforce transactional consistency and referential integrity. |
| NFR-010 | Traceability | Link requirements, decisions, recommendations, and generated artifacts. |

---

## 22. Backlog Summary

| Epic | User Stories |
|---|---:|
| EP-01 — Identity & Access Management | 6 |
| EP-02 — Project Management | 7 |
| EP-03 — Requirements Management | 10 |
| EP-04 — Architecture Assessment | 7 |
| EP-05 — Rules Engine | 7 |
| EP-06 — Architecture Pattern Recommendation | 6 |
| EP-07 — Technology Recommendation | 7 |
| EP-08 — Architecture Design | 7 |
| EP-09 — Security Assessment | 7 |
| EP-10 — Governance & Compliance | 6 |
| EP-11 — Cost Estimation | 7 |
| EP-12 — Diagram Generation | 7 |
| EP-13 — Document Generation | 7 |
| EP-14 — Artifact Management | 9 |
| EP-15 — Safe Regeneration | 9 |
| EP-16 — Review & Approval | 7 |
| EP-17 — Export & Reporting | 5 |
| EP-18 — Administration & Catalog Management | 7 |
| **Total** | **128** |

## 23. Backlog Management Rules

1. Every user story has a unique identifier.
2. Every user story belongs to exactly one epic.
3. Each story must have testable acceptance criteria in its epic specification.
4. Dependencies must be identified before implementation.
5. Priority changes must be documented.
6. Completed stories must have passing tests.
7. Changes to approved requirements must be traceable.


