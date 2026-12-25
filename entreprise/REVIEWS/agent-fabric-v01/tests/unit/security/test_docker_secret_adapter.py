from __future__ import annotations

from uuid import uuid4

import pytest

from agent_fabric.adapters.security.secrets.docker_secret_adapter import (
    DockerSecretAdapter,
)
from agent_fabric.core.security.entities.secret_provider import SecretProvider
from agent_fabric.core.security.exceptions.secret_exceptions import (
    CredentialNotFoundError,
    CredentialProviderError,
)
from agent_fabric.core.security.value_objects.credential_access_context import (
    CredentialAccessContext,
)
from agent_fabric.core.security.value_objects.credential_reference import (
    CredentialReference,
)


def make_context() -> CredentialAccessContext:
    return CredentialAccessContext(
        execution_id=uuid4(),
        tenant_id=uuid4(),
        provider_id=uuid4(),
        actor_id=uuid4(),
        actor_type="service",
        correlation_id=uuid4(),
    )


@pytest.mark.asyncio
async def test_reads_logical_reference_from_flattened_docker_secret(tmp_path):
    (tmp_path / "secrets_llm_openai_primary").write_text("test-token\n")
    adapter = DockerSecretAdapter(tmp_path)

    value = await adapter.read_secret("secrets/llm/openai/primary")

    assert value == "test-token"


@pytest.mark.asyncio
async def test_missing_secret_raises_not_found(tmp_path):
    adapter = DockerSecretAdapter(tmp_path)

    with pytest.raises(CredentialNotFoundError):
        await adapter.read_secret("secrets/llm/openai/primary")


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "reference",
    [
        "../outside",
        "secrets/../../etc/passwd",
        "/etc/passwd",
        r"secrets\\..\\outside",
        "secrets//empty",
    ],
)
async def test_rejects_traversal_and_invalid_references(tmp_path, reference):
    adapter = DockerSecretAdapter(tmp_path)

    with pytest.raises(CredentialProviderError):
        await adapter.read_secret(reference)


@pytest.mark.asyncio
async def test_rejects_symlink_escape(tmp_path):
    outside = tmp_path.parent / "outside-secret"
    outside.write_text("must-not-be-read")
    (tmp_path / "secrets_llm_openai_primary").symlink_to(outside)
    adapter = DockerSecretAdapter(tmp_path)

    with pytest.raises(CredentialProviderError):
        await adapter.read_secret("secrets/llm/openai/primary")


@pytest.mark.asyncio
async def test_read_credential_implements_secret_provider_contract(tmp_path):
    (tmp_path / "secrets_llm_openai_primary").write_text("test-token")
    adapter = DockerSecretAdapter(tmp_path)
    reference = CredentialReference(
        provider="openai",
        secret_name="secrets/llm/openai/primary",
    )

    assert isinstance(adapter, SecretProvider)
    result = await adapter.read_credential(
        reference=reference,
        context=make_context(),
    )

    assert result.value == "test-token"
    assert result.reference == reference
    assert result.resolved_at
    assert "test-token" not in repr(adapter)
