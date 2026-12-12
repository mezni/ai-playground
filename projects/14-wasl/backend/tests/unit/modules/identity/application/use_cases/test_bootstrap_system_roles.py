from wasl.modules.identity.application.use_cases.bootstrap_system_roles import (
    BootstrapSystemRoles,
)
from wasl.modules.identity.domain.role import Role
from wasl.modules.identity.domain.value_objects import (
    Permission,
    RoleName,
)


class FakeRoleRepository:
    def __init__(self):
        self.roles = {}

    def get_by_name(self, name):
        return self.roles.get(name.value)

    def add(self, role):
        self.roles[role.name.value] = role


class FakeUnitOfWork:
    def __init__(self):
        self.roles = FakeRoleRepository()
        self.committed = False
        self.rolled_back = False

    def commit(self):
        self.committed = True

    def rollback(self):
        self.rolled_back = True


def test_bootstrap_creates_admin_and_user_roles():
    uow = FakeUnitOfWork()

    created = BootstrapSystemRoles(uow).execute()

    assert set(created) == {"admin", "user"}
    assert uow.committed is True
    assert uow.rolled_back is False

    assert uow.roles.get_by_name(RoleName("admin")) is not None
    assert uow.roles.get_by_name(RoleName("user")) is not None


def test_bootstrap_is_idempotent():
    uow = FakeUnitOfWork()
    bootstrap = BootstrapSystemRoles(uow)

    first_result = bootstrap.execute()
    second_result = bootstrap.execute()

    assert set(first_result) == {"admin", "user"}
    assert second_result == []


def test_bootstrap_does_not_overwrite_existing_role():
    uow = FakeUnitOfWork()

    existing_role = Role.create_system_role(
        RoleName("user"),
        {Permission("identity.profile.read")},
    )
    uow.roles.add(existing_role)

    BootstrapSystemRoles(uow).execute()

    user_role = uow.roles.get_by_name(RoleName("user"))

    assert user_role is existing_role
    assert Permission("identity.profile.update") not in user_role.permissions
