from uuid import UUID

from sqlalchemy.orm import Session

from wasl_backend.core.exceptions import (
    ProjectNotFoundError,
    ProjectValidationError,
)
from wasl_backend.models.project import (
    Project,
    ProjectPriority,
    ProjectStatus,
)
from wasl_backend.repositories.project_repository import ProjectRepository
from wasl_backend.schemas.project import ProjectCreate, ProjectUpdate


class ProjectService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repository = ProjectRepository(db)

    def get_project(self, project_id: UUID) -> Project:
        project = self.repository.get_by_id(project_id)

        if project is None:
            raise ProjectNotFoundError(f"Project '{project_id}' was not found")

        return project

    def list_projects(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        status: ProjectStatus | None = None,
        priority: ProjectPriority | None = None,
    ) -> tuple[list[Project], int]:
        return self.repository.list(
            skip=skip,
            limit=limit,
            search=search,
            status=status,
            priority=priority,
        )

    def create_project(self, data: ProjectCreate) -> Project:
        try:
            project = Project(
                code=self.repository.next_project_code(),
                **data.model_dump(),
            )

            self.repository.create(project)
            self.db.commit()
            self.db.refresh(project)

            return project

        except Exception:
            self.db.rollback()
            raise

    def update_project(
        self,
        project_id: UUID,
        data: ProjectUpdate,
    ) -> Project:
        try:
            project = self.get_project(project_id)

            updates = data.model_dump(exclude_unset=True)

            for field in ("name", "owner"):
                if field in updates and updates[field] is None:
                    raise ProjectValidationError(f"Project {field} cannot be null")

            merged_start_date = updates.get(
                "start_date",
                project.start_date,
            )
            merged_target_date = updates.get(
                "target_date",
                project.target_date,
            )

            if (
                merged_start_date is not None
                and merged_target_date is not None
                and merged_target_date < merged_start_date
            ):
                raise ProjectValidationError("Target date cannot be before start date")

            for field, value in updates.items():
                setattr(project, field, value)

            self.repository.update(project)
            self.db.commit()
            self.db.refresh(project)

            return project

        except Exception:
            self.db.rollback()
            raise

    def delete_project(self, project_id: UUID) -> None:
        try:
            project = self.get_project(project_id)

            self.repository.delete(project)
            self.db.commit()

        except Exception:
            self.db.rollback()
            raise
