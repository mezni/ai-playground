from __future__ import annotations

from uuid import uuid4

import pytest

from agent_fabric.application.security.credential_resolver import CredentialResolver
from agent_fabric.core.security.exceptions.secret_exceptions import (
    CredentialAccessDeniedError,
)
from agent_fabric.core.security.value_objects.credential_access_context import (
    CredentialAccessContext,
)
from agent_fabric.core.security.value_objects.credential_reference import (
    CredentialReference,
)
from agent_fabric.core.security.value_objects.resolved_credential import (
    ResolvedCredential,
)


class RecordingSecretProvider:
    def __init__(self) -> None:
        self.called = False

    async def read_credential(self, *, reference, context):
        self.called = True
        return ResolvedCredential(
            value="test-only-secret",
            reference=reference,
            resolved_at="2026-12-24T00:00:00+00:00",
        )


def make_context(provider_id):
    return CredentialAccessContext(
        execution_id=uuid4(),
        tenant_id=uuid4(),
        provider_id=provider_id,
        actor_id=uuid4(),
        actor_type="service",
        correlation_id=uuid4(),
    )


@pytest.mark.asyncio
async def test_rejects_credential_reference_for_different_provider_before_read():
    """A caller must not resolve a credential for a different provider."""
    provider_id = uuid4()
    secret_provider = RecordingSecretProvider()
    resolver = CredentialResolver(secret_providers={provider_id: secret_provider})
    context = make_context(provider_id)
    reference = CredentialReference(
        provider="another-provider",
        secret_name="secrets/llm/openai/primary",
    )

    with pytest.raises(CredentialAccessDeniedError):
        await resolver.resolve(reference=reference, context=context)

    assert secret_provider.called is False
