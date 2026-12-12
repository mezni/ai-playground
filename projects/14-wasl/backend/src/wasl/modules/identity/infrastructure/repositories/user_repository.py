from sqlalchemy import select
from sqlalchemy.orm import Session

from wasl.modules.identity.application.ports.repositories import (
    UserRepository,
)
from wasl.modules.identity.domain import Email, User
from wasl.modules.identity.domain.value_objects import UserId
from wasl.modules.identity.infrastructure.persistence.mappers import (
    to_domain_user,
    to_user_model,
)
from wasl.modules.identity.infrastructure.persistence.models import (
    UserModel,
)


class SqlAlchemyUserRepository(UserRepository):
    def __init__(self, session: Session) -> None:
        self._session = session

    def exists_by_email(self, email: Email) -> bool:
        statement = select(UserModel.id).where(UserModel.email == email.value).limit(1)

        return self._session.scalar(statement) is not None

    def add(self, user: User) -> None:
        self._session.add(to_user_model(user))
        self._session.flush()

    def get_by_email(self, email: Email) -> User | None:
        statement = select(UserModel).where(UserModel.email == email.value)
        model = self._session.scalar(statement)
        if model is None:
            return None
        return to_domain_user(model)

    def get_by_id(self, user_id: UserId) -> User | None:
        model = self._session.get(UserModel, user_id.value)
        if model is None:
            return None
        return to_domain_user(model)
