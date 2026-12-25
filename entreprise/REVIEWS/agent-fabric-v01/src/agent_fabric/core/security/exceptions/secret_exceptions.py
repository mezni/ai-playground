from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from agent_fabric.core.llm.exceptions.llm_exceptions import LLMError


class CredentialError(LLMError):
    """Base exception for all credential-related errors."""

    pass


@dataclass
class CredentialNotFoundError(CredentialError):
    """Raised when a requested credential secret cannot be found or accessed.

    Attributes:
        message: Human-readable error message.
        reference: The credential reference that could not be resolved.
    """

    message: str
    reference: "CredentialReference | None" = None

    def __str__(self) -> str:
        suffix = f" (reference: {self.reference})" if self.reference else ""
        return f"CredentialNotFoundError: {self.message}{suffix}"


@dataclass
class CredentialAccessDeniedError(CredentialError):
    """Raised when the caller is not authorized to access a credential.

    Attributes:
        message: Human-readable error message.
        reference: The credential reference that was denied.
        actor_id: The identity of the caller who was denied access.
    """

    message: str
    reference: "CredentialReference"
    actor_id: UUID

    def __str__(self) -> str:
        return (
            f"CredentialAccessDeniedError: {self.message} "
            f"(reference: {self.reference}, actor: {self.actor_id})"
        )


@dataclass
class CredentialProviderError(CredentialError):
    """Raised when the secret provider adapter fails.

    Attributes:
        message: Human-readable error message.
        reference: The credential reference that failed.
        provider: The name of the provider adapter that failed.
    """

    message: str
    reference: "CredentialReference | None" = None
    provider: str = "unknown"

    def __str__(self) -> str:
        reference = f", reference: {self.reference}" if self.reference else ""
        return (
            f"CredentialProviderError: {self.message} "
            f"(provider: {self.provider}{reference})"
        )


@dataclass
class CredentialTimeoutError(CredentialProviderError):
    """Raised when credential resolution times out.

    Attributes:
        message: Human-readable error message.
        reference: The credential reference that timed out.
        provider: The name of the provider adapter that timed out.
        timeout_seconds: The timeout that was exceeded.
    """

    timeout_seconds: float = 0.0

    def __str__(self) -> str:
        return (
            f"CredentialTimeoutError: {self.message} "
            f"(reference: {self.reference}, provider: {self.provider}, "
            f"timeout: {self.timeout_seconds}s)"
        )
