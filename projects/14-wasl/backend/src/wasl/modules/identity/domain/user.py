from dataclasses import dataclass, field

from wasl.modules.identity.domain.enums import UserStatus
from wasl.modules.identity.domain.exceptions import (
    RoleAlreadyAssignedError,
    RoleNotAssignedError,
    UserAlreadyActiveError,
    UserAlreadyInactiveError,
    UserLockedError,
    UserMustHaveAtLeastOneRoleError,
)
from wasl.modules.identity.domain.value_objects import (
    Email,
    PasswordHash,
    RoleId,
    UserId,
)


@dataclass
class User:
    id: UserId
    email: Email
    password_hash: PasswordHash
    roles: set[RoleId] = field(default_factory=set)
    status: UserStatus = UserStatus.ACTIVE

    def __post_init__(self) -> None:
        self.roles = set(self.roles)

        if not self.roles:
            raise UserMustHaveAtLeastOneRoleError("A user must have at least one role.")

    @classmethod
    def create(
        cls,
        email: Email,
        password_hash: PasswordHash,
        default_role_id: RoleId,
    ) -> "User":
        return cls(
            id=UserId.generate(),
            email=email,
            password_hash=password_hash,
            roles={default_role_id},
            status=UserStatus.ACTIVE,
        )

    def change_email(self, email: Email) -> None:
        self._ensure_not_locked()
        self.email = email

    def change_password(self, password_hash: PasswordHash) -> None:
        self._ensure_not_locked()
        self.password_hash = password_hash

    def activate(self) -> None:
        if self.status == UserStatus.ACTIVE:
            raise UserAlreadyActiveError("User is already active.")

        if self.status == UserStatus.LOCKED:
            raise UserLockedError("A locked user cannot be activated.")

        self.status = UserStatus.ACTIVE

    def deactivate(self) -> None:
        if self.status == UserStatus.INACTIVE:
            raise UserAlreadyInactiveError("User is already inactive.")

        if self.status == UserStatus.LOCKED:
            raise UserLockedError("A locked user cannot be deactivated.")

        self.status = UserStatus.INACTIVE

    def lock(self) -> None:
        self.status = UserStatus.LOCKED

    def assign_role(self, role_id: RoleId) -> None:
        if role_id in self.roles:
            raise RoleAlreadyAssignedError("Role is already assigned to this user.")

        self.roles.add(role_id)

    def remove_role(self, role_id: RoleId) -> None:
        if role_id not in self.roles:
            raise RoleNotAssignedError("Role is not assigned to this user.")

        if len(self.roles) == 1:
            raise UserMustHaveAtLeastOneRoleError("A user must have at least one role.")

        self.roles.remove(role_id)

    def _ensure_not_locked(self) -> None:
        if self.status == UserStatus.LOCKED:
            raise UserLockedError("Operation is not permitted for a locked user.")
