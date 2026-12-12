from datetime import datetime

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from pydantic import BaseModel, EmailStr

from wasl.modules.identity.application.use_cases.login import (
    AuthenticationFailed,
    Login,
    LoginCommand,
)
from wasl.modules.identity.application.use_cases.logout import Logout
from wasl.modules.identity.presentation.dependencies import (
    get_login_use_case,
    get_logout_use_case,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

SESSION_COOKIE_NAME = "wasl_session"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    message: str
    expires_at: datetime


@router.post("/login", response_model=LoginResponse)
def login(
    request: LoginRequest,
    response: Response,
    use_case: Login = Depends(get_login_use_case),
):
    try:
        result = use_case.execute(
            LoginCommand(
                email=str(request.email),
                password=request.password,
            )
        )
    except AuthenticationFailed:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=result.raw_session_token,
        httponly=True,
        secure=True,
        samesite="lax",
        path="/",
        expires=result.expires_at,
    )

    return LoginResponse(
        message="Login successful.",
        expires_at=result.expires_at,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    use_case: Logout = Depends(get_logout_use_case),
    session_token: str | None = Cookie(default=None, alias=SESSION_COOKIE_NAME),
):
    use_case.execute(session_token)

    response.delete_cookie(
        key=SESSION_COOKIE_NAME,
        path="/",
        secure=True,
        httponly=True,
        samesite="lax",
    )

    response.status_code = status.HTTP_204_NO_CONTENT
    return response
