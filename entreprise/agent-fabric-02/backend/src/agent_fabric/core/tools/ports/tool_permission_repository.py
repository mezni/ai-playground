"""Repository port for ToolPermission entities."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.tool_permission import ToolPermission


class ToolPermissionRepository(Protocol):
    """Repository port for ToolPermission entities.

    Tenant-scoped authorization records. Permission evaluation should receive
    an explicit clock/time value instead of relying on system time inside the
    entity.
    """

    async def get_by_id(self, permission_id: UUID) -> ToolPermission | None:
        """Retrieve a tool permission by its ID."""

    async def get_for_tenant(self, tenant_id: UUID) -> list[ToolPermission]:
        """Retrieve all permissions for a tenant."""

    async def get_for_agent(self, tenant_id: UUID, agent_id: UUID) -> list[ToolPermission]:
        """Retrieve all permissions for a given agent and tenant."""

    async def add(self, permission: ToolPermission) -> None:
        """Persist a new tool permission."""

    async def update(self, permission: ToolPermission) -> None:
        """Update an existing tool permission."""
