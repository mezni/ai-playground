"""Repository port for ToolVersion entities."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.tool_version import ToolVersion


class ToolVersionRepository(Protocol):
    """Repository port for ToolVersion entities.

    All tenant-owned operations must accept tenant_id explicitly.
    """

    async def get_by_id(self, version_id: UUID) -> ToolVersion | None:
        """Retrieve a tool version by its ID."""

    async def get_published_by_tool(self, tool_id: UUID) -> ToolVersion | None:
        """Retrieve the published version for a given tool."""

    async def get_draft_by_tool(self, tool_id: UUID) -> ToolVersion | None:
        """Retrieve the draft version for a given tool."""

    async def add(self, version: ToolVersion) -> None:
        """Persist a new tool version."""

    async def update(self, version: ToolVersion) -> None:
        """Update an existing tool version (draft only)."""
