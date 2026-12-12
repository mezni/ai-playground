from wasl.modules.identity.infrastructure.security.argon2_password_hasher import (
    Argon2PasswordHasher,
)


def test_hashes_password():
    hasher = Argon2PasswordHasher()

    result = hasher.hash("MySecurePassphrase2026")

    assert result.value != "MySecurePassphrase2026"
    assert result.value.startswith("$argon2id$")


def test_verifies_correct_password():
    hasher = Argon2PasswordHasher()

    password = "MySecurePassphrase2026"
    password_hash = hasher.hash(password)

    assert hasher.verify(password, password_hash) is True


def test_rejects_incorrect_password():
    hasher = Argon2PasswordHasher()

    password_hash = hasher.hash("MySecurePassphrase2026")

    assert hasher.verify("WrongPassword2026", password_hash) is False


def test_generates_different_hashes_for_same_password():
    hasher = Argon2PasswordHasher()

    first = hasher.hash("MySecurePassphrase2026")
    second = hasher.hash("MySecurePassphrase2026")

    assert first.value != second.value
