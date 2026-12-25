from dataclasses import dataclass
from uuid import UUID


@dataclass(frozen=True, slots=True)
class ToolExecutionContext:
    execution_id: UUID
    correlation_id: UUID
    tenant_id: UUID
    agent_id: UUID
    actor_id: UUID
    actor_type: str

    def __post_init__(self) -> None:
        if self.actor_type not in {"user", "agent", "system"}:
            raise ValueError("Invalid actor type")
