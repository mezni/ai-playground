"""SQLAlchemy repository adapter for ToolVersionModel."""

from uuid import UUID

from sqlalchemy import select

from agent_fabric.infrastructure.persistence.models.tools import (
    ToolVersionModel,
)


class SqlAlchemyToolVersionRepository:
    """SQLAlchemy adapter for ToolVersion domain entity."""

    def __init__(self, session):
        self.session = session

    async def get_by_id(self, version_id: UUID):
        """Retrieve a tool version by its ID."""
        statement = select(ToolVersionModel).where(
            ToolVersionModel.id == str(version_id)
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_published_by_tool(self, tool_id: UUID):
        """Retrieve the published version for a given tool."""
        statement = select(ToolVersionModel).where(
            ToolVersionModel.tool_id == str(tool_id),
            ToolVersionModel.status == "published",
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_draft_by_tool(self, tool_id: UUID):
        """Retrieve the draft version for a given tool."""
        statement = select(ToolVersionModel).where(
            ToolVersionModel.tool_id == str(tool_id),
            ToolVersionModel.status == "draft",
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def add(self, version):
        """Persist a new tool version."""
        model = ToolVersionModel(
            id=str(version.id),
            tool_id=str(version.tool_id),
            version=version.version,
            input_schema=version.input_schema,
            output_schema=version.output_schema,
            adapter_type=version.adapter_type,
            status=version.status.value,
            created_at=str(version.created_at),
        )
        self.session.add(model)

    async def update(self, version):
        """Update an existing tool version (draft only)."""
        # In a full implementation, we'd fetch the existing model and update fields
        # Published versions are immutable at the domain level
        pass
