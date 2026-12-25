"""DTOs for tool registry results (application layer)."""

from dataclasses import dataclass
from uuid import UUID


@dataclass
class ToolRegisteredResult:
    """Result of a tool registration operation."""

    tool_id: UUID
    name: str
    status: str
    created_at


@dataclass
class VersionPublishedResult:
    """Result of a version publication operation."""

    version_id: UUID
    tool_id: UUID
    version: int
    status: str
    published_at


@dataclass
class AssignmentActivatedResult:
    """Result of a tool assignment activation."""

    assignment_id: UUID
    tenant_id: UUID
    tool_id: UUID
    status: str


@dataclass
class RequirementDeclaredResult:
    """Result of an agent tool requirement declaration."""

    requirement_id: UUID
    tenant_id: UUID
    agent_id: UUID
    tool_id: UUID
    version: int
    operations: tuple[str, ...]


@dataclass
class PermissionGrantedResult:
    """Result of a permission grant operation."""

    permission_id: UUID
    tenant_id: UUID
    agent_id: UUID
    tool_id: UUID
    allowed_operations: tuple[str, ...]
    granted_at


@dataclass
class OperationRejectedResult:
    """Result when an operation is rejected."""

    reason: str
    operation: str
    available_operations: tuple[str, ...]
