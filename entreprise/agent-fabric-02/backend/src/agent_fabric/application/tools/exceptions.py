"""Application-level exceptions for tool registry operations."""

from __future__ import annotations

from typing import Final


class ToolRegistryError(Exception):
    """Base exception for tool registry application errors."""


class DuplicateToolNameError(ToolRegistryError):
    """Raised when attempting to register a tool with a name that already exists."""

    def __init__(self, name: str) -> None:
        self.name = name
        super().__init__(f"Tool name '{name}' already exists")


class InvalidVersionError(ToolRegistryError):
    """Raised when a version operation is invalid."""

    def __init__(self, message: str) -> None:
        self.message = message
        super().__init__(message)


class UnauthorizedError(ToolRegistryError):
    """Raised when the actor is not authorized to perform the operation."""

    def __init__(self, operation: str, reason: str | None = None) -> None:
        self.operation = operation
        self.reason = reason
        super().__init__(
            f"Unauthorized to {operation}: {reason}" if reason else f"Unauthorized to {operation}"
        )


class VersionNotDraftError(ToolRegistryError):
    """Raised when trying to modify a non-draft version."""

    def __init__(self, version_status: str, expected: str = "DRAFT") -> None:
        self.version_status = version_status
        self.expected = expected
        super().__init__(f"Version is '{version_status}', expected '{expected}'")


class PermissionAlreadyRevokedError(ToolRegistryError):
    """Raised when trying to revoke an already revoked permission."""

    def __init__(self, permission_id: UUID) -> None:
        self.permission_id = permission_id
        super().__init__(f"Permission {permission_id} is already revoked")


class PermissionNotFoundError(ToolRegistryError):
    """Raised when a permission is not found."""

    def __init__(self, permission_id: UUID) -> None:
        self.permission_id = permission_id
        super().__init__(f"Permission {permission_id} not found")


class AssignmentNotFoundError(ToolRegistryError):
    """Raised when an assignment is not found."""

    def __init__(self, assignment_id: UUID) -> None:
        self.assignment_id = assignment_id
        super().__init__(f"Assignment {assignment_id} not found")


class TenantNotActiveError(ToolRegistryError):
    """Raised when the tenant is not active."""

    def __init__(self, tenant_id: UUID) -> None:
        self.tenant_id = tenant_id
        super().__init__(f"Tenant {tenant_id} is not active")


class ToolNotActiveError(ToolRegistryError):
    """Raised when the tool is not active."""

    def __init__(self, tool_id: UUID) -> None:
        self.tool_id = tool_id
        super().__init__(f"Tool {tool_id} is not active")


class VersionNotPublishedError(ToolRegistryError):
    """Raised when trying to publish a non-draft version."""

    def __init__(self, version_id: UUID) -> None:
        self.version_id = version_id
        super().__init__(f"Version {version_id} is not in DRAFT status")


class UnknownOperationError(ToolRegistryError):
    """Raised when an operation is not recognized."""

    def __init__(self, operation: str, available: tuple[str, ...]) -> None:
        self.operation = operation
        self.available = available
        super().__init__(f"Operation '{operation}' is unknown. Available: {available}")
