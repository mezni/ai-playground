from dataclasses import dataclass
from datetime import datetime, timezone

from wasl.modules.identity.domain.value_objects import (
    SessionId,
    SessionTokenHash,
    UserId,
)


@dataclass
class Session:
    id: SessionId
    user_id: UserId
    token_hash: SessionTokenHash
    created_at: datetime
    expires_at: datetime
    revoked_at: datetime | None = None

    @classmethod
    def create(
        cls,
        user_id: UserId,
        token_hash: SessionTokenHash,
        expires_at: datetime,
    ) -> "Session":
        now = datetime.now(timezone.utc)

        if expires_at <= now:
            raise ValueError("Session expiration must be in the future.")

        return cls(
            id=SessionId.generate(),
            user_id=user_id,
            token_hash=token_hash,
            created_at=now,
            expires_at=expires_at,
        )

    def is_active(self, now: datetime | None = None) -> bool:
        current_time = now or datetime.now(timezone.utc)

        return self.revoked_at is None and self.expires_at > current_time

    def revoke(self, now: datetime | None = None) -> None:
        if self.revoked_at is None:
            self.revoked_at = now or datetime.now(timezone.utc)
