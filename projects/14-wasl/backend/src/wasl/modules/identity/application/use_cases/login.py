from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from wasl.modules.identity.application.ports.security import (
    PasswordHasher,
    SessionTokenGenerator,
)
from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain.enums import UserStatus
from wasl.modules.identity.domain.session import Session
from wasl.modules.identity.domain.value_objects import (
    Email,
    PasswordHash,
    SessionTokenHash,
)


class AuthenticationFailed(Exception):
    """Raised when authentication cannot be completed."""


@dataclass(frozen=True)
class LoginCommand:
    email: str
    password: str


@dataclass(frozen=True)
class LoginResult:
    user_id: str
    raw_session_token: str
    expires_at: datetime


class Login:
    SESSION_DURATION = timedelta(hours=8)

    def __init__(
        self,
        uow: IdentityUnitOfWork,
        password_hasher: PasswordHasher,
        token_generator: SessionTokenGenerator,
    ) -> None:
        self._uow = uow
        self._password_hasher = password_hasher
        self._token_generator = token_generator

    def execute(self, command: LoginCommand) -> LoginResult:
        try:
            email = Email(command.email)
            user = self._uow.users.get_by_email(email)

            # Use the same public error for unknown users and invalid passwords.
            if user is None:
                raise AuthenticationFailed("Invalid email or password.")

            if user.status != UserStatus.ACTIVE:
                raise AuthenticationFailed("Invalid email or password.")

            password_hash = PasswordHash(user.password_hash.value)

            if not self._password_hasher.verify(
                command.password,
                password_hash,
            ):
                raise AuthenticationFailed("Invalid email or password.")

            issued_token = self._token_generator.generate()
            expires_at = datetime.now(timezone.utc) + self.SESSION_DURATION

            session = Session.create(
                user_id=user.id,
                token_hash=SessionTokenHash(issued_token.token_hash),
                expires_at=expires_at,
            )

            self._uow.sessions.add(session)
            self._uow.commit()

            return LoginResult(
                user_id=str(user.id.value),
                raw_session_token=issued_token.raw_token,
                expires_at=expires_at,
            )

        except AuthenticationFailed:
            self._uow.rollback()
            raise
        except Exception:
            self._uow.rollback()
            raise
