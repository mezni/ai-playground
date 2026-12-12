from dataclasses import dataclass

from wasl.modules.identity.application.exceptions import (
    RoleNameAlreadyExistsError,
)
from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain import Permission, Role, RoleName


@dataclass(frozen=True)
class CreateRoleCommand:
    name: str
    permissions: frozenset[str] = frozenset()


class CreateRole:
    def __init__(self, uow: IdentityUnitOfWork) -> None:
        self._uow = uow

    def execute(self, command: CreateRoleCommand) -> Role:
        role_name = RoleName(command.name)

        if self._uow.roles.exists_by_name(role_name):
            raise RoleNameAlreadyExistsError("A role with this name already exists.")

        permissions = {Permission(value) for value in command.permissions}

        role = Role.create(
            name=role_name,
            permissions=permissions,
        )

        try:
            self._uow.roles.add(role)
            self._uow.commit()
        except Exception:
            self._uow.rollback()
            raise

        return role
