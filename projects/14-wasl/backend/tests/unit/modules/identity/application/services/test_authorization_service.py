import pytest

from datetime import datetime, timezone

from uuid import uuid4

from wasl.modules.identity.application.services.authorization_service import (
    AuthorizationService,
)
from wasl.modules.identity.domain.value_objects import (
    Permission,
    RoleId,
    UserId,
)
from wasl.modules.identity.domain import User, Role


class FakeUserRepository:
    def __init__(self, users):
        self.users = users

    def get_by_id(self, user_id):
        return self.users.get(user_id.value)


class FakeRoleRepository:
    def __init__(self, roles):
        self.roles = roles

    def get_by_id(self, role_id):
        return self.roles.get(role_id.value)


@pytest.fixture
def user_role():
    return Role.create(name="user", permissions={Permission("identity.profile.read")})


@pytest.fixture
def admin_role():
    return Role.create(name="admin", permissions={Permission("identity.users.manage")})


@pytest.fixture
def active_user(user_role):
    return User.create(
        email="user@example.com",
        password_hash="encoded-hash",
        default_role_id=user_role.id,
    )


def test_user_has_permission_granted_by_assigned_role(
    active_user,
    user_role,
):
    uow = FakeUnitOfWork(
        users={active_user.id.value: active_user},
        roles={user_role.id.value: user_role},
    )

    service = AuthorizationService(uow)

    assert service.has_permission(
        active_user.id,
        Permission("identity.profile.read"),
    )


def test_user_does_not_have_unassigned_permission(
    active_user,
    user_role,
):
    uow = FakeUnitOfWork(
        users={active_user.id.value: active_user},
        roles={user_role.id.value: user_role},
    )

    service = AuthorizationService(uow)

    assert not service.has_permission(
        active_user.id,
        Permission("identity.users.manage"),
    )


def test_permissions_are_combined_across_roles(
    active_user,
    user_role,
    admin_role,
):
    additional_role_id = RoleId.generate()
    active_user.assign_role(additional_role_id)

    additional_role = admin_role

    uow = FakeUnitOfWork(
        users={active_user.id.value: active_user},
        roles={
            user_role.id.value: user_role,
            additional_role_id.value: additional_role,
        },
    )

    service = AuthorizationService(uow)

    assert service.has_permission(
        active_user.id,
        Permission("identity.users.manage"),
    )


class FakeUnitOfWork:
    def __init__(self, users, roles):
        self.users = FakeUserRepository(users)
        self.roles = FakeRoleRepository(roles)
