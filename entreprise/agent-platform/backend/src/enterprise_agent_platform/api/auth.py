from datetime import UTC
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from enterprise_agent_platform.core.config import get_settings
from enterprise_agent_platform.core.security import (
    generate_csrf_token,
    generate_opaque_token,
    hash_token,
    session_expiry,
    utc_now,
    verify_password,
)
from enterprise_agent_platform.db.session import get_db_session
from enterprise_agent_platform.models import User, UserSession

router = APIRouter(prefix="/auth", tags=["authentication"])
settings = get_settings()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=1024)


class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    display_name: str
    is_active: bool


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid credentials or session",
        headers={"WWW-Authenticate": "Session"},
    )


def _get_current_session(request: Request, db: Session) -> tuple[User, UserSession]:
    raw_token = request.cookies.get(settings.session_cookie_name)
    if not raw_token:
        raise _unauthorized()

    session = db.scalar(select(UserSession).where(UserSession.token_hash == hash_token(raw_token)))
    now = utc_now()
    if (
        session is None
        or session.revoked_at is not None
        or session.expires_at.replace(tzinfo=UTC) <= now
    ):
        raise _unauthorized()

    user = db.get(User, session.user_id)
    if user is None or not user.is_active:
        raise _unauthorized()

    return user, session


def get_current_user(
    request: Request,
    db: Annotated[Session, Depends(get_db_session)],
) -> User:
    """Resolve the active user from the opaque, server-side session cookie."""
    user, _ = _get_current_session(request, db)
    return user


def require_csrf(request: Request, session: UserSession) -> None:
    cookie_token = request.cookies.get(settings.csrf_cookie_name)
    header_token = request.headers.get("X-CSRF-Token")
    if (
        not cookie_token
        or not header_token
        or cookie_token != header_token
        or hash_token(cookie_token) != session.csrf_token_hash
    ):
        raise HTTPException(status_code=403, detail="CSRF validation failed")


@router.post("/login", response_model=UserResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Annotated[Session, Depends(get_db_session)],
) -> UserResponse:
    normalized_email = str(payload.email).strip().lower()
    user = db.scalar(select(User).where(User.email == normalized_email))

    if (
        user is None
        or not user.is_active
        or user.password_hash is None
        or not verify_password(payload.password, user.password_hash)
    ):
        raise _unauthorized()

    raw_session = generate_opaque_token()
    csrf_token = generate_csrf_token()
    session = UserSession(
        user_id=user.id,
        token_hash=hash_token(raw_session),
        csrf_token_hash=hash_token(csrf_token),
        expires_at=session_expiry(settings.session_ttl_hours),
    )
    db.add(session)
    db.commit()

    max_age = settings.session_ttl_hours * 60 * 60
    response.set_cookie(
        key=settings.session_cookie_name,
        value=raw_session,
        max_age=max_age,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
    )
    response.set_cookie(
        key=settings.csrf_cookie_name,
        value=csrf_token,
        max_age=max_age,
        httponly=False,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        path="/",
    )
    return UserResponse(
        id=user.id, email=user.email, display_name=user.display_name, is_active=user.is_active
    )


@router.get("/me", response_model=UserResponse)
def me(user: Annotated[User, Depends(get_current_user)]) -> UserResponse:
    return UserResponse(
        id=user.id, email=user.email, display_name=user.display_name, is_active=user.is_active
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    response: Response,
    db: Annotated[Session, Depends(get_db_session)],
) -> Response:
    user, session = _get_current_session(request, db)
    del user
    require_csrf(request, session)
    session.revoked_at = utc_now()
    db.commit()

    response.delete_cookie(
        settings.session_cookie_name,
        path="/",
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
    )
    response.delete_cookie(
        settings.csrf_cookie_name,
        path="/",
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
    )
    response.status_code = status.HTTP_204_NO_CONTENT
    return response
