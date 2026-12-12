from wasl.modules.identity.application.ports.security import (
    SessionTokenGenerator,
)
from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain.enums import UserStatus
from wasl.modules.identity.domain.value_objects import SessionTokenHash


class InvalidSession(Exception):
    pass


class AuthenticateSession:
    def __init__(
        self,
        uow: IdentityUnitOfWork,
        token_generator: SessionTokenGenerator,
    ) -> None:
        self._uow = uow
        self._token_generator = token_generator

    def execute(self, raw_token: str):
        try:
            token_hash = SessionTokenHash(self._token_generator.hash(raw_token))

            session = self._uow.sessions.get_by_token_hash(token_hash)

            if session is None or not session.is_active():
                raise InvalidSession("Invalid or expired session.")

            user = self._uow.users.get_by_id(session.user_id)

            if user is None or user.status != UserStatus.ACTIVE:
                raise InvalidSession("Invalid or expired session.")

            return user

        except InvalidSession:
            self._uow.rollback()
            raise
        except Exception:
            self._uow.rollback()
            raise
