from uuid import uuid4

import pytest
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from wasl.modules.identity.domain import (
    Email,
    PasswordHash,
    Permission,
    Role,
    RoleName,
    User,
)
from wasl.modules.identity.infrastructure.unit_of_work import (
    SqlAlchemyIdentityUnitOfWork,
)
from wasl.shared.infrastructure.database.session import (
    get_session_factory,
)


@pytest.fixture
def session_factory():
    try:
        with get_session_factory()() as session:
            session.execute(text("SELECT 1"))
    except SQLAlchemyError:
        pytest.skip("PostgreSQL is not available.")

    return get_session_factory()


def test_persist_user_role_and_permissions(session_factory):
    suffix = uuid4().hex
    email = Email(f"user-{suffix}@example.com")
    role_name = RoleName(f"architect-{suffix}")

    permission = Permission("projects.create")

    with session_factory() as session:
        uow = SqlAlchemyIdentityUnitOfWork(session)

        role = Role.create(
            name=role_name,
            permissions={permission},
        )

        uow.roles.add(role)
        uow.commit()

        user = User.create(
            email=email,
            password_hash=PasswordHash("test-encoded-hash"),
            default_role_id=role.id,
        )

        uow.users.add(user)
        uow.commit()

    with session_factory() as session:
        uow = SqlAlchemyIdentityUnitOfWork(session)

        assert uow.users.exists_by_email(email)

        persisted_role = uow.roles.get_by_name(role_name)

        assert persisted_role is not None
        assert permission in persisted_role.permissions
