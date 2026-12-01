# ADR-019-01: Separate Control Plane and Data Plane

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-019-01

## Context

`llm-gateway` serves latency-sensitive inference traffic through the public `/v1` API while administrators need to configure, monitor, and manage the system. Combining these responsibilities would make admin availability, authentication, and deployment failures part of the inference request path.

## Decision

Separate the control plane from the data plane.

- Public Inference API `/v1` processes LLM requests.
- Admin Management API `/admin/v1` manages gateway configuration.
- The admin web application is a client of the management API.
- Inference instances consume the last validated configuration and recover from missed notifications.
- Failure of the administrative application must not interrupt existing inference traffic.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Serve admin UI from inference process | Couples admin failures to inference latency and availability |
| Allow admin writes directly into inference memory | Creates unversioned, unaudited, inconsistent configuration |
| Single API surface with role-based paths | Blurs credential models and failure domains |

## Consequences

Positive:

- Independent failure domains and scaling.
- Clear credential separation: client API keys versus admin sessions.
- Management operations cannot block inference requests.

Negative:

- Configuration publication must be reliable and observable.
- Instances can temporarily run different configuration versions.
- More deployment surfaces to operate.

## Related

- `../admin-architecture.md`
- `../configuration-publication.md`
- `../deployment-architecture.md`
- `docs/04-api/api-architecture.md`
