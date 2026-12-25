"""SQLAlchemy repository adapter for ToolPermissionModel."""

from uuid import UUID

from sqlalchemy import select

from agent_fabric.infrastructure.persistence.models.tools import (
    ToolPermissionModel,
)


class SqlAlchemyToolPermissionRepository:
    """SQLAlchemy adapter for ToolPermission domain entity."""

    def __init__(self, session):
        self.session = session

    async def get_by_id(self, permission_id: UUID):
        """Retrieve a tool permission by its ID."""
        statement = select(ToolPermissionModel).where(
            ToolPermissionModel.id == str(permission_id)
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_for_tenant(self, tenant_id: UUID):
        """Retrieve all permissions for a tenant."""
        statement = select(ToolPermissionModel).where(
            ToolPermissionModel.tenant_id == str(tenant_id)
        )
        result = await self.session.execute(statement)
        return result.scalars().all()

    async def get_for_agent(self, tenant_id: UUID, agent_id: UUID):
        """Retrieve all permissions for a given agent and tenant."""
        statement = select(ToolPermissionModel).where(
            ToolPermissionModel.tenant_id == str(tenant_id),
            ToolPermissionModel.agent_id == str(agent_id),
        )
        result = await self.session.execute(statement)
        return result.scalars().all()

    async def add(self, permission):
        """Persist a new tool permission."""
        model = ToolPermissionModel(
            id=str(permission.id),
            tenant_id=str(permission.tenant_id),
            agent_id=str(permission.agent_id),
            tool_id=str(permission.tool_id),
            allowed_operations=permission.allowed_operations,
            granted_by=str(permission.granted_by),
            granted_at=str(permission.granted_at),
            expires_at=str(permission.expires_at) if permission.expires_at else None,
            revoked_at=str(permission.revoked_at) if permission.revoked_at else None,
        )
        self.session.add(model)

    async def update(self, permission):
        """Update an existing tool permission."""
        model = await self.get_by_id(permission.id)
        if model:
            model.allowed_operations = permission.allowed_operations
            model.granted_by = str(permission.granted_by)
            model.granted_at = str(permission.granted_at)
            model.expires_at = str(permission.expires_at) if permission.expires_at else None
            model.revoked_at = str(permission.revoked_at) if permission.revoked_at else None
