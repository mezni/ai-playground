# ADR-001: Bounded Two-Stage Pipeline vs. Autonomous Agent Loop

* **Status:** Accepted
* **Date:** 2026-12-09
* **Deciders:** AI Engineering / Architecture (`triage-engine`)

## Context

`triage-engine` ingests alert payloads, redacts sensitive identifiers prior to external model calls, classifies incident severity and owning team using a strict Pydantic v2 schema, retrieves relevant runbook passages, and produces a grounded triage summary with citations.

During incident triage, latency predictability, cost control, and deterministic auditability are primary operational constraints:

* **Latency SLO:** p50 latency less than or equal to 1.4 seconds, p95 latency less than or equal to 2.5 seconds, and a hard timeout ceiling of 4.0 seconds.
* **Cost budget:** Target unit cost less than or equal to $0.008 per triage request, capped at 2,500 input tokens and 400 output tokens.
* **Auditability and safety:** Every request must record a deterministic `prompt_hash`, bound side effects or escalations, and avoid ungrounded commands during active incidents.

An autonomous multi-step agent loop (such as an open-ended ReAct loop where the model dynamically chooses search queries, inspects intermediate results, and decides when to stop) can adapt to multi-hop investigations. However, variable iteration counts introduce unpredictable tail latency, higher token spend, and non-deterministic execution paths that complicate CI regression testing and idempotent replay.

## Decision

We will implement a **bounded two-stage deterministic pipeline** in Python rather than an autonomous agent loop for v1 of `triage-engine`:

1. **Pre-Inference Redaction:** Strip or mask PII, credentials, and payment/card identifiers before external LLM calls or non-redacted logging.
2. **Stage 1 (Concurrent Triage & Retrieval):** Run structured triage classification (`TriageClassification` via forced tool use / structured output) and hybrid runbook retrieval (lexical BM25 + dense vector search + cross-encoder reranking) concurrently.
3. **Stage 2 (Single Grounded Synthesis Pass):** Pass the top-k reranked runbook chunks and classification context into a single synthesis step that produces grounded remediation steps and citations.
4. **Explicit Escalation Gate:** If classification confidence falls below `escalation_confidence_threshold` (default `0.75`) or retrieval evidence is insufficient, set `requires_escalation = true` and route to human triage rather than looping with additional model calls.

## Consequences

### Positive

* **Predictable latency and token ceiling:** Bounding execution to a fixed two-stage flow caps LLM round-trips and keeps p95 latency within the 2.5-second target.
* **Isolated evaluation and debugging:** Classification accuracy, retrieval `Recall@5`, and synthesis faithfulness can be measured and regression-gated independently in CI.
* **Idempotency and replay safety:** A linear state machine with explicit checkpoints simplifies `Idempotency-Key` caching, audit logging, and deterministic replay.

### Negative and Mitigations

* **No multi-hop query reformulation in v1:** The model does not iteratively rewrite search queries if an initial runbook references a downstream service.
  * *Mitigation:* Enrich runbook chunks at ingestion time with section header paths and service/component metadata so single-hop hybrid retrieval surfaces relevant context.
* **Less flexibility on ambiguous edge cases:** Unusual incidents may hit the escalation threshold early.
  * *Mitigation:* Route low-confidence cases cleanly to `requires_escalation = true` with partial context rather than spending extra latency and tokens on speculative retries.

## Alternatives Considered

* **Autonomous ReAct / Multi-Step Agent Loop:** Rejected for v1 because variable tool-call counts risk exceeding the 2.5-second p95 latency budget, inflating per-incident token costs, and making CI pass/fail thresholds noisy.
* **Single-Call Long-Context Prompting (No Retrieval):** Rejected because stuffing full runbook corpora increases token cost on every request, degrades relevance as documentation grows, and makes stale runbook versions harder to isolate.
