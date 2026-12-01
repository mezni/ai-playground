# ADR-022-07: Network and Outbound Request Security

## 1. Status

Proposed — 2026-11-29

## 2. Context

The gateway makes outbound calls to external providers and connects to internal data stores. SSRF and lateral movement are material risks.

## 3. Decision

Implement segmented network controls:

1. Deny-by-default egress where supported.
2. Allow known provider endpoints.
3. Validate schemes, hostnames, ports, and resolved IPs.
4. Block loopback, link-local, private, and reserved ranges by default.
5. Disable redirects or validate each redirect.
6. Use TLS and timeouts.
7. Restrict data-store access to gateway workloads.
8. Use workload identity or mTLS where services require authentication.

## 4. Consequences

### Positive

1. Reduced SSRF risk.
2. Reduced lateral movement.
3. Clear egress audit trail.
4. Provider abuse limits.

### Negative

1. Endpoint changes require review.
2. DNS and proxy complexity.
3. Custom endpoints require strict governance.

## 5. Alternatives

| Alternative | Reason not chosen |
|---|---|
| Trust internal network | Insecure assumption |
| Hostname allowlist only | DNS rebinding and redirects bypass it |
| Unrestricted egress | High SSRF and data-exfiltration risk |

## 6. Security Trade-offs

Strict egress controls may delay provider onboarding but prevent the gateway from becoming an internal-network proxy.

## 7. Related Documents

- `docs/11-security/network-security.md`
- `docs/11-security/ssrf-protection.md`
