"""Repository port for AgentToolRequirement entities."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.agent_tool_requirement import (
    AgentToolRequirement,
)


class AgentToolRequirementRepository(Protocol):
    """Repository port for AgentToolRequirement entities.

    Agent requirements express a dependency. They cannot create, modify, or
    grant ToolPermission.
    """

    async def get_by_id(self, requirement_id: UUID) -> AgentToolRequirement | None:
        """Retrieve an agent tool requirement by its ID."""

    async def get_for_agent(self, tenant_id: UUID, agent_id: UUID) -> list[AgentToolRequirement]:
        """Retrieve all requirements for a given agent."""

    async def add(self, requirement: AgentToolRequirement) -> None:
        """Persist a new agent tool requirement."""

    async def update(self, requirement: AgentToolRequirement) -> None:
        """Update an existing agent tool requirement (frozen entity, typically no-op)."""
