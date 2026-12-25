"""Agent Tool Requirement entity declaring what tools an agent needs.

This entity only expresses a dependency. It cannot create, modify, or grant
ToolPermission. The purpose is documentation of agent requirements, not
authorization.
"""

from dataclasses import dataclass
from uuid import UUID


@dataclass(frozen=True, slots=True)
class AgentToolRequirement:
    """Declares the tool/version and operations an agent needs.

    This entity only expresses a dependency. It cannot create, modify, or
    grant ToolPermission.
    """

    id: UUID
    tenant_id: UUID
    agent_id: UUID
    tool_id: UUID
    tool_version: int
    operations: tuple[str, ...]

    def __post_init__(self) -> None:
        if self.tool_version < 1:
            raise ValueError("Tool version must be positive")
        if not self.operations:
            raise ValueError("At least one operation is required")

    def requires_operation(self, operation: str) -> bool:
        """Check if this requirement includes a specific operation."""
        return operation in self.operations
