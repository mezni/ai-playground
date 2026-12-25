from dataclasses import dataclass
import re


_OPERATION_PATTERN = re.compile(r"^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$")


@dataclass(frozen=True, slots=True)
class ToolOperation:
    name: str

    def __post_init__(self) -> None:
        if not _OPERATION_PATTERN.fullmatch(self.name):
            raise ValueError("Invalid canonical tool operation")
