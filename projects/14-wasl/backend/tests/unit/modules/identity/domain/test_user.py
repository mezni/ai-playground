import pytest

from wasl.modules.identity.domain import (
    Email,
    PasswordHash,
    RoleId,
    User,
    UserStatus,
)
from wasl.modules.identity.domain.exceptions import (
    RoleAlreadyAssignedError,
    RoleNotAssignedError,
    UserAlreadyActiveError,
    UserAlreadyInactiveError,
    UserLockedError,
    UserMustHaveAtLeastOneRoleError,
)


@pytest.fixture
def default_role_id():
    return RoleId.generate()


@pytest.fixture
def user(default_role_id):
    return User.create(
        email=Email("user@example.com"),
        password_hash=PasswordHash("encoded-password-hash"),
        default_role_id=default_role_id,
    )


def test_create_user(user, default_role_id):
    assert user.email == Email("user@example.com")
    assert user.status == UserStatus.ACTIVE
    assert default_role_id in user.roles
    assert user.id is not None


def test_user_requires_at_least_one_role():
    with pytest.raises(UserMustHaveAtLeastOneRoleError):
        User(
            id=User.create(
                email=Email("user@example.com"),
                password_hash=PasswordHash("encoded-hash"),
                default_role_id=RoleId.generate(),
            ).id,
            email=Email("user@example.com"),
            password_hash=PasswordHash("encoded-hash"),
            roles=set(),
        )


def test_change_email(user):
    new_email = Email("new@example.com")

    user.change_email(new_email)

    assert user.email == new_email


def test_change_password(user):
    new_hash = PasswordHash("new-encoded-hash")

    user.change_password(new_hash)

    assert user.password_hash == new_hash


def test_assign_role(user):
    role_id = RoleId.generate()

    user.assign_role(role_id)

    assert role_id in user.roles


def test_cannot_assign_duplicate_role(user, default_role_id):
    with pytest.raises(RoleAlreadyAssignedError):
        user.assign_role(default_role_id)


def test_remove_role(user):
    additional_role = RoleId.generate()
    user.assign_role(additional_role)

    user.remove_role(additional_role)

    assert additional_role not in user.roles


def test_cannot_remove_last_role(user, default_role_id):
    with pytest.raises(UserMustHaveAtLeastOneRoleError):
        user.remove_role(default_role_id)


def test_cannot_remove_unassigned_role(user):
    with pytest.raises(RoleNotAssignedError):
        user.remove_role(RoleId.generate())


def test_deactivate_user(user):
    user.deactivate()

    assert user.status == UserStatus.INACTIVE


def test_cannot_deactivate_inactive_user(user):
    user.deactivate()

    with pytest.raises(UserAlreadyInactiveError):
        user.deactivate()


def test_activate_user(user):
    user.deactivate()
    user.activate()

    assert user.status == UserStatus.ACTIVE


def test_cannot_activate_active_user(user):
    with pytest.raises(UserAlreadyActiveError):
        user.activate()


def test_locked_user_cannot_activate(user):
    user.lock()

    with pytest.raises(UserLockedError):
        user.activate()


def test_locked_user_cannot_change_password(user):
    user.lock()

    with pytest.raises(UserLockedError):
        user.change_password(PasswordHash("new-hash"))


def test_locked_user_cannot_change_email(user):
    user.lock()

    with pytest.raises(UserLockedError):
        user.change_email(Email("new@example.com"))
