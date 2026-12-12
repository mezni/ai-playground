from dataclasses import dataclass

from wasl.modules.identity.application.exceptions import (
    DefaultRoleNotFoundError,
    EmailAlreadyRegisteredError,
)
from wasl.modules.identity.application.policies.password_policy import (
    PasswordPolicy,
)
from wasl.modules.identity.application.ports.security import PasswordHasher
from wasl.modules.identity.application.ports.unit_of_work import (
    IdentityUnitOfWork,
)
from wasl.modules.identity.domain import (
    Email,
    PasswordHash,
    RoleName,
    User,
)


@dataclass(frozen=True)
class RegisterUserCommand:
    email: str
    password: str


class RegisterUser:
    def __init__(
        self,
        uow: IdentityUnitOfWork,
        password_hasher: PasswordHasher,
    ) -> None:
        self._uow = uow
        self._password_hasher = password_hasher

    def execute(self, command: RegisterUserCommand) -> User:
        email = Email(command.email)

        if self._uow.users.exists_by_email(email):
            raise EmailAlreadyRegisteredError(
                "An account with this email already exists."
            )

        default_role = self._uow.roles.get_by_name(RoleName("user"))

        if default_role is None:
            raise DefaultRoleNotFoundError("The default user role is not configured.")

        PasswordPolicy.validate(command.password)

        password_hash: PasswordHash = self._password_hasher.hash(command.password)

        user = User.create(
            email=email,
            password_hash=password_hash,
            default_role_id=default_role.id,
        )

        try:
            self._uow.users.add(user)
            self._uow.commit()
        except Exception:
            self._uow.rollback()
            raise

        return user
