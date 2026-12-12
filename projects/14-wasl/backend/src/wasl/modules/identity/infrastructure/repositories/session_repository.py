from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from wasl.modules.identity.domain.session import Session
from wasl.modules.identity.domain.value_objects import (
    SessionId,
    SessionTokenHash,
    UserId,
)
from wasl.modules.identity.infrastructure.persistence.models import (
    SessionModel,
)


class SqlAlchemySessionRepository:
    def __init__(self, session: DbSession) -> None:
        self._session = session

    def add(self, session: Session) -> None:
        model = SessionModel(
            id=session.id.value,
            user_id=session.user_id.value,
            token_hash=session.token_hash.value,
            created_at=session.created_at,
            expires_at=session.expires_at,
            revoked_at=session.revoked_at,
        )
        self._session.add(model)

    def get_by_token_hash(
        self,
        token_hash: SessionTokenHash,
    ) -> Session | None:
        model = self._session.scalar(
            select(SessionModel).where(SessionModel.token_hash == token_hash.value)
        )

        if model is None:
            return None

        return Session(
            id=SessionId(model.id),
            user_id=UserId(model.user_id),
            token_hash=SessionTokenHash(model.token_hash),
            created_at=model.created_at,
            expires_at=model.expires_at,
            revoked_at=model.revoked_at,
        )

    def save(self, session: Session) -> None:
        model = self._session.get(SessionModel, session.id.value)

        if model is None:
            raise ValueError("Session does not exist.")

        model.revoked_at = session.revoked_at
