from dataclasses import dataclass
from uuid import UUID


"""Tool Installation entity representing platform-level adapter capability.

configuration_reference and secret_reference are references managed by
platform infrastructure. Secret values must be resolved through the existing
SecretProvider and CredentialResolver architecture.
"""

from uuid import UUID


class ToolInstallationStatus(StrEnum):
    INSTALLED = "installed"
    CONFIGURING = "configuring"
    FAILED = "failed"
    UNINSTALLING = "uninstalling"


@dataclass(frozen=True, slots=True)
class ToolInstallation:
    """Platform-level adapter installation/configuration.

    Does NOT contain raw credentials. Only references to managed secrets.
    """

    id: UUID
    tool_id: UUID
    tool_version: int
    adapter_type: str
    environment: str
    configuration_reference: str | None = None
    secret_reference: str | None = None
    status: ToolInstallationStatus = ToolInstallationStatus.INSTALLED
    installed_at: datetime | None = None
    installed_by: UUID | None = None
