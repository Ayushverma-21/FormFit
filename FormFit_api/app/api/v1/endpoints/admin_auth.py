from fastapi import APIRouter, Cookie, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db.session import get_db
from app.dependencies.auth import get_current_admin, require_csrf
from app.models.admin import Admin
from app.schemas.auth import AdminLoginRequest, AdminOut, TokenResponseData
from app.schemas.common import ApiResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/admin/auth", tags=["Admin Auth"])

REFRESH_COOKIE_NAME = "formfit_refresh_token"
CSRF_COOKIE_NAME = "formfit_csrf"


def _set_auth_cookies(response: Response, refresh_token: str, csrf_token: str) -> None:
    settings = get_settings()
    max_age = settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=max_age,
        path="/api/v1/admin/auth",
    )
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        httponly=False,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=max_age,
        path="/",
    )


@router.post("/login", response_model=ApiResponse[TokenResponseData])
async def admin_login(
    payload: AdminLoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    tokens = await service.login(payload.email, payload.password)
    _set_auth_cookies(response, tokens["refresh_token"], tokens["csrf_token"])
    return ApiResponse(
        message="Login successful",
        data=TokenResponseData(
            access_token=tokens["access_token"],
            expires_in=tokens["expires_in"],
            admin=AdminOut.model_validate(tokens["admin"]),
        ),
    )


@router.post("/refresh", response_model=ApiResponse[TokenResponseData])
async def admin_refresh(
    response: Response,
    refresh_token: str = Cookie(default="", alias=REFRESH_COOKIE_NAME),
    _csrf: None = Depends(require_csrf),
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    tokens = await service.refresh(refresh_token)
    _set_auth_cookies(response, tokens["refresh_token"], tokens["csrf_token"])
    return ApiResponse(
        data=TokenResponseData(
            access_token=tokens["access_token"],
            expires_in=tokens["expires_in"],
            admin=AdminOut.model_validate(tokens["admin"]),
        )
    )


@router.post("/logout", response_model=ApiResponse[dict])
async def admin_logout(
    response: Response,
    refresh_token: str = Cookie(default='', alias=REFRESH_COOKIE_NAME),
    db: AsyncSession = Depends(get_db),
    _csrf: None = Depends(require_csrf),
):
    await AuthService(db).logout(refresh_token)
    response.delete_cookie(REFRESH_COOKIE_NAME, path="/api/v1/admin/auth")
    response.delete_cookie(CSRF_COOKIE_NAME, path="/")
    return ApiResponse(message="Logged out", data={"logged_out": True})


@router.get("/me", response_model=ApiResponse[AdminOut])
async def admin_me(current_admin: Admin = Depends(get_current_admin)):
    return ApiResponse(data=AdminOut.model_validate(current_admin))
