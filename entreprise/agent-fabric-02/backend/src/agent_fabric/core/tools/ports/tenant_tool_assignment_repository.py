"""Repository port for TenantToolAssignment entities."""

from typing import Protocol
from uuid import UUID

from agent_fabric.core.tools.entities.tenant_tool_assignment import (
    TenantToolAssignment,
    AssignmentStatus,
)


class TenantToolAssignmentRepository(Protocol):
    """Repository port for TenantToolAssignment entities.

    All tenant-owned operations must accept tenant_id explicitly.
    Revocation must prevent new executions but must not erase historical
    execution records.
    """

    async def get_by_id(self, assignment_id: UUID) -> TenantToolAssignment | None:
        """Retrieve a tenant-tool assignment by its ID."""

    async def get_active_for_tenant(
        self, tenant_id: UUID, tool_id: UUID
    ) -> TenantToolAssignment | None:
        """Retrieve active assignment for a tenant and tool."""

    async def get_for_tenant(self, tenant_id: UUID) -> list[TenantToolAssignment]:
        """Retrieve all assignments for a tenant."""

    async def add(self, assignment: TenantToolAssignment) -> None:
        """Persist a new tenant-tool assignment."""

    async def update(self, assignment: TenantToolAssignment) -> None:
        """Update an existing tenant-tool assignment."""
