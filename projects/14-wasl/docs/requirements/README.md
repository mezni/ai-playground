# Requirements

## 1. Purpose

This directory contains the functional and non-functional requirements for Wasl.

It defines what the product must do, who uses it, and the expected behavior of each capability.

Requirements are organized into epics and user stories to support architecture design, implementation, and testing.

## 2. Structure

```text
requirements/
├── README.md
├── user-stories.md
└── epics/
    ├── EP-01-identity-access-management.md
    ├── EP-02-project-management.md
    ├── EP-03-requirements-management.md
    ├── EP-04-architecture-assessment.md
    ├── EP-05-rules-engine.md
    ├── EP-06-architecture-pattern-recommendation.md
    ├── EP-07-technology-recommendation.md
    ├── EP-08-architecture-design.md
    ├── EP-09-security-assessment.md
    ├── EP-10-governance-compliance.md
    ├── EP-11-cost-estimation.md
    ├── EP-12-diagram-generation.md
    ├── EP-13-document-generation.md
    ├── EP-14-artifact-management.md
    ├── EP-15-safe-regeneration.md
    ├── EP-16-review-approval.md
    ├── EP-17-export-reporting.md
    └── EP-18-administration-catalog-management.md
```

## 3. Requirements Organization

### Epics

An epic represents a major product capability.

Each epic document contains:
- Epic description.
- Business value.
- Actors.
- User stories.
- Functional requirements.
- Business rules.
- Acceptance criteria.
- Dependencies.

### User Stories

User stories describe individual capabilities from the perspective of an application user.

Format:

> As a [user], I want [capability], so that [business value].

Each user story has:
- Unique ID.
- Epic ID.
- Title.
- Description.
- Priority.
- Acceptance criteria.
- Dependencies.

## 4. Priority Definitions

| Priority | Meaning |
|---|---|
| Must Have | Essential for MVP. |
| Should Have | Important but not essential for MVP. |
| Could Have | Valuable improvement for a future release. |
| Won't Have | Explicitly excluded from the current release. |

## 5. Requirements Traceability

Requirements must be traceable across the product lifecycle.

```text
Product Goal
    ↓
Epic
    ↓
User Story
    ↓
Acceptance Criteria
    ↓
Domain Model
    ↓
Implementation
    ↓
Tests
    ↓
Architecture Artifacts
```

Each requirement should have a stable identifier to support traceability.

## 6. Documentation Rules

1. Every user story must belong to an epic.
2. Every user story must have acceptance criteria.
3. Functional requirements must be testable.
4. Business rules must be explicit.
5. Dependencies between user stories must be documented.
6. Changes to requirements must be traceable.
7. Approved requirements must not be silently overwritten.

## 7. Current Epics

| ID | Epic | Priority |
|---|---|---|
| EP-01 | Identity & Access Management | Must |
| EP-02 | Project Management | Must |
| EP-03 | Requirements Management | Must |
| EP-04 | Architecture Assessment | Must |
| EP-05 | Rules Engine | Must |
| EP-06 | Architecture Pattern Recommendation | Must |
| EP-07 | Technology Recommendation | Must |
| EP-08 | Architecture Design | Must |
| EP-09 | Security Assessment | Must |
| EP-10 | Governance & Compliance | Should |
| EP-11 | Cost Estimation | Must |
| EP-12 | Diagram Generation | Must |
| EP-13 | Document Generation | Must |
| EP-14 | Artifact Management | Must |
| EP-15 | Safe Regeneration | Must |
| EP-16 | Review & Approval | Must |
| EP-17 | Export & Reporting | Should |
| EP-18 | Administration & Catalog Management | Must |

## 8. Source of Truth

- `user-stories.md`: Central user story index and backlog.
- `epics/`: Detailed epic specifications.

The detailed epic documents are the source of truth for their respective capabilities.
