from uuid import uuid4

import pytest
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker

from triage_engine.db import (
    AuditEvent,
    Base,
    RunbookChunk,
    RunbookDocument,
    TriageRecord,
)


@pytest.mark.unit
def test_schema_creates_all_expected_tables() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)

    tables = set(inspect(engine).get_table_names())
    assert {
        "ingestion_jobs",
        "runbook_documents",
        "runbook_chunks",
        "triage_records",
        "audit_events",
    }.issubset(tables)


@pytest.mark.unit
def test_runbook_document_and_chunk_relationship() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session_factory = sessionmaker(bind=engine)

    with session_factory() as session:
        doc = RunbookDocument(
            document_path="runbooks/postgres.md",
            title="PostgreSQL Operations Runbook",
            service_scope="postgres",
            content_sha256="b" * 64,
        )
        chunk = RunbookChunk(
            chunk_key="rb-pg-001",
            document=doc,
            chunk_index=0,
            section_header="Connection Pool Exhaustion",
            chunk_text="Check active connections via pg_stat_activity.",
            content_sha256="c" * 64,
            metadata_json={"severity_hint": "P1"},
        )
        session.add_all([doc, chunk])
        session.commit()

        loaded_doc = session.query(RunbookDocument).one()
        assert len(loaded_doc.chunks) == 1
        assert loaded_doc.chunks[0].chunk_key == "rb-pg-001"


@pytest.mark.unit
def test_triage_record_and_audit_event_persistence() -> None:
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session_factory = sessionmaker(bind=engine)

    with session_factory() as session:
        record = TriageRecord(
            idempotency_key="idem-9001",
            alert_id="alt-9001",
            service_name="billing-api",
            environment="prod",
            status="completed",
            severity="P2",
            owning_team="billing-sre",
            confidence=0.89,
            requires_escalation=False,
            prompt_hash="d" * 64,
            model_id="claude-sonnet-4-6",
            sanitized_message="Elevated 502s on [REDACTED_HOST]",
            cited_chunk_ids=["rb-pg-001"],
            response_payload={"status": "completed"},
            latency_ms=780,
            tokens_in=950,
            tokens_out=180,
            estimated_cost_usd=0.0035,
        )
        event = AuditEvent(
            id=uuid4(),
            triage_record=record,
            event_type="triage_completed",
            actor="pipeline",
            details_json={"confidence": 0.89},
        )
        session.add_all([record, event])
        session.commit()

        assert session.query(TriageRecord).count() == 1
        assert session.query(AuditEvent).one().event_type == "triage_completed"
