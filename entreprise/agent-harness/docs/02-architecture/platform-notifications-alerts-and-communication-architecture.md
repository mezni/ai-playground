# Platform Notifications, Alerts & Communication Architecture

**Document ID:** DOC-84  
**Status:** Proposed  
**Version:** 1.0  
**Category:** Platform Communication & Administration  
**Parent:** Agent Harness Architecture

---

## 1. Purpose

This document defines the notification, alerting, and communication architecture for the Agent Harness.

The platform must provide reliable and secure communication between the platform and its users, administrators, operators, and integrated enterprise systems.

The notification capability must support:

- In-app notifications.
- Email notifications.
- Webhook notifications.
- Human approval requests.
- Workflow and execution updates.
- Agent execution failures.
- Security and governance alerts.
- Operational alerts.
- Subscription and quota notifications.
- Administrative announcements.
- Notification preferences.
- Delivery tracking.
- Escalation and retry.
- Notification templates.
- Auditability.

The objective is to provide a reusable communication capability rather than allowing every platform module to implement its own notification logic.

## 2. Scope

The notification platform covers:

| Capability | Responsibility |
|---|---|
| Notification Service | Central notification creation and lifecycle |
| Event Integration | Receive events from platform domains |
| Recipient Resolution | Identify authorized recipients |
| Template Management | Manage notification templates |
| Channel Management | Deliver through supported channels |
| Preference Management | Apply user and tenant preferences |
| Delivery Management | Track delivery and retry |
| Escalation | Handle unacknowledged notifications |
| Notification Center | Provide in-app notifications |
| Alert Integration | Connect operational and security alerting |
| Audit | Record notification actions and outcomes |

This document complements:

- DOC-61 — Human-in-the-Loop & Approval Management.
- DOC-67 — Platform Operations, SRE & Production Readiness.
- DOC-70 — Platform API Security.
- DOC-78 — Monitoring, Alerting & Operational Dashboards.
- DOC-82 — Tenant Onboarding and Offboarding.
- DOC-83 — Subscription and Entitlement Management.

## 3. Communication Categories

The platform must distinguish communication by purpose and required delivery behavior.

| Category | Examples | Primary Audience |
|---|---|---|
| Business notification | Workflow completed | End user |
| Approval notification | Approval requested | Authorized approver |
| Execution notification | Agent failed | User or agent owner |
| Security alert | Unauthorized operation attempt | Security team |
| Operational alert | Worker saturation | SRE team |
| Governance notification | Policy violation | Governance administrator |
| Cost notification | Budget threshold reached | Tenant administrator |
| Subscription notification | Subscription expiring | Tenant administrator |
| Administrative announcement | Scheduled maintenance | Tenant users |
| Integration notification | Connector disconnected | Integration administrator |

### 3.1 Different Delivery Guarantees

Not all notifications have the same requirements.

| Category | Delivery Expectation |
|---|---|
| In-app business notification | Durable and retrievable |
| Approval request | Durable, actionable, escalation-capable |
| Security alert | High-priority, monitored delivery |
| Operational alert | Integrated with incident management |
| Email notification | Best-effort with retry and tracking |
| Webhook | At-least-once delivery with deduplication |
| Informational announcement | Configurable and potentially lower priority |

A notification being accepted by an email provider does not prove that a person read it.

Likewise, sending an alert does not prove that an incident was acknowledged.

## 4. Architecture Principles

1. Centralize notification orchestration.
2. Keep business events separate from delivery mechanisms.
3. Use asynchronous delivery.
4. Preserve notification intent durably.
5. Enforce tenant isolation.
6. Resolve recipients through trusted identity and resource ownership.
7. Respect notification preferences where policy permits.
8. Never allow preferences to suppress mandatory security or operational alerts.
9. Use versioned templates.
10. Make delivery idempotent where possible.
11. Track delivery and acknowledgment separately.
12. Minimize sensitive information in notification content.
13. Apply bounded retries and dead-letter handling.
14. Audit high-risk notification actions.
15. Separate notification delivery from approval decisions.

## 5. High-Level Architecture

```mermaid
flowchart TB
    subgraph SOURCES["Platform Event Sources"]
        WF["Workflow Engine"]
        AG["Agent Runtime"]
        HITL["Approval Service"]
        SEC["Security and Guardrails"]
        FIN["FinOps"]
        ADM["Administration"]
        SRE["Operations and Monitoring"]
    end

    subgraph NOTIFICATION["Notification Domain"]
        INGEST["Event Ingestion"]
        ROUTER["Notification Router"]
        RECIPIENT["Recipient Resolver"]
        POLICY["Notification Policy Engine"]
        TEMPLATE["Template Service"]
        PREF["Preference Service"]
        DISPATCH["Delivery Dispatcher"]
    end

    subgraph DELIVERY["Delivery Infrastructure"]
        QUEUE["Notification Queue"]
        EMAIL["Email Provider"]
        WEBHOOK["Webhook Delivery"]
        INAPP["In-App Notification Store"]
        PUSH["Push Provider"]
    end

    subgraph USERS["Recipients"]
        USER["Platform Users"]
        ADMIN["Tenant Administrators"]
        OPS["Operations Team"]
        SECURITY["Security Team"]
        SYSTEM["External Systems"]
    end

    WF --> INGEST
    AG --> INGEST
    HITL --> INGEST
    SEC --> INGEST
    FIN --> INGEST
    ADM --> INGEST
    SRE --> INGEST

    INGEST --> ROUTER
    ROUTER --> RECIPIENT
    ROUTER --> POLICY
    POLICY --> TEMPLATE
    PREF --> POLICY
    TEMPLATE --> DISPATCH
    DISPATCH --> QUEUE

    QUEUE --> EMAIL
    QUEUE --> WEBHOOK
    QUEUE --> INAPP
    QUEUE --> PUSH

    EMAIL --> USER
    WEBHOOK --> SYSTEM
    INAPP --> USER
    PUSH --> USER
    EMAIL --> ADMIN
    EMAIL --> OPS
    EMAIL --> SECURITY
```

The diagram represents logical components. Email, push, and webhook providers may be external managed services.

## 6. Notification Domain Model

### 6.1 Notification Event

A notification event represents something that happened in the platform.

Examples:

- `workflow.completed`
- `workflow.failed`
- `approval.requested`
- `approval.expired`
- `agent.execution.failed`
- `security.policy.violation`
- `budget.threshold.reached`
- `subscription.expiring`
- `integration.connection.failed`

Events must be domain-oriented and independent of email or frontend implementation details.

### 6.2 Notification

A notification represents a communication intended for one or more recipients.

It contains:

- Notification ID.
- Tenant ID.
- Notification category.
- Event type.
- Recipient references.
- Priority.
- Template reference.
- Payload reference.
- Creation timestamp.
- Expiration policy.
- Status.

### 6.3 Delivery Attempt

A delivery attempt represents an attempt to deliver a notification through a channel.

It contains:

- Delivery ID.
- Notification ID.
- Channel.
- Provider.
- Attempt number.
- Attempt timestamp.
- Delivery status.
- Provider response reference.
- Error classification.
- Next retry time.

### 6.4 Acknowledgment

Acknowledgment represents an explicit recipient action.

Examples:

- User viewed notification.
- User acknowledged alert.
- User opened approval task.
- User accepted or rejected an approval.

A read receipt is not equivalent to approval or incident resolution.

## 7. Event-Driven Notification Processing

Platform domains should publish events rather than calling email or notification providers directly.

### 7.1 Event Flow

1. A platform domain completes an operation.
2. The domain publishes a durable event.
3. Notification ingestion validates the event.
4. The router identifies applicable notification policies.
5. Recipient resolution determines authorized recipients.
6. Preferences are evaluated.
7. The template is rendered.
8. Delivery records are created.
9. Delivery jobs are placed on the notification queue.
10. Channel workers attempt delivery.
11. Delivery outcomes are recorded.
12. Eligible failures are retried.

### 7.2 Transactional Outbox

For important events, use the transactional outbox pattern.

The originating domain writes its business state and outbox event within the same database transaction.

A publisher subsequently sends the event to the broker.

This reduces the risk of a business operation succeeding while its notification event is lost.

Notification processing must still handle duplicate events.

### 7.3 Event Contract

Example:

```json
{
  "event_id": "evt-123",
  "event_type": "workflow.completed",
  "tenant_id": "tenant-123",
  "aggregate_id": "workflow-execution-456",
  "occurred_at": "2026-12-19T12:00:00Z",
  "schema_version": "1.0",
  "correlation_id": "corr-123",
  "payload": {
    "workflow_id": "workflow-789",
    "execution_id": "execution-456",
    "status": "completed"
  }
}
```

This is an illustrative event contract.

Events must be validated against versioned schemas. Tenant context must be derived from trusted platform event metadata and verified against the originating domain.

## 8. Notification Routing and Recipient Resolution

Recipient resolution determines who should receive a notification.

Possible recipient types:

- Execution initiator.
- Project owner.
- Agent owner.
- Workflow owner.
- Assigned approver.
- Tenant administrator.
- Integration administrator.
- Security administrator.
- Platform operator.
- On-call responder.
- Configured external endpoint.

### 8.1 Recipient Resolution Rules

Recipient resolution must consider:

- Tenant membership.
- Resource ownership.
- Assigned responsibility.
- Role and group membership.
- Notification category.
- Escalation policy.
- Current user status.
- Applicable data access permissions.

Do not send a notification merely because an email address appears in an agent-generated payload.

Recipient addresses must come from trusted identity or approved notification configuration.

### 8.2 Tenant Isolation

Every notification must be tenant-scoped where applicable.

The platform must prevent:

- Cross-tenant recipient resolution.
- Notification ID enumeration.
- Unauthorized access to notification payloads.
- Cross-tenant webhook delivery.
- Sensitive content exposure through email.

## 9. Notification Policy Engine

The policy engine determines:

- Whether a notification should be generated.
- Which recipients should receive it.
- Which channels are permitted.
- Priority.
- Delivery deadline.
- Escalation behavior.
- Expiration.
- Required acknowledgment.

Policies must be versioned and auditable.

### 9.1 Policy Example

```yaml
notification_policy:
  event_type: approval.requested
  priority: high

  channels:
    - in_app
    - email

  recipients:
    - assigned_approver

  delivery:
    retry_enabled: true
    max_attempts: 5

  escalation:
    enabled: true
    after_minutes: 30
    target: tenant_administrators
```

This is an illustrative policy. Approval expiration and escalation behavior must remain consistent with the authoritative Approval Service.

### 9.2 Mandatory Notifications

Some notifications cannot be suppressed by user preferences.

Examples:

- Critical security alerts.
- Mandatory administrative security notices.
- Certain approval requests.
- Account security events.
- Required operational escalation.

The policy engine must distinguish mandatory delivery from optional user notifications.

## 10. Notification Channels

### 10.1 In-App Notifications

In-app notifications are the primary durable notification experience.

Capabilities:

- Notification list.
- Unread count.
- Read/unread state.
- Priority.
- Category filtering.
- Notification details.
- Deep links to authorized resources.
- Acknowledgment where applicable.

Notifications should be persisted independently of the browser session.

A notification deep link must revalidate user authorization when opened.

### 10.2 Email

Email may be used for:

- Approval requests.
- Workflow completion.
- Security notices.
- Subscription events.
- Administrative announcements.

Email content must be concise and avoid unnecessary sensitive data.

Sensitive workflow results, prompts, tool outputs, credentials, or private artifacts should not be included directly in email.

Prefer a link to the authenticated platform.

### 10.3 Webhooks

Webhooks allow authorized external systems to receive selected platform events.

Examples:

- Workflow completion.
- Approval status change.
- Execution failure.
- Tenant usage threshold.
- Integration status change.

Webhook delivery must implement:

- Endpoint registration and verification.
- HTTPS enforcement.
- Signature verification for incoming callbacks where applicable.
- Signed outbound payloads.
- Timestamp validation.
- Replay protection.
- Delivery retries.
- Deduplication.
- Timeout limits.
- SSRF protection.
- Endpoint allowlisting where appropriate.

Webhook configuration must be tenant-scoped.

### 10.4 Push Notifications

Push notifications may be introduced for supported mobile or browser clients.

They must:

- Use approved providers.
- Respect device registration and revocation.
- Minimize sensitive content.
- Support user preferences.
- Avoid leaking tenant information through lock-screen previews.

### 10.5 Channel Abstraction

Define a common channel interface:

```python
class NotificationChannel:
    async def send(self, message):
        raise NotImplementedError
```

Possible adapters:

- InAppNotificationChannel.
- EmailNotificationChannel.
- WebhookNotificationChannel.
- PushNotificationChannel.

Channel implementations must not own notification policy or business recipient resolution.

## 11. Notification Templates

Templates provide consistent message rendering.

Template categories:

- Approval.
- Workflow.
- Execution.
- Security.
- Cost.
- Subscription.
- Integration.
- Administrative.

Each template should contain:

- Template ID.
- Version.
- Locale.
- Channel.
- Subject where applicable.
- Body.
- Supported variables.
- Sensitivity classification.
- Publication status.

### 11.1 Template Security

Templates must:

- Escape untrusted content.
- Validate supported variables.
- Prevent template injection.
- Avoid unrestricted code execution.
- Be versioned.
- Require review before production publication.

Agent-generated content must be treated as untrusted input.

## 12. Notification Preferences

Users should be able to configure optional notification preferences.

Examples:

- Email enabled or disabled.
- In-app notification preferences.
- Workflow completion notifications.
- Execution failure notifications.
- Cost threshold notifications.
- Digest frequency.
- Preferred language.
- Quiet hours where policy permits.

Preferences must be constrained by tenant and platform policies.

Users cannot disable mandatory security alerts or required approval notifications.

Tenant administrators may define minimum notification requirements.

## 13. Delivery Lifecycle and Reliability

### 13.1 Delivery States

| State | Description |
|---|---|
| CREATED | Notification created |
| PENDING | Awaiting delivery |
| PROCESSING | Delivery attempt in progress |
| ACCEPTED | Provider accepted the message |
| DELIVERED | Delivery confirmed by supported provider evidence |
| FAILED | Delivery failed |
| RETRY_PENDING | Retry scheduled |
| EXHAUSTED | Retry policy exhausted |
| CANCELLED | Delivery cancelled |
| EXPIRED | Notification expired |

The meaning of DELIVERED must be channel-specific.

For example, an email provider's delivery confirmation does not prove that the recipient read the message.

### 13.2 Retry Strategy

Retry only transient failures.

Use:

- Exponential backoff.
- Random jitter.
- Maximum attempt limits.
- Per-provider concurrency limits.
- Circuit breakers.
- Dead-letter queues.

Permanent failures, such as invalid recipient addresses, should not be retried indefinitely.

### 13.3 Idempotency

Each notification event should have a stable event ID.

Delivery uniqueness should consider:

- Event ID.
- Recipient.
- Channel.
- Notification policy version.
- Relevant delivery purpose.

A duplicate event must not create uncontrolled duplicate notifications.

### 13.4 Dead-Letter Handling

Exhausted delivery attempts should be recorded in a dead-letter workflow.

Authorized operators should be able to:

- Inspect failure reason.
- Retry eligible deliveries.
- Correct configuration.
- Cancel obsolete messages.

Retries must not bypass current recipient authorization or notification policy.

## 14. Escalation Management

Escalation is useful when an important notification requires attention.

Examples:

- Approval not reviewed.
- Security alert not acknowledged.
- Operational alert not assigned.
- Budget threshold not addressed.

Escalation policy may define:

- Initial recipient.
- Initial channel.
- Acknowledgment deadline.
- Escalation target.
- Maximum escalation levels.
- Expiration behavior.

### 14.1 Approval Escalation

The Notification Service may notify additional approvers or administrators.

However:

- It does not decide whether approval is granted.
- It does not extend approval authority.
- It does not bypass separation of duties.
- It does not change approval status.
- It does not treat a read receipt as approval.

The Approval Service remains authoritative.

### 14.2 Operational Escalation

Operational alerts should integrate with the selected incident management system.

The notification service should not replace incident ownership, on-call scheduling, or incident resolution workflows.

## 15. Security and Privacy

The notification system must enforce:

- Tenant isolation.
- Recipient authorization.
- Secure channel configuration.
- Encryption in transit.
- Protected delivery credentials.
- Secret rotation.
- Payload minimization.
- Template validation.
- Webhook signing.
- Rate limiting.
- Audit logging.
- Data retention.
- Access control over delivery history.

### 15.1 Sensitive Content

Notifications should contain only what the recipient needs to identify and act on the event.

Avoid sending:

- Raw prompts.
- Hidden chain-of-thought.
- API keys.
- Access tokens.
- Full sensitive tool outputs.
- Restricted business documents.
- Unnecessary personal information.

Use authenticated links to access detailed records.

### 15.2 Notification Access

Access to a notification must be checked against:

- Tenant membership.
- Recipient identity.
- Notification classification.
- Underlying resource permissions.
- Current access status.

A user who loses access to a project must not retain access to its sensitive notification payload merely because the notification was created earlier.

## 16. Notification Data Model

Core entities:

### NotificationEvent

- id
- tenant_id
- event_type
- schema_version
- aggregate_id
- correlation_id
- occurred_at
- payload_reference

### Notification

- id
- tenant_id
- category
- priority
- template_id
- template_version
- status
- created_at
- expires_at

### NotificationRecipient

- id
- notification_id
- recipient_type
- recipient_id
- delivery_preference_snapshot
- read_at
- acknowledged_at

### NotificationDelivery

- id
- notification_id
- recipient_id
- channel
- provider
- status
- attempt_count
- next_retry_at
- provider_reference

### NotificationPreference

- id
- tenant_id
- user_id
- category
- channel
- enabled
- frequency
- locale

### NotificationPolicy

- id
- tenant_id
- event_type
- version
- priority
- channels
- escalation_rules
- status

### NotificationTemplate

- id
- template_code
- version
- channel
- locale
- content
- status

## 17. Backend Architecture

Proposed logical module:

```text
backend/src/agent_harness/
└── notifications/
    ├── domain/
    │   ├── notification.py
    │   ├── notification_event.py
    │   ├── delivery.py
    │   └── notification_preference.py
    ├── ingestion/
    │   ├── event_consumer.py
    │   └── event_validator.py
    ├── routing/
    │   ├── notification_router.py
    │   └── recipient_resolver.py
    ├── policies/
    │   ├── notification_policy_engine.py
    │   └── escalation_policy.py
    ├── templates/
    │   ├── template_registry.py
    │   └── template_renderer.py
    ├── preferences/
    │   └── preference_service.py
    ├── delivery/
    │   ├── delivery_dispatcher.py
    │   ├── retry_manager.py
    │   └── delivery_tracker.py
    ├── channels/
    │   ├── base.py
    │   ├── in_app.py
    │   ├── email.py
    │   ├── webhook.py
    │   └── push.py
    ├── escalation/
    │   └── escalation_service.py
    ├── audit/
    │   └── notification_audit.py
    └── api/
        └── notification_routes.py
```

## 18. API Design

Proposed endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/notifications` | List current user's notifications |
| GET | `/notifications/{notification_id}` | Retrieve notification |
| POST | `/notifications/{notification_id}/read` | Mark notification as read |
| POST | `/notifications/{notification_id}/acknowledge` | Acknowledge supported notification |
| POST | `/notifications/read-all` | Mark eligible notifications as read |
| GET | `/notification-preferences` | Retrieve preferences |
| PUT | `/notification-preferences` | Update preferences |
| GET | `/admin/notification-policies` | List authorized policies |
| POST | `/admin/notification-policies` | Create policy |
| PUT | `/admin/notification-policies/{policy_id}` | Update policy |
| GET | `/admin/notification-deliveries` | Inspect authorized delivery records |
| POST | `/admin/notification-deliveries/{delivery_id}/retry` | Retry eligible delivery |
| POST | `/admin/webhooks` | Register webhook |
| DELETE | `/admin/webhooks/{webhook_id}` | Disable webhook |

API access must be tenant-scoped and resource-authorized.

## 19. Frontend Architecture

The frontend should include a reusable notification experience.

### 19.1 Global Notification Center

Available from the application header:

- Unread notification count.
- Recent notifications.
- Priority indicators.
- Read/unread status.
- Direct navigation to relevant resources.

### 19.2 Notification Inbox

A dedicated page with:

- All notifications.
- Unread notifications.
- Category filters.
- Priority filters.
- Search.
- Read state.
- Acknowledgment actions where supported.

### 19.3 Notification Preferences

Users can manage:

- Channel preferences.
- Category preferences.
- Email preferences.
- Digest frequency.
- Locale.
- Quiet hours where permitted.

### 19.4 Administrative Notification Management

Authorized administrators can manage:

- Templates.
- Notification policies.
- Webhook destinations.
- Delivery status.
- Failed deliveries.
- Escalation rules.

### 19.5 Live Updates

Use Server-Sent Events (SSE) initially for live notification updates.

SSE connections must:

- Authenticate users.
- Validate tenant context.
- Filter events by recipient.
- Revalidate authorization where required.
- Support reconnection.
- Avoid exposing internal event payloads.

## 20. Observability and Metrics

Monitor:

| Metric | Purpose |
|---|---|
| Notifications created | Overall notification volume |
| Notifications delivered | Successful delivery volume |
| Delivery failure rate | Channel reliability |
| Delivery latency | Time from event to delivery |
| Retry count | Provider instability |
| Dead-letter count | Unresolved failures |
| Unread notification count | User backlog |
| Approval notification latency | Human response enablement |
| Webhook delivery success | Integration reliability |
| Email bounce rate | Recipient quality |
| Notification processing backlog | Queue health |

Metrics should be segmented by:

- Tenant.
- Channel.
- Event type.
- Provider.
- Priority.
- Environment.

Avoid high-cardinality metric labels containing user IDs or notification IDs. Use traces and structured logs for individual investigations.

## 21. Failure Handling

### 21.1 Email Provider Outage

- Preserve notification records.
- Retry transient failures.
- Apply provider circuit breakers.
- Alert operations.
- Do not block workflow execution merely because an informational email failed.

### 21.2 Notification Broker Outage

- Preserve events in the transactional outbox.
- Resume publication after recovery.
- Deduplicate replayed events.
- Monitor backlog age.

### 21.3 Recipient Resolution Failure

- Record the resolution failure.
- Do not guess recipients.
- Retry only when the failure is transient.
- Escalate unresolved mandatory notifications.

### 21.4 Webhook Endpoint Failure

- Retry eligible failures.
- Respect endpoint rate limits.
- Apply SSRF and destination policies.
- Disable or quarantine persistently failing endpoints according to policy.

### 21.5 Notification Service Outage

The platform must preserve critical business events in durable event storage or outbox mechanisms so that notifications can be generated after recovery.

Approval and security decisions must not depend on successful notification delivery.

## 22. Requirements

| ID | Requirement | Priority |
|---|---|---|
| NTF-001 | Provide a centralized notification service. | Must |
| NTF-002 | Support event-driven notification creation. | Must |
| NTF-003 | Support versioned notification event schemas. | Must |
| NTF-004 | Support durable event processing. | Must |
| NTF-005 | Support transactional outbox integration. | Must |
| NTF-006 | Support recipient resolution. | Must |
| NTF-007 | Enforce tenant-scoped recipient resolution. | Must |
| NTF-008 | Support notification policies. | Must |
| NTF-009 | Support mandatory notifications. | Must |
| NTF-010 | Support in-app notifications. | Must |
| NTF-011 | Support email notifications. | Must |
| NTF-012 | Support outbound webhooks. | Should |
| NTF-013 | Support push notifications. | Could |
| NTF-014 | Support versioned templates. | Must |
| NTF-015 | Validate and escape untrusted template data. | Must |
| NTF-016 | Support user notification preferences. | Must |
| NTF-017 | Prevent suppression of mandatory notifications. | Must |
| NTF-018 | Support notification delivery tracking. | Must |
| NTF-019 | Support bounded retry policies. | Must |
| NTF-020 | Support idempotent event processing. | Must |
| NTF-021 | Support dead-letter handling. | Must |
| NTF-022 | Support acknowledgment tracking. | Must |
| NTF-023 | Distinguish read from acknowledged status. | Must |
| NTF-024 | Support escalation policies. | Should |
| NTF-025 | Integrate approval notifications with HITL. | Must |
| NTF-026 | Integrate operational alerts with SRE tooling. | Must |
| NTF-027 | Protect sensitive notification content. | Must |
| NTF-028 | Enforce authorization when opening notification links. | Must |
| NTF-029 | Support notification delivery metrics. | Must |
| NTF-030 | Provide a notification center and administration UI. | Must |

## 23. Implementation Roadmap

### Phase 1 — Notification Foundation

- Define notification event contracts.
- Implement notification domain model.
- Implement event ingestion.
- Implement notification persistence.
- Implement recipient resolution.
- Implement in-app notifications.

### Phase 2 — Email Delivery

- Select email provider.
- Implement email adapter.
- Implement templates.
- Add delivery tracking.
- Add retry and dead-letter handling.

### Phase 3 — Preferences and Policies

- Implement user preferences.
- Implement notification policies.
- Add mandatory notification controls.
- Add tenant-specific policy configuration.

### Phase 4 — Human Approval Integration

- Integrate with Approval Service.
- Implement approval notification templates.
- Add escalation notifications.
- Preserve separation between delivery and approval decisions.

### Phase 5 — Webhooks and External Channels

- Implement webhook registration.
- Add signing and delivery security.
- Add external event subscriptions.
- Add optional push notifications.

### Phase 6 — Advanced Communication

- Add digest notifications.
- Add localization.
- Add advanced escalation.
- Add communication analytics.
- Integrate external incident management systems.

## 24. Definition of Done

The notification architecture is operational when:

- Platform domains publish standardized events.
- Important events are durably captured.
- Notification recipients are resolved securely.
- Tenant isolation is enforced.
- In-app notifications are available.
- Email delivery is operational.
- Delivery attempts and failures are tracked.
- Duplicate events do not create uncontrolled duplicates.
- Retry and dead-letter handling work.
- User preferences are enforced correctly.
- Mandatory notifications cannot be suppressed.
- Approval notifications are integrated without bypassing approval controls.
- Sensitive content is protected.
- Notification actions are auditable.
- Operational dashboards expose delivery health.

## 25. Open Decisions

| Decision | Status |
|---|---|
| Email provider | To select |
| Push notification provider | Future decision |
| Notification event broker | Align with platform messaging |
| Email template technology | To select |
| Notification retention period | Privacy decision |
| User digest frequency | Product decision |
| Mandatory notification categories | Governance decision |
| Escalation timing | Business decision |
| Webhook subscription model | Integration decision |
| External incident management provider | To select |
| Localization strategy | Product decision |
| Notification delivery SLO | SRE decision |

---

## 26. Architecture Decision

The Agent Harness will implement a centralized, event-driven Notification Service supporting in-app and email delivery initially, with webhooks and push notifications introduced as needed.

Business notifications, approval notifications, security alerts, and operational alerts will have distinct policies and delivery requirements.

Notification delivery will be asynchronous, durable, observable, and tenant-isolated.

The Notification Service will not own approval decisions, security decisions, workflow state transitions, or incident resolution.

**A notification communicates an event; it does not authorize an action, approve a request, or prove that an issue has been resolved.**
