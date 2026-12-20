from datetime import date, datetime
from typing import Generic, TypeVar
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from wasl_backend.models.project import ProjectPriority, ProjectStatus

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    skip: int
    limit: int


class ProjectBase(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=2000)
    status: ProjectStatus = ProjectStatus.DRAFT
    priority: ProjectPriority = ProjectPriority.MEDIUM
    owner: str = Field(min_length=1, max_length=150)
    sponsor: str | None = Field(default=None, max_length=150)
    start_date: date | None = None
    target_date: date | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if (
            self.start_date is not None
            and self.target_date is not None
            and self.target_date < self.start_date
        ):
            raise ValueError("Target date cannot be before start date")

        return self


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=2000)
    status: ProjectStatus | None = None
    priority: ProjectPriority | None = None
    owner: str | None = Field(default=None, min_length=1, max_length=150)
    sponsor: str | None = Field(default=None, max_length=150)
    start_date: date | None = None
    target_date: date | None = None


class ProjectResponse(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    code: str
    created_at: datetime
    updated_at: datetime
