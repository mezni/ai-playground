from wasl.shared.infrastructure.security.secure_session_token_generator import (
    SecureSessionTokenGenerator,
)


def test_generates_unique_session_tokens():
    generator = SecureSessionTokenGenerator()

    first = generator.generate()
    second = generator.generate()

    assert first.raw_token != second.raw_token
    assert first.token_hash != second.token_hash


def test_token_hash_is_sha256_hex_digest():
    generator = SecureSessionTokenGenerator()

    result = generator.generate()

    assert len(result.token_hash) == 64
    assert result.token_hash == generator.hash(result.raw_token)


def test_hashing_same_token_produces_same_hash():
    generator = SecureSessionTokenGenerator()

    token = "example-session-token"

    assert generator.hash(token) == generator.hash(token)
