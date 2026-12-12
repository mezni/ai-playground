class IdentityDomainError(Exception):
    """Base exception for Identity domain errors."""


class InvalidEmailError(IdentityDomainError):
    """Raised when an email address is invalid."""


class UserAlreadyActiveError(IdentityDomainError):
    """Raised when an activation is attempted on an active user."""


class UserAlreadyInactiveError(IdentityDomainError):
    """Raised when a deactivation is attempted on an inactive user."""


class UserLockedError(IdentityDomainError):
    """Raised when an operation is not permitted on a locked user."""


class UserMustHaveAtLeastOneRoleError(IdentityDomainError):
    """Raised when removing the last assigned role."""


class RoleAlreadyAssignedError(IdentityDomainError):
    """Raised when a role is assigned twice."""


class RoleNotAssignedError(IdentityDomainError):
    """Raised when attempting to remove an unassigned role."""


class InvalidRoleNameError(IdentityDomainError):
    """Raised when a role name is invalid."""


class RoleAlreadyExistsError(IdentityDomainError):
    """Raised when a role with the same name already exists."""


class SystemRoleModificationError(IdentityDomainError):
    """Raised when a protected system role is modified illegally."""


class PermissionAlreadyAssignedError(IdentityDomainError):
    """Raised when a permission is assigned twice."""


class PermissionNotAssignedError(IdentityDomainError):
    """Raised when removing a permission that is not assigned."""


class UserNotFound(IdentityDomainError):
    """Raised when a user is not found."""
