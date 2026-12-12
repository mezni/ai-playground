class IdentityApplicationError(Exception):
    """Base exception for Identity application errors."""


class EmailAlreadyRegisteredError(IdentityApplicationError):
    """Raised when an email is already registered."""


class DefaultRoleNotFoundError(IdentityApplicationError):
    """Raised when the default user role cannot be found."""


class RoleNameAlreadyExistsError(IdentityApplicationError):
    """Raised when a role name is already registered."""
