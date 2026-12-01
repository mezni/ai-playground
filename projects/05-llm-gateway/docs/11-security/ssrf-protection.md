# SSRF Protection

## 1. Purpose

Prevent the gateway from being induced to access internal or unintended network destinations.

## 2. Threat

An attacker may influence a provider destination so the gateway accesses:

1. Cloud metadata endpoints.
2. Internal administrative services.
3. Private network addresses.
4. Localhost.
5. Internal databases or caches.

## 3. Destination Rules

1. Use predefined provider adapters and trusted endpoint configurations.
2. Do not accept arbitrary provider URLs from inference requests.
3. Restrict custom endpoints to authorized administrative workflows.
4. Validate scheme, hostname, port, and resolved IP addresses.
5. Block loopback, link-local, private, and reserved ranges unless explicitly required.
6. Revalidate DNS resolution.
7. Disable redirects by default or validate every redirect.
8. Apply egress firewall/proxy policy.
9. Enforce connection, response, and total timeouts.
10. Limit response sizes and stream duration.

## 4. Validation Pipeline

```text
Configured endpoint
      |
Scheme allowlist
      |
Hostname validation
      |
DNS resolution
      |
Resolved-IP validation
      |
Port validation
      |
Connection with redirect policy
      |
Revalidate redirect target
```

A hostname allowlist alone is insufficient because DNS resolution can return a private IP address.

## 5. Canonical Endpoint Policy

| Endpoint type | Allowed |
|---|---|
| Known provider endpoint | Yes |
| Tenant-supplied inference URL | No |
| Admin-configured custom endpoint | Only after validation |
| Cloud metadata address | Never |
| Localhost | Only explicit local development policy |
| Private network range | Only explicit, reviewed exception |

## 6. Runtime Controls

1. No redirects by default.
2. Re-resolve and revalidate each redirect if enabled.
3. Pin connection destination to validated IP where feasible.
4. Use short DNS cache windows for custom endpoints.
5. Enforce response-size limits.
6. Enforce idle and total timeouts.

## 7. Configuration Security

1. Invalid destinations are rejected during validation.
2. Invalid destinations are never published.
3. Changes require authorization and audit events.
4. Route changes are tenant-scoped.

## 8. Testing

| Test | Expected |
|---|---|
| Private IP endpoint | Rejected |
| Localhost endpoint | Rejected |
| Metadata endpoint | Rejected |
| Redirect to private IP | Rejected |
| DNS rebinding pattern | Revalidated or blocked |
| Unknown scheme | Rejected |
| Known provider endpoint | Allowed |

## 9. Related Documents

- `network-security.md`
- `input-validation.md`
- `docs/06-architecture/provider-integration-architecture.md`
