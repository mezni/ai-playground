from uuid import UUID

from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session

from wasl_backend.models.project import (
    Project,
    ProjectPriority,
    ProjectStatus,
)


class ProjectRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, project_id: UUID) -> Project | None:
        statement = select(Project).where(Project.id == project_id)
        return self.db.scalar(statement)

    def get_by_code(self, code: str) -> Project | None:
        statement = select(Project).where(Project.code == code)
        return self.db.scalar(statement)

    def list(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        status: ProjectStatus | None = None,
        priority: ProjectPriority | None = None,
    ) -> tuple[list[Project], int]:
        statement = select(Project)
        count_statement = select(func.count()).select_from(Project)

        if search:
            search_filter = or_(
                Project.name.ilike(f"%{search}%"),
                Project.code.ilike(f"%{search}%"),
                Project.description.ilike(f"%{search}%"),
            )
            statement = statement.where(search_filter)
            count_statement = count_statement.where(search_filter)

        if status:
            statement = statement.where(Project.status == status)
            count_statement = count_statement.where(Project.status == status)

        if priority:
            statement = statement.where(Project.priority == priority)
            count_statement = count_statement.where(Project.priority == priority)

        total = self.db.scalar(count_statement) or 0

        statement = (
            statement.order_by(Project.created_at.desc(), Project.id).offset(skip).limit(limit)
        )

        projects = list(self.db.scalars(statement).all())

        return projects, total

    def next_project_code(self) -> str:
        sequence_value = self.db.execute(text("SELECT nextval('project_code_seq')")).scalar_one()

        return f"PRJ-{sequence_value:03d}"

    def create(self, project: Project) -> Project:
        self.db.add(project)
        self.db.flush()
        return project

    def update(self, project: Project) -> Project:
        self.db.add(project)
        self.db.flush()
        return project

    def delete(self, project: Project) -> None:
        self.db.delete(project)
        self.db.flush()
