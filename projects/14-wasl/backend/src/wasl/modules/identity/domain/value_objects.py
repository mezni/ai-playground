import re
from dataclasses import dataclass
from uuid import UUID, uuid4

from wasl.modules.identity.domain.exceptions import InvalidEmailError


@dataclass(frozen=True)
class SessionId:
    value: UUID

    @classmethod
    def generate(cls) -> "SessionId":
        return cls(uuid4())


@dataclass(frozen=True)
class SessionTokenHash:
    value: str

    def __post_init__(self) -> None:
        if len(self.value) != 64:
            raise ValueError("Session token hash must be a SHA-256 hex digest.")

        try:
            bytes.fromhex(self.value)
        except ValueError as exc:
            raise ValueError("Invalid session token hash.") from exc


@dataclass(frozen=True)
class UserId:
    value: UUID

    @classmethod
    def generate(cls) -> "UserId":
        return cls(uuid4())

    @classmethod
    def from_string(cls, value: str) -> "UserId":
        return cls(UUID(value))


@dataclass(frozen=True)
class RoleId:
    value: UUID

    @classmethod
    def generate(cls) -> "RoleId":
        return cls(uuid4())

    @classmethod
    def from_string(cls, value: str) -> "RoleId":
        return cls(UUID(value))


@dataclass(frozen=True)
class Email:
    value: str

    def __post_init__(self) -> None:
        normalized = self.value.strip()

        if not normalized or not re.fullmatch(
            r"[^@\s]+@[^@\s]+\.[^@\s]+",
            normalized,
        ):
            raise InvalidEmailError("Invalid email address.")

        local_part, domain = normalized.rsplit("@", 1)

        # Preserve the local part; normalize the domain.
        object.__setattr__(
            self,
            "value",
            f"{local_part}@{domain.lower()}",
        )


@dataclass(frozen=True)
class PasswordHash:
    value: str

    def __post_init__(self) -> None:
        if not self.value or not self.value.strip():
            raise ValueError("Password hash cannot be empty.")


@dataclass(frozen=True)
class RoleName:
    value: str

    def __post_init__(self) -> None:
        normalized = self.value.strip()

        if not normalized:
            raise ValueError("Role name cannot be empty.")

        if len(normalized) > 100:
            raise ValueError("Role name cannot exceed 100 characters.")

        object.__setattr__(self, "value", normalized)


@dataclass(frozen=True)
class Permission:
    value: str

    def __post_init__(self) -> None:
        normalized = self.value.strip()

        pattern = r"^[a-z][a-z0-9_-]*(\.[a-z][a-z0-9_-]*)+$"

        if not re.fullmatch(pattern, normalized):
            raise ValueError("Invalid permission identifier.")

        object.__setattr__(self, "value", normalized)
