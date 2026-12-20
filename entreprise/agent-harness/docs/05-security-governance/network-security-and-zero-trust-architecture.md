# Network Security & Zero Trust Architecture

**Document ID:** DOC-32  
**Status:** Proposed  
**Category:** Security & Governance  
**Version:** 1.0

---

## 1. Purpose

This document defines the network security and Zero Trust architecture for the Agent Harness.

The platform contains multiple components that communicate across different security boundaries:

- Frontend and Control Plane.
- Control Plane and execution workers.
- Agent Runtime and LLM Gateway.
- Tool Execution Gateway and Integration Layer.
- Integration Layer and enterprise systems.
- Platform services and infrastructure dependencies.
- Platform workloads and external providers.

These communication paths introduce risks such as unauthorized access, lateral movement, data exfiltration, service impersonation, network interception, and exploitation of exposed services.

The network architecture must minimize these risks through segmentation, identity-based access, encryption, controlled connectivity, and continuous monitoring.

### Objectives

1. Establish a Zero Trust network model.
2. Define network zones and trust boundaries.
3. Restrict inbound and outbound communication.
4. Secure service-to-service communication.
5. Protect execution workers and sandbox environments.
6. Prevent unauthorized access to enterprise systems.
7. Restrict data exfiltration and malicious network activity.
8. Support private connectivity to enterprise dependencies.
9. Provide network-level observability and security monitoring.
10. Establish consistent network controls across deployment environments.

---

## 2. Zero Trust Principles

Zero Trust means that no user, service, workload, or network location is trusted automatically.

Every access request must be evaluated based on identity, authorization, resource, context, and applicable policy.

### Core principles

| Principle | Description |
|---|---|
| Verify explicitly | Authenticate and authorize every access request. |
| Least privilege | Grant only the required network and resource access. |
| Assume breach | Design for compromised services and credentials. |
| Identity-based access | Use workload identity rather than network location alone. |
| Micro-segmentation | Restrict communication between services and workloads. |
| Continuous validation | Re-evaluate access and security posture where appropriate. |
| Minimize exposure | Avoid unnecessary public endpoints and open ports. |
| Controlled egress | Restrict outbound destinations and protocols. |
| Defense in depth | Combine network, identity, application, and infrastructure controls. |

A service located inside a private network must not automatically be trusted.

---

## 3. Network Security Architecture

The platform should be divided into logical network zones.

### 3.1 Network zones

| Zone | Components | Access policy |
|---|---|---|
| Public Edge | CDN, WAF, public ingress | Restricted external access |
| Presentation | Frontend hosting and delivery | Public access only through approved edge |
| Control Plane | FastAPI, IAM, policy services | Authenticated application access |
| Execution Plane | Agent and workflow workers | Restricted service communication |
| Integration Zone | Integration API, connector workers | Controlled enterprise connectivity |
| Data Zone | PostgreSQL, Redis, broker, object storage | Private access only |
| Security Zone | Secrets Manager, KMS, audit infrastructure | Privileged, restricted access |
| Observability Zone | Telemetry collector and monitoring | Controlled telemetry ingestion and administration |
| Sandbox Zone | Code and browser execution environments | Strong isolation and restricted egress |

The exact implementation may use cloud VPCs, subnets, Kubernetes network policies, firewalls, private endpoints, or equivalent mechanisms.

### 3.2 High-level network diagram

```mermaid id="9h8k3x"
flowchart TB
    INTERNET["Internet / Enterprise Users"]

    subgraph EDGE["Public Edge Zone"]
        WAF["Web Application Firewall"]
        LB["Load Balancer / Ingress"]
        FRONT["React Frontend"]
    end

    subgraph CONTROL["Control Plane Zone"]
        API["FastAPI Platform API"]
        IAM["IAM & Authorization"]
        POLICY["Policy Engine"]
        CATALOG["Agent & Tool Registry"]
    end

    subgraph EXECUTION["Execution Plane Zone"]
        BROKER["Message Broker"]
        WORKERS["Agent Workers"]
        ORCH["Workflow Engine"]
        GATEWAY["Tool Execution Gateway"]
    end

    subgraph INTEGRATION["Integration Zone"]
        INTAPI["Integration API"]
        CONNECTORS["Connector Workers"]
        CRED["Credential Broker"]
    end

    subgraph DATA["Data Zone"]
        DB["PostgreSQL"]
        REDIS["Redis"]
        STORAGE["Object Storage"]
    end

    subgraph SECURITY["Security Zone"]
        VAULT["Secrets Manager"]
        KMS["KMS / HSM"]
        AUDIT["Security Audit"]
    end

    subgraph OBS["Observability Zone"]
        OTEL["OpenTelemetry Collector"]
        MONITOR["Monitoring & SIEM"]
    end

    subgraph SANDBOX["Sandbox Zone"]
        SANDBOX_WORKERS["Isolated Execution Environments"]
    end

    subgraph EXTERNAL["Approved External Destinations"]
        LLM["LLM Providers"]
        ENTERPRISE["Enterprise Systems"]
    end

    INTERNET --> WAF
    WAF --> LB
    LB --> FRONT
    LB --> API

    API --> IAM
    API --> POLICY
    API --> CATALOG
    API --> DB

    API --> BROKER
    BROKER --> WORKERS
    WORKERS --> ORCH
    WORKERS --> GATEWAY

    GATEWAY --> POLICY
    GATEWAY --> INTAPI
    INTAPI --> CONNECTORS
    CONNECTORS --> ENTERPRISE

    WORKERS --> LLM
    CONNECTORS --> CRED
    CRED --> VAULT
    WORKERS --> KMS

    WORKERS --> DB
    WORKERS --> REDIS
    WORKERS --> STORAGE

    WORKERS --> SANDBOX_WORKERS

    API --> OTEL
    WORKERS --> OTEL
    GATEWAY --> OTEL
    OTEL --> MONITOR

    API --> AUDIT
    GATEWAY --> AUDIT
```

The diagram shows logical connectivity, not permission to communicate freely between all components. Each path must have an explicit network and identity policy.

---

## 4. Ingress Security

Ingress refers to communication entering the platform.

### 4.1 Public ingress

Public endpoints should be limited to the minimum required services, typically:

- Frontend delivery endpoint.
- Authenticated platform API.
- Authentication callback endpoints.
- Approved webhook endpoints.

Infrastructure services such as PostgreSQL, Redis, broker management interfaces, KMS, and internal worker APIs must not be exposed publicly.

### 4.2 Edge protection

The public edge should support:

- Web Application Firewall.
- DDoS protection.
- TLS termination or approved end-to-end TLS.
- Request-size limits.
- Rate limiting.
- IP restrictions where appropriate.
- Bot and abuse protection.
- Security headers.
- Request validation.
- Centralized access logging.

### 4.3 API protection

The API must enforce:

- Authentication.
- Authorization.
- Tenant context validation.
- Request schema validation.
- Rate limiting.
- Request size limits.
- Secure session and token handling.
- CSRF protection where cookie-based authentication is used.
- CORS allowlists.
- Protection against injection and malformed requests.

A valid network connection must never substitute for application-level authorization.

### 4.4 Webhook protection

Enterprise webhooks must be validated before processing.

Controls include:

- Signature verification.
- Timestamp validation.
- Replay protection.
- Event deduplication.
- Source verification where supported.
- Request size limits.
- Asynchronous processing.
- Audit logging.

Webhook endpoints must not accept unauthenticated events merely because the request originates from a known public IP range.

---

## 5. Egress Security

Egress refers to outbound communication initiated by platform workloads.

This is particularly important for agent platforms because agents may retrieve external content, invoke tools, execute code, and communicate with multiple systems.

### 5.1 Egress policy

Outbound communication must be restricted by workload identity, purpose, destination, and protocol.

| Workload | Allowed destinations |
|---|---|
| API | Approved internal services |
| Agent Worker | LLM Gateway, approved internal services |
| LLM Gateway | Approved LLM providers |
| Integration Worker | Approved enterprise systems |
| Evaluation Worker | Approved test environments and evaluation services |
| Sandbox Worker | Explicitly approved destinations only |
| Observability Collector | Approved telemetry backends |

### 5.2 Egress controls

- Deny outbound traffic by default where practical.
- Maintain destination allowlists.
- Restrict ports and protocols.
- Use controlled outbound gateways.
- Validate DNS resolution and destination IPs.
- Block access to cloud metadata endpoints unless explicitly required and protected.
- Restrict private network access from sandbox environments.
- Inspect or log outbound requests where appropriate.
- Prevent direct agent access to unrestricted Internet destinations.

### 5.3 Agent-driven network access

Agents must not be able to define unrestricted network destinations.

For example, a browser or HTTP tool must not be allowed to access arbitrary internal addresses or cloud metadata services.

The Tool Execution Gateway and network enforcement layer must independently restrict destinations.

---

## 6. Service-to-Service Communication

All internal service communication must use authenticated and encrypted channels.

### Requirements

- Authenticate workloads using approved identities.
- Validate token issuer, audience, expiry, and scope.
- Use TLS for service communication.
- Use mTLS where appropriate.
- Apply service-specific authorization.
- Restrict service endpoints.
- Avoid shared administrative credentials.
- Monitor unexpected service communication.
- Support rapid workload identity revocation.

### 6.1 Service identity model

```text id="t3r1kz"
Platform Workload
      |
      v
Workload Identity
      |
      v
Identity Validation
      |
      v
Authorization Policy
      |
      v
Protected Service
      |
      v
Audit & Telemetry
```

### 6.2 Service authorization

A worker authorized to read execution state must not automatically be allowed to modify IAM configuration or retrieve production connector secrets.

Service permissions must be defined per operation and resource.

---

## 7. Network Segmentation

Network segmentation limits the impact of compromised workloads.

### 7.1 Segmentation requirements

- Separate public ingress from internal services.
- Separate Control Plane and Execution Plane where appropriate.
- Isolate data infrastructure.
- Restrict Integration Layer access.
- Isolate sandbox execution.
- Protect security infrastructure.
- Restrict management interfaces.
- Apply environment-level isolation.

### 7.2 Environment isolation

Development, staging, and production must be isolated.

At minimum:

- Separate workload identities.
- Separate secret scopes.
- Separate data stores or strongly isolated namespaces.
- Separate network policies.
- Separate deployment permissions.
- Separate external credentials.
- Explicitly controlled promotion between environments.

Development workloads must not have unrestricted access to production data or infrastructure.

### 7.3 Kubernetes considerations

If Kubernetes is selected:

- Apply namespace isolation.
- Use default-deny NetworkPolicies.
- Allow only explicitly required traffic.
- Restrict access to the Kubernetes API.
- Use workload identity integration.
- Restrict privileged containers.
- Disable unnecessary host networking and host mounts.
- Apply Pod Security Standards or equivalent controls.
- Restrict service account permissions.
- Use admission policies for workload validation.

NetworkPolicies must be verified against the selected CNI implementation. They should not be assumed effective merely because policy resources exist.

---

## 8. Sandbox Network Isolation

Sandbox environments require stronger network restrictions than normal application workers.

Potentially untrusted content or code may execute inside these environments.

### Requirements

- Isolate sandbox workloads from platform control services.
- Block access to internal management endpoints.
- Block access to secrets infrastructure.
- Restrict cloud metadata access.
- Restrict DNS resolution.
- Apply explicit destination allowlists.
- Limit outbound bandwidth.
- Prevent lateral movement.
- Destroy or reset execution environments after use.
- Record network security events.

### Sandbox network model

```mermaid id="0m7f9n"
flowchart TB
    WORKER["Authorized Execution Worker"]
    GATEWAY["Sandbox Gateway"]

    subgraph SANDBOX["Isolated Sandbox"]
        CODE["Untrusted Code / Browser"]
        LIMIT["Resource and Network Controls"]
    end

    PROXY["Controlled Egress Proxy"]
    ALLOW["Approved External Destinations"]

    BLOCK["Blocked Destinations"]
    INTERNAL["Internal Services / Metadata / Secrets"]

    WORKER --> GATEWAY
    GATEWAY --> CODE
    CODE --> LIMIT
    LIMIT --> PROXY
    PROXY --> ALLOW
    PROXY -.-> BLOCK
    BLOCK -.-> INTERNAL
```

A sandbox must not be granted general access to internal platform services simply because it was created by an authorized worker.

---

## 9. DNS and Network Discovery Security

DNS is part of the platform's attack surface.

### Requirements

- Use approved DNS resolvers.
- Restrict DNS access from sandbox workloads.
- Monitor unexpected domain resolution.
- Protect internal DNS infrastructure.
- Validate resolved destinations for sensitive outbound operations.
- Prevent DNS rebinding and related destination-validation bypasses.
- Restrict unauthorized DNS tunneling where feasible.
- Avoid relying exclusively on hostname validation.

For URL-based integrations, destination validation must account for DNS resolution and IP address changes between validation and connection establishment.

The platform should use a controlled egress proxy or equivalent network enforcement for high-risk outbound requests.

---

## 10. Private Connectivity to Enterprise Systems

The Integration Layer may need access to internal enterprise systems that are not publicly accessible.

Possible connectivity mechanisms include:

- Private network peering.
- Site-to-site VPN.
- Private service endpoints.
- Private link services.
- Dedicated connectivity.
- Approved enterprise API gateways.

### Requirements

- Establish explicit connectivity approval.
- Restrict accessible network ranges.
- Use workload identity and application authorization.
- Encrypt traffic.
- Avoid broad network trust.
- Monitor connection activity.
- Define ownership and operational responsibility.

Private connectivity does not automatically grant permission to access all systems within the connected network.

The Integration Layer must still enforce connector-level and operation-level authorization.

---

## 11. Network Protection for Data Infrastructure

### PostgreSQL

- Private network access only.
- TLS-enabled connections.
- Restricted database roles.
- No direct browser access.
- Restricted administrative interfaces.
- Network allowlists.
- Audited privileged access.

### Redis

- Private access only.
- Authentication and TLS.
- Restricted commands where supported.
- No public exposure.
- Tenant-aware access and key policies.

### Message Broker

- Private access only.
- Workload-specific credentials.
- TLS.
- Topic and queue-level permissions.
- Restricted management interfaces.
- Protection against unauthorized message publishing and consumption.

### Object Storage

- Private endpoints where supported.
- No public object access by default.
- Scoped workload access.
- Controlled signed URL generation.
- Encryption and audit.

### KMS and Secrets Manager

- Private connectivity where supported.
- Strict workload identity policies.
- Restricted administrative endpoints.
- Audited access.
- No direct access from agent sandboxes.

---

## 12. Network Security Monitoring

Network events must be integrated with platform observability and enterprise security monitoring.

### Events to monitor

- Unauthorized inbound connections.
- Unexpected outbound connections.
- Repeated denied connections.
- DNS anomalies.
- Port scanning.
- Unusual service-to-service communication.
- Excessive traffic.
- Suspicious sandbox activity.
- Access to restricted network ranges.
- Unexpected cross-environment communication.

### Monitoring architecture

```mermaid id="b8s4kp"
flowchart LR
    FIREWALL["Firewalls / WAF"]
    PROXY["Egress Proxy"]
    NET["Network Flow Logs"]
    K8S["Cluster Security Events"]

    COLLECTOR["Security Event Collector"]
    SIEM["Enterprise SIEM"]
    SOC["Security Operations"]
    ALERT["Incident Response"]

    FIREWALL --> COLLECTOR
    PROXY --> COLLECTOR
    NET --> COLLECTOR
    K8S --> COLLECTOR

    COLLECTOR --> SIEM
    SIEM --> SOC
    SOC --> ALERT
```

Network monitoring must be correlated with execution IDs, workload identities, tenants, and tool operations where technically possible.

---

## 13. Network Resilience and Availability

Network security must not undermine platform resilience.

### Requirements

- Use redundant ingress components where required.
- Apply health checks.
- Support controlled failover.
- Restrict retries to appropriate failure categories.
- Prevent retry storms.
- Apply connection timeouts.
- Use circuit breakers.
- Monitor network dependency availability.
- Protect against connection exhaustion.
- Support controlled service recovery.

### Failure handling

| Failure | Expected behavior |
|---|---|
| WAF unavailable | Public traffic fails safely according to edge resilience policy. |
| Internal identity service unavailable | Protected operations are denied or suspended. |
| DNS unavailable | Affected operations fail safely. |
| Egress proxy unavailable | External requests are blocked rather than bypassing controls. |
| Private enterprise connection unavailable | Integration operation fails or enters controlled retry. |
| Network policy failure | Sensitive workloads remain isolated; do not fall back to unrestricted networking. |

Security enforcement must not be bypassed to restore availability.

---

## 14. Network Threat Model

| ID | Threat | Mitigation |
|---|---|---|
| NET-THR-001 | Public exposure of internal services | Private endpoints and ingress restrictions. |
| NET-THR-002 | Lateral movement | Micro-segmentation and workload identity. |
| NET-THR-003 | Unauthorized outbound communication | Egress allowlists and controlled proxies. |
| NET-THR-004 | SSRF against internal services | URL validation and network enforcement. |
| NET-THR-005 | Cloud metadata access | Metadata endpoint restrictions. |
| NET-THR-006 | DNS rebinding | Resolution validation and controlled egress. |
| NET-THR-007 | Service impersonation | Workload identity and mTLS. |
| NET-THR-008 | Network interception | TLS and certificate validation. |
| NET-THR-009 | Sandbox escape through network access | Sandbox segmentation and egress restrictions. |
| NET-THR-010 | Cross-environment access | Environment-level segmentation. |
| NET-THR-011 | Network-based denial of service | WAF, rate limiting and resource controls. |
| NET-THR-012 | Unauthorized enterprise network access | Integration Layer and private connectivity controls. |
| NET-THR-013 | Unauthorized broker access | Network restrictions and queue-level authorization. |
| NET-THR-014 | Malicious or unexpected service communication | Network telemetry and anomaly detection. |

---

## 15. Backend and Infrastructure Organization

Suggested infrastructure structure:

```text
infrastructure/
├── network/
│   ├── ingress/
│   │   ├── waf/
│   │   ├── load-balancer/
│   │   └── api-gateway/
│   │
│   ├── segmentation/
│   │   ├── network-zones/
│   │   ├── firewall-rules/
│   │   └── network-policies/
│   │
│   ├── egress/
│   │   ├── egress-proxy/
│   │   ├── destination-allowlists/
│   │   └── dns-controls/
│   │
│   ├── private-connectivity/
│   │   ├── vpn/
│   │   └── private-endpoints/
│   │
│   └── monitoring/
│       ├── flow-logs/
│       └── network-alerts/
│
├── identity/
│   ├── workload-identity/
│   └── service-authentication/
│
└── security/
    ├── container-policies/
    ├── sandbox-isolation/
    └── admission-policies/
```

This structure is technology-neutral. Terraform, OpenTofu, cloud-native infrastructure templates, and Kubernetes manifests can be introduced according to the selected deployment environment.

---

## 16. Frontend Capabilities

The platform should expose network security information through an administrative security area.

### Network Overview

- Network zone status.
- Public endpoint inventory.
- Private connectivity status.
- Network policy overview.

### Connectivity Management

- Approved destinations.
- Egress policy status.
- Connector network requirements.
- Environment connectivity.

### Security Monitoring

- Denied network connections.
- Suspicious outbound activity.
- Sandbox network violations.
- Network security alerts.

### Infrastructure Security

- Workload communication policies.
- Service identity status.
- Firewall and network policy inventory.
- Configuration compliance.

The frontend must not expose sensitive infrastructure configuration or administrative network operations to unauthorized users.

---

## 17. Network Security Requirements

| ID | Requirement | Priority |
|---|---|---|
| NET-001 | The platform shall implement a Zero Trust network model. | Must |
| NET-002 | Network zones shall be defined for platform components. | Must |
| NET-003 | Internal infrastructure services shall not be publicly exposed. | Must |
| NET-004 | Inbound access shall pass through approved ingress controls. | Must |
| NET-005 | Service-to-service communication shall use authenticated identities. | Must |
| NET-006 | Internal communication shall be encrypted. | Must |
| NET-007 | Network access shall follow least-privilege principles. | Must |
| NET-008 | Outbound communication shall be restricted by workload and destination. | Must |
| NET-009 | Sandbox environments shall have restricted network access. | Must |
| NET-010 | Cloud metadata endpoints shall be protected against unauthorized access. | Must |
| NET-011 | Development, staging, and production shall be isolated. | Must |
| NET-012 | Enterprise integrations shall use approved network paths. | Must |
| NET-013 | DNS resolution shall be protected and monitored. | Must |
| NET-014 | Network security events shall be centrally monitored. | Must |
| NET-015 | Database and broker services shall use private network access. | Must |
| NET-016 | Network policies shall be tested and validated. | Must |
| NET-017 | Webhook requests shall be authenticated and protected against replay. | Must |
| NET-018 | Network failures shall not bypass security controls. | Must |
| NET-019 | The platform shall support private connectivity to enterprise systems. | Should |
| NET-020 | The platform shall support advanced network anomaly detection. | Should |

---

## 18. Implementation Roadmap

### Phase 1 — Secure Foundation

- Define network zones.
- Restrict public ingress.
- Protect API endpoints.
- Isolate data infrastructure.
- Establish environment separation.
- Apply baseline firewall rules.

### Phase 2 — Zero Trust Communication

- Introduce workload identity.
- Implement service-to-service authentication.
- Enforce TLS and mTLS where appropriate.
- Define service-level authorization.
- Introduce network policy testing.

### Phase 3 — Egress and Integration Security

- Implement controlled egress.
- Introduce destination allowlists.
- Protect DNS and metadata endpoints.
- Establish private enterprise connectivity.
- Integrate network monitoring.

### Phase 4 — Sandbox Isolation

- Isolate code execution environments.
- Apply restricted network policies.
- Implement controlled egress proxies.
- Validate sandbox isolation.
- Introduce security event correlation.

### Phase 5 — Enterprise Hardening

- Integrate SIEM.
- Introduce advanced network anomaly detection.
- Test network failure scenarios.
- Conduct penetration testing.
- Validate disaster recovery and failover.

---

## 19. Definition of Done

The network security capability is ready for production validation when:

- Network zones are defined.
- Public exposure is minimized.
- Internal services are not publicly accessible.
- Service-to-service identity is enforced.
- Internal communication is encrypted.
- Egress restrictions are operational.
- Sandbox workloads are isolated.
- Enterprise integrations use approved connectivity.
- Metadata and DNS protections are tested.
- Data infrastructure is privately accessible.
- Network events are monitored.
- Environment isolation is validated.
- Network security controls are tested automatically where possible.
- Incident response procedures are documented.

---

## 20. Open Decisions

1. Which cloud or infrastructure platform will host the Agent Harness?
2. Will network segmentation use separate VPCs, subnets, or Kubernetes network policies?
3. Which WAF and ingress technology will be used?
4. Will an egress proxy be mandatory?
5. Which services require mTLS?
6. How will private connectivity to enterprise systems be established?
7. Which CNI and network policy implementation will be used if Kubernetes is selected?
8. How will DNS filtering and monitoring be implemented?
9. What SIEM platform will receive network security events?
10. What network isolation level is required for sandbox workers?
11. What are the approved outbound destinations for each workload?
12. How will network policy changes be reviewed and deployed?

---

## 21. Conclusion

Network Security & Zero Trust provides the communication security foundation for the Agent Harness.

The platform must ensure that every network interaction is restricted to an explicit business and technical purpose.

Network segmentation, workload identity, ingress protection, egress control, private connectivity, and sandbox isolation must work together with application-level authorization and data protection.

**A private network is not a security boundary by itself, and an agent must never be able to use network access to bypass the platform's authorization and governance controls.**
