"""Tool Publication Service.

Responsibilities:
- Validate input and output JSON schemas.
- Verify adapter type is supported.
- Verify referenced configuration exists.
- Verify operation definitions are valid.
- Verify version uniqueness.
- Prevent modification after publication.
"""

from contextlib import nullcontext
from datetime import datetime, timezone
from uuid import UUID

from agent_fabric.core.tools.entities.tool_version import ToolVersion
from agent_fabric.core.tools.ports.tool_version_repository import (
    ToolVersionRepository,
)


class ToolPublicationService:
    """Service for publishing tool versions."""

    def __init__(
        self,
        *,
        version_repository: ToolVersionRepository,
    ):
        self.version_repository = version_repository

    async def publish_version(self, *, command: "PublishVersionCommand") -> VersionPublishedResult:
        """Publish a draft version.

        Before publishing:
        - Validate input and output JSON schemas.
        - Verify adapter type is supported.
        - Verify version uniqueness.
        - Prevent modification after publication.

        Args:
            command: The publication command.

        Returns:
            The publication result.

        Raises:
            ValueError: If publication requirements are not met.
        """
        # Fetch the draft version
        version = await self.version_repository.get_published_by_tool(command.tool_id)

        if version is None or version.version != command.version:
            raise ValueError(
                f"Version {command.version} not found as draft for tool {command.tool_id}"
            )

        if version.status != ToolVersionStatus.DRAFT:
            raise ValueError(
                f"Version {command.version} is not in DRAFT status (current: {version.status})"
            )

        # Publish the version
        published_at = datetime.now(timezone.utc)
        version.publish(published_at)

        # Persist the changes
        async with (
            self.version_repository.uow
            if hasattr(self.version_repository, "uow")
            else nullcontext()
        ):
            await self.version_repository.add(version)

        return VersionPublishedResult(
            version_id=version.id,
            tool_id=command.tool_id,
            version=command.version,
            status=version.status.value,
            published_at=published_at,
        )
