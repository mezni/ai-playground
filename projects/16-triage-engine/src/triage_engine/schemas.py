from datetime import UTC, datetime
from typing import Literal
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field, model_validator

SeverityLevel = Literal["P1", "P2", "P3", "P4"]
EnvironmentName = Literal["prod", "staging", "dev"]
TriageStatus = Literal["completed", "escalated", "fallback"]


class TriageRequest(BaseModel):
    """Inbound alert payload prior to redaction and classification."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    alert_id: str = Field(min_length=1, max_length=128)
    service_name: str = Field(min_length=1, max_length=128)
    environment: EnvironmentName
    raw_message: str = Field(min_length=1, max_length=20_000)
    tags: dict[str, str] = Field(default_factory=dict, max_length=32)
    occurred_at: datetime = Field(default_factory=lambda: datetime.now(UTC))


class RedactedPayload(BaseModel):
    """Sanitized alert text and redaction audit counters safe for external LLM calls."""

    model_config = ConfigDict(extra="forbid")

    sanitized_message: str = Field(min_length=1, max_length=20_000)
    redacted_entity_counts: dict[str, int] = Field(default_factory=dict)
    contains_redactions: bool = False

    @model_validator(mode="after")
    def validate_redaction_consistency(self) -> "RedactedPayload":
        total = sum(self.redacted_entity_counts.values())
        if any(count < 0 for count in self.redacted_entity_counts.values()):
            msg = "redacted_entity_counts cannot contain negative values"
            raise ValueError(msg)
        if total > 0 and not self.contains_redactions:
            msg = "contains_redactions must be True when redacted_entity_counts > 0"
            raise ValueError(msg)
        if total == 0 and self.contains_redactions:
            msg = "contains_redactions must be False when no entities were redacted"
            raise ValueError(msg)
        return self


class RunbookCitation(BaseModel):
    """Retrieved and reranked runbook chunk backing remediation recommendations."""

    model_config = ConfigDict(extra="forbid")

    chunk_id: str = Field(min_length=1, max_length=128)
    document_path: str = Field(min_length=1, max_length=256)
    section_header: str = Field(min_length=1, max_length=256)
    excerpt: str = Field(min_length=1, max_length=2000)
    rerank_score: float = Field(ge=0.0, le=1.0)


class TriageClassification(BaseModel):
    """Stage 1 strict structured output contract for severity and ownership routing."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    severity: SeverityLevel
    owning_team: str = Field(min_length=1, max_length=128)
    confidence: float = Field(ge=0.0, le=1.0)
    requires_escalation: bool
    reasoning_summary: str = Field(min_length=1, max_length=1000)


class RemediationStep(BaseModel):
    """Single actionable diagnostic or mitigation step grounded in cited runbooks."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    order: int = Field(ge=1, le=20)
    action: str = Field(min_length=1, max_length=500)
    command_hint: str | None = Field(default=None, max_length=300)
    citation_chunk_ids: list[str] = Field(min_length=1, max_length=5)
    is_read_only: bool = True


class GroundedSynthesis(BaseModel):
    """Stage 2 structured output contract synthesizing runbook remediation steps."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    incident_summary: str = Field(min_length=1, max_length=1000)
    remediation_steps: list[RemediationStep] = Field(default_factory=list, max_length=10)
    cited_chunk_ids: list[str] = Field(default_factory=list, max_length=10)
    abstained: bool = False
    abstention_reason: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def validate_grounding_and_abstention(self) -> "GroundedSynthesis":
        if self.abstained and not self.abstention_reason:
            msg = "abstention_reason is required when abstained is True"
            raise ValueError(msg)

        if not self.abstained and not self.remediation_steps:
            msg = "remediation_steps must not be empty unless abstained is True"
            raise ValueError(msg)

        valid_ids = set(self.cited_chunk_ids)
        for step in self.remediation_steps:
            missing = set(step.citation_chunk_ids) - valid_ids
            if missing:
                msg = f"Step {step.order} references uncited chunk IDs: {sorted(missing)}"
                raise ValueError(msg)

        return self


class ExecutionTraceMetadata(BaseModel):
    """Observability and audit metadata recorded for every triage request."""

    model_config = ConfigDict(extra="forbid")

    trace_id: UUID = Field(default_factory=uuid4)
    prompt_hash: str = Field(pattern=r"^[a-f0-9]{64}$")
    model_id: str = Field(min_length=1, max_length=128)
    latency_ms: int = Field(ge=0)
    tokens_in: int = Field(ge=0)
    tokens_out: int = Field(ge=0)
    estimated_cost_usd: float = Field(ge=0.0)
    fallback_triggered: bool = False


class TriageResponse(BaseModel):
    """Top-level API response returned by POST /v1/triage."""

    model_config = ConfigDict(extra="forbid")

    alert_id: str = Field(min_length=1, max_length=128)
    status: TriageStatus
    classification: TriageClassification
    synthesis: GroundedSynthesis
    citations: list[RunbookCitation] = Field(default_factory=list, max_length=10)
    trace: ExecutionTraceMetadata
    replayed_from_idempotency_cache: bool = False

    @model_validator(mode="after")
    def validate_response_citations(self) -> "TriageResponse":
        available_ids = {c.chunk_id for c in self.citations}
        unknown = set(self.synthesis.cited_chunk_ids) - available_ids
        if unknown:
            msg = f"Synthesis cites chunk IDs missing from response citations: {sorted(unknown)}"
            raise ValueError(msg)
        return self
