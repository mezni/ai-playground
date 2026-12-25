"""Tests for production SQLAlchemy model registration."""

from agent_fabric.adapters.persistence.postgres.base import Base
from agent_fabric.adapters.persistence.postgres import models  # noqa: F401


def test_expected_production_tables_are_registered():
    expected = {
        "iam_users",
        "iam_credentials",
        "tenants",
        "tenant_memberships",
        "agents",
        "agent_drafts",
        "agent_versions",
    }

    assert expected.issubset(set(Base.metadata.tables))


def test_test_fixture_tables_are_not_registered_in_production_metadata():
    assert "test_resources_a" not in Base.metadata.tables
    assert "test_resources_b" not in Base.metadata.tables
