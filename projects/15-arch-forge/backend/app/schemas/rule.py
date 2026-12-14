from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints

RuleType = Literal["business", "functional", "non_functional"]
Body = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class RuleCreate(BaseModel):
    type: RuleType
    text: Body


class RuleUpdate(BaseModel):
    text: Body


class RuleOut(RuleCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    project_id: int
    number: int
