from typing import Protocol

from wasl.modules.identity.domain import Email, Role, RoleName, User
from wasl.modules.identity.domain.session import Session
from wasl.modules.identity.domain.value_objects import (
    RoleId,
    SessionTokenHash,
    UserId,
)


class SessionRepository(Protocol):
    def add(self, session: Session) -> None: ...

    def get_by_token_hash(
        self,
        token_hash: SessionTokenHash,
    ) -> Session | None: ...

    def save(self, session: Session) -> None: ...


class UserRepository(Protocol):
    def exists_by_email(self, email: Email) -> bool: ...

    def add(self, user: User) -> None: ...

    def get_by_email(self, email: Email) -> User | None: ...

    def get_by_id(self, user_id: UserId) -> User | None: ...


class RoleRepository(Protocol):
    def get_by_name(self, name: RoleName) -> Role | None: ...

    def get_by_id(self, role_id: RoleId) -> Role | None: ...

    def exists_by_name(self, name: RoleName) -> bool: ...

    def add(self, role: Role) -> None: ...
