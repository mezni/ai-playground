"""SQLAlchemy repository adapter for AgentToolRequirementModel."""

from uuid import UUID

from sqlalchemy import select

from agent_fabric.infrastructure.persistence.models.tools import (
    AgentToolRequirementModel,
)


class SqlAlchemyAgentToolRequirementRepository:
    """SQLAlchemy adapter for AgentToolRequirement domain entity."""

    def __init__(self, session):
        self.session = session

    async def get_by_id(self, requirement_id: UUID):
        """Retrieve an agent tool requirement by its ID."""
        statement = select(AgentToolRequirementModel).where(
            AgentToolRequirementModel.id == str(requirement_id)
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_for_agent(self, tenant_id: UUID, agent_id: UUID):
        """Retrieve all requirements for a given agent."""
        statement = select(AgentToolRequirementModel).where(
            AgentToolRequirementModel.tenant_id == str(tenant_id),
            AgentToolRequirementModel.agent_id == str(agent_id),
        )
        result = await self.session.execute(statement)
        return result.scalars().all()

    async def add(self, requirement):
        """Persist a new agent tool requirement."""
        model = AgentToolRequirementModel(
            id=str(requirement.id),
            tenant_id=str(requirement.tenant_id),
            agent_id=str(requirement.agent_id),
            tool_id=str(requirement.tool_id),
            version=requirement.version,
            operations=requirement.operations,
        )
        self.session.add(model)

    async def update(self, requirement):
        """Update an existing agent tool requirement."""
        # AgentToolRequirement is frozen; updates are typically handled
        # by creating a new requirement
        pass
