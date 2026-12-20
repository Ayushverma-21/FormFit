import secrets
from datetime import timedelta
from hashlib import sha256
from uuid import uuid4

from app.core.config import get_settings
from app.core.exceptions import ConflictException, NotFoundException, UnauthorizedException, ForbiddenException
from app.core.security import verify_password
from app.db.types import utc_now
from app.repositories.admin_repo import AdminRepository
from app.repositories.compliance import ComplianceRepository
from app.repositories.session_repo import SessionRepository
from app.schemas.compliance import Configure, Draft, Registry, Remove, Transition


def session_hash(token):
    return sha256(("policy:" + token).encode()).hexdigest()


class ComplianceService:
    def __init__(self, db):
        self.repo = ComplianceRepository(db)
        self.admins = AdminRepository(db)
        self.sessions = SessionRepository(db)

    async def login(self, credentials):
        admin = await self.admins.get_by_email(str(credentials.email))
        if not admin or not admin.is_active or not verify_password(credentials.password, admin.password_hash):
            raise UnauthorizedException("Invalid credentials")
        if admin.role != "super_admin":
            raise ForbiddenException()
        token = secrets.token_urlsafe(48)
        seconds = get_settings().ACCESS_TOKEN_EXPIRE_MINUTES * 60
        await self.sessions.create(admin_id=admin.id, family_id=uuid4(),
                                   refresh_token_hash=session_hash(token),
                                   expires_at=utc_now() + timedelta(seconds=seconds))
        await self.repo.save(admin, "login", {})
        return token, seconds

    async def authenticate(self, token):
        session = await self.sessions.find_token(session_hash(token)) if token else None
        if not session or session.revoked_at or session.expires_at <= utc_now():
            raise UnauthorizedException()
        admin = await self.admins.get_by_id(session.admin_id)
        if not admin or not admin.is_active or admin.role != "super_admin":
            raise ForbiddenException()
        return admin, session

    async def logout(self, admin, session):
        await self.sessions.revoke_family(session.family_id)
        await self.repo.save(admin, "logout", {})

    async def snapshot(self, public=True):
        config = await self.repo.configuration()
        rows = await self.repo.versions(public)
        cookies = await self.repo.registry()
        result = {"days": config.days, "registry": [
            {key: getattr(c, key) for key in ("name", "category", "en", "hi", "lifetime")} for c in cookies
        ]}
        fields = ("slug", "number", "en", "hi", "effective", "published_at")
        if public:
            policies = {}
            for row in rows:
                policies.setdefault(row.slug, {key: getattr(row, key) for key in fields})
            result["policies"] = policies
            result["version"] = str(config.generation) + "".join(
                f"/{key}-{value['number']}" for key, value in policies.items())
        else:
            result["revision"] = config.revision
            result["versions"] = [{key: getattr(row, key) for key in (*fields, "id")} for row in rows]
            result["audit"] = [dict(action=row.action, at=row.created_at, actor=row.admin_id,
                                    details=row.changes) for row in await self.repo.history()]
        return result

    async def change(self, command, admin):
        config = await self.repo.configuration(lock=True)
        if command.revision != config.revision:
            raise ConflictException("Another change was saved. Reload before editing.")
        details = {"revision": config.revision + 1}
        if isinstance(command, (Transition, Draft)):
            row = await self.repo.version(command.id) if command.id else await self.repo.create_version(command.slug)
            if not row:
                raise NotFoundException()
            if row.published_at:
                raise ConflictException("Published versions are immutable")
            details.update(slug=row.slug, number=row.number)
            if isinstance(command, Draft):
                if command.slug != row.slug:
                    raise ConflictException("Document cannot change")
                row.en, row.hi, row.effective = command.en, command.hi, command.effective
            elif command.action == "publish":
                versions = await self.repo.versions(False)
                if any(v.slug == row.slug and v.published_at and v.number > row.number for v in versions):
                    raise ConflictException("Create a newer version")
                row.published_at = utc_now()
            else:
                await self.repo.remove(row)
        else:
            config.generation += 1
            if isinstance(command, Configure):
                config.days = command.days
                details["days"] = command.days
            elif isinstance(command, Registry):
                entry = await self.repo.cookie(command.name, create=True)
                details["name"] = command.name
                entry.category, entry.lifetime = command.category, command.lifetime
                entry.en, entry.hi = command.en, command.hi
            elif isinstance(command, Remove):
                entry = await self.repo.cookie(command.name)
                if not entry:
                    raise NotFoundException()
                details["name"] = command.name
                await self.repo.remove(entry)
        config.revision += 1
        await self.repo.save(admin, command.action, details)
