from uuid import UUID as _UUID

from collections.abc import Generator

from fastapi import Cookie, Depends, HTTPException


class _CurrentUser:
    """Holder for the current authenticated user ID."""
    __slots__ = ("id",)
    def __init__(self, user_id: _UUID) -> None:
        self.id: _UUID = user_id  # UserId value; passed directly to auth service


def _user_holder(user_id: int) -> _CurrentUser:
    return _CurrentUser(user_id)


def get_session_token_generator() -> SecureSessionTokenGenerator:
    return SecureSessionTokenGenerator()


def get_password_hasher() -> Argon2PasswordHasher:
    return Argon2PasswordHasher()


def get_identity_uow(
    session: Session = Depends(get_db_session),
) -> SqlAlchemyIdentityUnitOfWork:
    return SqlAlchemyIdentityUnitOfWork(session)


def get_authenticate_session(
    uow: SqlAlchemyIdentityUnitOfWork = Depends(get_identity_uow),
    token_generator: SecureSessionTokenGenerator = Depends(get_session_token_generator),
    password_hasher: Argon2PasswordHasher = Depends(get_password_hasher),
) -> AuthenticateSession:
    return AuthenticateSession(uow=uow, token_generator=token_generator)


SESSION_COOKIE_NAME = "wasl_session"


def get_current_user(
    raw_token: str | None = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    authenticate_session: AuthenticateSession = Depends(get_authenticate_session),
) -> _CurrentUser:
    """Authenticate the current user from the session cookie.

    Returns a holder object whose .id attribute is the user's UserId,
    or raises HTTP 401 if not authenticated.
    """
    if not raw_token:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
        )

    try:
        user = authenticate_session.execute(raw_token=raw_token)
        if user is None:
            raise HTTPException(
                status_code=401,
                detail="Not authenticated",
            )
        return _CurrentUser(UUID(str(user.id.value)))
    except InvalidSession:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
        )
