
from fastapi import APIRouter, Depends, Response

from app.database.dependencies import get_auth_service
from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserRegisterResponse,
    LoginResponse
)
from app.schemas.common import APIResponse
from app.services.auth_service import AuthService
from app.core.config import settings
from fastapi import Cookie


router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def set_refresh_cookie(response: Response, token: str):
    response.set_cookie(
        key="refresh_token",
        value=token,
        httponly=True,
        secure=settings.APP_ENV == "production",
        samesite="lax",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/api/auth"
    )


@router.post(
    "/register",
    response_model=APIResponse[UserRegisterResponse],
    status_code=201
)
async def register(
    user_data: UserCreate,
    service: AuthService = Depends(get_auth_service)
):
    user = await service.register(user_data.model_dump())

    return {
        "success": True,
        "message": "Account registered successfully",
        "data": {"user": user}
    }


@router.post(
    "/login",
    response_model=APIResponse[LoginResponse]
)
async def login(
    user_data: UserLogin,
    response: Response,
    service: AuthService = Depends(get_auth_service)
):
    result = await service.login(
        user_data.email,
        user_data.password
    )

    set_refresh_cookie(response, result.pop("refresh_token"))

    return {
        "success": True,
        "message": "Login successful",
        "data": result
    }




@router.post("/refresh")
async def refresh(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    service: AuthService = Depends(get_auth_service)
):
    if not refresh_token:
        from app.core.exceptions import UnauthorizedException
        raise UnauthorizedException("Refresh token is missing")

    result = await service.refresh(refresh_token)

    set_refresh_cookie(
        response,
        result.pop("refresh_token")
    )

    return {
        "success": True,
        "message": "Token refreshed successfully",
        "data": result
    }


@router.post("/logout")
async def logout(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    service: AuthService = Depends(get_auth_service)
):
    if refresh_token:
        await service.logout(refresh_token)

    response.delete_cookie(
        key="refresh_token",
        path="/api/auth",
        httponly=True,
        secure=settings.APP_ENV == "production",
        samesite="lax"
    )

    return {
        "success": True,
        "message": "Logged out successfully",
        "data": None
    }
