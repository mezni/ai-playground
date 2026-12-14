import pytest
from pydantic import ValidationError

from triage_engine.schemas import (
    ExecutionTraceMetadata,
    GroundedSynthesis,
    RedactedPayload,
    RemediationStep,
    RunbookCitation,
    TriageClassification,
    TriageRequest,
    TriageResponse,
)

VALID_HASH = "a" * 64


@pytest.mark.unit
def test_triage_request_strips_whitespace_and_forbids_extra_fields() -> None:
    req = TriageRequest(
        alert_id="  alt-204  ",
        service_name="checkout-service",
        environment="prod",
        raw_message="High p99 latency on POST /orders",
    )
    assert req.alert_id == "alt-204"

    with pytest.raises(ValidationError):
        TriageRequest(
            alert_id="alt-204",
            service_name="checkout-service",
            environment="prod",
            raw_message="High p99 latency",
            unexpected_field="boom",  # type: ignore[call-arg]
        )


@pytest.mark.unit
def test_redacted_payload_enforces_count_consistency() -> None:
    valid = RedactedPayload(
        sanitized_message="Connection failed for user [REDACTED_EMAIL]",
        redacted_entity_counts={"email": 1},
        contains_redactions=True,
    )
    assert valid.contains_redactions is True

    with pytest.raises(ValidationError, match="contains_redactions must be True"):
        RedactedPayload(
            sanitized_message="Connection failed for user [REDACTED_EMAIL]",
            redacted_entity_counts={"email": 1},
            contains_redactions=False,
        )

    with pytest.raises(ValidationError, match="contains_redactions must be False"):
        RedactedPayload(
            sanitized_message="Clean alert message",
            redacted_entity_counts={},
            contains_redactions=True,
        )


@pytest.mark.unit
def test_grounded_synthesis_rejects_uncited_step_reference() -> None:
    step = RemediationStep(
        order=1,
        action="Check PostgreSQL connection pool saturation.",
        command_hint="SELECT count(*) FROM pg_stat_activity;",
        citation_chunk_ids=["chunk-99"],
        is_read_only=True,
    )
    with pytest.raises(ValidationError, match="uncited chunk IDs"):
        GroundedSynthesis(
            incident_summary="Database connection pool exhausted.",
            remediation_steps=[step],
            cited_chunk_ids=["chunk-01"],
            abstained=False,
        )


@pytest.mark.unit
def test_grounded_synthesis_requires_reason_when_abstained() -> None:
    with pytest.raises(ValidationError, match="abstention_reason is required"):
        GroundedSynthesis(
            incident_summary="Insufficient runbook evidence.",
            remediation_steps=[],
            cited_chunk_ids=[],
            abstained=True,
        )


@pytest.mark.unit
def test_execution_trace_validates_sha256_prompt_hash() -> None:
    with pytest.raises(ValidationError):
        ExecutionTraceMetadata(
            prompt_hash="not-a-sha256",
            model_id="claude-sonnet-4-6",
            latency_ms=820,
            tokens_in=1100,
            tokens_out=210,
            estimated_cost_usd=0.0042,
        )


@pytest.mark.unit
def test_triage_response_enforces_cross_object_citation_integrity() -> None:
    citation = RunbookCitation(
        chunk_id="rb-pg-01",
        document_path="runbooks/postgres.md",
        section_header="Connection Exhaustion",
        excerpt="Inspect active connections via pg_stat_activity before scaling pools.",
        rerank_score=0.94,
    )
    classification = TriageClassification(
        severity="P1",
        owning_team="database-sre",
        confidence=0.91,
        requires_escalation=False,
        reasoning_summary="Production Postgres connection saturation.",
    )
    step = RemediationStep(
        order=1,
        action="Inspect active connections in Postgres.",
        citation_chunk_ids=["rb-pg-01"],
    )
    synthesis = GroundedSynthesis(
        incident_summary="Postgres pool saturation on checkout-service.",
        remediation_steps=[step],
        cited_chunk_ids=["rb-pg-01"],
    )
    trace = ExecutionTraceMetadata(
        prompt_hash=VALID_HASH,
        model_id="claude-sonnet-4-6",
        latency_ms=910,
        tokens_in=1250,
        tokens_out=240,
        estimated_cost_usd=0.0049,
    )

    response = TriageResponse(
        alert_id="alt-301",
        status="completed",
        classification=classification,
        synthesis=synthesis,
        citations=[citation],
        trace=trace,
    )
    assert response.status == "completed"

    with pytest.raises(ValidationError, match="missing from response citations"):
        TriageResponse(
            alert_id="alt-301",
            status="completed",
            classification=classification,
            synthesis=synthesis,
            citations=[],
            trace=trace,
        )
