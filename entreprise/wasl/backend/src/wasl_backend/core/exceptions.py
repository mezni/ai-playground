class ProjectNotFoundError(Exception):
    """Raised when a project cannot be found."""


class ProjectValidationError(Exception):
    """Raised when project business validation fails."""
