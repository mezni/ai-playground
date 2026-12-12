from dataclasses import dataclass
from typing import Protocol

from wasl.modules.identity.domain.value_objects import PasswordHash


@dataclass(frozen=True)
class IssuedSessionToken:
    raw_token: str
    token_hash: str


class SessionTokenGenerator(Protocol):
    def generate(self) -> IssuedSessionToken: ...

    def hash(self, raw_token: str) -> str: ...


class PasswordHasher(Protocol):
    def hash(self, plain_password: str) -> PasswordHash: ...

    def verify(
        self,
        plain_password: str,
        password_hash: PasswordHash,
    ) -> bool: ...


class PasswordHasher(Protocol):
    def hash(self, plain_password: str) -> PasswordHash: ...

    def verify(
        self,
        plain_password: str,
        password_hash: PasswordHash,
    ) -> bool: ...
