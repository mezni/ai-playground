from typing import Protocol

from wasl.modules.identity.application.ports.repositories import (
    RoleRepository,
    SessionRepository,
    UserRepository,
)


class IdentityUnitOfWork(Protocol):
    users: UserRepository
    roles: RoleRepository

    @property
    def sessions(self) -> SessionRepository: ...

    def commit(self) -> None: ...

    def rollback(self) -> None: ...
