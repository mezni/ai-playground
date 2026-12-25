"""Authorization policy port for tool-related operations."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.tool_permission import ToolPermission


class ToolAuthorizationPolicy(Protocol):
    """Authorization policy for tool-related operations.

    Central security rule: Registering a tool, assigning it to a tenant,
    or declaring it as an agent requirement must never implicitly grant
    execution permission.
    """

    async def require_tool_admin(self, *, actor_id: UUID) -> None:
        """Require that the actor has tool administration authority."""

    async def can_grant_permission(self, *, actor_id: UUID, tenant_id: UUID) -> bool:
        """Check if an actor can grant permissions to a tenant."""

    async def can_assign_tool(self, *, actor_id: UUID, tenant_id: UUID) -> bool:
        """Check if an actor can assign tools to a tenant."""

    async def can_require_tool(self, *, actor_id: UUID, tenant_id: UUID) -> bool:
        """Check if an actor can declare agent tool requirements."""
