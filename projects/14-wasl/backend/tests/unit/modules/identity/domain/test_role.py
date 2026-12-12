import pytest

from wasl.modules.identity.domain import Permission, Role, RoleName
from wasl.modules.identity.domain.exceptions import (
    PermissionAlreadyAssignedError,
    PermissionNotAssignedError,
    SystemRoleModificationError,
)


@pytest.fixture
def role():
    return Role.create(
        name=RoleName("architect"),
    )


def test_create_role(role):
    assert role.name == RoleName("architect")
    assert role.is_system is False
    assert role.permissions == set()
    assert role.id is not None


def test_create_system_role():
    role = Role.create_system_role(
        name=RoleName("admin"),
    )

    assert role.name == RoleName("admin")
    assert role.is_system is True


def test_rename_custom_role(role):
    role.rename(RoleName("solution-architect"))

    assert role.name == RoleName("solution-architect")


def test_cannot_rename_system_role():
    role = Role.create_system_role(RoleName("admin"))

    with pytest.raises(SystemRoleModificationError):
        role.rename(RoleName("administrator"))


def test_assign_permission(role):
    permission = Permission("projects.create")

    role.assign_permission(permission)

    assert permission in role.permissions
    assert role.has_permission(permission)


def test_cannot_assign_duplicate_permission(role):
    permission = Permission("projects.create")
    role.assign_permission(permission)

    with pytest.raises(PermissionAlreadyAssignedError):
        role.assign_permission(permission)


def test_remove_permission(role):
    permission = Permission("projects.create")
    role.assign_permission(permission)

    role.remove_permission(permission)

    assert permission not in role.permissions
    assert not role.has_permission(permission)


def test_cannot_remove_unassigned_permission(role):
    permission = Permission("projects.create")

    with pytest.raises(PermissionNotAssignedError):
        role.remove_permission(permission)


def test_system_role_permissions_can_be_managed():
    role = Role.create_system_role(RoleName("admin"))
    permission = Permission("identity.users.manage")

    role.assign_permission(permission)

    assert role.has_permission(permission)

    role.remove_permission(permission)

    assert not role.has_permission(permission)


def test_role_permissions_are_independent():
    permission = Permission("projects.create")

    first = Role.create(RoleName("architect"), {permission})
    second = Role.create(RoleName("reviewer"))

    assert first.has_permission(permission)
    assert not second.has_permission(permission)
