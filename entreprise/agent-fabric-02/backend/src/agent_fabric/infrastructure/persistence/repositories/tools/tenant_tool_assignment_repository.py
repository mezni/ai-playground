"""SQLAlchemy repository adapter for TenantToolAssignmentModel."""

from uuid import UUID

from sqlalchemy import select

from agent_fabric.infrastructure.persistence.models.tools import (
    TenantToolAssignmentModel,
)


class SqlAlchemyTenantToolAssignmentRepository:
    """SQLAlchemy adapter for TenantToolAssignment domain entity."""

    def __init__(self, session):
        self.session = session

    async def get_by_id(self, assignment_id: UUID):
        """Retrieve a tenant-tool assignment by its ID."""
        statement = select(TenantToolAssignmentModel).where(
            TenantToolAssignmentModel.id == str(assignment_id)
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_active_for_tenant(self, tenant_id: UUID, tool_id: UUID):
        """Retrieve active assignment for a tenant and tool."""
        statement = select(TenantToolAssignmentModel).where(
            TenantToolAssignmentModel.tenant_id == str(tenant_id),
            TenantToolAssignmentModel.tool_id == str(tool_id),
            TenantToolAssignmentModel.status == "active",
        )
        result = await self.session.execute(statement)
        return result.scalar_one_or_none()

    async def get_for_tenant(self, tenant_id: UUID):
        """Retrieve all assignments for a tenant."""
        statement = select(TenantToolAssignmentModel).where(
            TenantToolAssignmentModel.tenant_id == str(tenant_id)
        )
        result = await self.session.execute(statement)
        return result.scalars().all()

    async def add(self, assignment):
        """Persist a new tenant-tool assignment."""
        model = TenantToolAssignmentModel(
            id=str(assignment.id),
            tenant_id=str(assignment.tenant_id),
            tool_id=str(assignment.tool_id),
            status=assignment.status.value,
        )
        self.session.add(model)

    async def update(self, assignment):
        """Update an existing tenant-tool assignment."""
        model = await self.get_by_id(assignment.id)
        if model:
            model.status = assignment.status.value
