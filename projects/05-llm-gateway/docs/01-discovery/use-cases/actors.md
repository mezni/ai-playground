# System Actors

**Project:** llm-gateway  
**Stage:** 01 — Discovery  
**Step:** 04 — Use Case Analysis & Modeling  
**Status:** Draft

## 1. Purpose

Identify external actors that interact with the LLM Gateway and document their responsibilities.

## 2. Primary Actors

### ACT-001: Developer

Description: A developer integrating an application with the LLM Gateway.

Responsibilities:
- Submit inference requests.
- Select models.
- Request streaming responses.
- Retrieve API documentation.
- Handle gateway responses.

### ACT-002: Organization Owner

Description: A user responsible for managing an organization.

Responsibilities:
- Manage organization settings.
- Create projects.
- Manage organization members.
- Configure budgets.
- Review organization usage.

### ACT-003: Platform Administrator

Description: A user responsible for configuring the gateway platform.

Responsibilities:
- Register providers.
- Manage provider credentials.
- Configure models.
- Configure routing policies.
- Monitor provider availability.

### ACT-004: Security Administrator

Description: A user responsible for platform security.

Responsibilities:
- Manage roles and permissions.
- Manage API key policies.
- Review audit logs.
- Configure security policies.
- Review access activity.

### ACT-005: Operations Engineer

Description: A user responsible for platform operations.

Responsibilities:
- Monitor gateway health.
- Inspect logs and metrics.
- Investigate provider failures.
- Monitor request latency.
- Diagnose operational incidents.

### ACT-006: Finance Manager

Description: A user responsible for monitoring LLM expenditure.

Responsibilities:
- Review usage reports.
- Monitor estimated costs.
- Configure budgets.
- Review consumption trends.

## 3. Secondary Actors

### ACT-007: Application Owner

Responsibilities:
- Manage application projects.
- Create application API keys.
- Monitor application usage.

### ACT-008: Compliance Officer

Responsibilities:
- Review audit records.
- Review data retention policies.
- Inspect security controls.

## 4. External System Actors

### ACT-009: OpenAI Provider

External system providing LLM inference capabilities.

### ACT-010: Anthropic Provider

External system providing LLM inference capabilities.

### ACT-011: Identity Provider

External system responsible for authentication and identity management.

### ACT-012: Infrastructure Monitoring System

External system receiving metrics, logs, or traces.

## 5. Actor Relationships

| Actor | Interacts With | Main Purpose |
|---|---|---|
| Developer | Gateway API | Inference |
| Organization Owner | Admin API | Organization management |
| Platform Administrator | Admin API | Platform configuration |
| Security Administrator | Admin API | Security management |
| Operations Engineer | Admin API / Monitoring | Operations |
| Finance Manager | Admin API | Usage and cost |
| Application Owner | Admin API | Project management |
| Compliance Officer | Admin API | Audit |
| OpenAI | Gateway Runtime | Inference |
| Anthropic | Gateway Runtime | Inference |
| Identity Provider | Admin API | Authentication |
| Monitoring System | Gateway Runtime | Telemetry |

## 6. Definition of Done

- [ ] Primary actors identified.
- [ ] Secondary actors identified.
- [ ] External system actors identified.
- [ ] Actor responsibilities documented.
- [ ] Actor relationships documented.
