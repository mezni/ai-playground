from datetime import datetime
from typing import Any
from uuid import UUID, uuid4

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from triage_engine.db.base import Base, TimestampMixin

# Use JSONB on PostgreSQL and standard JSON elsewhere (e.g., SQLite in isolated unit tests).
FlexibleJSON = JSON().with_variant(JSONB, "postgresql")


class IngestionJob(TimestampMixin, Base):
    """Tracks idempotent ingestion runs and row-level counters."""

    __tablename__ = "ingestion_jobs"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    source_type: Mapped[str] = mapped_column(String(64), nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending")
    rows_read: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rows_inserted: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rows_updated: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rows_skipped: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rows_failed: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    error_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class RunbookDocument(TimestampMixin, Base):
    """Source runbook document indexed for grounded incident retrieval."""

    __tablename__ = "runbook_documents"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    document_path: Mapped[str] = mapped_column(String(256), nullable=False, unique=True)
    title: Mapped[str] = mapped_column(String(256), nullable=False)
    service_scope: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    content_sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    chunks: Mapped[list["RunbookChunk"]] = relationship(
        back_populates="document",
        cascade="all, delete-orphan",
    )


class RunbookChunk(TimestampMixin, Base):
    """Header-aware chunk derived from a RunbookDocument."""

    __tablename__ = "runbook_chunks"
    __table_args__ = (
        UniqueConstraint("document_id", "chunk_index", name="uq_runbook_chunks_doc_idx"),
    )

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    chunk_key: Mapped[str] = mapped_column(String(128), nullable=False, unique=True)
    document_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("runbook_documents.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    chunk_index: Mapped[int] = mapped_column(Integer, nullable=False)
    section_header: Mapped[str] = mapped_column(String(256), nullable=False)
    chunk_text: Mapped[str] = mapped_column(Text, nullable=False)
    content_sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    metadata_json: Mapped[dict[str, Any]] = mapped_column(
        FlexibleJSON, nullable=False, default=dict
    )

    document: Mapped["RunbookDocument"] = relationship(back_populates="chunks")


class TriageRecord(TimestampMixin, Base):
    """Persisted triage outcome, idempotency record, and cost/latency telemetry."""

    __tablename__ = "triage_records"
    __table_args__ = (Index("ix_triage_records_service_env", "service_name", "environment"),)

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    idempotency_key: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    alert_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    service_name: Mapped[str] = mapped_column(String(128), nullable=False)
    environment: Mapped[str] = mapped_column(String(32), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    severity: Mapped[str] = mapped_column(String(8), nullable=False)
    owning_team: Mapped[str] = mapped_column(String(128), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    requires_escalation: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    prompt_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    model_id: Mapped[str] = mapped_column(String(128), nullable=False)
    sanitized_message: Mapped[str] = mapped_column(Text, nullable=False)
    cited_chunk_ids: Mapped[list[str]] = mapped_column(FlexibleJSON, nullable=False, default=list)
    response_payload: Mapped[dict[str, Any]] = mapped_column(FlexibleJSON, nullable=False)
    latency_ms: Mapped[int] = mapped_column(Integer, nullable=False)
    tokens_in: Mapped[int] = mapped_column(Integer, nullable=False)
    tokens_out: Mapped[int] = mapped_column(Integer, nullable=False)
    estimated_cost_usd: Mapped[float] = mapped_column(Float, nullable=False)
    fallback_triggered: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    audit_events: Mapped[list["AuditEvent"]] = relationship(
        back_populates="triage_record",
        cascade="all, delete-orphan",
    )


class AuditEvent(TimestampMixin, Base):
    """Immutable-style operational audit log for triage runs, escalations, and policy checks."""

    __tablename__ = "audit_events"

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    triage_record_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("triage_records.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    event_type: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    actor: Mapped[str] = mapped_column(String(128), nullable=False, default="system")
    details_json: Mapped[dict[str, Any]] = mapped_column(FlexibleJSON, nullable=False, default=dict)

    triage_record: Mapped["TriageRecord | None"] = relationship(back_populates="audit_events")
