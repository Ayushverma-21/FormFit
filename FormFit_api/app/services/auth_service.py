from typing import Any, Dict
from uuid import UUID
from uuid import uuid4
from hashlib import sha256
from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import UnauthorizedException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    generate_csrf_token,
    hash_password,
    needs_rehash,
    verify_password,
)
from app.models.admin import Admin
from app.models.content import AuditLog
from app.repositories.admin_repo import AdminRepository
from app.repositories.session_repo import SessionRepository
from app.db.types import utc_now


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.repo = AdminRepository(session)
        self.sessions = SessionRepository(session)

    async def login(self, email: str, password: str) -> Dict[str, Any]:
        admin = await self.repo.get_by_email(email)
        if not admin or not verify_password(password, admin.password_hash):
            raise UnauthorizedException("Invalid email or password")

        if not admin.is_active:
            raise UnauthorizedException("Admin account is disabled")

        if needs_rehash(admin.password_hash):
            admin.password_hash = hash_password(password)

        await self.repo.touch_last_login(admin.id)
        self.session.add(
            AuditLog(
                admin_id=admin.id,
                action="LOGIN",
                entity_type="admin",
                entity_id=admin.id,
                changes={"email": admin.email},
            )
        )
        await self.session.commit()
        await self.session.refresh(admin)

        return await self._issue_tokens(admin)

    async def refresh(self, refresh_token: str) -> Dict[str, Any]:
        if not refresh_token:
            raise UnauthorizedException("Missing refresh token")

        payload = decode_refresh_token(refresh_token)
        try:
            admin_id = UUID(str(payload["sub"]))
        except ValueError as exc:
            raise UnauthorizedException("Malformed refresh subject") from exc

        admin = await self.sessions.lock_admin(admin_id)
        if not admin or not admin.is_active:
            raise UnauthorizedException("Admin account not found or inactive")

        record = await self.sessions.find_token(sha256(refresh_token.encode()).hexdigest())
        if not record or record.admin_id != admin.id:
            raise UnauthorizedException('Unknown refresh session')
        if record.revoked_at is not None:
            await self.sessions.revoke_family(record.family_id)
            await self.session.commit()
            raise UnauthorizedException('Refresh token replay detected; session revoked')
        if record.expires_at <= utc_now():
            raise UnauthorizedException('Refresh session expired')
        record.revoked_at = utc_now()
        return await self._issue_tokens(admin, record.family_id)

    async def logout(self, refresh_token: str) -> None:
        if not refresh_token:
            return
        record = await self.sessions.find_token(sha256(refresh_token.encode()).hexdigest())
        if record:
            await self.sessions.lock_admin(record.admin_id)
            await self.sessions.revoke_family(record.family_id)
            await self.session.commit()

    async def _issue_tokens(self, admin: Admin, family_id=None) -> Dict[str, Any]:
        settings = get_settings()
        refresh_token = create_refresh_token(str(admin.id), admin.role)
        claims = decode_refresh_token(refresh_token)
        record = await self.sessions.create(
            admin_id=admin.id, family_id=family_id or uuid4(),
            refresh_token_hash=sha256(refresh_token.encode()).hexdigest(),
            expires_at=datetime.fromtimestamp(claims['exp'], timezone.utc),
        )
        access_token = create_access_token(str(admin.id), admin.role, {'sid': str(record.id)})
        await self.session.commit()
        csrf_token = generate_csrf_token()
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "csrf_token": csrf_token,
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "admin": admin,
        }
