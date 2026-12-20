# Agent Execution Isolation & Sandboxing Architecture

**Document ID:** DOC-50  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Architecture  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the security and operational architecture for isolating agent executions and sandboxing untrusted workloads.

The platform executes agents that may:

- Analyze source code.
- Generate and modify files.
- Run automated tests.
- Execute scripts.
- Process uploaded documents.
- Interact with external systems.
- Use approved tools.
- Generate artifacts.

These activities introduce risks involving filesystem access, network access, malicious input, resource exhaustion, privilege escalation, and cross-tenant data exposure.

The platform must ensure that an agent execution cannot gain unrestricted access to the host, another execution, or enterprise infrastructure.

## 2. Architectural Principles

| Principle | Description |
|---|---|
| Defense in depth | Use multiple independent isolation controls. |
| Least privilege | Give each execution only the permissions required. |
| Default deny | Deny unapproved filesystem, network, and process access. |
| Ephemeral execution | Use disposable execution environments where practical. |
| Tenant isolation | Prevent cross-tenant access to execution resources. |
| Workload isolation | Prevent one execution from affecting another. |
| Resource governance | Enforce CPU, memory, storage, time, and cost limits. |
| Controlled connectivity | Route enterprise access through approved integration boundaries. |
| Immutable infrastructure | Avoid modifying shared worker infrastructure during execution. |
| Observable execution | Record lifecycle, resource usage, and security events. |

## 3. Isolation Domains

The platform must isolate several distinct domains.

| Domain | Isolation objective |
|---|---|
| Tenant | Prevent access across customer boundaries. |
| Workflow | Prevent unrelated workflows from sharing unauthorized state. |
| Agent execution | Prevent one invocation from affecting another. |
| Code execution | Contain potentially unsafe scripts and generated code. |
| Filesystem | Restrict access to approved files and directories. |
| Network | Restrict outbound and inbound connectivity. |
| Credentials | Prevent secrets from being exposed to agent processes. |
| Resources | Prevent CPU, memory, storage, and process exhaustion. |
| Runtime infrastructure | Protect host and cluster resources. |

Not every agent requires a dedicated sandbox.

For example, a document analysis agent that only uses approved APIs may not need the same isolation profile as a Developer Agent executing generated code.

Isolation profiles must be selected according to workload risk.

## 4. High-Level Architecture

```mermaid
flowchart TB
    subgraph CP["Control Plane"]
        API[Platform API]
        IAM[Identity and Access]
        POL[Policy Engine]
        CAT[Agent Catalog]
        SCH[Execution Scheduler]
    end

    subgraph DP["Execution Data Plane"]
        Q[Message Broker]
        W[Worker Pool]
        RM[Sandbox Manager]
        EG[Execution Gateway]
    end

    subgraph ISO["Isolated Execution Environments"]
        S1[Sandbox - Execution A]
        S2[Sandbox - Execution B]
        S3[Sandbox - Execution C]
    end

    subgraph SHARED["Controlled Shared Services"]
        DB[(PostgreSQL)]
        OS[(Object Storage)]
        LLM[LLM Gateway]
        TEG[Tool Execution Gateway]
        INT[Enterprise Integration Layer]
        OBS[Telemetry and Audit]
        SEC[Secrets Manager]
    end

    API --> SCH
    SCH --> POL
    SCH --> Q
    Q --> W
    W --> RM
    RM --> S1
    RM --> S2
    RM --> S3

    S1 --> EG
    S2 --> EG
    S3 --> EG

    EG --> LLM
    EG --> TEG
    TEG --> INT

    W --> DB
    W --> OS
    W --> OBS
    RM --> OBS
    SEC --> EG
```

The Sandbox Manager is responsible for creating and managing isolated execution environments.

The Execution Gateway provides controlled access to platform services.

Sandboxes must not receive unrestricted access to shared infrastructure.

## 5. Execution Types and Isolation Profiles

The platform should support different isolation profiles.

| Profile | Workload | Isolation level |
|---|---|---|
| Standard | Structured reasoning and approved API tools | Worker process and service isolation |
| Restricted | Document processing and controlled data transformation | Restricted container or equivalent |
| Code Execution | Generated code, tests, scripts | Dedicated ephemeral sandbox |
| High Risk | Untrusted or potentially hostile workloads | Stronger isolation runtime |
| Dedicated | Customer-specific workloads | Dedicated worker pool or environment |

The selected profile must be determined by platform policy and workload classification.

Agent definitions may declare their execution requirements, but cannot grant themselves a less restrictive profile.

### 5.1 Standard Execution

Suitable for agents that:

- Use approved LLM Gateway access.
- Request approved tools through the Tool Execution Gateway.
- Do not execute arbitrary code.
- Do not require unrestricted filesystem access.

### 5.2 Restricted Execution

Suitable for:

- Document conversion.
- Data transformation.
- File inspection.
- Controlled parsing.
- Limited processing of untrusted content.

### 5.3 Code Execution Sandbox

Suitable for:

- Running unit tests.
- Building software.
- Executing generated scripts.
- Validating code changes.
- Running static analysis.

This profile requires stronger isolation because generated code may be unsafe.

### 5.4 High-Risk Execution

Suitable for workloads involving:

- Untrusted executable content.
- Unknown binaries.
- Potentially hostile archives or files.
- Security testing in authorized environments.

Use a stronger isolation mechanism such as a microVM or a hardened sandbox runtime where justified by the threat model.

### 5.5 Dedicated Execution

Suitable for customers requiring:

- Dedicated worker pools.
- Dedicated network boundaries.
- Dedicated storage.
- Customer-controlled deployment.
- Stronger isolation and compliance controls.

## 6. Sandbox Lifecycle

A sandbox must have a controlled lifecycle.

```mermaid
stateDiagram-v2
    [*] --> REQUESTED
    REQUESTED --> VALIDATING
    VALIDATING --> REJECTED
    VALIDATING --> PROVISIONING
    PROVISIONING --> READY
    PROVISIONING --> FAILED
    READY --> RUNNING
    RUNNING --> COMPLETING
    RUNNING --> TERMINATING
    COMPLETING --> CLEANUP
    TERMINATING --> CLEANUP
    FAILED --> CLEANUP
    CLEANUP --> DESTROYED
    DESTROYED --> [*]
```

Lifecycle responsibilities:

1. Receive execution request.
2. Resolve the required isolation profile.
3. Validate authorization and resource quotas.
4. Allocate the execution environment.
5. Apply security configuration.
6. Mount approved input artifacts.
7. Execute the workload.
8. Collect outputs and telemetry.
9. Remove temporary resources.
10. Confirm cleanup.

The platform must not consider cleanup successful merely because the sandbox process exited.

It must also verify that temporary storage, credentials, and associated resources have been removed or invalidated.

## 7. Isolation Technology Strategy

The platform should separate the logical sandbox contract from the selected isolation technology.

Potential technologies include:

| Technology | Characteristics | Potential use |
|---|---|---|
| Containers | Efficient, widely supported | Standard and restricted execution |
| Hardened container runtimes | Additional isolation boundaries | Higher-risk workloads |
| gVisor | Additional kernel isolation layer | Untrusted code workloads |
| Firecracker microVMs | Stronger VM-style isolation | High-risk execution |
| Kata Containers | VM-backed container isolation | Stronger workload separation |
| Kubernetes sandboxing | Scheduling and workload management | Distributed execution platform |

These technologies are not interchangeable. Their security properties, operational complexity, performance, and compatibility must be evaluated.

### Recommended initial direction

- Use containers for trusted application services and ordinary worker processes.
- Use an isolated sandbox runtime for arbitrary code execution.
- Evaluate microVM isolation for high-risk workloads.
- Keep the Sandbox Manager independent of the underlying runtime.

Do not assume that a standard container alone provides sufficient isolation for hostile code.

## 8. Filesystem Isolation

Sandbox filesystems must be restricted.

Requirements:

- Read-only base image.
- Dedicated ephemeral workspace.
- No host filesystem mounts.
- No unrestricted root filesystem access.
- No access to Docker or container runtime sockets.
- No access to Kubernetes service account tokens unless explicitly required.
- No access to unrelated execution directories.
- Restricted temporary storage.
- Controlled artifact import and export.

Example:

```text
/sandbox/
├── input/
│   └── approved-inputs/
├── workspace/
│   └── execution-files/
├── output/
│   └── generated-artifacts/
└── tmp/
    └── temporary-files/
```

The layout is illustrative.

The platform should mount only the directories required by the workload.

Output artifacts must be transferred through a controlled artifact service.

## 9. Network Isolation

Network access is one of the most important sandbox security controls.

Default policy:

**Sandbox workloads have no unrestricted outbound or inbound network access.**

Required controls:

- Default-deny network policies.
- Restricted DNS resolution.
- Controlled outbound proxy or egress gateway.
- Domain and destination allowlists where applicable.
- Private network segmentation.
- No direct database access.
- No direct enterprise connector access.
- No unrestricted cloud metadata access.
- No arbitrary inbound connections.
- Protection against SSRF and DNS rebinding.
- Network activity logging where appropriate.

### 9.1 Controlled Service Access

A sandbox requiring platform capabilities should communicate through approved gateways.

Examples:

- LLM Gateway for model access.
- Tool Execution Gateway for tool requests.
- Artifact Service for files.
- Approved package proxy for dependency downloads.

The sandbox should not receive direct credentials for enterprise systems.

### 9.2 Dependency Downloads

Software development workloads may need package downloads.

Use:

- Approved package registries.
- Dependency proxies.
- Repository allowlists.
- Integrity verification.
- Dependency scanning.
- Time and bandwidth limits.

Do not enable unrestricted internet access merely to make builds easier.

## 10. Process and Privilege Isolation

Execution environments must run with minimal privileges.

Required controls:

- Non-root execution.
- Drop unnecessary Linux capabilities.
- Read-only root filesystem where possible.
- Seccomp restrictions.
- AppArmor or SELinux policies where supported.
- Process count limits.
- Restricted system calls.
- No privileged containers.
- No host PID namespace.
- No host network namespace.
- No host IPC namespace.
- No access to host devices.

The platform must prevent workloads from accessing host-level administrative interfaces.

## 11. Resource Isolation and Limits

Every sandbox must have resource limits.

| Resource | Example limit |
|---|---:|
| CPU | 2 vCPU |
| Memory | 4 GB |
| Ephemeral storage | 5 GB |
| Maximum execution duration | 15 minutes |
| Process count | 100 |
| Open file descriptors | Policy-controlled |
| Network bandwidth | Policy-controlled |
| Output artifact size | 500 MB |

These values are illustrative and must be calibrated through load testing and workload classification.

Enforcement must be performed by the execution infrastructure, not by agent instructions.

The platform should support:

- CPU quotas.
- Memory limits.
- Disk quotas.
- Process limits.
- File descriptor limits.
- Network limits.
- Execution timeouts.
- Aggregate tenant quotas.
- Concurrent sandbox limits.

Resource exhaustion should trigger controlled termination and an auditable execution result.

## 12. Secrets and Credential Isolation

Sandboxes must not receive unrestricted platform or enterprise credentials.

Required controls:

- No credentials baked into container images.
- No secrets committed to repositories.
- No long-lived credentials in environment variables where avoidable.
- No shared credentials between unrelated executions.
- No access to the host secrets manager.
- No direct access to cloud instance metadata credentials.
- Short-lived, scoped credentials only when explicitly required.

The preferred design is:

1. Sandbox requests an approved operation.
2. Tool Execution Gateway validates authorization.
3. Credential Broker obtains the required credential.
4. Integration Layer performs the operation.
5. The sandbox receives only the authorized result.

This reduces the risk of credential extraction from generated code.

If a sandbox must access a credential directly for a specific use case, it requires a separate security review, explicit scope, short expiration, and an appropriate isolation profile.

## 13. Data Isolation

Every sandbox must be associated with a trusted execution context.

Required controls:

- Tenant-aware workspace allocation.
- Unique execution identifiers.
- Separate temporary storage.
- No shared writable workspaces across tenants.
- Explicit artifact permissions.
- Controlled input and output transfer.
- Encryption at rest and in transit.
- Data classification checks.
- Retention and cleanup enforcement.

Cache reuse must be restricted to compatible tenant and authorization scopes.

A shared cache must never expose another tenant's data through a predictable key or artifact reference.

## 14. Container Image Security

Execution images must be controlled and versioned.

Requirements:

- Approved base images.
- Minimal package footprint.
- Image vulnerability scanning.
- Software bill of materials (SBOM).
- Image signing and provenance verification.
- Pinned dependency versions.
- Controlled image publishing.
- Regular patching.
- Image admission policies.
- No arbitrary image pull from public registries.

Agent definitions must reference approved execution profiles or images through trusted configuration.

They must not provide arbitrary container image URLs or privileged runtime options.

## 15. Sandbox Manager

The Sandbox Manager is responsible for:

- Resolving execution profiles.
- Selecting the isolation runtime.
- Allocating sandbox resources.
- Applying security policies.
- Mounting approved artifacts.
- Managing lifecycle.
- Enforcing timeouts.
- Collecting execution results.
- Destroying temporary environments.
- Reporting sandbox status.

Recommended interface:

```python
class SandboxManager:
    async def create(
        self,
        request: SandboxCreateRequest,
    ) -> SandboxHandle:
        ...

    async def execute(
        self,
        sandbox: SandboxHandle,
        command: ExecutionCommand,
    ) -> ExecutionResult:
        ...

    async def terminate(
        self,
        sandbox: SandboxHandle,
    ) -> None:
        ...

    async def cleanup(
        self,
        sandbox: SandboxHandle,
    ) -> CleanupResult:
        ...
```

This is a logical contract, not a commitment to expose arbitrary command execution through a public API.

The implementation must use a controlled execution adapter.

## 16. Execution Isolation Sequence

```mermaid
sequenceDiagram
    participant W as Workflow Engine
    participant S as Scheduler
    participant P as Policy Engine
    participant M as Sandbox Manager
    participant R as Isolation Runtime
    participant A as Artifact Service
    participant E as Execution Workload
    participant O as Observability

    W->>S: Request execution
    S->>P: Validate profile and quotas
    P-->>S: Authorized configuration
    S->>M: Create sandbox
    M->>R: Provision isolated environment
    R-->>M: Sandbox ready
    M->>A: Mount approved inputs
    A-->>M: Input references
    M->>E: Start workload
    E->>E: Execute within limits
    E-->>M: Execution result
    M->>A: Store approved outputs
    M->>R: Terminate sandbox
    R-->>M: Cleanup status
    M->>O: Report lifecycle and resource metrics
    M-->>W: Execution result and artifact references
```

## 17. Execution Failure and Cleanup

The platform must handle:

- Sandbox provisioning failure.
- Runtime failure.
- Worker termination.
- Memory exhaustion.
- CPU timeout.
- Disk exhaustion.
- Network policy violation.
- Malicious process behavior.
- Credential access attempt.
- Cleanup failure.

If cleanup fails:

1. Mark the sandbox as requiring cleanup.
2. Revoke temporary credentials.
3. Isolate the associated runtime resource.
4. Trigger cleanup retry or infrastructure remediation.
5. Raise a security or operational alert according to severity.
6. Prevent reuse of contaminated resources.

A failed cleanup must never be silently treated as a successful execution.

## 18. Multi-Tenant Isolation Strategy

The platform should support multiple isolation levels.

| Model | Description | Use case |
|---|---|---|
| Shared workers | Shared worker infrastructure with isolated execution resources | Low-risk workloads |
| Dedicated worker pools | Tenant-specific worker pools | Higher isolation requirements |
| Dedicated namespaces | Tenant-separated scheduling and network policies | Enterprise deployments |
| Dedicated clusters | Separate cluster and infrastructure | Strict isolation requirements |
| Customer-hosted execution | Execution infrastructure in customer environment | Customer-controlled environments |

Logical tenant separation must be enforced even when physical infrastructure is shared.

Physical separation is an additional control, not a substitute for authorization and data isolation.

## 19. Kubernetes Deployment Considerations

When Kubernetes is used:

- Apply namespace isolation.
- Use NetworkPolicies with default-deny behavior.
- Enforce Pod Security Standards.
- Avoid privileged containers.
- Disable unnecessary service account token mounting.
- Apply resource requests and limits.
- Restrict hostPath volumes.
- Use admission policies.
- Restrict image registries.
- Use workload identity rather than static credentials.
- Separate control-plane and sandbox worker node pools where justified.
- Use node taints and tolerations for specialized workloads.

For stronger isolation, evaluate sandboxed runtimes through the Kubernetes RuntimeClass mechanism.

Kubernetes itself is not a complete sandbox security boundary.

## 20. Observability and Security Monitoring

The platform must record:

- Sandbox creation and termination.
- Execution profile.
- Image and runtime versions.
- Resource consumption.
- Network policy violations.
- Process and system call violations where available.
- Filesystem access violations.
- Timeout events.
- Credential access attempts.
- Cleanup failures.
- Tenant and execution references.

Metrics should include:

- Sandbox provisioning latency.
- Execution duration.
- CPU and memory consumption.
- Sandbox failure rate.
- Cleanup success rate.
- Resource utilization.
- Policy violation count.
- Cost per sandbox execution.

Logs and telemetry must not contain credentials or unnecessary sensitive content.

The frontend should provide a Sandbox Execution Inspector with lifecycle, resource usage, status, and security events.

## 21. Frontend Responsibilities

The Administration and Monitoring modules should support:

### Execution Profiles
- View available isolation profiles.
- Configure approved resource limits.
- Inspect runtime compatibility.
- Review security restrictions.

### Sandbox Monitoring
- View active sandboxes.
- Inspect execution status.
- View resource usage.
- Review failure events.
- Identify cleanup failures.

### Security Monitoring
- Inspect network policy violations.
- Review suspicious process activity.
- Inspect blocked filesystem access.
- Review credential access attempts.

### Tenant Isolation
- View tenant isolation configuration.
- Inspect dedicated worker assignments.
- Review resource quotas.

Only authorized administrators should modify execution profiles or security policies.

## 22. APIs

Suggested administrative and operational endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/execution-profiles` | List approved profiles. |
| `GET` | `/api/v1/execution-profiles/{id}` | Inspect profile. |
| `GET` | `/api/v1/sandboxes` | List authorized sandboxes. |
| `GET` | `/api/v1/sandboxes/{id}` | Inspect sandbox. |
| `POST` | `/api/v1/sandboxes/{id}/terminate` | Request termination. |
| `GET` | `/api/v1/sandboxes/{id}/events` | Inspect sandbox events. |
| `GET` | `/api/v1/executions/{id}/resources` | Retrieve resource usage. |

These APIs must not expose arbitrary host commands, container runtime sockets, or unrestricted sandbox creation to ordinary users or agents.

## 23. Persistence Model

Suggested entities:

| Entity | Purpose |
|---|---|
| `execution_profiles` | Approved isolation profiles. |
| `sandbox_instances` | Sandbox lifecycle metadata. |
| `sandbox_allocations` | Resource allocations. |
| `sandbox_events` | Lifecycle and security events. |
| `sandbox_resource_metrics` | Resource usage. |
| `sandbox_policy_assignments` | Applied security policy references. |
| `sandbox_artifacts` | Input and output artifact references. |
| `sandbox_cleanup_records` | Cleanup and remediation status. |

Do not store transient sandbox files in PostgreSQL.

## 24. Backend Module Structure

```text
backend/src/agent_harness/
├── execution_isolation/
│   ├── domain/
│   │   ├── sandbox.py
│   │   ├── execution_profile.py
│   │   ├── resource_limits.py
│   │   └── sandbox_status.py
│   ├── manager/
│   │   ├── sandbox_manager.py
│   │   └── lifecycle_manager.py
│   ├── runtimes/
│   │   ├── sandbox_runtime.py
│   │   ├── container_runtime.py
│   │   └── microvm_runtime.py
│   ├── security/
│   │   ├── filesystem_policy.py
│   │   ├── network_policy.py
│   │   ├── process_policy.py
│   │   └── credential_policy.py
│   ├── resources/
│   │   ├── resource_allocator.py
│   │   └── quota_enforcer.py
│   ├── cleanup/
│   │   └── cleanup_manager.py
│   ├── observability/
│   └── persistence/
```

The runtime adapters should implement a common interface so the platform can support different isolation technologies without changing the Agent Runtime contract.

## 25. Testing Strategy

| Test category | Validation |
|---|---|
| Filesystem isolation | Sandbox cannot access host or unrelated execution files. |
| Network isolation | Unapproved outbound and inbound connections blocked. |
| Process isolation | Host processes and administrative interfaces inaccessible. |
| Privilege tests | Workloads cannot escalate privileges. |
| Tenant isolation | Cross-tenant resource access rejected. |
| Resource limits | CPU, memory, storage, and process quotas enforced. |
| Secret isolation | Sandbox cannot access unrelated credentials. |
| Image security | Unapproved or vulnerable images rejected according to policy. |
| Runtime tests | Sandbox lifecycle works across supported runtimes. |
| Cleanup tests | Temporary resources are removed after completion and failure. |
| Resilience tests | Worker crash and runtime failure handled safely. |
| Adversarial tests | Malicious workloads remain contained. |
| Artifact tests | Unauthorized artifact access rejected. |
| Monitoring tests | Security events and resource metrics recorded. |

Isolation testing should include independent security assessment and penetration testing before production deployment.

## 26. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| ISO-001 | Support multiple execution isolation profiles. | Must |
| ISO-002 | Resolve isolation profiles through trusted platform policy. | Must |
| ISO-003 | Support ephemeral execution environments. | Must |
| ISO-004 | Isolate execution filesystems. | Must |
| ISO-005 | Restrict network access by default. | Must |
| ISO-006 | Prevent unrestricted host access. | Must |
| ISO-007 | Enforce CPU and memory limits. | Must |
| ISO-008 | Enforce storage and process limits. | Must |
| ISO-009 | Enforce execution timeouts. | Must |
| ISO-010 | Restrict process privileges. | Must |
| ISO-011 | Prevent direct access to host secrets. | Must |
| ISO-012 | Support controlled artifact transfer. | Must |
| ISO-013 | Enforce tenant isolation. | Must |
| ISO-014 | Support approved execution images. | Must |
| ISO-015 | Record sandbox lifecycle events. | Must |
| ISO-016 | Support reliable cleanup and remediation. | Must |
| ISO-017 | Support resource usage monitoring. | Must |
| ISO-018 | Support stronger isolation runtimes for high-risk workloads. | Should |
| ISO-019 | Support dedicated tenant worker pools. | Should |
| ISO-020 | Support sandbox security event monitoring. | Must |
| ISO-021 | Support execution profile administration. | Should |
| ISO-022 | Support automated isolation testing. | Must |
| ISO-023 | Support execution cost attribution. | Must |

## 27. Implementation Roadmap

### Phase 1 — Execution Isolation Foundation
- Define isolation profiles.
- Define Sandbox Manager contract.
- Implement sandbox lifecycle management.
- Implement resource limits.
- Implement basic filesystem isolation.
- Add lifecycle monitoring.

### Phase 2 — Secure Code Execution
- Introduce isolated code execution runtime.
- Implement restricted filesystem access.
- Implement network restrictions.
- Enforce non-root execution.
- Add process and system call restrictions.
- Implement artifact transfer.

### Phase 3 — Advanced Isolation
- Evaluate gVisor or equivalent.
- Evaluate microVM runtime.
- Add dedicated worker pools.
- Implement stronger tenant isolation options.

### Phase 4 — Governance and Operations
- Add security event monitoring.
- Add cleanup remediation.
- Add image governance.
- Integrate FinOps resource attribution.
- Implement automated adversarial tests.

### Phase 5 — Frontend
- Execution profile administration.
- Sandbox monitoring.
- Resource utilization dashboards.
- Security event inspection.
- Tenant isolation management.

## 28. Definition of Done

The architecture is implemented when:

- Every execution uses an approved isolation profile.
- Untrusted code executes in a controlled sandbox.
- Filesystem access is restricted.
- Network access is denied by default.
- Host-level interfaces are inaccessible.
- Resource limits are enforced by infrastructure.
- Credentials are isolated from untrusted workloads.
- Tenant boundaries are tested.
- Artifacts move through controlled services.
- Sandboxes are cleaned up after success and failure.
- Security and resource events are observable.
- Isolation failures are detected and handled.

## 29. Open Architecture Decisions

| Decision | Status |
|---|---|
| Initial sandbox runtime | To evaluate |
| Container runtime | To decide |
| gVisor versus microVM | To evaluate |
| Kubernetes deployment model | To validate |
| Package download proxy | To design |
| Network egress architecture | To design |
| Dedicated tenant infrastructure | To define |
| Sandbox cleanup retry strategy | To define |
| Image signing technology | To evaluate |
| High-risk workload classification | To define |

## 30. Related Documents

- Security Architecture.
- Threat Model.
- Network Security and Zero Trust Architecture.
- Secrets Management and Key Management Architecture.
- Agent Runtime Architecture.
- Tool Execution Gateway Architecture.
- Enterprise Integration Layer Architecture.
- Agent Definition and Configuration Architecture.
- Agent Context and Memory Architecture.
- Database Architecture and Persistence Strategy.
- Business Continuity and Disaster Recovery Architecture.
- Observability and Explainability Architecture.
- Cost Management and FinOps Architecture.

---

**Architecture decision:** Agent executions must run under approved isolation profiles. Untrusted code must execute in disposable, restricted environments with independently enforced filesystem, network, process, credential, and resource boundaries. The Sandbox Manager abstracts the underlying isolation technology and provides a consistent contract to the Agent Harness.
