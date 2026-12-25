"""Tests for TenantToolAssignment domain entity."""

from uuid import uuid4

import pytest

from agent_fabric.core.tools.entities.tenant_tool_assignment import (
    TenantToolAssignment,
    AssignmentStatus,
)


class TestTenantToolAssignmentStatus:
    """Status enum values."""

    def test_status_enum_values(self) -> None:
        assert AssignmentStatus.PENDING.value == "pending"
        assert AssignmentStatus.ACTIVE.value == "active"
        assert AssignmentStatus.SUSPENDED.value == "suspended"
        assert AssignmentStatus.REVOKED.value == "revoked"


class TestTenantToolAssignmentLifecycle:
    """Lifecycle: PENDING → ACTIVE → SUSPENDED → REVOKED."""

    def test_pending_to_activation(self) -> None:
        """A pending assignment can be activated."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.PENDING,
        )
        assert assignment.status == AssignmentStatus.PENDING
        assignment.activate()
        assert assignment.status == AssignmentStatus.ACTIVE

    def test_only_pending_or_suspended_can_be_activated(self) -> None:
        """Only PENDING or SUSPENDED assignments can be activated."""
        # ACTIVE assignment should not be able to activate again
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.ACTIVE,
        )
        with pytest.raises(ValueError, match="Assignment cannot be activated"):
            assignment.activate()

        # REVOKED assignment should not be able to activate
        assignment.status = AssignmentStatus.REVOKED
        with pytest.raises(ValueError, match="Assignment cannot be activated"):
            assignment.activate()

    def test_active_to_suspension(self) -> None:
        """An active assignment can be suspended."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.ACTIVE,
        )
        assert assignment.status == AssignmentStatus.ACTIVE
        assignment.suspend()
        assert assignment.status == AssignmentStatus.SUSPENDED

    def test_only_active_can_be_suspended(self) -> None:
        """Only ACTIVE assignments can be suspended."""
        # PENDING assignment should not be able to suspend
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.PENDING,
        )
        with pytest.raises(ValueError, match="Only active assignments can be suspended"):
            assignment.suspend()

        # REVOKED assignment should not be able to suspend
        assignment.status = AssignmentStatus.REVOKED
        with pytest.raises(ValueError, match="Only active assignments can be suspended"):
            assignment.suspend()

    def test_suspended_to_reactivation(self) -> None:
        """A suspended assignment can be reactivated."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.SUSPENDED,
        )
        assignment.activate()
        assert assignment.status == AssignmentStatus.ACTIVE

    def test_revoked_cannot_be_reactivated(self) -> None:
        """A revoked assignment cannot be reactivated."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.REVOKED,
        )
        with pytest.raises(ValueError, match="Assignment cannot be activated"):
            assignment.activate()

    def test_revocation_idempotent(self) -> None:
        """Revoking an already revoked assignment raises ValueError."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.PENDING,
        )
        assignment.revoke()
        assert assignment.status == AssignmentStatus.REVOKED
        with pytest.raises(ValueError, match="Assignment is already revoked"):
            assignment.revoke()


class TestTenantToolAssignmentInitialization:
    """TenantToolAssignment initialization and attribute access."""

    def test_init_sets_all_attributes(self) -> None:
        """All attributes are set correctly at initialization."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
            status=AssignmentStatus.PENDING,
        )
        assert assignment.id
        assert assignment.tenant_id
        assert assignment.tool_id
        assert assignment.status == AssignmentStatus.PENDING

    def test_status_defaults_to_pending(self) -> None:
        """Status defaults to PENDING when not specified."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
        )
        assert assignment.status == AssignmentStatus.PENDING


class TestTenantToolAssignmentTenantToolLink:
    """Tenant-tool linkage validation."""

    def test_unique_tenant_tool_pair(self) -> None:
        """Each assignment links one tenant to one tool."""
        assignment = TenantToolAssignment(
            id=uuid4(),
            tenant_id=uuid4(),
            tool_id=uuid4(),
        )
        assert assignment.tenant_id is not None
        assert assignment.tool_id is not None
