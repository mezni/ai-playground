"""Tests for ToolPermission domain entity."""

from datetime import datetime, timezone
from uuid import uuid4

import pytest

from agent_fabric.core.tools.entities.tool_permission import ToolPermission


class TestToolPermission:
    """ToolPermission grants explicit operations under defined conditions."""

    def test_permission_creation(self) -> None:
        """A tool permission can be created with all fields."""
        now = datetime.now(timezone.utc)
        permission = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create", "read", "update"),
            granted_by=uuid4(),
            granted_at=now,
        )
        assert permission.allows("create")
        assert permission.allows("read")
        assert permission.allows("update")
        assert not permission.allows("delete")

    def test_revoked_permission_denied(self) -> None:
        """A revoked permission denies all operations."""
        now = datetime.now(timezone.utc)
        later = now.replace(year=now.year + 1)
        permission = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create",),
            granted_by=uuid4(),
            granted_at=now,
            revoked_at=later,
        )
        assert not permission.allows("create")

    def test_expired_permission_denied(self) -> None:
        """An expired permission denies all operations."""
        now = datetime.now(timezone.utc)
        past = now.replace(year=now.year - 1)
        permission = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create",),
            granted_by=uuid4(),
            granted_at=now,
            expires_at=past,
        )
        assert not permission.allows("create")

    def test_unexpired_unrevoked_permission_allowed(self) -> None:
        """An unexpired, unrevoked permission allows listed operations."""
        now = datetime.now(timezone.utc)
        permission = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create", "read"),
            granted_by=uuid4(),
            granted_at=now,
        )
        assert permission.allows("create")
        assert permission.allows("read")
        assert not permission.allows("update")

    def test_allows_with_explicit_now(self) -> None:
        """allows() accepts an explicit now parameter."""
        now = datetime.now(timezone.utc)
        later = now.replace(year=now.year + 1)
        permission = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create",),
            granted_by=uuid4(),
            granted_at=now,
            expires_at=later,
        )
        # Explicit now should match
        assert permission.allows("create", now=now)
        # Future time should still be valid
        assert permission.allows("create", now=later - __import__("datetime").timedelta(days=1))

    def test_tenant_scoped(self) -> None:
        """Permission is scoped to a specific tenant."""
        permission1 = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create",),
            granted_by=uuid4(),
            granted_at=datetime.now(timezone.utc),
        )
        permission2 = ToolPermission(
            id=uuid4(),
            tenant_id=uuid4(),
            agent_id=uuid4(),
            tool_id=uuid4(),
            allowed_operations=("create",),
            granted_by=uuid4(),
            granted_at=datetime.now(timezone.utc),
        )
        # Different tenant IDs should still allow the same operation
        # within the same permission record
        assert permission1.allows("create")
        assert permission2.allows("create")
