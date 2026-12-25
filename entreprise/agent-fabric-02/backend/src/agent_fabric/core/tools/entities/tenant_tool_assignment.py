"""Tenant Tool Assignment entity governing tenant availability of tools."""

from enum import StrEnum
from uuid import UUID


class AssignmentStatus(StrEnum):
    PENDING = "pending"
    ACTIVE = "active"
    SUSPENDED = "suspended"
    REVOKED = "revoked"


from dataclasses import dataclass


@dataclass(slots=True)
class TenantToolAssignment:
    """Makes a tool available to a tenant.

    Lifecycle: PENDING → ACTIVE → SUSPENDED → REVOKED

    Revocation must prevent new executions. It must not erase historical
    execution records.
    """

    id: UUID
    tenant_id: UUID
    tool_id: UUID
    status: AssignmentStatus = AssignmentStatus.PENDING

    def activate(self) -> None:
        if self.status not in {
            AssignmentStatus.PENDING,
            AssignmentStatus.SUSPENDED,
        }:
            raise ValueError("Assignment cannot be activated")
        self.status = AssignmentStatus.ACTIVE

    def suspend(self) -> None:
        if self.status != AssignmentStatus.ACTIVE:
            raise ValueError("Only active assignments can be suspended")
        self.status = AssignmentStatus.SUSPENDED

    def revoke(self) -> None:
        if self.status == AssignmentStatus.REVOKED:
            raise ValueError("Assignment is already revoked")
        self.status = AssignmentStatus.REVOKED
