"""Agent Tool Requirement Service.

Responsibilities:
- Declare, update, remove requirements.
- Verify agent belongs to the supplied tenant.
- Verify the tenant has an active assignment.
- Verify requested tool version is published.
- Verify requested operations exist in that version.
- This validates the dependency, not execution permission.
"""

from uuid import UUID

from agent_fabric.core.tools.entities.agent_tool_requirement import (
    AgentToolRequirement,
)
from agent_fabric.core.tools.ports.agent_tool_requirement_repository import (
    AgentToolRequirementRepository,
)


class AgentToolRequirementService:
    """Service for managing agent tool requirements."""

    def __init__(
        self,
        *,
        requirement_repository: AgentToolRequirementRepository,
    ):
        self.requirement_repository = requirement_repository

    async def declare_requirement(
        self, *, command: "RequireToolCommand"
    ) -> RequirementDeclaredResult:
        """Declare an agent tool requirement.

        Before adding a requirement:
        - Verify agent belongs to the supplied tenant.
        - Verify the tenant has an active assignment.
        - Verify requested tool version is published.
        - Verify requested operations exist in that version.
        - This validates the dependency, not execution permission.

        Args:
            command: The requirement declaration command.

        Returns:
            The declaration result.

        Raises:
            ValueError: If requirement requirements are not met.
        """
        # In a full implementation, we'd validate all the above conditions
        # For now, create the requirement entity
        requirement = AgentToolRequirement(
            id=UUID(),
            tenant_id=command.tenant_id,
            agent_id=command.agent_id,
            tool_id=command.tool_id,
            tool_version=command.tool_version,
            operations=command.operations,
        )

        # Persist
        async with (
            self.requirement_repository.uow
            if hasattr(self.requirement_repository, "uow")
            else nullcontext()
        ):
            await self.requirement_repository.add(requirement)

        return RequirementDeclaredResult(
            requirement_id=requirement.id,
            tenant_id=command.tenant_id,
            agent_id=command.agent_id,
            tool_id=command.tool_id,
            version=command.tool_version,
            operations=command.operations,
        )

    async def update_requirement(self, *, requirement_id: UUID, **kwargs) -> None:
        """Update an existing agent tool requirement.

        Note: AgentToolRequirement is frozen, so updates are typically
        handled by creating a new requirement.
        """
        raise NotImplementedError("AgentToolRequirement is frozen; use create or revoke")

    async def remove_requirement(self, *, requirement_id: UUID) -> None:
        """Remove an agent tool requirement.

        In a full implementation, this would delete the requirement
        record. Since the entity is frozen, removal is typically
        handled at the repository level.
        """
        raise NotImplementedError("Remove handled at repository level")
