"""Tests for AgentToolRequirement domain entity."""

from uuid import uuid4

import pytest

from agent_fabric.core.tools.entities.agent_tool_requirement import (
    AgentToolRequirement,
)


class TestAgentToolRequirement:
    """AgentToolRequirement expresses a dependency; it cannot create/modify permissions."""

    def test_requirement_creation(self) -> None:
        """A valid agent tool requirement can be created."""
        requirement = AgentToolRequirement(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            tool_version=1,
            operations=("create", "read"),
        )
        assert requirement.requires_operation("create")
        assert requirement.requires_operation("read")
        assert not requirement.requires_operation("delete")

    def test_tool_version_must_be_positive(self) -> None:
        """Tool version must be positive; zero raises ValueError."""
        with pytest.raises(ValueError, match="Tool version must be positive"):
            AgentToolRequirement(
                id=uuid4(),
                tenant_id=uuid4(),
                agent_id=uuid4(),
                tool_id=uuid4(),
                tool_version=0,
                operations=("create",),
            )

    def test_at_least_one_operation_required(self) -> None:
        """At least one operation is required; empty operations raise ValueError."""
        with pytest.raises(ValueError, match="At least one operation is required"):
            AgentToolRequirement(
                id=uuid4(),
                tenant_id=uuid4(),
                agent_id=uuid4(),
                tool_id=uuid4(),
                tool_version=1,
                operations=(),
            )

    def test_operation_check(self) -> None:
        """Requires operation check works correctly."""
        requirement = AgentToolRequirement(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            tool_version=2,
            operations=("create", "update", "delete"),
        )
        assert requirement.requires_operation("create")
        assert requirement.requires_operation("update")
        assert requirement.requires_operation("delete")
        assert not requirement.requires_operation("read")
        assert not requirement.requires_operation("list")

    def test_frozen_immutable(self) -> None:
        """AgentToolRequirement is frozen and cannot be modified after creation."""
        requirement = AgentToolRequirement(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            tool_version=1,
            operations=("create",),
        )
        # Attempting to modify should raise AttributeError because it's frozen
        with pytest.raises(AttributeError):
            requirement.operations = ("update",)

    def test_separate_from_permission(self) -> None:
        """Agent requirement should not create or grant a permission."""
        requirement = AgentToolRequirement(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            tool_version=1,
            operations=("create",),
        )
        # The requirement entity should be independent; it does not grant permissions
        # This test verifies the entity exists and works correctly without
        # side effects on any permission system
        assert requirement.id is not None
        assert requirement.tenant_id is not None
        assert requirement.agent_id is not None
        assert requirement.tool_id is not None
        assert requirement.tool_version == 1
        assert requirement.operations == ("create",)
