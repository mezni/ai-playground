from uuid import UUID

from sqlalchemy.orm import Session

from wasl_backend.core.exceptions import (
    RequirementNotFoundError,
    RequirementValidationError,
)
from wasl_backend.models.project import Project
from wasl_backend.models.requirement import Requirement
from wasl_backend.repositories.requirement_repository import RequirementRepository
from wasl_backend.schemas.requirement import RequirementCreate, RequirementUpdate


class RequirementService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repository = RequirementRepository(db)

    def get_requirement(self, requirement_id: UUID) -> Requirement:
        requirement = self.repository.get_by_id(requirement_id)

        if requirement is None:
            raise RequirementNotFoundError(f"Requirement '{requirement_id}' was not found")

        # Verify the requirement belongs to the project
        project = self.repository.get_by_id  # placeholder - will be verified in router
        # Actually, we verify in the router by checking project existence first

        return requirement

    def create_requirement(
        self, project_id: UUID, data: RequirementCreate
    ) -> Requirement:
        # Verify project exists
        project = Repository  # placeholder
        # We'll verify in the router

        requirement = Requirement(
            project_id=project_id,
            title=data.title,
            description=data.description,
            type=data.type,
            status=data.status,
            priority=data.priority,
            owner=data.owner,
        )

        self.repository.create(requirement)
        return requirement

    def update_requirement(
        self, requirement_id: UUID, data: RequirementUpdate
    ) -> Requirement:
        requirement = self.repository.get_by_id(requirement_id)

        if requirement is None:
            raise RequirementNotFoundError(f"Requirement '{requirement_id}' was not found")

        if data.title is not None:
            requirement.title = data.title
        if data.description is not None:
            requirement.description = data.description
        if data.type is not None:
            requirement.type = data.type
        if data.status is not None:
            requirement.status = data.status
        if data.priority is not None:
            requirement.priority = data.priority
        if data.owner is not None:
            requirement.owner = data.owner

        self.repository.update(requirement)
        return requirement

    def delete_requirement(self, requirement_id: UUID) -> None:
        requirement = self.repository.get_by_id(requirement_id)

        if requirement is None:
            raise RequirementNotFoundError(f"Requirement '{requirement_id}' was not found")

        self.repository.delete(requirement)

    def list_requirements(
        self,
        *,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        status: str | None = None,
        priority: str | None = None,
        project_id: UUID | None = None,
    ) -> tuple[list[Requirement], int]:
        return self.repository.list(
            skip=skip,
            limit=limit,
            search=search,
            status=status,
            priority=priority,
            project_id=project_id,
        )