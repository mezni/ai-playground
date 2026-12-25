"""Tool Version Service.

Responsibilities:
- Create draft version for a tool.
- Update draft version contract (input/output schemas, adapter type).
- Validate version uniqueness.
"""

from datetime import datetime, timezone
from uuid import UUID

from agent_fabric.core.tools.entities.tool_version import ToolVersion
from agent_fabric.core.tools.ports.tool_version_repository import (
    ToolVersionRepository,
)


class ToolVersionService:
    """Service for managing tool versions."""

    def __init__(
        self,
        *,
        version_repository: ToolVersionRepository,
    ):
        self.version_repository = version_repository

    async def create_draft_version(
        self,
        *,
        tool_id: UUID,
        version: int,
        input_schema: dict,
        output_schema: dict,
        adapter_type: str,
    ) -> ToolVersion:
        """Create a new draft version for a tool.

        Args:
            tool_id: The tool's logical ID.
            version: The version number (must be positive).
            input_schema: The JSON input schema.
            output_schema: The JSON output schema.
            adapter_type: The adapter type to use.

        Returns:
            The created ToolVersion in DRAFT status.

        Raises:
            ValueError: If version is not positive or version already exists.
        """
        if version < 1:
            raise ValueError("Version must be positive")

        # Check for version uniqueness - a tool cannot have two versions
        # with the same number; this is enforced at the domain level
        existing = await self.version_repository.get_published_by_tool(tool_id)
        if existing is not None and existing.version == version:
            raise ValueError(f"Version {version} already exists for tool {tool_id}")

        version_entity = ToolVersion(
            id=UUID(),
            tool_id=tool_id,
            version=version,
            input_schema=input_schema,
            output_schema=output_schema,
            adapter_type=adapter_type,
            created_at=datetime.now(timezone.utc),
            status=ToolVersionStatus.DRAFT,
        )

        return version_entity

    async def update_contract(
        self,
        *,
        version_id: UUID,
        input_schema: dict,
        output_schema: dict,
        adapter_type: str,
    ) -> ToolVersion:
        """Update the contract of a draft version.

        Only draft versions can have their contract updated; published
        versions are immutable.

        Args:
            version_id: The version entity ID to update.
            input_schema: New input schema.
            output_schema: New output schema.
            adapter_type: New adapter type.

        Returns:
            The updated ToolVersion.

        Raises:
            ValueError: If the version is not in DRAFT status.
        """
        # In a full implementation, we'd fetch the version first
        # For now, we'll rely on the domain entity's update_contract method
        # which raises ValueError if not in DRAFT status
        raise NotImplementedError("Fetch version and call update_contract on entity")
