import hashlib
import secrets

from wasl.modules.identity.application.ports.security import (
    IssuedSessionToken,
)


class SecureSessionTokenGenerator:
    def generate(self) -> IssuedSessionToken:
        raw_token = secrets.token_urlsafe(32)

        return IssuedSessionToken(
            raw_token=raw_token,
            token_hash=self.hash(raw_token),
        )

    def hash(self, raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
