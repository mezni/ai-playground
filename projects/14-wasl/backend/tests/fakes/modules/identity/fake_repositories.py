from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain import (
    Email,
    Role,
    RoleName,
    User,
)
from wasl.modules.identity.domain.session import Session
from wasl.modules.identity.domain.value_objects import RoleId, SessionTokenHash, UserId


class FakeUserRepository:
    def __init__(self) -> None:
        self.items: list[User] = []

    def exists_by_email(self, email: Email) -> bool:
        return any(user.email == email for user in self.items)

    def add(self, user: User) -> None:
        self.items.append(user)

    def get_by_email(self, email: Email) -> User | None:
        return next((user for user in self.items if user.email == email), None)

    def get_by_id(self, user_id: UserId) -> User | None:
        return next((user for user in self.items if user.id == user_id), None)


class FakeRoleRepository:
    def __init__(self) -> None:
        self.items: list[Role] = []

    def get_by_name(self, name: RoleName) -> Role | None:
        return next(
            (role for role in self.items if role.name == name),
            None,
        )

    def get_by_id(self, role_id: RoleId) -> Role | None:
        return next(
            (role for role in self.items if role.id == role_id),
            None,
        )

    def exists_by_name(self, name: RoleName) -> bool:
        return self.get_by_name(name) is not None

    def add(self, role: Role) -> None:
        self.items.append(role)


class FakeSessionRepository:
    def __init__(self) -> None:
        self.items: list[Session] = []

    def add(self, session: Session) -> None:
        self.items.append(session)

    def get_by_token_hash(self, token_hash: SessionTokenHash) -> Session | None:
        return next(
            (session for session in self.items if session.token_hash == token_hash),
            None,
        )

    def save(self, session: Session) -> None:
        for index, existing in enumerate(self.items):
            if existing.id == session.id:
                self.items[index] = session
                return
        self.items.append(session)


class FakeIdentityUnitOfWork(IdentityUnitOfWork):
    def __init__(self) -> None:
        self.users = FakeUserRepository()
        self.roles = FakeRoleRepository()
        self._sessions = FakeSessionRepository()
        self.committed = False
        self.rolled_back = False

    @property
    def sessions(self):
        return self._sessions

    def commit(self) -> None:
        self.committed = True

    def rollback(self) -> None:
        self.rolled_back = True
