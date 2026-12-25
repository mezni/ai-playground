"""Repository port for ToolDefinition entities."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.tool_definition import ToolDefinition


class ToolDefinitionRepository(Protocol):
    """Repository port for ToolDefinition entities.

    All tenant-owned operations must accept tenant_id explicitly.
    Never retrieve a tenant-owned record by ID alone and rely on the
    service to remember to check its tenant afterward.
    """

    async def get_by_id(self, tool_id: UUID) -> ToolDefinition | None:
        """Retrieve a tool definition by its logical ID."""

    async def get_by_name(self, name: str) -> ToolDefinition | None:
        """Retrieve a tool definition by its logical name."""

    async def get_for_tenant(self, tenant_id: UUID, tool_id: UUID) -> ToolDefinition | None:
        """Retrieve a tool definition for a specific tenant."""

    async def add(self, tool: ToolDefinition) -> None:
        """Persist a new tool definition."""

    async def update(self, tool: ToolDefinition) -> None:
        """Update an existing tool definition."""
