from sqlalchemy import select, update
from app.models.admin import Admin, AdminSession
from app.db.types import utc_now


class SessionRepository:
    def __init__(self, session):
        self.session = session

    async def lock_admin(self, admin_id):
        # Serialize rotations and replay revocations for this account on PostgreSQL.
        return await self.session.scalar(select(Admin).where(Admin.id == admin_id).with_for_update().execution_options(populate_existing=True))

    async def find_token(self, token_hash):
        return await self.session.scalar(select(AdminSession).where(AdminSession.refresh_token_hash == token_hash).execution_options(populate_existing=True))

    async def get_active(self, session_id, admin_id):
        return await self.session.scalar(select(AdminSession).where(
            AdminSession.id == session_id, AdminSession.admin_id == admin_id,
            AdminSession.revoked_at.is_(None), AdminSession.expires_at > utc_now(),
        ))

    async def create(self, **values):
        record = AdminSession(**values)
        self.session.add(record)
        await self.session.flush()
        return record

    async def revoke_family(self, family_id):
        await self.session.execute(update(AdminSession).where(
            AdminSession.family_id == family_id, AdminSession.revoked_at.is_(None),
        ).values(revoked_at=utc_now()))
