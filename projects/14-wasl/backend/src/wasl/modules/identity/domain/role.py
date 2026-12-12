from dataclasses import dataclass, field

from wasl.modules.identity.domain.exceptions import (
    PermissionAlreadyAssignedError,
    PermissionNotAssignedError,
    SystemRoleModificationError,
)
from wasl.modules.identity.domain.value_objects import (
    Permission,
    RoleId,
    RoleName,
)


@dataclass
class Role:
    id: RoleId
    name: RoleName
    permissions: set[Permission] = field(default_factory=set)
    is_system: bool = False

    def __post_init__(self) -> None:
        self.permissions = set(self.permissions)

    @classmethod
    def create(
        cls,
        name: RoleName,
        permissions: set[Permission] | None = None,
    ) -> "Role":
        return cls(
            id=RoleId.generate(),
            name=name,
            permissions=permissions or set(),
            is_system=False,
        )

    @classmethod
    def create_system_role(
        cls,
        name: RoleName,
        permissions: set[Permission] | None = None,
    ) -> "Role":
        return cls(
            id=RoleId.generate(),
            name=name,
            permissions=permissions or set(),
            is_system=True,
        )

    def rename(self, new_name: RoleName) -> None:
        if self.is_system:
            raise SystemRoleModificationError("System roles cannot be renamed.")

        self.name = new_name

    def assign_permission(self, permission: Permission) -> None:
        if permission in self.permissions:
            raise PermissionAlreadyAssignedError(
                "Permission is already assigned to this role."
            )

        self.permissions.add(permission)

    def remove_permission(self, permission: Permission) -> None:
        if permission not in self.permissions:
            raise PermissionNotAssignedError("Permission is not assigned to this role.")

        self.permissions.remove(permission)

    def has_permission(self, permission: Permission) -> bool:
        return permission in self.permissions
