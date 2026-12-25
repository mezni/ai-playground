from dataclasses import dataclass
from typing import Any
from uuid import UUID

from .tool_execution_context import ToolExecutionContext
from .tool_operation import ToolOperation
from .tool_reference import ToolReference
from .tool_risk_level import ToolRiskLevel


@dataclass(frozen=True, slots=True)
class ToolExecutionRequest:
    request_id: UUID
    tool: ToolReference
    operation: ToolOperation
    input: dict[str, Any]
    context: ToolExecutionContext
    risk_level: ToolRiskLevel

    def __post_init__(self) -> None:
        if not isinstance(self.input, dict):
            raise ValueError("Tool input must be a JSON object")
