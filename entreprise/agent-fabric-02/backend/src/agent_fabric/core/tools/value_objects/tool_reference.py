from dataclasses import dataclass
from uuid import UUID


@dataclass(frozen=True, slots=True)
class ToolReference:
    tool_id: UUID
    version: int

    def __post_init__(self) -> None:
        if self.version < 1:
            raise ValueError("Tool version must be positive")
