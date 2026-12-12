from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain.role import Role
from wasl.modules.identity.domain.value_objects import (
    Permission,
    RoleName,
)


class BootstrapSystemRoles:
    """Creates the initial system roles if they do not exist."""

    SYSTEM_ROLES = {
        "user": {
            "identity.profile.read",
            "identity.profile.update",
        },
        "admin": {
            "identity.profile.read",
            "identity.profile.update",
            "identity.users.read",
            "identity.users.manage",
            "identity.roles.read",
            "identity.roles.manage",
            "identity.audit.read",
        },
    }

    def __init__(self, uow: IdentityUnitOfWork) -> None:
        self._uow = uow

    def execute(self) -> list[str]:
        created_roles: list[str] = []

        try:
            for role_name, permission_codes in self.SYSTEM_ROLES.items():
                existing_role = self._uow.roles.get_by_name(RoleName(role_name))

                if existing_role is not None:
                    continue

                role = Role.create_system_role(
                    RoleName(role_name),
                    {Permission(code) for code in permission_codes},
                )

                self._uow.roles.add(role)
                created_roles.append(role_name)

            if created_roles:
                self._uow.commit()

            return created_roles

        except Exception:
            self._uow.rollback()
            raise
