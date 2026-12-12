from sqlalchemy.orm import Session

from wasl.modules.identity.application.use_cases.bootstrap_system_roles import (
    BootstrapSystemRoles,
)
from wasl.modules.identity.infrastructure.unit_of_work import (
    SqlAlchemyIdentityUnitOfWork,
)
from wasl.shared.infrastructure.database.session import get_engine


def main() -> None:
    with Session(get_engine()) as session:
        uow = SqlAlchemyIdentityUnitOfWork(session)

        created_roles = BootstrapSystemRoles(uow).execute()

        if created_roles:
            print(f"Created system roles: {', '.join(created_roles)}")
        else:
            print("System roles already exist. Nothing to create.")


if __name__ == "__main__":
    main()
