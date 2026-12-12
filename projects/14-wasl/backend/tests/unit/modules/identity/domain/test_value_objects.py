from uuid import uuid4

import pytest

from wasl.modules.identity.domain.exceptions import InvalidEmailError
from wasl.modules.identity.domain.value_objects import (
    Email,
    PasswordHash,
    RoleId,
    UserId,
)


def test_user_id_generates_unique_identifier():
    first = UserId.generate()
    second = UserId.generate()

    assert first != second


def test_user_id_can_be_created_from_string():
    identifier = uuid4()

    user_id = UserId.from_string(str(identifier))

    assert user_id.value == identifier


def test_role_id_can_be_generated():
    role_id = RoleId.generate()

    assert isinstance(role_id, RoleId)


def test_email_trims_whitespace():
    email = Email("  user@example.com  ")

    assert email.value == "user@example.com"


def test_email_normalizes_domain():
    email = Email("User@EXAMPLE.COM")

    assert email.value == "User@example.com"


@pytest.mark.parametrize(
    "value",
    [
        "",
        "invalid",
        "user@",
        "@example.com",
        "user example@example.com",
    ],
)
def test_invalid_email_raises_exception(value: str):
    with pytest.raises(InvalidEmailError):
        Email(value)


def test_password_hash_cannot_be_empty():
    with pytest.raises(ValueError):
        PasswordHash("")
