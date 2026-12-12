from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain.exceptions import UserNotFound
from wasl.modules.identity.domain.value_objects import (
    Permission,
    UserId,
)


class AuthorizationService:
    def __init__(self, uow: IdentityUnitOfWork) -> None:
        self._uow = uow

    def get_permissions(
        self,
        user_id: UserId,
    ) -> frozenset[Permission]:
        user = self._uow.users.get_by_id(user_id)

        if user is None:
            raise UserNotFound("User does not exist.")

        permissions: set[Permission] = set()

        for role_id in user.roles:
            role = self._uow.roles.get_by_id(role_id)

            if role is None:
                continue

            permissions.update(role.permissions)

        return frozenset(permissions)

    def has_permission(
        self,
        user_id: UserId,
        permission: Permission,
    ) -> bool:
        return permission in self.get_permissions(user_id)
