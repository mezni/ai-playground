from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class ToolExecutionDecision:
    allowed: bool
    reason_code: str
    requires_approval: bool = False

    def __post_init__(self) -> None:
        if not self.reason_code:
            raise ValueError("Decision reason code is required")

        if self.requires_approval and self.allowed:
            raise ValueError("Approval-required decisions cannot authorize execution")
