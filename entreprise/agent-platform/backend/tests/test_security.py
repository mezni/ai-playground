from enterprise_agent_platform.core.security import (
    generate_opaque_token,
    hash_password,
    hash_token,
    verify_password,
)


def test_password_hash_verifies_and_is_not_plaintext():
    encoded = hash_password("Correct-Horse-Battery-42!")
    assert encoded != "Correct-Horse-Battery-42!"
    assert verify_password("Correct-Horse-Battery-42!", encoded)
    assert not verify_password("incorrect", encoded)


def test_session_tokens_are_opaque_and_hashed():
    token = generate_opaque_token()
    assert len(token) > 40
    assert hash_token(token) != token
    assert hash_token(token) == hash_token(token)
