from uuid import UUID

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from wasl_backend.models.project import Project
from wasl_backend.models.requirement import Requirement


class RequirementRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, requirement_id: UUID) -> Requirement | None:
        statement = select(Requirement).where(Requirement.id == requirement_id)
        return self.db.scalar(statement)

    def get_by_project_id(self, project_id: UUID) -> list[Requirement]:
        statement = select(Requirement).where(Requirement.project_id == project_id)
        return list(self.db.scalars(statement).all())

    def create(self, requirement: Requirement) -> Requirement:
        self.db.add(requirement)
        self.db.flush()
        return requirement

    def update(self, requirement: Requirement) -> Requirement:
        self.db.add(requirement)
        self.db.flush()
        return requirement

    def delete(self, requirement: Requirement) -> None:
        self.db.delete(requirement)
        self.db.flush()

    def list(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        status: str | None = None,
        priority: str | None = None,
        project_id: UUID | None = None,
    ) -> tuple[list[Requirement], int]:
        statement = select(Requirement)
        count_statement = select(func.count()).select_from(Requirement)

        if project_id is not None:
            statement = statement.where(Requirement.project_id == project_id)
            count_statement = count_statement.where(Requirement.project_id == project_id)

        if search:
            search_filter = or_(
                Requirement.title.ilike(f"%{search}%"),
                Requirement.description.ilike(f"%{search}%"),
            )
            statement = statement.where(search_filter)
            count_statement = count_statement.where(search_filter)

        if status:
            statement = statement.where(Requirement.status == status)
            count_statement = count_statement.where(Requirement.status == status)

        if priority:
            statement = statement.where(Requirement.priority == priority)
            count_statement = count_statement.where(Requirement.priority == priority)

        total = self.db.scalar(count_statement) or 0

        statement = statement.offset(skip).limit(limit)

        requirements = list(self.db.scalars(statement).all())

        return requirements, total