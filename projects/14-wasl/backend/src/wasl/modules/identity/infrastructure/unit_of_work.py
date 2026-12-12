from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from wasl.modules.identity.application.exceptions import (
    EmailAlreadyRegisteredError,
    RoleNameAlreadyExistsError,
)
from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.infrastructure.repositories.role_repository import (
    SqlAlchemyRoleRepository,
)
from wasl.modules.identity.infrastructure.repositories.session_repository import (
    SqlAlchemySessionRepository,
)
from wasl.modules.identity.infrastructure.repositories.user_repository import (
    SqlAlchemyUserRepository,
)


class SqlAlchemyIdentityUnitOfWork(IdentityUnitOfWork):
    def __init__(self, session: Session) -> None:
        self._session = session
        self.users = SqlAlchemyUserRepository(self._session)
        self.roles = SqlAlchemyRoleRepository(self._session)
        self._sessions = SqlAlchemySessionRepository(self._session)

    @property
    def sessions(self):
        return self._sessions

    def commit(self) -> None:
        try:
            self._session.commit()
        except IntegrityError as exc:
            constraint = getattr(
                getattr(exc.orig, "diag", None),
                "constraint_name",
                None,
            )

            self._session.rollback()

            if constraint == "uq_identity_users_email":
                raise EmailAlreadyRegisteredError(
                    "An account with this email already exists."
                ) from exc

            if constraint == "uq_identity_roles_name_lower":
                raise RoleNameAlreadyExistsError(
                    "A role with this name already exists."
                ) from exc

            raise

    def rollback(self) -> None:
        self._session.rollback()
