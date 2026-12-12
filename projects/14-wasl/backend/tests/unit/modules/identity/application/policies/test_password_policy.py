import pytest

from wasl.modules.identity.application.policies.password_policy import (
    PasswordPolicy,
    PasswordPolicyViolation,
)


def test_accepts_valid_password():
    PasswordPolicy.validate("MySecurePassphrase2026")


def test_rejects_password_too_short():
    with pytest.raises(PasswordPolicyViolation):
        PasswordPolicy.validate("Short123")


def test_rejects_password_too_long():
    with pytest.raises(PasswordPolicyViolation):
        PasswordPolicy.validate("A" * 129)


def test_rejects_whitespace_only_password():
    with pytest.raises(PasswordPolicyViolation):
        PasswordPolicy.validate(" " * 12)


def test_accepts_password_with_spaces():
    PasswordPolicy.validate("My secure passphrase 2026")
