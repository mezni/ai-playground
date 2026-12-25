"""SQLAlchemy repository adapter for ToolInstallationModel."""

from uuid import UUID

from sqlalchemy import select

from agent_fabric.infrastructure.persistence.models.tools import (
    ToolInstallationModel,
)


class SqlAlchemyToolInstallationRepository:
    """SQLAlchemy adapter for ToolInstallation domain entity."""

    def __init__(self, session):
        self.session = session

    async def get_by_tool_version(self, tool_id: UUID, tool_version: int):
        """Retrieve installation for a specific tool and version."""
        statement = select(ToolInstallationModel).where(
            ToolInstallationModel.tool_id == str(tool_id),
            ToolInstallationModel.tool_version == tool_version,
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def add(self, installation):
        """Persist a new tool installation."""
        model = ToolInstallationModel(
            id=str(installation.id),
            tool_id=str(installation.tool_id),
            tool_version=installation.tool_version,
            environment=installation.environment,
            configuration_reference=installation.configuration_reference,
            secret_reference=installation.secret_reference,
            status=installation.status.value,
        )
        self.session.add(model)

    async def update(self, installation):
        """Update an existing tool installation."""
        pass
