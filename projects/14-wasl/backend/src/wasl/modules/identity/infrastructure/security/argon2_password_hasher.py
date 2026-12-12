from argon2 import PasswordHasher as Argon2
from argon2 import Type
from argon2.exceptions import (
    InvalidHashError,
    VerificationError,
    VerifyMismatchError,
)

from wasl.modules.identity.domain.value_objects import PasswordHash


class Argon2PasswordHasher:
    def __init__(self) -> None:
        self._hasher = Argon2(
            time_cost=3,
            memory_cost=65536,
            parallelism=2,
            hash_len=32,
            salt_len=16,
            type=Type.ID,
        )

    def hash(self, plain_password: str) -> PasswordHash:
        hashed = self._hasher.hash(plain_password)
        return PasswordHash(hashed)

    def verify(
        self,
        plain_password: str,
        password_hash: PasswordHash,
    ) -> bool:
        try:
            return self._hasher.verify(
                password_hash.value,
                plain_password,
            )
        except (
            VerifyMismatchError,
            VerificationError,
            InvalidHashError,
        ):
            return False

    def needs_rehash(self, password_hash: PasswordHash) -> bool:
        return self._hasher.check_needs_rehash(password_hash.value)
