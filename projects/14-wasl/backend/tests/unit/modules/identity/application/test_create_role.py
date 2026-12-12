import pytest
from tests.fakes.modules.identity.fake_repositories import (
    FakeIdentityUnitOfWork,
)

from wasl.modules.identity.application.exceptions import (
    RoleNameAlreadyExistsError,
)
from wasl.modules.identity.application.use_cases.create_role import (
    CreateRole,
    CreateRoleCommand,
)
from wasl.modules.identity.domain import Permission, RoleName


def test_create_role():
    uow = FakeIdentityUnitOfWork()
    use_case = CreateRole(uow)

    role = use_case.execute(
        CreateRoleCommand(
            name="architect",
            permissions=frozenset(
                {
                    "projects.create",
                    "projects.read",
                    "architecture.design",
                }
            ),
        )
    )

    assert role.name == RoleName("architect")
    assert role.is_system is False
    assert Permission("projects.create") in role.permissions
    assert uow.committed is True


def test_create_role_rejects_duplicate_name():
    uow = FakeIdentityUnitOfWork()
    use_case = CreateRole(uow)

    command = CreateRoleCommand(name="architect")

    use_case.execute(command)

    with pytest.raises(RoleNameAlreadyExistsError):
        use_case.execute(command)


def test_create_role_rejects_invalid_permission():
    uow = FakeIdentityUnitOfWork()
    use_case = CreateRole(uow)

    with pytest.raises(ValueError):
        use_case.execute(
            CreateRoleCommand(
                name="architect",
                permissions=frozenset({"invalid-permission"}),
            )
        )

    assert uow.committed is False
