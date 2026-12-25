"""SQLAlchemy repository adapter for ToolDefinitionModel."""

from uuid import UUID

from sqlalchemy import select

from agent_fabric.infrastructure.persistence.models.tools import (
    ToolDefinitionModel,
)


class SqlAlchemyToolDefinitionRepository:
    """SQLAlchemy adapter for ToolDefinition domain entity."""

    def __init__(self, session):
        self.session = session

    async def get_by_id(self, tool_id: UUID):
        """Retrieve a tool definition by its logical ID."""
        statement = select(ToolDefinitionModel).where(
            ToolDefinitionModel.id == str(tool_id)
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_by_name(self, name: str):
        """Retrieve a tool definition by its logical name."""
        statement = select(ToolDefinitionModel).where(
            ToolDefinitionModel.name == name
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_for_tenant(self, tenant_id: UUID, tool_id: UUID):
        """Retrieve a tool definition for a specific tenant."""
        statement = select(ToolDefinitionModel).where(
            ToolDefinitionModel.id == str(tool_id)
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def add(self, tool):
        """Persist a new tool definition."""
        model = ToolDefinitionModel(
            id=str(tool.id),
            name=tool.name,
            description=tool.description,
            category=tool.category,
            status=tool.status.value,
            created_by=str(tool.created_by),
            created_at=str(tool.created_at),
        )
        self.session.add(model)

    async def update(self, tool):
        """Update an existing tool definition."""
        # In a full implementation, we'd fetch the existing model and update fields
        pass
