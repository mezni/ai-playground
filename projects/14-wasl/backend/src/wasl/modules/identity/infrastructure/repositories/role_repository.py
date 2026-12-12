from sqlalchemy import func, select
from sqlalchemy.orm import Session

from wasl.modules.identity.application.ports.repositories import RoleRepository
from wasl.modules.identity.domain import Role, RoleName
from wasl.modules.identity.domain.value_objects import RoleId
from wasl.modules.identity.infrastructure.persistence.mappers import (
    to_domain_role,
    to_role_model,
)
from wasl.modules.identity.infrastructure.persistence.models import (
    PermissionModel,
    RoleModel,
)


class SqlAlchemyRoleRepository(RoleRepository):
    def __init__(self, session: Session) -> None:
        self._session = session

    def get_by_name(self, name: RoleName) -> Role | None:
        statement = select(RoleModel).where(
            func.lower(RoleModel.name) == name.value.lower()
        )

        model = self._session.scalar(statement)

        if model is None:
            return None

        return to_domain_role(model)

    def get_by_id(self, role_id: RoleId) -> Role | None:
        model = self._session.scalar(
            select(RoleModel).where(RoleModel.id == role_id.value)
        )

        if model is None:
            return None

        return to_domain_role(model)

    def exists_by_name(self, name: RoleName) -> bool:
        statement = (
            select(RoleModel.id)
            .where(func.lower(RoleModel.name) == name.value.lower())
            .limit(1)
        )

        return self._session.scalar(statement) is not None

    def add(self, role: Role) -> None:
        model = to_role_model(role)

        for permission in role.permissions:
            permission_model = self._session.scalar(
                select(PermissionModel).where(PermissionModel.code == permission.value)
            )

            if permission_model is None:
                permission_model = PermissionModel(code=permission.value)

            model.permissions.append(permission_model)

        self._session.add(model)
        self._session.flush()
