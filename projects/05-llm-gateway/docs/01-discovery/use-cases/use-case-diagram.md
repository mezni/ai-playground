# Use Case Diagram

**Project:** llm-gateway  
**Stage:** 01 — Discovery  
**Step:** 04 — Use Case Analysis & Modeling

## 1. Purpose

Describe the functional interactions between external actors and the LLM Gateway.

## 2. Runtime Gateway Use Cases

- UC-001: Send Chat Completion
- UC-002: Stream Chat Completion
- UC-003: Authenticate Gateway Request
- UC-004: Validate Inference Request
- UC-005: Route Inference Request
- UC-006: Execute Provider Fallback
- UC-007: Track Request Usage

## 3. Administration Use Cases

- UC-008: Manage Providers
- UC-009: Manage Models
- UC-010: Manage Organizations
- UC-011: Manage Projects
- UC-012: Manage API Keys
- UC-013: Configure Routing Policies
- UC-014: Configure Rate Limits
- UC-015: Manage Users and Roles
- UC-016: View Usage Analytics
- UC-017: Manage Budgets
- UC-018: View Audit Logs
- UC-019: Monitor Gateway Health

## 4. UML Diagram

```mermaid
flowchart TB
    DEV["Developer"]
    OWNER["Organization Owner"]
    ADMIN["Platform Administrator"]
    SEC["Security Administrator"]
    OPS["Operations Engineer"]
    FIN["Finance Manager"]

    subgraph RUNTIME["LLM Gateway — Runtime"]
        UC1(["UC-001 Send Chat Completion"])
        UC2(["UC-002 Stream Chat Completion"])
        UC3(["UC-003 Authenticate Request"])
        UC4(["UC-004 Validate Request"])
        UC5(["UC-005 Route Request"])
        UC6(["UC-006 Provider Fallback"])
        UC7(["UC-007 Track Usage"])
    end

    subgraph ADMINISTRATION["LLM Gateway — Administration"]
        UC8(["UC-008 Manage Providers"])
        UC9(["UC-009 Manage Models"])
        UC10(["UC-010 Manage Organizations"])
        UC11(["UC-011 Manage Projects"])
        UC12(["UC-012 Manage API Keys"])
        UC13(["UC-013 Configure Routing"])
        UC14(["UC-014 Configure Rate Limits"])
        UC15(["UC-015 Manage Users and Roles"])
        UC16(["UC-016 View Usage Analytics"])
        UC17(["UC-017 Manage Budgets"])
        UC18(["UC-018 View Audit Logs"])
        UC19(["UC-019 Monitor Gateway Health"])
    end

    DEV --> UC1
    DEV --> UC2

    OWNER --> UC10
    OWNER --> UC11
    OWNER --> UC16
    OWNER --> UC17

    ADMIN --> UC8
    ADMIN --> UC9
    ADMIN --> UC13
    ADMIN --> UC14

    SEC --> UC12
    SEC --> UC15
    SEC --> UC18

    OPS --> UC19
    OPS --> UC18

    FIN --> UC16
    FIN --> UC17

    UC1 --> UC3
    UC1 --> UC4
    UC1 --> UC5
    UC5 --> UC6
    UC1 --> UC7
    UC2 --> UC3
    UC2 --> UC4
    UC2 --> UC5
    UC2 --> UC7
```

Note: This is a conceptual use case overview. The arrows connecting runtime capabilities illustrate workflow dependencies; formal UML `include` and `extend` relationships will be specified in the detailed use case documents.

## 5. Definition of Done

- [ ] Runtime use cases identified.
- [ ] Administration use cases identified.
- [ ] External actors connected.
- [ ] System boundaries defined.
- [ ] Use case diagram reviewed.
