"""Tests for ToolDefinition domain entity."""

from datetime import datetime, timezone
from uuid import uuid4, UUID

import pytest

from agent_fabric.core.tools.entities.tool_definition import (
    ToolDefinition,
    ToolDefinitionStatus,
)


class TestToolDefinitionStatus:
    """Status enum values."""

    def test_status_enum_values(self) -> None:
        assert ToolDefinitionStatus.DRAFT.value == "draft"
        assert ToolDefinitionStatus.ACTIVE.value == "active"
        assert ToolDefinitionStatus.DEPRECATED.value == "deprecated"
        assert ToolDefinitionStatus.ARCHIVED.value == "archived"


class TestToolDefinitionLifecycle:
    """Lifecycle: DRAFT → ACTIVE → DEPRECATED → ARCHIVED."""

    def test_draft_to_activation(self) -> None:
        """A draft tool can be activated."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
        )
        assert td.status == ToolDefinitionStatus.DRAFT
        td.activate()
        assert td.status == ToolDefinitionStatus.ACTIVE

    def test_only_draft_can_be_activated(self) -> None:
        """Only draft tools can be activated; active tools raise ValueError."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.ACTIVE,
        )
        with pytest.raises(ValueError, match="Only draft tools can be activated"):
            td.activate()

    def test_active_to_deprecation(self) -> None:
        """An active tool can be deprecated."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.ACTIVE,
        )
        td.deprecate()
        assert td.status == ToolDefinitionStatus.DEPRECATED

    def test_only_active_can_be_deprecated(self) -> None:
        """Only active tools can be deprecated; draft raises ValueError."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.DRAFT,
        )
        with pytest.raises(ValueError, match="Only active tools can be deprecated"):
            td.deprecate()

    def test_archivable_from_draft(self) -> None:
        """Draft tools can be archived."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.DRAFT,
        )
        td.archive()
        assert td.status == ToolDefinitionStatus.ARCHIVED

    def test_archivable_from_deprecated(self) -> None:
        """Deprecated tools can be archived."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.DEPRECATED,
        )
        td.archive()
        assert td.status == ToolDefinitionStatus.ARCHIVED

    def test_cannot_archive_from_active(self) -> None:
        """Active tools cannot be archived; ValueError is raised."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.ACTIVE,
        )
        with pytest.raises(ValueError, match="Tool cannot be archived in current state"):
            td.archive()

    def test_cannot_archive_from_archived(self) -> None:
        """Archived tools cannot be re-archived; ValueError is raised."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.ARCHIVED,
        )
        with pytest.raises(ValueError, match="Tool cannot be archived in current state"):
            td.archive()


class TestToolDefinitionInitialization:
    """ToolDefinition initialization and attribute access."""

    def test_init_sets_all_attributes(self) -> None:
        """All attributes are set correctly at initialization."""
        now = datetime.now(timezone.utc)
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=now,
        )
        assert td.name == "test-tool"
        assert td.description == "A test tool"
        assert td.category == "test"
        assert td.status == ToolDefinitionStatus.DRAFT

    def test_status_defaults_to_draft(self) -> None:
        """Status defaults to DRAFT when not specified."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="test",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
        )
        assert td.status == ToolDefinitionStatus.DRAFT


class TestToolDefinitionCategory:
    """ToolDefinition category validation."""

    def test_category_is_stored_as_provided(self) -> None:
        """Category string is stored as provided."""
        td = ToolDefinition(
            id=uuid4(),
            name="test-tool",
            description="A test tool",
            category="custom-category",
            created_by=uuid4(),
            created_at=datetime.now(timezone.utc),
        )
        assert td.category == "custom-category"
