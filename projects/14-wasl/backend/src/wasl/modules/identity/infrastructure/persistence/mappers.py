from wasl.modules.identity.domain import (
    Email,
    PasswordHash,
    Permission,
    Role,
    RoleId,
    RoleName,
    User,
    UserId,
    UserStatus,
)
from wasl.modules.identity.infrastructure.persistence.models import (
    RoleModel,
    UserModel,
)


def to_domain_user(model: UserModel) -> User:
    return User(
        id=UserId(model.id),
        email=Email(model.email),
        password_hash=PasswordHash(model.password_hash),
        status=UserStatus(model.status),
        roles={RoleId(role.id) for role in model.roles},
    )


def to_domain_role(model: RoleModel) -> Role:
    return Role(
        id=RoleId(model.id),
        name=RoleName(model.name),
        is_system=model.is_system,
        permissions={Permission(permission.code) for permission in model.permissions},
    )


def to_user_model(user: User) -> UserModel:
    return UserModel(
        id=user.id.value,
        email=user.email.value,
        password_hash=user.password_hash.value,
        status=user.status.value,
    )


def to_role_model(role: Role) -> RoleModel:
    return RoleModel(
        id=role.id.value,
        name=role.name.value,
        is_system=role.is_system,
    )
