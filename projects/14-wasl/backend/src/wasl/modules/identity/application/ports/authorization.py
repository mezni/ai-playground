from typing import Protocol

from wasl.modules.identity.domain.value_objects import (
    Permission,
    UserId,
)


class AuthorizationPort(Protocol):
    def has_permission(
        self,
        user_id: UserId,
        permission: Permission,
    ) -> bool: ...

    def get_permissions(
        self,
        user_id: UserId,
    ) -> frozenset[Permission]: ...
