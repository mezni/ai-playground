# Operational Runbook

## 1. Purpose

Provide initial troubleshooting procedures for common `llm-gateway` operational alerts.

Use dashboards and traces to investigate. Do not paste prompts, completions, credentials, authorization headers, or raw provider error bodies into tickets or chat.

## 2. Before You Start

Record:

- Alert name and severity.
- Time window.
- Affected environment.
- Request ID or trace ID when available.
- Provider and public model where relevant.
- Recent deployments or configuration changes.

## 3. Gateway Unavailable

Verify:

1. Check `/health/live` and `/health/ready`.
2. Check gateway process restarts.
3. Check HTTP 5xx rate and active request count.
4. Check database connectivity.
5. Check recent deployments.

Likely causes:

- Application crash loop.
- Database unavailability.
- Invalid configuration.
- Resource exhaustion.

Mitigation:

- Roll back the recent change.
- Restore dependency connectivity.
- Scale or restart affected instances.
- Escalate to platform engineering if unresolved.

## 4. High API Error Rate

Verify:

1. Check error rate by normalized error code.
2. Check HTTP status class.
3. Check application and provider spans.
4. Check whether errors are gateway-internal or provider-related.
5. Check authentication and authorization failures.

Likely causes:

- Invalid deployment.
- Provider failures.
- Rate-limit or quota changes.
- Internal validation regression.

Mitigation:

- Disable a faulty provider if scoped.
- Roll back a faulty release.
- Adjust limits only through approved policy.
- Escalate with normalized codes and trace IDs.

## 5. Provider Failures or Rate Limits

Verify:

1. Check provider error and rate-limit metrics.
2. Check provider health state.
3. Check retry and fallback counts.
4. Check first-token latency.
5. Check credential rotation events.

Likely causes:

- Provider outage.
- Provider quota exhaustion.
- Invalid credential reference.
- Model or capability misconfiguration.

Mitigation:

- Disable the affected provider or model where policy permits.
- Confirm fallback eligibility.
- Rotate credentials through the secret-management procedure.
- Contact the provider with request identifiers, not customer content.

## 6. High First-Token Latency

Verify:

1. Check time-to-first-token histograms.
2. Separate routing latency from provider latency.
3. Compare providers and public models.
4. Check for queued or in-flight streams.
5. Check provider rate-limit responses.

Likely causes:

- Provider degradation.
- Model-specific slowness.
- Concurrency saturation.
- Network latency.

Mitigation:

- Reduce traffic to the slow route where policy permits.
- Enable an eligible fallback.
- Adjust capacity or concurrency settings.
- Escalate to the provider if isolated to one provider.

## 7. Stream Interruptions

Verify:

1. Check stream started, completed, and interrupted counts.
2. Check idle timeouts and disconnects.
3. Check provider stream errors.
4. Check client cancellation signals.
5. Check concurrency permit release.

Likely causes:

- Provider stream drop.
- Client disconnect.
- Parsing failure.
- Idle timeout misconfiguration.

Mitigation:

- Disable an unstable provider route where policy permits.
- Tune timeout policy through approved change control.
- Fix adapter parsing issues.
- Do not retry transparently after partial content delivery.

## 8. Database Pool Exhaustion

Verify:

1. Check pool utilization.
2. Check slow queries.
3. Check connection failures.
4. Check long-running transactions.
5. Check recent schema or query changes.

Likely causes:

- Slow queries.
- Connection leaks.
- Transaction held too long.
- Traffic surge.

Mitigation:

- Scale or restart affected instances.
- Stop the offending workload if identifiable.
- Apply an indexed query fix.
- Escalate to persistence owners.

## 9. Outbox Backlog

Verify:

1. Check `outbox_pending_events` and oldest event age.
2. Check worker failures and restarts.
3. Check publication failures.
4. Check dead-letter volume.
5. Check duplicate delivery metrics.

Likely causes:

- Outbox worker down.
- Downstream consumer unavailable.
- Repeated publication failures.
- Poison event.

Mitigation:

- Restart or scale the worker.
- Restore downstream availability.
- Investigate dead-letter events.
- Do not delete outbox records without an approved recovery procedure.

## 10. Unusual Cost Increase

Verify:

1. Check token trends by public and provider model.
2. Check estimated cost by tenant reference.
3. Check usage source: provider-reported or gateway estimate.
4. Check retries and fallback attempts.
5. Check recent routing or pricing-version changes.

Likely causes:

- Traffic increase.
- Routing change to a more expensive model.
- Retry storm.
- Incorrect token reporting.
- Pricing version mismatch.

Mitigation:

- Adjust routing through approved policy.
- Apply or tighten budgets.
- Correct pricing-version configuration.
- Escalate to Usage & Billing owners.

## 11. Escalation

Include in escalations:

- Alert and severity.
- Environment and time window.
- Normalized error codes.
- Request and trace identifiers.
- Provider and model identifiers.
- Dashboard links.
- Mitigation already attempted.

Never include credentials, prompts, completions, or unredacted provider error bodies.

## 12. Decisions

| ID | Decision | Status |
|---|---|---|
| DEC-018-17 | Maintain operational runbooks for production alerts | Proposed |

## 13. Related Documents

Detailed design: `docs/10-observability/alerting-and-incidents.md`.

Deployment-related investigation: `docs/12-deployment/deployment-observability.md`.

- `docs/10-observability/alerting-and-incidents.md`
- `docs/18-operations/alerting-strategy.md`
- `docs/18-operations/slo-sli-error-budget.md`
- `docs/18-operations/metrics-catalog.md`
- `docs/18-operations/observability-security.md`
- `docs/11-security/foundations/data-protection-and-audit.md`
- `docs/12-deployment/deployment-observability.md`
- `docs/12-deployment/graceful-shutdown-and-stream-draining.md`
- `docs/12-deployment/release-management.md`
- `docs/13-reliability/reliability-observability.md`
- `docs/13-reliability/graceful-degradation.md`
- `docs/13-reliability/provider-failover.md`
- `docs/14-performance/performance-observability.md`
- `docs/14-performance/profiling-and-diagnostics.md`
- `docs/15-testing/end-to-end-testing.md`
- `docs/15-testing/resilience-testing.md`
- `docs/17-data-architecture/backup-and-recovery.md`
- `docs/17-data-architecture/data-retention.md`
