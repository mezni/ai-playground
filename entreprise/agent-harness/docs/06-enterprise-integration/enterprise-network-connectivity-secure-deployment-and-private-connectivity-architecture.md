# INT-005 — Enterprise Network Connectivity, Secure Deployment & Private Connectivity Architecture

**Document ID:** INT-005  
**Domain:** Enterprise Integration Layer  
**Status:** Proposed — Engineering Baseline  
**Version:** 1.0  
**Audience:** Enterprise architects, network architects, security engineers, infrastructure engineers, platform engineers, integration engineers  
**Parent documents:**
- INT-001 — Client Integration Readiness & Onboarding Framework
- INT-002 — Enterprise Integration Layer Architecture & Connector Framework Specification
- INT-003 — Connector Development Standards & Reference Implementation Specification
- INT-004 — Enterprise Identity Federation, Credential Brokerage & Secrets Management Specification

---

## 1. Purpose

This document defines the network connectivity and deployment architecture required to integrate Agent Harness with enterprise environments securely.

Agent Harness may need to access systems distributed across:

- Public cloud environments.
- Private cloud networks.
- Corporate data centers.
- On-premises infrastructure.
- SaaS platforms.
- Private APIs.
- Databases and data platforms.
- Internal messaging and event platforms.

These systems often have different network boundaries, security requirements, connectivity mechanisms, and operational ownership.

The objective is to establish a consistent architecture for secure communication between Agent Harness and client enterprise systems without creating unrestricted network access or weakening the client's existing security controls.

The architecture must support:

- Cloud-native deployment.
- Customer-hosted deployment.
- Hybrid deployment.
- On-premises deployment.
- Private connectivity.
- Controlled internet egress.
- Network segmentation.
- Secure DNS and service discovery.
- TLS and mutual TLS.
- Network policy enforcement.
- Resilient and observable connectivity.

## 2. Scope

### 2.1 In scope

- Network architecture and trust boundaries.
- Deployment models.
- Control Plane and Data Plane network separation.
- Private connectivity patterns.
- Inbound and outbound traffic controls.
- DNS and service discovery.
- Firewall and security group requirements.
- TLS and mutual TLS.
- Network proxies.
- Connector network isolation.
- Secure access to enterprise systems.
- Network resilience and high availability.
- Data residency considerations.
- Connectivity monitoring and testing.
- Client onboarding requirements.

### 2.2 Out of scope

- Detailed cloud-provider infrastructure provisioning.
- Complete Kubernetes cluster design.
- Enterprise firewall product configuration.
- Client network redesign.
- Detailed disaster recovery architecture.
- Application-level authentication and authorization.

These subjects are covered by the relevant infrastructure, security, IAM, and operations specifications.

## 3. Network security principles

| Principle | Required behavior |
|---|---|
| Zero Trust | Never trust a connection based only on network location. |
| Default deny | Deny network communication unless explicitly approved. |
| Least privilege | Restrict traffic by source, destination, protocol, port, and purpose. |
| Segmentation | Separate platform services, execution workers, and integration boundaries. |
| Controlled egress | External access must pass through approved egress controls. |
| Private connectivity | Prefer private paths for sensitive enterprise resources where practical. |
| No direct agent connectivity | Agents must not establish arbitrary connections to enterprise systems. |
| Identity-aware access | Network access complements workload identity and application authorization. |
| Encryption in transit | Protect sensitive communications using approved TLS configurations. |
| Tenant isolation | Prevent cross-tenant network access and resource discovery. |
| Observability | Network activity must be monitored and attributable. |
| Resilience | Network failures must not compromise execution durability or security. |

**Core rule:** Network connectivity enables communication; it does not grant business authorization. Every protected operation must still pass through the platform's identity, policy, and connector execution controls.

## 4. Network architecture overview

### 4.1 Logical architecture

```mermaid
flowchart TB
    U[Users and Administrators]
    EXT[Approved External SaaS Providers]

    subgraph PLATFORM[Agent Harness Platform Network]
        subgraph CP[Control Plane Subnet]
            GW[API Gateway]
            IAM[Identity and Access]
            POL[Policy Engine]
            REG[Connector Registry]
        end

        subgraph DP[Data Plane Subnet]
            Q[Message Broker]
            AW[Agent Workers]
            IW[Integration Workers]
            TG[Tool Execution Gateway]
        end

        subgraph DATA[Data Services Subnet]
            DB[(PostgreSQL)]
            REDIS[(Redis)]
            OBJ[(Object Storage)]
        end

        subgraph SEC[Security Services]
            VAULT[Secrets Manager]
            EGRESS[Controlled Egress Gateway]
            DNS[Private DNS Resolver]
            OTEL[Observability]
        end
    end

    subgraph CLIENT[Client Enterprise Network]
        API[Internal APIs]
        DB2[(Enterprise Databases)]
        APP[Business Applications]
        EVENT[Event Platform]
    end

    U --> GW
    GW --> IAM
    GW --> POL
    GW --> REG

    GW --> Q
    Q --> AW
    AW --> TG
    TG --> IW

    IW --> VAULT
    IW --> EGRESS
    EGRESS --> EXT

    IW --> DNS
    DNS --> API
    IW --> API
    IW --> DB2
    IW --> APP
    IW --> EVENT

    AW --> DB
    AW --> REDIS
    AW --> OBJ

    CP --> OTEL
    DP --> OTEL
    DATA --> OTEL
```

The diagram represents logical boundaries. Physical network topology will depend on the selected deployment model.

### 4.2 Main network zones

| Zone | Purpose | Typical components |
|---|---|---|
| Edge Zone | Controlled user and API entry | Load balancer, WAF, API gateway |
| Control Plane | Platform management and policy | FastAPI services, IAM, registry |
| Execution Zone | Agent and workflow execution | Agent workers, workflow workers |
| Integration Zone | External system connectivity | Tool Gateway, connector workers |
| Data Zone | Durable and transient storage | PostgreSQL, Redis, object storage |
| Security Zone | Security infrastructure | Secrets manager, policy services, egress gateway |
| Observability Zone | Monitoring and investigation | OpenTelemetry Collector, telemetry backends |
| Client Network Zone | Customer-owned systems | APIs, databases, SaaS private endpoints |

The Integration Zone must have a deliberately controlled network profile. It must not inherit unrestricted access from the Agent Execution Zone.

## 5. Deployment models

Agent Harness must support different deployment models without changing its core security contracts.

### 5.1 Model A — Shared SaaS deployment

Agent Harness operates in a provider-managed cloud environment.

<badge color="success">Recommended for standard SaaS onboarding</badge>

```mermaid
flowchart TB
    U[Client Users] --> WAF[WAF and API Gateway]

    subgraph SAAS[Provider Cloud]
        CP[Control Plane]
        DP[Execution Workers]
        IW[Integration Workers]
        SEC[Security Services]
        DATA[(Platform Data Services)]
    end

    WAF --> CP
    CP --> DP
    DP --> IW
    IW --> SEC
    CP --> DATA
    DP --> DATA

    IW -->|Approved HTTPS| SAASAPI[Public SaaS APIs]
    IW -->|Private Connection| PRIVATE[Client Private Network]
```

Characteristics:

- Provider manages infrastructure.
- Platform services are centrally operated.
- Customer data is logically isolated by tenant.
- Enterprise access uses approved API or private connectivity.
- Network policies and identity controls are centrally managed.

Requirements:

- Strong tenant isolation.
- Dedicated connector identity bindings.
- Per-tenant authorization and quotas.
- Approved egress destinations.
- Customer-specific private connectivity where required.
- Explicit data residency configuration.
- No implicit access between tenant network contexts.

### 5.2 Model B — Customer-hosted deployment

Agent Harness runs within the client's cloud account or private infrastructure.

```mermaid
flowchart TB
    U[Client Users] --> EDGE[Client Edge and WAF]

    subgraph CUSTOMER[Customer Cloud Account]
        CP[Agent Harness Control Plane]
        DP[Execution Workers]
        IW[Integration Workers]
        DB[(Customer Database)]
        VAULT[Customer Secrets Manager]
        NET[Customer Network Controls]
    end

    EDGE --> CP
    CP --> DP
    DP --> IW
    IW --> VAULT
    IW --> NET
    CP --> DB
    DP --> DB

    NET --> SYSTEMS[Enterprise Systems]
```

Characteristics:

- Client controls infrastructure and network boundaries.
- Client manages cloud accounts and infrastructure identity.
- Data may remain within the client's environment.
- Enterprise integrations can use existing private networks.
- Deployment and upgrades require agreed operational ownership.

This model is suitable when clients require strong infrastructure control or have strict data residency and network restrictions.

### 5.3 Model C — Hybrid deployment

The Control Plane operates in a provider-managed environment while integration workers execute inside the client's network.

<badge color="info">Useful for restricted enterprise networks</badge>

```mermaid
flowchart TB
    subgraph PROVIDER[Agent Harness Provider Environment]
        CP[Control Plane]
        Q[Execution Queue]
        OBS[Central Observability]
    end

    subgraph CLIENT[Client Network]
        AGENT[Execution Worker]
        INT[Integration Worker]
        SEC[Client Secrets Manager]
        SYS[Enterprise Systems]
    end

    CP --> Q
    Q <-->|Authenticated Secure Channel| AGENT
    AGENT --> INT
    INT --> SEC
    INT --> SYS
    AGENT --> OBS
```

Characteristics:

- Platform control and management may remain centralized.
- Sensitive integration operations execute within the client network.
- Client credentials can remain under client control.
- The client can restrict outbound connectivity from its environment.
- Operational responsibility is shared.

Requirements:

- Authenticated worker registration.
- Secure communication between platform and customer workers.
- Tenant and environment binding.
- Workload identity validation.
- Signed or authenticated job delivery.
- Worker isolation.
- Revocation and remote disablement.
- Clear data-flow and telemetry agreements.

A hybrid worker must not become an unrestricted remote execution agent.

### 5.4 Model D — Fully on-premises deployment

All platform components run within the client's data center or private infrastructure.

Characteristics:

- Client owns infrastructure, networking, and security operations.
- External model providers may be unavailable or require approved private connectivity.
- Enterprise services can be accessed through internal network routes.
- Software updates and container images require controlled distribution.
- Operational monitoring may be entirely customer-managed.

Requirements:

- Offline or restricted installation support where required.
- Private package and container registries.
- Internal DNS and certificate infrastructure.
- Customer-managed secrets.
- Defined backup and recovery.
- Controlled outbound access.
- Documented software supply-chain verification.

### 5.5 Deployment model comparison

| Dimension | Shared SaaS | Customer-hosted | Hybrid | On-premises |
|---|---|---|---|---|
| Infrastructure ownership | Provider | Client | Shared | Client |
| Enterprise network access | Private link or approved egress | Native private network | Client-side workers | Native internal network |
| Data location control | Provider-defined options | Client | Split by workload | Client |
| Operational responsibility | Provider | Client or shared | Shared | Client |
| Client connectivity effort | Medium to high | Low to medium | High | Medium to high |
| Customization | Controlled | High | High | High |
| Typical use | Standard SaaS | Enterprise-controlled cloud | Restricted integration | Highly restricted environments |

The deployment model must be selected during client onboarding, based on data classification, security requirements, connectivity, operational ownership, and commercial constraints.

## 6. Control Plane and Data Plane separation

### 6.1 Control Plane

The Control Plane handles:

- User-facing APIs.
- Identity and authentication.
- Agent and workflow registration.
- Connector configuration.
- Policy management.
- Tenant administration.
- Execution submission.
- Execution status and control.

It should not directly execute arbitrary enterprise integration operations.

### 6.2 Data Plane

The Data Plane handles:

- Agent execution.
- Workflow execution.
- Tool invocation.
- Connector execution.
- External system communication.
- Execution event production.

The Data Plane should be independently scalable and isolated from public ingress wherever possible.

### 6.3 Network rules

- Public inbound access terminates at approved edge components.
- Internal services communicate through authenticated service channels.
- Integration workers use explicit egress policies.
- Agent workers cannot access enterprise networks directly.
- Database access is limited to approved service identities and network sources.
- Secrets infrastructure is accessible only to authorized workloads.
- Observability endpoints are not publicly exposed.
- Management interfaces are restricted to authorized administrative networks.

## 7. Private connectivity patterns

### 7.1 Site-to-site VPN

Site-to-site VPN provides encrypted connectivity between the platform network and the client's network.

Suitable when:

- The client has an existing VPN infrastructure.
- Private routing is required.
- Private endpoint connectivity is unavailable.
- A relatively straightforward hybrid network connection is needed.

Requirements:

- IPsec or an approved equivalent.
- Strong authentication and encryption.
- Explicit route advertisement.
- Non-overlapping address ranges.
- Firewall restrictions.
- Tunnel health monitoring.
- Redundant tunnels where required.
- Documented routing and failover behavior.

VPN connectivity does not eliminate the need for application authentication or authorization.

### 7.2 Private peering

Network peering connects private cloud networks through provider-supported mechanisms.

Suitable when:

- The client and platform operate in compatible cloud environments.
- Private IP routing is required.
- Address space and routing can be controlled.

Requirements:

- Explicit route tables.
- Restricted security groups.
- Non-overlapping address ranges.
- No unintended transitive routing assumptions.
- Controlled access to shared services.
- Monitoring of route and connection health.

Peering should not be treated as a universal connectivity solution. Cloud-provider routing and transitivity limitations must be validated.

### 7.3 Private service endpoints

Private service connectivity allows access to selected services without exposing them through public internet endpoints.

Examples include:

- AWS PrivateLink.
- Azure Private Link.
- Google Cloud Private Service Connect.

Suitable when:

- A provider or customer service exposes a supported private endpoint.
- Public internet exposure is not acceptable.
- A service-specific connection is preferred over broad network peering.

Requirements:

- Endpoint approval.
- Private DNS configuration.
- Service identity validation.
- Endpoint access policy.
- Connection monitoring.
- Clear ownership of endpoint lifecycle.

Private endpoints do not automatically establish application-level trust.

### 7.4 Customer-side integration worker

A customer-side integration worker runs inside the client's network and initiates outbound authenticated communication with the Agent Harness platform.

This is a preferred pattern when:

- Inbound firewall openings are not permitted.
- Enterprise APIs are only internally reachable.
- Customer credentials must remain within the client environment.
- The client needs control over integration network access.

Requirements:

- Outbound-only connectivity where practical.
- Strong workload authentication.
- Signed or authenticated task envelopes.
- Strict task and capability validation.
- No arbitrary shell or code execution.
- Local credential resolution.
- Restricted network access.
- Controlled worker upgrades.
- Remote suspension and revocation.
- Secure telemetry forwarding.

The worker must execute only approved connector operations and must not accept arbitrary instructions from the platform or an agent as executable code.

### 7.5 Connectivity decision matrix

| Client requirement | Preferred pattern |
|---|---|
| Public SaaS API only | Controlled HTTPS egress |
| Internal private API | Private endpoint, VPN, or customer-side worker |
| Database accessible only internally | Customer-side integration worker or private connectivity |
| No inbound firewall openings | Outbound customer-side worker |
| Strict credential locality | Customer-side credential resolution |
| Broad private network access required | Carefully segmented VPN or private routing |
| Customer-hosted platform | Native internal networking |
| Fully disconnected environment | On-premises deployment with controlled update process |

The selected approach must minimize the network privileges granted to Agent Harness.

## 8. Inbound and outbound traffic controls

### 8.1 Inbound traffic

All external inbound traffic must pass through an approved entry point.

Controls:

- Web Application Firewall where applicable.
- API gateway.
- TLS termination.
- Authentication.
- Rate limiting.
- Request size limits.
- DDoS protection where available.
- IP restrictions for administrative interfaces where appropriate.
- Security event logging.

No public endpoint should expose:

- PostgreSQL.
- Redis.
- Internal message brokers.
- Secrets managers.
- Worker management interfaces.
- Internal metrics endpoints.
- Connector runtime administration.

### 8.2 Outbound traffic

Outbound communication must use explicit policies.

Controls:

- Destination allowlists.
- Protocol restrictions.
- Port restrictions.
- DNS validation.
- TLS validation.
- Egress gateway or proxy where appropriate.
- Connection and response limits.
- Destination monitoring.
- Per-connector network profiles.

An integration worker must not have unrestricted internet access by default.

### 8.3 Traffic direction

| Source | Destination | Allowed communication |
|---|---|---|
| User browser | API Gateway | HTTPS |
| API Gateway | Control Plane | Internal authenticated service traffic |
| Control Plane | Database | Approved database protocol |
| Control Plane | Message broker | Approved broker protocol |
| Execution worker | Message broker | Approved broker protocol |
| Execution worker | Tool Gateway | Internal authenticated service traffic |
| Tool Gateway | Integration worker | Approved dispatch mechanism |
| Integration worker | Secrets Manager | Approved secret resolution |
| Integration worker | Enterprise API | Explicitly approved destination |
| Integration worker | External SaaS | Approved HTTPS destination |
| Services | Telemetry collector | Approved telemetry protocol |
| Administrator | Management interface | Restricted administrative access |

Actual ports must be specified in the deployment-specific network design and firewall matrix.

## 9. Firewall and security group standards

Every deployment must have a network rule inventory.

Each rule must document:

- Rule identifier.
- Source network or workload identity.
- Destination network or service.
- Protocol.
- Port.
- Direction.
- Purpose.
- Environment.
- Owner.
- Approval reference.
- Expiration or review date where applicable.

### 9.1 Example firewall matrix

| Source | Destination | Protocol | Port | Direction | Purpose |
|---|---|---|---|---|---|
| Internet | WAF/API Gateway | HTTPS | 443 | Inbound | User and API access |
| API Gateway | Control Plane | HTTPS | 443 | Internal | Platform API calls |
| Control Plane | PostgreSQL | TCP | 5432 | Internal | Durable metadata |
| Control Plane | Redis | TCP | 6379 | Internal | Cache and coordination |
| Workers | Message Broker | Approved protocol | Deployment-specific | Internal | Job processing |
| Integration Worker | Secrets Manager | HTTPS | 443 | Outbound | Credential resolution |
| Integration Worker | Enterprise API | HTTPS | 443 | Outbound | Approved integration |
| Services | Telemetry Collector | OTLP | Deployment-specific | Internal | Telemetry export |
| Admin Network | Management API | HTTPS | 443 | Restricted | Administration |

The table is illustrative. Actual ports and protocols must be confirmed for the chosen database, broker, telemetry transport, and deployment architecture.

### 9.2 Firewall rule governance

- No broad `0.0.0.0/0` outbound permissions without documented justification.
- No unrestricted access between platform subnets.
- No public database or cache endpoints.
- No permanent temporary firewall rules.
- Review rules periodically.
- Remove unused access.
- Record changes in infrastructure-as-code and change management systems.

## 10. DNS and service discovery

### 10.1 DNS requirements

The platform must support:

- Public DNS resolution for approved external services.
- Private DNS zones for internal systems.
- DNS forwarding where required.
- Split-horizon DNS where required.
- Controlled resolver configuration.
- DNS query logging where appropriate.
- DNS protection against unauthorized resolution paths.

### 10.2 DNS security

Connectors must not trust arbitrary DNS responses or dynamically resolve agent-supplied destinations.

Security controls must consider:

- DNS rebinding.
- Unexpected address changes.
- Internal IP resolution.
- Private and link-local address ranges.
- CNAME chains.
- Redirect destinations.
- Resolver compromise.

The network enforcement layer should validate resolved destination addresses and enforce the approved destination policy at connection time.

### 10.3 Private DNS

Private endpoints often require private DNS records.

The client onboarding process must establish:

- Private DNS zone ownership.
- Resolver addresses.
- Forwarding rules.
- DNS visibility.
- Certificate hostname alignment.
- Failover behavior.

Private DNS misconfiguration must not silently cause traffic to fall back to an unapproved public endpoint.

## 11. TLS and mutual TLS

### 11.1 TLS requirements

All sensitive network communication must be encrypted in transit.

Requirements:

- Use approved TLS versions and cipher configurations.
- Validate server certificates.
- Validate hostnames.
- Maintain trusted certificate authorities.
- Rotate certificates before expiration.
- Disable insecure fallback behavior.
- Protect private keys.
- Monitor certificate expiration.

### 11.2 Mutual TLS

Mutual TLS may be required for:

- Internal service-to-service communication.
- Customer-side integration workers.
- Sensitive enterprise APIs.
- Private integration endpoints.
- Hybrid worker registration.

mTLS establishes mutual endpoint authentication at the transport layer. It does not replace application-level authorization.

### 11.3 Certificate lifecycle

Certificate management must include:

1. Issuance.
2. Registration.
3. Deployment.
4. Renewal.
5. Rotation.
6. Revocation.
7. Expiration monitoring.
8. Audit.

Private keys must be protected using approved key-management infrastructure.

## 12. Network proxy architecture

Some enterprise environments require outbound traffic through an explicit proxy.

Agent Harness must support controlled proxy configuration.

### 12.1 Proxy responsibilities

- Destination allowlisting.
- TLS inspection policy where approved.
- Egress logging.
- Malware and threat filtering where applicable.
- Connection restrictions.
- Rate limiting.
- Network access auditing.

### 12.2 Proxy configuration requirements

- Proxy configuration must be environment-specific.
- Credentials must be resolved through the Credential Broker or approved workload identity.
- Proxy credentials must not appear in connector configuration or logs.
- TLS certificate validation must remain enabled.
- Proxy bypass rules must be explicitly reviewed.
- Internal and external destination handling must be documented.

TLS inspection must be evaluated carefully. It may affect certificate pinning, mutual TLS, sensitive data handling, and end-to-end security guarantees.

## 13. Connector network isolation

Connectors must execute within controlled network contexts.

### 13.1 Isolation requirements

- Connector workers must have explicitly assigned network policies.
- Connectors must not access unrelated internal services.
- Access to platform databases must be restricted.
- Access to secrets managers must be limited to approved workloads.
- Connector-specific destination policies must be enforced.
- Tenant-specific access must not rely solely on network separation.
- Connector execution must be isolated from arbitrary code execution.

### 13.2 Connector network profiles

Example:

```yaml
network_profile:
  id: github-api-profile
  version: "1.0"

  outbound:
    - destination: api.github.com
      protocol: https
      port: 443
      purpose: github_api

  inbound:
    enabled: false

  dns:
    resolver_profile: approved-public-resolver

  tls:
    verification_required: true

  limits:
    max_connections: 20
    connection_timeout_seconds: 5
    request_timeout_seconds: 15

  restrictions:
    block_loopback: true
    block_link_local: true
    block_cloud_metadata: true
    allow_private_networks: false
```

This is an illustrative configuration contract. Production enforcement must occur at the network and runtime layers, not merely through YAML configuration.

### 13.3 Isolation options

Depending on risk and deployment scale:

- Separate worker pools by connector category.
- Separate network namespaces.
- Kubernetes NetworkPolicies.
- Dedicated integration subnets.
- Dedicated customer-side workers.
- Isolated execution environments for third-party connectors.
- Separate customer environments for high-risk workloads.

A single shared worker with unrestricted access to every enterprise network is not an acceptable default architecture.

## 14. Security controls against network-based attacks

### 14.1 Server-Side Request Forgery

SSRF is a significant risk when agents can influence connector request parameters.

Mandatory controls:

- Do not accept arbitrary URLs from agent input.
- Use registered endpoint identifiers.
- Enforce destination allowlists.
- Validate resolved IP addresses.
- Block loopback and link-local destinations.
- Block cloud metadata endpoints.
- Revalidate redirects.
- Restrict protocols and ports.
- Apply network egress enforcement independently of application validation.

### 14.2 Lateral movement

Mitigations:

- Segment platform services.
- Use workload identity.
- Restrict east-west traffic.
- Disable unnecessary ports and services.
- Use short-lived credentials.
- Monitor unusual service-to-service access.
- Apply separate network profiles to connector workers.
- Restrict access to infrastructure control endpoints.

### 14.3 Data exfiltration

Mitigations:

- Restrict outbound destinations.
- Apply data classification and DLP controls.
- Enforce output size limits.
- Monitor unusual transfer volume.
- Restrict arbitrary file uploads.
- Control access to external storage.
- Audit sensitive data access and transfer.

### 14.4 DNS attacks

Mitigations:

- Use trusted DNS resolvers.
- Validate destination addresses.
- Prevent arbitrary DNS configuration changes.
- Monitor unexpected DNS resolution.
- Enforce egress controls after resolution.
- Restrict private DNS forwarding rules.

### 14.5 Cloud metadata access

Cloud metadata endpoints must be inaccessible to untrusted connector execution.

Where cloud workload identity requires metadata services, access must be limited to the intended workload and provider-supported identity mechanism. Do not expose metadata access indiscriminately to connector code.

## 15. Network resilience and high availability

### 15.1 Connectivity failure scenarios

| Failure | Expected behavior |
|---|---|
| VPN tunnel failure | Use approved redundant path or mark integration unavailable |
| Private endpoint unavailable | Fail safely; no unapproved public fallback |
| DNS failure | Retry within deadline, then return classified error |
| Firewall rule change | Detect connectivity failure and alert |
| Proxy outage | Fail safely or use explicitly approved alternate proxy |
| Certificate expiration | Reject invalid connection and alert |
| Customer worker offline | Retain durable jobs or mark integration unavailable |
| Network partition | Preserve execution state and reconcile external side effects |
| External API outage | Apply bounded retries and circuit breaker |

### 15.2 High-availability requirements

- Use redundant network paths where business requirements justify them.
- Monitor tunnel and endpoint health.
- Use resilient DNS infrastructure.
- Avoid single points of failure in critical egress paths.
- Maintain durable execution state.
- Use controlled reconnect and recovery behavior.
- Apply backpressure when integration capacity is unavailable.

### 15.3 Failover rules

Failover must not weaken security.

Examples:

- Do not switch from a private endpoint to a public endpoint unless that fallback is explicitly approved.
- Do not bypass a failed proxy through unrestricted internet access.
- Do not switch tenants or credential bindings during recovery.
- Do not change the connector identity during retry without authorization.
- Do not replay uncertain write operations without reconciliation.

## 16. Data residency and network boundaries

Network architecture must support the client's data residency and cross-border transfer requirements.

Consider:

- Control Plane location.
- Execution worker location.
- Integration worker location.
- Database location.
- Object storage location.
- Secrets manager location.
- LLM provider processing location.
- Telemetry and audit storage location.
- Backup and disaster recovery location.

### 16.1 Data-flow classification

Each integration must identify:

- Data sent to the external system.
- Data received from the external system.
- Data temporarily held by workers.
- Data stored in platform persistence.
- Data included in telemetry.
- Data transmitted to LLM providers.
- Data transferred across regions.

Network placement alone does not establish data residency compliance. Storage, processing, backup, telemetry, and external provider behavior must also be considered.

## 17. Network infrastructure as code

Network configuration should be managed through version-controlled infrastructure as code.

### 17.1 Requirements

- Network resources must be declared in version-controlled configuration.
- Firewall rules must be reviewed through pull requests.
- Environment-specific configurations must be separated.
- Sensitive configuration must use secure references.
- Infrastructure changes must be traceable.
- Policy checks must validate network restrictions.
- Drift detection should be implemented.
- Rollback procedures must be documented.

### 17.2 Deployment validation

Infrastructure pipelines should validate:

- No unintended public database exposure.
- No unrestricted internal service access.
- No unrestricted outbound access.
- Required private endpoints exist.
- Required DNS zones and forwarding rules are present.
- Network policies are applied.
- Security group rules match approved traffic.
- TLS configuration is valid.
- Required connectivity paths are available.

## 18. Monitoring and observability

Network telemetry must integrate with the Agent Harness observability architecture.

### 18.1 Required monitoring

| Metric | Purpose |
|---|---|
| Network connection success rate | Connectivity reliability |
| Connection establishment latency | Network performance |
| DNS resolution failures | DNS health |
| VPN tunnel state | Private connectivity health |
| Private endpoint availability | Endpoint health |
| Proxy errors | Egress gateway health |
| TLS handshake failures | Certificate and trust issues |
| Outbound connection denials | Security visibility |
| Data transfer volume | Capacity and exfiltration monitoring |
| Worker connectivity status | Hybrid integration health |

### 18.2 Security events

Record:

- Blocked outbound connections.
- Unauthorized destination attempts.
- Unexpected DNS resolution.
- TLS validation failures.
- Rejected client certificates.
- Private endpoint changes.
- VPN tunnel changes.
- Firewall policy changes.
- Unexpected network traffic patterns.

### 18.3 Correlation

Where possible, network events should correlate with:

- Tenant ID.
- Execution ID.
- Connector ID.
- Capability ID.
- Workload identity.
- Trace ID.
- Network policy identifier.

Do not use sensitive payloads or credentials as telemetry attributes.

## 19. Client network onboarding

Before integration, Agent Harness and the client must agree on the connectivity model.

### 19.1 Client information required

**Network architecture**
- Cloud provider and regions.
- On-premises data centers.
- VPC/VNet and subnet architecture.
- Existing VPN or private connectivity.
- Network segmentation requirements.
- IP address ranges.
- Firewall ownership.

**Enterprise systems**
- System name.
- Environment.
- DNS name or private endpoint.
- Protocol and port.
- Network location.
- Expected data classification.
- Connectivity owner.

**Security**
- Required TLS version and certificates.
- mTLS requirements.
- Approved source IPs or workload identities.
- Proxy requirements.
- Egress allowlist.
- Inbound restrictions.
- Network monitoring requirements.

**Operations**
- Availability expectations.
- Maintenance windows.
- Change management process.
- Connectivity incident contacts.
- Failover requirements.
- Network testing procedure.

### 19.2 Connectivity inventory

Maintain a versioned inventory for each integration.

| Field | Example |
|---|---|
| Integration ID | INT-GITHUB-001 |
| System | GitHub Enterprise |
| Environment | Production |
| Connectivity pattern | HTTPS egress |
| Destination | Approved API endpoint |
| Protocol | HTTPS |
| Port | 443 |
| Authentication | Approved application identity |
| Data classification | Client-defined |
| Owner | Client application team |
| Network approval | Approved change reference |

### 19.3 Connectivity acceptance tests

Before production activation:

- Verify DNS resolution.
- Verify route availability.
- Verify firewall rules.
- Verify TLS certificates.
- Verify mTLS where required.
- Verify application authentication.
- Verify endpoint allowlisting.
- Verify network segmentation.
- Verify that prohibited destinations are blocked.
- Verify that fallback behavior follows policy.
- Verify monitoring and alerting.
- Verify recovery behavior after connectivity loss.

## 20. Backend and infrastructure responsibilities

Recommended logical responsibilities:

| Module | Responsibility |
|---|---|
| `network/policies/` | Network policy definitions and validation |
| `network/connectivity/` | Connectivity configuration and status |
| `network/dns/` | DNS profile integration and health |
| `network/egress/` | Controlled egress configuration |
| `network/private_links/` | Private connectivity metadata |
| `network/worker_registration/` | Customer-side worker identity and registration |
| `network/monitoring/` | Network telemetry and health |
| `integrations/runtime/` | Connector execution under approved network profiles |

Infrastructure resources should be provisioned through deployment automation and infrastructure-as-code rather than directly by the business API.

### 20.1 Suggested infrastructure structure

```text
infrastructure/
├── environments/
│   ├── development/
│   ├── staging/
│   └── production/
│
├── modules/
│   ├── networking/
│   ├── subnets/
│   ├── routing/
│   ├── security-groups/
│   ├── network-policies/
│   ├── private-endpoints/
│   ├── vpn/
│   ├── dns/
│   ├── egress-gateway/
│   ├── load-balancer/
│   └── monitoring/
│
├── policies/
│   ├── inbound/
│   ├── outbound/
│   └── segmentation/
│
└── deployment/
    ├── cloud/
    ├── kubernetes/
    └── hybrid-worker/
```

This is a logical structure. The specific infrastructure-as-code tool and cloud modules remain deployment decisions.

## 21. Functional and non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| INT-005-001 | The platform must support defined cloud, customer-hosted, hybrid, and on-premises deployment patterns. | P0 |
| INT-005-002 | Control Plane and Data Plane network responsibilities must be separated. | P0 |
| INT-005-003 | External inbound traffic must pass through approved edge controls. | P0 |
| INT-005-004 | Internal services must use authenticated communication. | P0 |
| INT-005-005 | Network access must follow default-deny principles. | P0 |
| INT-005-006 | Connector workers must use explicit outbound destination policies. | P0 |
| INT-005-007 | Agents must not establish arbitrary network connections to enterprise systems. | P0 |
| INT-005-008 | Public exposure of internal databases, caches, and brokers must be prevented. | P0 |
| INT-005-009 | The platform must support approved private connectivity patterns. | P0 |
| INT-005-010 | The platform must support controlled DNS and private DNS configuration. | P0 |
| INT-005-011 | TLS certificate validation must be enforced. | P0 |
| INT-005-012 | mTLS must be supported for deployments that require mutual authentication. | P1 |
| INT-005-013 | The platform must support enterprise outbound proxy configurations. | P1 |
| INT-005-014 | Connector network access must be restricted by approved network profiles. | P0 |
| INT-005-015 | The platform must mitigate SSRF and unauthorized endpoint access. | P0 |
| INT-005-016 | Cloud metadata access must be restricted to approved workload identity mechanisms. | P0 |
| INT-005-017 | Network rules must be documented and version-controlled. | P0 |
| INT-005-018 | Private connectivity health must be monitored. | P1 |
| INT-005-019 | Network failures must not cause unauthorized public fallback. | P0 |
| INT-005-020 | Hybrid workers must authenticate and register before receiving work. | P0 |
| INT-005-021 | Hybrid workers must support controlled suspension and revocation. | P0 |
| INT-005-022 | Network telemetry must correlate with execution and connector metadata where possible. | P1 |
| INT-005-023 | Network configuration must support environment separation. | P0 |
| INT-005-024 | Data-flow and residency boundaries must be documented per deployment. | P0 |
| INT-005-025 | Production connectivity must pass security and acceptance testing. | P0 |
| INT-005-026 | The platform must support redundant connectivity where required by availability targets. | P1 |
| INT-005-027 | The platform should support infrastructure drift detection. | P1 |
| INT-005-028 | Network security events must integrate with security monitoring and incident response. | P1 |

## 22. Implementation roadmap

### Phase 1 — Secure network foundation

- Define deployment network zones.
- Separate Control Plane and Data Plane.
- Establish inbound and outbound traffic policies.
- Restrict database, cache, and broker access.
- Establish TLS configuration.
- Define connector network profiles.
- Implement SSRF protections.

**Exit criteria:** Platform components operate with controlled network access and no unrestricted connector egress.

### Phase 2 — Enterprise connectivity

- Support approved public SaaS API access.
- Implement outbound proxy support.
- Establish private DNS requirements.
- Support one private connectivity pattern.
- Define firewall and route inventories.
- Add connectivity health monitoring.
- Validate enterprise API access.

**Exit criteria:** A connector can securely access an approved external or private enterprise service.

### Phase 3 — Hybrid integration

- Implement customer-side integration worker registration.
- Establish authenticated outbound worker communication.
- Implement tenant and environment binding.
- Implement remote worker suspension.
- Add local credential resolution.
- Add worker health monitoring.
- Validate customer network isolation.

**Exit criteria:** A customer-side worker can execute approved integration capabilities without requiring unrestricted inbound access to the client network.

### Phase 4 — Enterprise deployment maturity

- Support additional private connectivity patterns.
- Add advanced network monitoring.
- Implement infrastructure drift detection.
- Validate multi-region and failover behavior.
- Establish on-premises deployment procedures.
- Add deployment-specific security baselines.

**Exit criteria:** The platform supports the required enterprise deployment patterns with documented security, recovery, and operational controls.

## 23. Definition of Done

The network architecture is production-ready when:

- [ ] Deployment model is documented and approved.
- [ ] Control Plane and Data Plane network boundaries are defined.
- [ ] Inbound traffic is restricted to approved edge components.
- [ ] Internal services use authenticated communication.
- [ ] Outbound traffic is explicitly controlled.
- [ ] Connector network profiles are implemented.
- [ ] SSRF and metadata access protections are validated.
- [ ] DNS and private DNS behavior are documented.
- [ ] TLS configuration is validated.
- [ ] Firewall rules are reviewed and version-controlled.
- [ ] Enterprise connectivity has been tested.
- [ ] Private connectivity or approved egress is operational.
- [ ] No prohibited public fallback exists.
- [ ] Network monitoring and security events are available.
- [ ] Network failure and recovery scenarios are tested.
- [ ] Data-flow and residency boundaries are documented.
- [ ] Hybrid worker identity and revocation are tested where applicable.
- [ ] Operational ownership and escalation paths are defined.

## 24. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Unrestricted connector egress | Data exfiltration and SSRF | Egress allowlists and network enforcement |
| Public exposure of internal services | Unauthorized access | Private subnets, firewalls, and security groups |
| Incorrect DNS configuration | Traffic sent to unintended destinations | Trusted resolvers and destination validation |
| Excessive private network access | Lateral movement | Segmentation and least-privilege routing |
| VPN outage | Integration unavailability | Redundant paths and controlled recovery |
| Private endpoint failure | Integration outage | Health monitoring and approved failover |
| Hybrid worker compromise | Client network exposure | Workload identity, isolation, revocation |
| Certificate expiration | Integration outage | Automated monitoring and rotation |
| TLS inspection incompatibility | Broken or weakened security | Explicit TLS inspection policy |
| Cross-tenant routing | Data exposure | Tenant isolation and workload-specific network controls |
| Public fallback during outage | Policy violation or data exposure | Explicit fail-closed fallback policy |
| Network rule drift | Unexpected connectivity | Infrastructure as code and drift detection |

## 25. Architecture decisions

| Decision | Selected approach | Rationale |
|---|---|---|
| Network security model | Zero Trust and default deny | Avoid implicit trust |
| Network separation | Control Plane and Data Plane separation | Reduce blast radius |
| Enterprise connectivity | Private connectivity where required | Minimize public exposure |
| Connector egress | Explicit allowlists and controlled egress | Prevent arbitrary access |
| Hybrid integration | Customer-side outbound worker | Avoid unnecessary inbound firewall openings |
| DNS | Controlled public and private DNS | Protect endpoint resolution |
| Transport encryption | TLS, with mTLS where required | Protect communication and authenticate endpoints |
| Network policy | Per-service and per-connector profiles | Reduce lateral movement |
| Firewall management | Infrastructure as code | Traceability and review |
| Failure handling | Fail closed with approved fallback only | Preserve security during outages |
| Monitoring | Network telemetry correlated with execution | Improve investigation and operations |

## 26. Open architecture decisions

The following decisions require separate ADRs or deployment-specific architecture records:

1. Which cloud provider and region will host the initial production environment?
2. Will the first deployment be shared SaaS, customer-hosted, or hybrid?
3. Which private connectivity option will be supported first?
4. Will a customer-side integration worker be included in the initial MVP?
5. Which egress gateway or proxy architecture will be adopted?
6. Will connector workers use dedicated Kubernetes node pools or separate network environments?
7. Which private DNS integration model will be supported?
8. Which certificate authority and certificate lifecycle system will be used?
9. What are the required network availability and recovery targets?
10. Will customer-managed encryption and network security controls be mandatory for selected deployment tiers?
11. What telemetry is allowed to leave customer networks?
12. How will network policy differences between tenants be managed at scale?

These decisions must be based on actual client infrastructure, security requirements, deployment cost, and operational capacity.

## 27. Final architecture position

Agent Harness must not rely on a trusted network perimeter as its primary security mechanism.

Its network architecture must enforce explicit communication paths between platform components and enterprise systems. Connector workers must operate within restricted network contexts, using approved endpoints and authenticated workload identities.

Private connectivity should be preferred when required by enterprise security or data protection constraints. Customer-side integration workers should be considered when internal systems must remain inaccessible from external inbound connections.

Network controls must complement, not replace, identity federation, authorization, credential brokerage, connector governance, and audit.

**Final principle:**

> Every connection must have an approved source, destination, purpose, identity, and policy. Enterprise connectivity must be controlled independently of agent reasoning and connector configuration.


