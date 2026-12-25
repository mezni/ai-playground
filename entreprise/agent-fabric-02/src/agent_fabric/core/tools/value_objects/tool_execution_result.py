from dataclasses import dataclass, field
from enum import StrEnum
from typing import Any
from uuid import UUID


class ToolExecutionStatus(StrEnum):
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    TIMED_OUT = "timed_out"
    REJECTED = "rejected"


@dataclass(frozen=True, slots=True)
class ToolExecutionResult:
    execution_id: UUID
    status: ToolExecutionStatus
    output: dict[str, Any] = field(default_factory=dict)
    error_code: str | None = None
