from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Category = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Code = Annotated[str, StringConstraints(strip_whitespace=True, to_upper=True, min_length=1, max_length=50)]
Short = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)]
Long = Annotated[str, StringConstraints(strip_whitespace=True, max_length=10000)]


class ProjectCreate(BaseModel):
    name: Name
    category: Category
    code: Code | None = None
    description: Long = ""
    business_problem: Long = ""
    business_objectives: Long = ""
    business_domain: Short = ""
    business_owner: Short = ""
    stakeholders: Long = ""
    expected_outcomes: Long = ""
    constraints: Long = ""


class ProjectUpdate(BaseModel):
    name: Name | None = None
    category: Category | None = None
    code: Code | None = None
    description: Long | None = None
    business_problem: Long | None = None
    business_objectives: Long | None = None
    business_domain: Short | None = None
    business_owner: Short | None = None
    stakeholders: Long | None = None
    expected_outcomes: Long | None = None
    constraints: Long | None = None


class ProjectOut(ProjectCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    code: str
    created_at: datetime
