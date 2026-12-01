# Admin Frontend Architecture

## 1. Purpose

Define the React + TypeScript structure of the admin web application and how it interacts with the Rust management API through a Backend-for-Frontend session boundary.

## 2. Feature-Based Structure

```text
admin-web/
├── public/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── tables/
│   │   └── charts/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── organizations/
│   │   ├── tenants/
│   │   ├── providers/
│   │   ├── models/
│   │   ├── credentials/
│   │   ├── routing/
│   │   ├── api-keys/
│   │   ├── access-control/
│   │   ├── rate-limits/
│   │   ├── budgets/
│   │   ├── analytics/
│   │   ├── health/
│   │   └── audit-logs/
│   ├── services/
│   │   ├── api-client.ts
│   │   ├── auth.ts
│   │   └── errors.ts
│   ├── hooks/
│   ├── types/
│   └── main.tsx
├── tests/
├── package.json
└── README.md
```

## 3. Main Navigation

| Section | Features |
|---|---|
| LLM Gateway | Product identity and environment selector |
| Dashboard | Gateway overview metrics |
| Organizations & Tenants | Organization and tenant administration |
| Providers & Models | Providers, credentials, model catalog, aliases |
| Routing & Aliases | Routing rules, conditions, priority, fallback |
| API Keys & Credentials | Client key lifecycle and provider credentials |
| Access Control | Roles, permissions, memberships |
| Rate Limits & Quotas | Request, token, concurrency, quota policies |
| Budgets & Costs | Spending limits and cost views |
| Analytics | Usage and request reports |
| Health & Monitoring | Gateway and provider health |
| Audit Logs | Administrative activity |
| Settings | Gateway configuration |

## 4. Feature Module Contract

Each feature owns its pages, components, hooks, and API query definitions:

```text
features/providers/
├── components/
│   ├── provider-table.tsx
│   └── provider-form.tsx
├── hooks/
│   └── use-providers.ts
├── pages/
│   ├── provider-list-page.tsx
│   └── provider-detail-page.tsx
└── types/
    └── provider.ts
```

Rules:

1. Shared presentation primitives live in `src/components/`.
2. Cross-feature imports are prohibited; shared logic moves to `src/hooks/` or `src/services/`.
3. Feature types are generated from OpenAPI schemas where practical.
4. No feature reads configuration files or contacts infrastructure directly.
5. No privileged token is stored in browser local storage.

## 5. API Client

`src/services/api-client.ts` is the only HTTP boundary to `/admin/v1`.

| Concern | Rule |
|---|---|
| Base URL | Configured at deployment time |
| Authentication | Secure session cookie sent by the browser |
| CSRF | Required for unsafe methods |
| Errors | Normalized by `errors.ts` using management API error codes |
| Pagination | Cursor-based list requests with shared query helpers |
| Filtering | Typed filter objects serialized to query parameters |
| Sorting | Typed sort keys validated against OpenAPI metadata |
| Correlation | Send and display request id from admin responses |

## 6. Server State

Recommended approach:

- Cache server data with a query library or an equivalent typed server-state layer.
- Invalidate related queries after successful mutations.
- Keep optimistic updates reversible on failure.
- Refetch configuration views after publication or rollback.
- Do not use client cache as an authorization source.

## 7. Authentication and Session Handling

1. The browser authenticates through the BFF.
2. The BFF exchanges authorization codes server-side and stores provider tokens in a protected server session.
3. The browser receives a secure, HttpOnly, SameSite cookie.
4. Every admin page checks permissions returned by the authorization endpoint.
5. Role names are display metadata; the frontend checks permissions, not hardcoded roles.
6. Logout revokes the BFF session and clears the browser cookie.

See `authentication-and-sessions.md` and `rbac-and-permissions.md`.

## 8. Table and Chart Conventions

| Element | Rule |
|---|---|
| Tables | Server-side pagination, filtering, sorting |
| Empty states | Explain scope and available action |
| Error states | Show request id and retry path |
| Destructive actions | Require confirmation and audit-visible reason where applicable |
| Charts | Use pre-aggregated analytics endpoints |
| Health badges | Use `healthy`, `degraded`, `unavailable`, `unknown` only |
| Secrets | Show metadata and masked status only |

## 9. Accessibility

1. All interactive components are keyboard reachable.
2. Forms expose labels and validation messages.
3. Tables use semantic headers.
4. Charts include text alternatives or nearby numeric summaries.
5. Color is never the only indicator of status.

## 10. Testing

| Level | Requirement |
|---|---|
| Unit | Feature hooks, formatters, permission checks |
| Component | Forms, tables, error and empty states |
| Contract | OpenAPI-generated types match management API |
| E2E | Login, tenant scoping, CRUD flows, publication, rollback |
| Security | No privileged token in storage, no secret rendering |

## 11. Decisions

| ID | Decision | Status |
|---|---|---|
| ADR-019-02 | React + TypeScript admin frontend | Proposed |
| ADR-019-04 | REST management API | Proposed |
| ADR-019-05 | OIDC authentication through BFF | Proposed |

## 12. Related Documents

- `admin-architecture.md`
- `management-api-specification.md`
- `authentication-and-sessions.md`
- `rbac-and-permissions.md`
