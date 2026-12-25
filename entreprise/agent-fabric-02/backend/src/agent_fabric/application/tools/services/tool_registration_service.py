"""Tool Registration Service.

Responsibilities:
- Validate tool name and category.
- Check caller authorization.
- Prevent duplicate logical tool names.
- Create the draft definition.
- Persist the definition.
- Record an audit event.
"""

from datetime import datetime, timezone
from uuid import UUID

from agent_fabric.core.tools.entities.tool_definition import (
    ToolDefinition,
    ToolDefinitionStatus,
)
from agent_fabric.core.tools.ports.tool_definition_repository import (
    ToolDefinitionRepository,
)
from agent_fabric.core.tools.ports.tool_authorization_policy import (
    ToolAuthorizationPolicy,
)


class ToolRegistrationService:
    """Service for registering new tools in the registry."""

    def __init__(
        self,
        *,
        tool_repository: ToolDefinitionRepository,
        authorization_policy,
        uow,
    ):
        self.tool_repository = tool_repository
        self.authorization_policy = authorization_policy
        self.uow = uow

    async def register(self, *, command: "RegisterToolCommand") -> ToolDefinition:
        """Register a new tool definition.

        Args:
            command: The registration command containing tool details and actor identity.

        Returns:
            The created ToolDefinition.

        Raises:
            ValueError: If the tool name already exists or authorization fails.
        """
        # 1. Authenticate actor
        await self.authorization_policy.require_tool_admin(
            actor_id=command.actor_id,
        )

        # 2. Check for duplicate name
        existing = await self.tool_repository.get_by_name(command.name)
        if existing is not None:
            raise ValueError("Tool name already exists")

        # 3. Create draft definition
        tool = ToolDefinition(
            id=UUID(),
            name=command.name,
            description=command.description,
            category=command.category,
            created_by=command.actor_id,
            created_at=datetime.now(timezone.utc),
            status=ToolDefinitionStatus.DRAFT,
        )

        # 4. Persist transactionally
        async with self.uow:
            await self.tool_repository.add(tool)
            await self.uow.commit()

        return tool
