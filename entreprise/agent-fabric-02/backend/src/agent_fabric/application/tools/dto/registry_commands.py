"""DTOs for tool registry commands (application layer)."""

from dataclasses import dataclass
from uuid import UUID


@dataclass
class RegisterToolCommand:
    """Command to register a new tool definition."""

    name: str
    description: str
    category: str
    actor_id: UUID


@dataclass
class PublishVersionCommand:
    """Command to publish a tool version."""

    tool_id: UUID
    version: int
    input_schema: dict
    output_schema: dict
    adapter_type: str
    actor_id: UUID


@dataclass
class AssignToolCommand:
    """Command to assign a tool to a tenant."""

    tenant_id: UUID
    tool_id: UUID
    version: int
    actor_id: UUID


@dataclass
class RequireToolCommand:
    """Command to declare an agent tool requirement."""

    tenant_id: UUID
    agent_id: UUID
    tool_id: UUID
    tool_version: int
    operations: tuple[str, ...]
    actor_id: UUID


@dataclass
class GrantPermissionCommand:
    """Command to grant a tool permission."""

    tenant_id: UUID
    agent_id: UUID
    tool_id: UUID
    allowed_operations: tuple[str, ...]
    granted_by: UUID


@dataclass
class RevokeAssignmentCommand:
    """Command to revoke a tool assignment."""

    tenant_id: UUID
    assignment_id: UUID
    actor_id: UUID
