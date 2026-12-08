# adr/001-durable-execution-engine.md

Title: Adopt Temporal (OSS / Self-Hosted or Cloud) as the Durable Execution Engine

Status: Accepted (Draft v0.1) | Date: 2026-12-04 | Deciders: [TBD]

## Context

malga-flow requires durable workflow execution (US-S2), parallel branch execution (US-B9), bounded loops (US-B10), sub-workflows (US-B11), per-node retries/timeouts (US-B12), long-lived human approval pauses (US-B19, US-B20), and replay from a failed node (US-O4) without losing completed work on worker crashes or holding worker slots during waits.

Building a custom state machine and scheduler risks delaying M1–M4 and introducing subtle distributed-systems bugs around timers, leases, and idempotency.

## Options

**Temporal (Python SDK + Temporal Server):** Mature deterministic workflow engine with built-in event history, timers, signals/updates for human approvals, child workflows, activity retries/timeouts, and worker crash recovery.

**Inngest:** Event-driven serverless step runner with low setup friction and native step memoization/waits, but less portable for self-hosted deployments and harder to map arbitrary user-authored DAG graphs dynamically without wrapping everything in custom step dispatchers.

**Custom PostgreSQL State Machine + Queue (SKIP LOCKED / Celery / Dramatiq):** Full control over schema and zero external cluster dependencies, but requires building DAG scheduling, lease heartbeats, durable timers, sub-workflow depth tracking, and crash-resume semantics from scratch.

## Choice

Adopt Temporal via its official Python SDK (temporalio), using a single generic DAG-interpreter Temporal Workflow that executes dynamically defined workflow_version graphs by dispatching each node as a Temporal Activity.

## Consequences

**Positive:** Crash recovery (US-S2), durable approval waits (US-B19), retries (US-B12), and cancellation (US-O1) are handled natively by Temporal's event history and signals. M1 focuses on graph execution and idempotency keys rather than queue plumbing.

**Negative:** Requires running a Temporal cluster (or Temporal Cloud) alongside PostgreSQL, and developers must isolate non-deterministic operations (LLM calls, HTTP requests, expression evaluation) strictly inside Temporal Activities rather than Workflow code.

**Mitigation:** Encapsulate Temporal behind an internal ExecutionEngine interface (start_run, signal_approval, cancel_run, replay_from_node) so workflow authoring, UI, and node implementations remain engine-agnostic.