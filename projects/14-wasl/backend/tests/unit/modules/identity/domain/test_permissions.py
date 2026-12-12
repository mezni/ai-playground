import pytest

from wasl.modules.identity.domain.value_objects import Permission


@pytest.mark.parametrize(
    "value",
    [
        "identity.users.manage",
        "identity.roles.manage",
        "projects.create",
        "architecture.design",
        "security.assess",
    ],
)
def test_valid_permission_identifier(value: str):
    permission = Permission(value)

    assert permission.value == value


@pytest.mark.parametrize(
    "value",
    [
        "",
        "projects",
        ".projects.create",
        "projects.",
        "Projects.create",
        "projects create",
        "projects..create",
    ],
)
def test_invalid_permission_identifier(value: str):
    with pytest.raises(ValueError):
        Permission(value)


def test_permission_trims_whitespace():
    permission = Permission("  projects.create  ")

    assert permission.value == "projects.create"


def test_permissions_are_immutable():
    permission = Permission("projects.create")

    with pytest.raises(AttributeError):
        permission.value = "projects.delete"
