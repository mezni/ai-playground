"""Repository port for ToolInstallation entities."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.tool_installation import ToolInstallation


class ToolInstallationRepository(Protocol):
    """Repository port for ToolInstallation entities.

    configuration_reference and secret_reference are references managed by
    platform infrastructure. Secret values must be resolved through the
    existing SecretProvider and CredentialResolver architecture.
    """

    async def get_by_tool_version(
        self, tool_id: UUID, tool_version: int
    ) -> ToolInstallation | None:
        """Retrieve installation for a specific tool and version."""

    async def add(self, installation: ToolInstallation) -> None:
        """Persist a new tool installation."""

    async def update(self, installation: ToolInstallation) -> None:
        """Update an existing tool installation."""
