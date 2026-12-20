import secrets
import json
from uuid import UUID

from fastapi import Cookie, Depends, Header, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.admin import Admin
from app.repositories.admin_repo import AdminRepository
from app.repositories.session_repo import SessionRepository

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> Admin:
    """Authenticate admin user from Bearer JWT access token."""
    if not credentials or credentials.scheme.lower() != "bearer":
        raise UnauthorizedException("Missing or invalid Authorization header")

    payload = decode_access_token(credentials.credentials)
    try:
        admin_id = UUID(str(payload["sub"]))
    except ValueError as exc:
        raise UnauthorizedException("Malformed subject claim") from exc

    repo = AdminRepository(db)
    admin = await repo.get_by_id(admin_id)
    if not admin or not admin.is_active:
        raise UnauthorizedException("Admin account not found or inactive")
    try:
        session_id = UUID(str(payload.get('sid', '')))
    except ValueError as exc:
        raise UnauthorizedException('Missing session claim') from exc
    if not await SessionRepository(db).get_active(session_id, admin.id):
        raise UnauthorizedException('Admin session expired or revoked')
    return admin


async def require_csrf(
    csrf_cookie: str = Cookie(default="", alias="formfit_csrf"),
    x_csrf_token: str = Header(default="", alias="X-CSRF-Token"),
) -> None:
    """Enforce double-submit CSRF protection on cookie-authenticated endpoints."""
    if not csrf_cookie or not x_csrf_token or not secrets.compare_digest(csrf_cookie, x_csrf_token):
        raise ForbiddenException("Invalid or missing CSRF token")


async def authorize_admin_request(request: Request, admin: Admin = Depends(get_current_admin)):
    if admin.role == 'super_admin' or request.method in ('GET', 'HEAD', 'OPTIONS'):
        return
    resource = request.url.path.split('/admin/', 1)[-1].split('/')[0]
    try:
        payload = await request.json() if request.method in ('POST', 'PATCH', 'PUT') else {}
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise HTTPException(status_code=422, detail='Request body must be a JSON object') from exc
    if not isinstance(payload, dict):
        raise HTTPException(status_code=422, detail='Request body must be a JSON object')
    review_fields = {'verification_status', 'publication_status'}
    if admin.role == 'reviewer':
        if resource != 'notifications' or request.method != 'PATCH' or not payload or set(payload) - review_fields:
            raise ForbiddenException('Reviewers may only review and publish notifications')
    elif admin.role == 'editor':
        if resource not in {'exam-categories', 'exams', 'notifications', 'requirements'}:
            raise ForbiddenException('This action requires a super administrator')
        if any(payload.get(key) not in (None, 'draft') for key in review_fields):
            raise ForbiddenException('Publishing and verification require a reviewer')
    else:
        raise ForbiddenException('Unknown administrator role')
