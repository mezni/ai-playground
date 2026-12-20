# Platform Capacity Planning, Performance & Scalability Architecture

**Document ID:** DOC-75  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Performance, Capacity & Scalability  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the performance and scalability architecture for the Agent Harness.

The platform must support increasing workloads across:

- Human users.
- Tenants.
- Registered agents.
- Published workflows.
- Concurrent executions.
- Agent invocations.
- LLM requests.
- Tool calls.
- Enterprise integrations.
- Knowledge retrieval.
- Evaluation jobs.
- Generated artifacts.
- Observability and audit events.

Traditional web application capacity models are insufficient because agent execution introduces unpredictable, long-running, and dependency-intensive workloads.

The objectives are to:

1. Define measurable performance objectives.
2. Establish workload profiles.
3. Define capacity planning methodology.
4. Establish horizontal scaling strategies.
5. Identify resource bottlenecks.
6. Protect tenant fairness.
7. Define performance budgets.
8. Integrate capacity management with FinOps.
9. Establish load and stress testing.
10. Define a phased scalability strategy.

## 2. Scalability Principles

| Principle | Description |
|---|---|
| Measure before scaling | Use metrics and workload evidence to justify capacity changes. |
| Scale independently | Scale APIs, workflow workers, agent workers, and integrations separately. |
| Design for variable workloads | Agent execution duration and resource consumption are not constant. |
| Protect shared resources | One tenant must not exhaust shared platform capacity. |
| Apply admission control | Reject or defer work when safe capacity is unavailable. |
| Optimize before overprovisioning | Improve execution efficiency before increasing infrastructure. |
| Separate interactive and background workloads | Different workloads require different latency and scheduling behavior. |
| Preserve execution correctness | Scaling must not introduce duplicate side effects or state inconsistency. |
| Integrate FinOps | Capacity decisions must consider infrastructure and model costs. |
| Validate through testing | Capacity estimates must be supported by representative tests. |

## 3. Workload Model

The platform should classify workloads by execution characteristics.

### 3.1 Workload Classes

| Workload | Characteristics | Scaling Strategy |
|---|---|---|
| API requests | Short-lived, latency-sensitive | Horizontal API replicas |
| Workflow orchestration | State coordination and scheduling | Dedicated orchestration capacity |
| Agent execution | Variable duration, model-dependent | Horizontally scaled workers |
| LLM requests | External latency and rate limits | Provider-aware concurrency control |
| Tool execution | Integration-dependent | Connector-specific worker pools |
| Sandbox execution | CPU and memory intensive | Isolated sandbox workers |
| Knowledge retrieval | Search and vector operations | Independent retrieval capacity |
| Evaluation | Batch processing | Dedicated evaluation workers |
| Artifact processing | Storage and transformation | Background processing workers |
| Telemetry processing | High-volume event ingestion | Independent telemetry pipeline |

### 3.2 Workload Isolation

The platform must not run every workload in one shared worker pool.

Recommended initial worker pools:

```text
Execution Plane
├── Workflow Workers
├── Agent Workers
├── Integration Workers
├── Evaluation Workers
├── Sandbox Workers
└── Background Workers
```

Each pool should have independent concurrency limits, resource allocation, scaling policies, and operational monitoring.

## 4. High-Level Scalability Architecture

```mermaid
flowchart TB
    USERS["Users and External Clients"]

    subgraph CONTROL["Control Plane"]
        LB["Load Balancer / API Gateway"]
        API["FastAPI Replicas"]
        IAM["IAM and Policy Services"]
        CATALOG["Agent and Workflow Catalog"]
    end

    subgraph DISPATCH["Scheduling and Messaging"]
        SCHED["Admission Controller"]
        BROKER["Message Broker"]
    end

    subgraph WORKERS["Execution Plane"]
        WF["Workflow Worker Pool"]
        AGENT["Agent Worker Pool"]
        INTEGRATION["Integration Worker Pool"]
        EVAL["Evaluation Worker Pool"]
        SANDBOX["Sandbox Worker Pool"]
    end

    subgraph SERVICES["Shared Services"]
        LLM["LLM Gateway"]
        KNOWLEDGE["Knowledge Service"]
        TEG["Tool Execution Gateway"]
    end

    subgraph DATA["Data Services"]
        DB[("PostgreSQL")]
        REDIS[("Redis")]
        OBJECT[("Object Storage")]
    end

    subgraph OBS["Observability and FinOps"]
        OTEL["OpenTelemetry"]
        METRICS["Metrics"]
        FINOPS["Usage and Cost Metering"]
    end

    USERS --> LB
    LB --> API
    API --> IAM
    API --> CATALOG
    API --> SCHED
    SCHED --> BROKER

    BROKER --> WF
    BROKER --> AGENT
    BROKER --> INTEGRATION
    BROKER --> EVAL
    BROKER --> SANDBOX

    AGENT --> LLM
    AGENT --> KNOWLEDGE
    AGENT --> TEG
    WF --> DB
    AGENT --> DB
    AGENT --> REDIS
    AGENT --> OBJECT

    WF --> OTEL
    AGENT --> OTEL
    INTEGRATION --> OTEL
    EVAL --> OTEL

    OTEL --> METRICS
    AGENT --> FINOPS
    LLM --> FINOPS
```

## 5. Performance Objectives

Performance objectives must be defined by workload type.

The following are initial planning targets, not contractual SLAs.

### 5.1 API Performance

| Operation | Proposed Target |
|---|---|
| Health endpoint | p95 below 100 ms |
| Lightweight API read | p95 below 500 ms |
| Execution submission | p95 below 1 second |
| Execution status retrieval | p95 below 500 ms |
| Agent catalog search | p95 below 500 ms |
| Approval submission | p95 below 500 ms |
| SSE event delivery | p95 below 2 seconds |

These targets exclude unusual external dependency latency unless explicitly stated.

### 5.2 Execution Performance

Agent execution latency depends on:

- Number of LLM calls.
- Model provider response time.
- Number of tool calls.
- Retrieval latency.
- Workflow complexity.
- Parallelism.
- Human approval wait time.

Measure execution duration by workload category rather than defining one universal execution latency target.

### 5.3 Performance Measurement

Use:

- p50 latency.
- p95 latency.
- p99 latency.
- Throughput.
- Concurrent executions.
- Queue waiting time.
- Worker utilization.
- Dependency latency.
- Error rate.
- Cost per successful execution.

Average latency alone is insufficient because it hides tail latency.

## 6. Capacity Planning Model

Capacity planning must use measured workload assumptions.

### 6.1 Key Variables

Define:

- \(U\): active users.
- \(T\): active tenants.
- \(E\): execution submissions per minute.
- \(C\): concurrent executions.
- \(D\): average execution duration.
- \(L\): average LLM calls per execution.
- \(K\): average tool calls per execution.
- \(R\): average retrieval calls per execution.
- \(W\): worker concurrency per replica.

### 6.2 Concurrency Estimation

A first approximation uses Little's Law:

\[
C = \lambda \times D
\]

Where:

- \(C\) is average concurrent work.
- \(\lambda\) is arrival rate.
- \(D\) is average time in the system.

Example:

- 10 executions submitted per minute.
- Average execution duration: 3 minutes.

\[
C = 10 \times 3 = 30
\]

The platform should therefore expect approximately 30 concurrent executions under these assumptions.

This is an average estimate, not a peak-capacity guarantee. Burst traffic, tail latency, retries, and uneven workload distribution must also be considered.

### 6.3 Worker Capacity

A simplified worker estimate:

\[
N = \left\lceil \frac{C}{W \times U_t} \right\rceil
\]

Where:

- \(N\) is required worker replicas.
- \(C\) is target concurrent workload.
- \(W\) is safe concurrency per replica.
- \(U_t\) is target utilization.

For example, if 60 concurrent tasks are required, each replica safely supports 5 tasks, and target utilization is 70%:

\[
N = \left\lceil \frac{60}{5 \times 0.7} \right\rceil = 18
\]

This is an illustrative planning model. Actual worker sizing must account for CPU, memory, I/O, network connections, model latency, and task isolation.

### 6.4 Capacity Headroom

The platform should reserve capacity for:

- Traffic spikes.
- Worker failures.
- Deployment operations.
- Retry bursts.
- Dependency recovery.
- Background maintenance.

Avoid operating continuously at maximum utilization.

## 7. Horizontal Scaling

### 7.1 API Scaling

API replicas should scale independently based on:

- Request rate.
- CPU.
- Memory.
- Request latency.
- Connection count.
- Queue submission rate.

API instances must remain stateless where practical.

Durable application state belongs in PostgreSQL or other designated storage services.

### 7.2 Worker Scaling

Worker pools should scale based on:

- Queue depth.
- Oldest message age.
- Active tasks.
- Worker utilization.
- Execution latency.
- Dependency rate limits.

Scaling decisions must consider external provider quotas. Adding workers cannot increase an LLM provider's allowed request rate.

### 7.3 Independent Scaling

| Component | Scaling Dimension |
|---|---|
| API | Request throughput |
| Workflow workers | Workflow activity concurrency |
| Agent workers | Agent invocation concurrency |
| Integration workers | Connector operation throughput |
| Evaluation workers | Evaluation job backlog |
| Sandbox workers | CPU and memory demand |
| LLM Gateway | Request rate and connection capacity |
| Knowledge Service | Retrieval throughput |
| Telemetry pipeline | Event ingestion volume |

## 8. Database Scalability

PostgreSQL is the primary system of record.

### 8.1 Initial Strategy

Start with:

- Connection pooling.
- Proper indexing.
- Query optimization.
- Transaction boundaries.
- Pagination.
- Retention policies.
- Workload monitoring.
- Read-only query optimization.

### 8.2 Connection Management

Each worker pool must have bounded connection usage.

Avoid allowing every worker replica to create unlimited database connections.

Connection budgets must account for:

- API replicas.
- Workflow workers.
- Agent workers.
- Integration workers.
- Evaluation workers.
- Administrative processes.

### 8.3 Growth Strategy

Evolution:

1. Optimize queries and indexes.
2. Introduce connection pooling.
3. Partition high-volume tables when justified.
4. Consider read replicas for eligible read-heavy workloads.
5. Introduce archival and retention automation.
6. Evaluate database scaling or service separation only when measured limits justify it.

### 8.4 Data Hotspots

Monitor:

- Execution records.
- Workflow checkpoints.
- Audit events.
- Usage events.
- Trace metadata.
- Event outbox/inbox tables.

High-volume telemetry and usage events may require separate storage or processing strategies as volume increases.

## 9. Message Broker Scalability

The broker must support independent worker pools and controlled dispatch.

Monitor:

- Queue depth.
- Message age.
- Consumer throughput.
- Consumer lag.
- Redelivery rate.
- Dead-letter volume.
- Publish latency.
- Broker resource usage.

Use separate queues or routing keys for workload classes.

Do not allow evaluation jobs to block interactive execution dispatch.

The broker remains a delivery mechanism. Durable workflow and execution state remain in their authoritative stores.

## 10. LLM Gateway Capacity

LLM capacity depends on provider-specific limits.

Track:

- Requests per minute.
- Tokens per minute.
- Concurrent requests.
- Input tokens.
- Output tokens.
- Cached tokens.
- Provider latency.
- Error and rate-limit frequency.
- Model fallback frequency.
- Cost per request.

### 10.1 Concurrency Control

Implement:

- Provider-specific rate limits.
- Model-specific concurrency limits.
- Tenant quotas.
- Request admission control.
- Bounded queues.
- Token budget reservations.

### 10.2 Model Routing

Model routing can improve throughput and reduce cost, but must respect:

- Task capability.
- Data classification.
- Provider approval.
- Tenant restrictions.
- Evaluation requirements.
- Cost policies.

Model routing must not silently downgrade quality or violate disclosure restrictions.

## 11. Integration Capacity

Enterprise connectors have different rate limits and resource characteristics.

Each connector should expose:

- Maximum concurrent requests.
- Rate limits.
- Request latency.
- Error rate.
- Retry behavior.
- Connection pool limits.
- Tenant allocation.

Apply independent limits per connector instance where appropriate.

One tenant's heavy use of a shared integration must not exhaust the connector's entire capacity.

## 12. Tenant Fairness and Quotas

Multi-tenant scalability requires fair resource allocation.

### 12.1 Quota Dimensions

- Concurrent executions.
- Execution submissions per minute.
- Agent invocations.
- LLM requests.
- Token consumption.
- Tool calls.
- Connector requests.
- Storage.
- Artifact processing.
- Evaluation jobs.

### 12.2 Scheduling Strategy

The platform should use tenant-aware scheduling.

Potential approaches:

- Weighted fair queuing.
- Per-tenant concurrency limits.
- Priority classes.
- Reserved capacity.
- Admission control.
- Queue partitioning for large tenants.

### 12.3 Noisy Neighbor Protection

A tenant must not monopolize:

- Worker capacity.
- Database connections.
- LLM request capacity.
- Integration throughput.
- Object storage bandwidth.
- Evaluation resources.

High-volume enterprise tenants may require dedicated worker pools or isolated infrastructure.

## 13. Caching Strategy

Caching can reduce latency and infrastructure cost.

Potential cache candidates:

- Agent catalog metadata.
- Published configuration metadata.
- Approved model profiles.
- Non-sensitive reference data.
- Knowledge retrieval results where authorization permits.
- Provider capability metadata.

### 13.1 Cache Restrictions

- Cache keys must include relevant tenant and authorization context.
- Sensitive data must not be exposed across tenants.
- Permission changes must invalidate or bypass stale entries.
- Cache expiration must be explicit.
- Redis must not be the only durable store for critical state.

Avoid caching sensitive model inputs or outputs without an approved retention and privacy design.

## 14. Execution Optimization

Agent execution can consume substantial resources even when infrastructure is efficiently scaled.

Optimize:

- Unnecessary LLM calls.
- Excessive reasoning iterations.
- Repeated tool calls.
- Duplicate retrieval.
- Oversized context.
- Unbounded agent delegation.
- Unnecessary parallel execution.
- Repeated artifact generation.

### 14.1 Execution Efficiency Metrics

| Metric | Purpose |
|---|---|
| LLM calls per execution | Model efficiency |
| Tokens per successful task | Token efficiency |
| Tool calls per execution | Integration efficiency |
| Retrieval calls per execution | Knowledge efficiency |
| Iterations per execution | Agent loop efficiency |
| Cost per successful execution | Business efficiency |
| Failure and retry ratio | Reliability efficiency |

Optimization must not bypass evaluation, security, or correctness requirements.

## 15. Storage Scalability

Storage growth must be planned separately for each data category.

| Storage | Scaling Consideration |
|---|---|
| PostgreSQL | Metadata, state, indexing, partitioning |
| Redis | Cache memory and connection capacity |
| Object storage | Artifact volume and lifecycle |
| Vector indexes | Embedding count and retrieval throughput |
| Audit storage | Long-term retention and integrity |
| Telemetry | High-volume ingestion and retention |
| Usage records | Metering volume and reporting queries |

Apply lifecycle policies and archival for data that does not require immediate online access.

## 16. Observability and Capacity Monitoring

Capacity management requires reliable metrics.

### 16.1 Infrastructure Metrics

- CPU utilization.
- Memory utilization.
- Disk capacity.
- Network throughput.
- Connection count.
- Container restarts.
- Worker availability.

### 16.2 Application Metrics

- API request rate.
- API latency.
- Execution submission rate.
- Active executions.
- Queue depth.
- Queue waiting time.
- Execution duration.
- Failure rate.
- Cancellation rate.

### 16.3 AI Workload Metrics

- LLM requests.
- Tokens per minute.
- Model latency.
- Tool calls.
- Retrieval operations.
- Agent iterations.
- Cost per execution.

### 16.4 Capacity Alerts

Alerts should identify actionable thresholds:

- Queue age exceeds objective.
- Worker utilization remains saturated.
- Database connection pool approaches exhaustion.
- Storage approaches capacity.
- Provider rate limits are repeatedly reached.
- Tenant concurrency exceeds quota.
- Cost or token usage exceeds budget.
- Evaluation backlog delays required releases.

Use sustained thresholds and trend analysis to avoid noisy alerts.

## 17. Autoscaling Architecture

Autoscaling should be based on workload demand and safe resource boundaries.

### 17.1 Scaling Signals

| Component | Primary Signals |
|---|---|
| API | CPU, request rate, latency |
| Workflow workers | Queue age, activity backlog |
| Agent workers | Queue age, active executions |
| Integration workers | Connector queue depth and rate limits |
| Evaluation workers | Evaluation backlog |
| Sandbox workers | CPU, memory, pending sandbox jobs |

### 17.2 Autoscaling Constraints

- Respect tenant quotas.
- Respect provider rate limits.
- Respect database connection budgets.
- Respect available infrastructure capacity.
- Apply minimum and maximum replica counts.
- Use cooldown periods.
- Avoid rapid scale-up and scale-down oscillation.

### 17.3 Kubernetes

Kubernetes autoscaling may use:

- Horizontal Pod Autoscaler for resource-based scaling.
- Event-driven scaling for queue-based workloads.
- Cluster autoscaling for node capacity.

Kubernetes is an implementation option, not a prerequisite for the initial architecture.

## 18. Performance Testing Strategy

Performance testing must represent realistic agent workflows.

### 18.1 Test Types

| Test | Objective |
|---|---|
| Baseline | Establish expected performance |
| Load | Validate expected workload |
| Stress | Identify breaking points |
| Spike | Validate sudden workload changes |
| Soak | Identify memory leaks and long-running degradation |
| Scalability | Validate horizontal scaling |
| Endurance | Validate sustained operation |
| Dependency simulation | Validate external bottlenecks |

### 18.2 Representative Workloads

Create test scenarios for:

1. Simple single-agent execution.
2. Multi-step workflow.
3. Parallel agent execution.
4. Human approval workflow.
5. LLM-heavy execution.
6. Tool-heavy execution.
7. Knowledge-intensive execution.
8. Code execution in sandbox.
9. Large artifact processing.
10. Evaluation batch processing.

### 18.3 Test Environment

Use isolated infrastructure and controlled external dependencies.

Avoid uncontrolled production operations.

LLM performance testing must use provider-approved test credentials, quotas, and budgets or controlled mock providers.

### 18.4 Performance Regression

Performance tests should run at appropriate CI/CD stages.

Critical regressions should block production release according to agreed thresholds.

## 19. Capacity Planning Lifecycle

Capacity planning must be continuous.

```mermaid
flowchart TD
    A["Collect Workload Metrics"]
    B["Analyze Trends"]
    C["Forecast Demand"]
    D["Estimate Resource Needs"]
    E["Evaluate Cost and Constraints"]
    F["Capacity Plan"]
    G["Load and Stress Test"]
    H["Deploy Capacity Changes"]
    I["Monitor Results"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> A
```

### 19.1 Planning Inputs

- Tenant growth.
- User growth.
- Execution volume.
- Workflow complexity.
- Agent count.
- Model usage.
- Tool usage.
- Artifact storage.
- Evaluation volume.
- Retention requirements.
- Expected peak traffic.
- Regional deployment requirements.

### 19.2 Planning Outputs

- Required replicas.
- CPU and memory allocation.
- Database capacity.
- Broker capacity.
- Storage capacity.
- Provider quota requirements.
- Expected infrastructure cost.
- Capacity risks.
- Scaling triggers.

## 20. FinOps Integration

Capacity planning must consider both infrastructure and AI consumption.

### 20.1 Cost Dimensions

- API compute.
- Worker compute.
- Sandbox compute.
- PostgreSQL.
- Redis.
- Broker.
- Object storage.
- Network transfer.
- LLM usage.
- Embeddings.
- Vector search.
- Telemetry.
- Evaluation.

### 20.2 Cost Optimization

- Right-size worker pools.
- Scale down idle capacity.
- Optimize context size.
- Reduce unnecessary agent iterations.
- Route tasks to approved cost-effective models.
- Cache appropriate reference data.
- Archive inactive artifacts.
- Optimize retrieval.
- Separate expensive workloads.

### 20.3 Cost per Successful Execution

A key platform metric is:

\[
\text{Cost per successful execution}
=
\frac{\text{Total attributable execution cost}}
{\text{Successful executions}}
\]

This should be measured by agent, workflow, tenant, and workload category.

A lower cost must not be achieved by reducing required quality or security controls.

## 21. Initial Capacity Baseline

The following is a proposed initial planning profile, not a production capacity guarantee.

| Dimension | Initial Planning Assumption |
|---|---:|
| Active tenants | 10 |
| Active users | 100 |
| Registered agents | 50 |
| Published workflows | 25 |
| Concurrent executions | 100 |
| Average execution duration | 3 minutes |
| Agent worker pool | Independently scalable |
| Integration worker pool | Independently scalable |
| Evaluation worker pool | Independently scalable |
| Initial deployment | Modular deployment |

Validate these assumptions through load testing before selecting production infrastructure sizes.

## 22. Frontend Capacity Dashboard

The Operations and FinOps areas should provide:

### Capacity Overview

- Current workload.
- Active executions.
- Worker utilization.
- Queue depth.
- Queue age.
- Resource saturation.

### Scaling Overview

- Current replicas.
- Autoscaling activity.
- Scaling limits.
- Pending workload.
- Capacity headroom.

### Tenant Usage

- Execution consumption.
- Concurrency.
- Token usage.
- Tool calls.
- Storage.
- Quota utilization.

### Forecasting

- Historical demand.
- Expected growth.
- Resource forecast.
- Cost forecast.
- Capacity risks.

## 23. Backend Structure

Proposed module:

```text
backend/src/agent_harness/
└── capacity/
    ├── domain/
    │   ├── workload_profile.py
    │   ├── capacity_plan.py
    │   └── scaling_policy.py
    ├── metrics/
    │   └── capacity_metrics.py
    ├── planning/
    │   ├── capacity_estimator.py
    │   └── demand_forecaster.py
    ├── scheduling/
    │   └── tenant_fair_scheduler.py
    ├── quotas/
    │   └── capacity_quota_service.py
    ├── scaling/
    │   └── scaling_recommendation_service.py
    ├── optimization/
    │   └── workload_optimizer.py
    └── reporting/
        └── capacity_report_service.py
```

Infrastructure autoscaling should remain the responsibility of the deployment platform or infrastructure control plane. The capacity module provides metrics, recommendations, and policy inputs rather than directly controlling unrestricted infrastructure changes.

## 24. Scalability Requirements

| ID | Requirement | Priority |
|---|---|---|
| CAP-001 | Define workload classes. | Must |
| CAP-002 | Establish performance objectives. | Must |
| CAP-003 | Measure p50, p95, and p99 latency. | Must |
| CAP-004 | Measure concurrent executions. | Must |
| CAP-005 | Support independent API scaling. | Must |
| CAP-006 | Support independent workflow worker scaling. | Must |
| CAP-007 | Support independent agent worker scaling. | Must |
| CAP-008 | Support independent integration worker scaling. | Must |
| CAP-009 | Support independent evaluation worker scaling. | Must |
| CAP-010 | Support worker resource limits. | Must |
| CAP-011 | Measure queue depth and age. | Must |
| CAP-012 | Implement tenant-aware scheduling. | Must |
| CAP-013 | Enforce tenant concurrency quotas. | Must |
| CAP-014 | Protect shared infrastructure from noisy neighbors. | Must |
| CAP-015 | Control LLM provider concurrency. | Must |
| CAP-016 | Respect external provider rate limits. | Must |
| CAP-017 | Control connector concurrency and rate limits. | Must |
| CAP-018 | Monitor database connection capacity. | Must |
| CAP-019 | Monitor storage growth. | Must |
| CAP-020 | Support workload-specific caching. | Should |
| CAP-021 | Implement capacity monitoring and alerting. | Must |
| CAP-022 | Support autoscaling where infrastructure permits. | Should |
| CAP-023 | Support representative performance testing. | Must |
| CAP-024 | Perform capacity forecasting. | Should |
| CAP-025 | Integrate capacity management with FinOps. | Must |
| CAP-026 | Measure cost per successful execution. | Must |
| CAP-027 | Support admission control during saturation. | Must |
| CAP-028 | Prevent evaluation workloads from starving production execution. | Must |
| CAP-029 | Maintain capacity headroom for recovery. | Must |
| CAP-030 | Validate scaling changes through performance tests. | Must |

## 25. Implementation Roadmap

### Phase 1 — Baseline

- Define workload profiles.
- Establish initial performance objectives.
- Instrument execution and queue metrics.
- Measure worker resource usage.
- Establish initial capacity assumptions.

### Phase 2 — Independent Scaling

- Separate worker pools.
- Implement worker concurrency controls.
- Add tenant-aware admission control.
- Monitor provider and connector capacity.
- Establish database connection budgets.

### Phase 3 — Performance Optimization

- Optimize database queries.
- Improve caching where safe.
- Reduce unnecessary model and tool calls.
- Optimize retrieval and artifact processing.
- Introduce performance regression tests.

### Phase 4 — Autoscaling

- Define scaling signals.
- Configure scaling limits.
- Introduce queue-aware worker scaling.
- Validate scaling under stress.
- Monitor scaling cost.

### Phase 5 — Advanced Capacity Management

- Add demand forecasting.
- Introduce advanced tenant scheduling.
- Evaluate dedicated tenant capacity.
- Add automated capacity recommendations.
- Integrate capacity planning with financial forecasting.

## 26. Definition of Done

The initial scalability architecture is production-ready when:

- Workload classes are defined.
- Performance objectives are measurable.
- API and worker pools can scale independently.
- Queue metrics are available.
- Tenant concurrency limits are enforced.
- Provider and connector limits are respected.
- Database connections are controlled.
- Admission control protects saturated services.
- Performance testing represents realistic agent workloads.
- Capacity and cost metrics are correlated.
- Scaling behavior is validated.
- Operators can identify capacity bottlenecks.

## 27. Open Decisions

| Decision | Status |
|---|---|
| Initial production workload profile | To validate |
| API and worker resource sizing | Load-test dependent |
| Worker concurrency defaults | To benchmark |
| Initial broker selection | Open architecture decision |
| Autoscaling implementation | Deployment dependent |
| Database scaling strategy | Measurement dependent |
| Tenant scheduling algorithm | To evaluate |
| Dedicated tenant capacity threshold | To define |
| Performance test tooling | To select |
| Capacity forecasting method | Future decision |
| Production headroom targets | To approve |

---

**Architecture decision:** The Agent Harness will use workload-specific, independently scalable execution pools supported by tenant-aware scheduling, admission control, resource quotas, and capacity monitoring. Capacity planning will be measurement-driven and integrated with FinOps. Horizontal scaling must preserve execution durability, authorization, tenant isolation, and external side-effect safety.
