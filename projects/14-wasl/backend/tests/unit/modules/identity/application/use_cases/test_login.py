from datetime import datetime, timezone

import pytest

from tests.fakes.modules.identity.fake_repositories import FakeIdentityUnitOfWork
from wasl.modules.identity.application.ports.security import IssuedSessionToken
from wasl.modules.identity.application.use_cases.login import (
    AuthenticationFailed,
    Login,
    LoginCommand,
)
from wasl.modules.identity.domain import Email, PasswordHash, RoleId, User


class FakePasswordHasher:
    def hash(self, plain_password):
        raise NotImplementedError

    def verify(self, plain_password, password_hash):
        return plain_password == "MySecurePassphrase2026"


class FakeTokenGenerator:
    def generate(self):
        return IssuedSessionToken(
            raw_token="test-session-token",
            token_hash="a" * 64,
        )

    def hash(self, raw_token):
        return "a" * 64


@pytest.fixture
def fake_identity_uow():
    return FakeIdentityUnitOfWork()


@pytest.fixture
def active_user():
    return User.create(
        email=Email("user@example.com"),
        password_hash=PasswordHash("encoded-hash"),
        default_role_id=RoleId.generate(),
    )


def test_login_rejects_unknown_user(fake_identity_uow):
    use_case = Login(
        fake_identity_uow,
        FakePasswordHasher(),
        FakeTokenGenerator(),
    )

    with pytest.raises(AuthenticationFailed):
        use_case.execute(
            LoginCommand(
                email="unknown@example.com",
                password="MySecurePassphrase2026",
            )
        )

    assert fake_identity_uow.rolled_back is True


def test_login_rejects_incorrect_password(fake_identity_uow, active_user):
    fake_identity_uow.users.add(active_user)

    use_case = Login(
        fake_identity_uow,
        FakePasswordHasher(),
        FakeTokenGenerator(),
    )

    with pytest.raises(AuthenticationFailed):
        use_case.execute(
            LoginCommand(
                email=active_user.email.value,
                password="WrongPassword2026",
            )
        )


def test_login_creates_session(fake_identity_uow, active_user):
    fake_identity_uow.users.add(active_user)

    use_case = Login(
        fake_identity_uow,
        FakePasswordHasher(),
        FakeTokenGenerator(),
    )

    result = use_case.execute(
        LoginCommand(
            email=active_user.email.value,
            password="MySecurePassphrase2026",
        )
    )

    assert result.user_id == str(active_user.id.value)
    assert result.raw_session_token == "test-session-token"
    assert result.expires_at > datetime.now(timezone.utc)
    assert fake_identity_uow.committed is True
    assert len(fake_identity_uow.sessions.items) == 1
