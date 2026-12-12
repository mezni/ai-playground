import pytest
from tests.fakes.modules.identity.fake_repositories import (
    FakeIdentityUnitOfWork,
)

from wasl.modules.identity.application.exceptions import (
    DefaultRoleNotFoundError,
    EmailAlreadyRegisteredError,
)
from wasl.modules.identity.application.use_cases.register_user import (
    RegisterUser,
    RegisterUserCommand,
)
from wasl.modules.identity.domain import (
    Email,
    PasswordHash,
    Role,
    RoleName,
    UserStatus,
)


class FakePasswordHasher:
    def hash(self, plain_password: str) -> PasswordHash:
        return PasswordHash(f"hashed:{plain_password}")


@pytest.fixture
def uow():
    unit_of_work = FakeIdentityUnitOfWork()
    default_role = Role.create_system_role(RoleName("user"))
    unit_of_work.roles.add(default_role)
    return unit_of_work


def test_register_user(uow):
    use_case = RegisterUser(uow, FakePasswordHasher())

    user = use_case.execute(
        RegisterUserCommand(
            email="user@example.com",
            password="TestPassword123!",
        )
    )

    assert user.email == Email("user@example.com")
    assert user.status == UserStatus.ACTIVE
    assert user.password_hash.value == "hashed:TestPassword123!"
    assert len(user.roles) == 1
    assert uow.committed is True


def test_register_user_rejects_duplicate_email(uow):
    use_case = RegisterUser(uow, FakePasswordHasher())

    command = RegisterUserCommand(
        email="user@example.com",
        password="TestPassword123!",
    )

    use_case.execute(command)

    with pytest.raises(EmailAlreadyRegisteredError):
        use_case.execute(command)


def test_register_user_requires_default_role():
    uow = FakeIdentityUnitOfWork()
    use_case = RegisterUser(uow, FakePasswordHasher())

    with pytest.raises(DefaultRoleNotFoundError):
        use_case.execute(
            RegisterUserCommand(
                email="user@example.com",
                password="TestPassword123!",
            )
        )

    assert uow.committed is False


def test_register_user_rolls_back_on_persistence_failure(uow):
    class FailingUserRepository:
        def exists_by_email(self, email):
            return False

        def add(self, user):
            raise RuntimeError("Persistence failure")

    uow.users = FailingUserRepository()
    use_case = RegisterUser(uow, FakePasswordHasher())

    with pytest.raises(RuntimeError):
        use_case.execute(
            RegisterUserCommand(
                email="user@example.com",
                password="TestPassword123!",
            )
        )

    assert uow.rolled_back is True
    assert uow.committed is False
