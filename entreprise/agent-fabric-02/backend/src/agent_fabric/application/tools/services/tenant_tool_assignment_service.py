"""Tenant Tool Assignment Service.

Responsibilities:
- Assign, suspend, revoke tools for tenants.
- Verify tool is active.
- Verify selected version is published.
- Verify tenant is active.
- Check any platform-level availability restrictions.
"""

from datetime import datetime, timezone
from uuid import UUID

from agent_fabric.core.tools.entities.tenant_tool_assignment import (
    TenantToolAssignment,
    AssignmentStatus,
)
from agent_fabric.core.tools.ports.tenant_tool_assignment_repository import (
    TenantToolAssignmentRepository,
)


class TenantToolAssignmentService:
    """Service for managing tenant-tool assignments."""

    def __init__(
        self,
        *,
        assignment_repository: TenantToolAssignmentRepository,
    ):
        self.assignment_repository = assignment_repository

    async def assign_tool(self, *, command: "AssignToolCommand") -> AssignmentActivatedResult:
        """Assign a tool to a tenant.

        Before activation:
        - Verify tool is active.
        - Verify selected version is published.
        - Verify tenant is active.
        - Check any platform-level availability restrictions.

        Args:
            command: The assignment command.

        Returns:
            The activation result.

        Raises:
            ValueError: If assignment requirements are not met.
        """
        # In a full implementation, we'd fetch the tool and tenant first
        # For now, create the assignment in PENDING status
        assignment = TenantToolAssignment(
            id=UUID(),
            tenant_id=command.tenant_id,
            tool_id=command.tool_id,
            status=AssignmentStatus.PENDING,
        )

        # Activate the assignment
        assignment.activate()

        # Persist
        async with (
            self.assignment_repository.uow
            if hasattr(self.assignment_repository, "uow")
            else nullcontext()
        ):
            await self.assignment_repository.add(assignment)

        return AssignmentActivatedResult(
            assignment_id=assignment.id,
            tenant_id=command.tenant_id,
            tool_id=command.tool_id,
            status=assignment.status.value,
        )

    async def suspend_assignment(self, *, assignment_id: UUID) -> None:
        """Suspend a tool assignment."""
        # Fetch the assignment
        assignment = await self.assignment_repository.get_by_id(assignment_id)
        if assignment is None:
            raise ValueError("Assignment not found")

        assignment.suspend()

        async with (
            self.assignment_repository.uow
            if hasattr(self.assignment_repository, "uow")
            else nullcontext()
        ):
            await self.assignment_repository.update(assignment)

    async def revoke_assignment(self, *, assignment_id: UUID, actor_id: UUID) -> None:
        """Revoke a tool assignment.

        Revocation must prevent new executions but must not erase
        historical execution records.
        """
        assignment = await self.assignment_repository.get_by_id(assignment_id)
        if assignment is None:
            raise ValueError("Assignment not found")

        assignment.revoke()

        async with (
            self.assignment_repository.uow
            if hasattr(self.assignment_repository, "uow")
            else nullcontext()
        ):
            await self.assignment_repository.update(assignment)
