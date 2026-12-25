from __future__ import annotations

import os
import re
from datetime import datetime, timezone
from pathlib import Path

from agent_fabric.core.security.entities.secret_provider import SecretProvider
from agent_fabric.core.security.value_objects.resolved_credential import ResolvedCredential
from agent_fabric.core.security.value_objects.credential_reference import CredentialReference
from agent_fabric.core.security.value_objects.credential_access_context import (
    CredentialAccessContext,
)
from agent_fabric.core.security.exceptions.secret_exceptions import (
    CredentialNotFoundError,
    CredentialProviderError,
)


class DockerSecretAdapter(SecretProvider):
    """Read-only Docker/local file secret provider.

    Logical references such as ``secrets/llm/openai/primary`` are mapped to
    one Docker secret filename: ``secrets_llm_openai_primary``. The adapter
    never accepts arbitrary filesystem paths and rejects traversal and
    symlink escapes.

    Secret values are read only from the configured read-only file mount.
    Environment-variable fallback is intentionally not supported.
    """

    DOCKER_SECRET_MOUNT_PATH = "/run/secrets"
    ENV_PREFIX = "AGENT_FABRIC_SECRET_"
    _SEGMENT_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$")

    def __init__(self, mount_path: str | Path | None = None) -> None:
        configured_path = mount_path or os.environ.get(
            "AGENT_FABRIC_DOCKER_SECRET_DIR", self.DOCKER_SECRET_MOUNT_PATH
        )
        self._mount_path = Path(configured_path).expanduser().resolve()

    @classmethod
    def _filename_for(cls, secret_name: str) -> str:
        if not isinstance(secret_name, str) or not secret_name:
            raise CredentialProviderError(
                message="Secret reference must not be empty", provider="docker"
            )

        # Treat slash as a logical namespace separator, never as a filesystem path.
        parts = secret_name.split("/")
        if (
            secret_name.startswith("/")
            or "\\\\" in secret_name
            or not parts
            or any(part in {"", ".", ".."} for part in parts)
            or any(not cls._SEGMENT_RE.fullmatch(part) for part in parts)
        ):
            raise CredentialProviderError(message="Invalid secret reference", provider="docker")

        return "_".join(parts)

    def _resolve_secret_file(self, filename: str) -> Path:
        root = self._mount_path.resolve()
        candidate = (root / filename).resolve()
        try:
            candidate.relative_to(root)
        except ValueError as exc:
            raise CredentialProviderError(
                message="Secret path escapes configured mount", provider="docker"
            ) from exc
        return candidate

    async def read_secret(self, secret_name: str) -> str:
        """Read one secret by logical reference without exposing file paths."""
        filename = self._filename_for(secret_name)
        secret_file = self._resolve_secret_file(filename)

        if secret_file.is_file():
            try:
                value = secret_file.read_text(encoding="utf-8").strip()
            except OSError as exc:
                raise CredentialProviderError(
                    message="Unable to read configured secret", provider="docker"
                ) from exc
            if not value:
                raise CredentialProviderError(
                    message="Configured secret is empty", provider="docker"
                )
            return value

        raise CredentialNotFoundError(
            message=f"Secret reference is not configured: {filename}",
        )

    async def read_credential(
        self,
        *,
        reference: CredentialReference,
        context: CredentialAccessContext,
    ) -> ResolvedCredential:
        """Resolve a credential; authorization is enforced by CredentialResolver."""
        # The trusted context is part of the provider contract. The resolver
        # validates it before calling this adapter; it is deliberately not logged.
        del context
        value = await self.read_secret(reference.secret_name)
        return ResolvedCredential(
            value=value,
            reference=reference,
            resolved_at=datetime.now(timezone.utc).isoformat(),
            secret_id=None,
        )

    async def resolve(
        self,
        reference: CredentialReference,
        context: CredentialAccessContext,
    ) -> ResolvedCredential:
        """Backward-compatible alias; new callers use read_credential."""
        return await self.read_credential(reference=reference, context=context)

    def supported_authentication_methods(self) -> tuple[str, ...]:
        return ("docker_secret_file",)

    def __repr__(self) -> str:
        return "DockerSecretAdapter()"
