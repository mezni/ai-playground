from pydantic import BaseModel, Field
from typing import Literal

class Finding(BaseModel):
    ruleId: str
    severity: Literal["critical", "high", "medium", "low", "info"]
    message: str
    file: str | None = None
    line: int | None = None
    source: str = "deterministic"

class AgentResult(BaseModel):
    status: Literal["succeeded", "failed", "timed_out"]
    findings: list[Finding] = Field(default_factory=list)
    diagnostics: list[str] = Field(default_factory=list)

class Invocation(BaseModel):
    agent: str
    teamId: str = "backend"
    environment: str = "DEV"
    input: dict
