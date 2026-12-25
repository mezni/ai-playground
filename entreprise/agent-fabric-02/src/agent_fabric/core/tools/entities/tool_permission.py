"""Tool Permission entity granting explicit operations under defined conditions.

Tenant-scoped authorization records. In production, permission evaluation
should receive an explicit clock/time value instead of relying on system
time inside the entity.

This first model represents agent-level permissions; actor-level constraints,
environment, resource scope, and policy conditions will be expanded in the
authorization step.
"""

from dataclasses import dataclass
from datetime import datetime, timezone
from uuid import UUID


@dataclass(frozen=True, slots=True)
class ToolPermission:
    """Tenant-scoped authorization for agent tool operations."""

    id: UUID
    tenant_id: UUID
    agent_id: UUID
    tool_id: UUID
    allowed_operations: tuple[str, ...]
    granted_by: UUID
    granted_at: datetime
    expires_at: datetime | None = None
    revoked_at: datetime | None = None

    def allows(self, operation: str, *, now: datetime | None = None) -> bool:
        """Check if this permission allows a given operation.

        Args:
            operation: The operation name to check.
            now: Optional explicit time reference; defaults to current UTC time.

        Returns:
            True if the permission allows the operation, False otherwise.
        """
        if self.revoked_at is not None:
            return False

        if self.expires_at is not None:
            check_time = now if now is not None else datetime.now(timezone.utc)
            if check_time >= self.expires_at:
                return False

        return operation in self.allowed_operations
