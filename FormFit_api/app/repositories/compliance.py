from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.exceptions import ConflictException
from app.db.types import utc_now
from app.models.compliance import ConsentConfig, CookieEntry, PolicyDocument, PolicyVersion
from app.models.content import AuditLog


class ComplianceRepository:
    def __init__(self, db):
        self.db = db

    async def configuration(self, lock=False):
        query = select(ConsentConfig).where(ConsentConfig.id == 1)
        if lock:
            query = query.with_for_update().execution_options(populate_existing=True)
        config = await self.db.scalar(query)
        if not config:
            config = ConsentConfig(id=1, days=180, revision=0, generation=0)
            if lock:
                self.db.add(config)
        return config

    async def versions(self, public):
        query = select(PolicyVersion).order_by(PolicyVersion.slug, PolicyVersion.number.desc())
        if public:
            query = query.where(PolicyVersion.published_at.is_not(None),
                                PolicyVersion.effective <= utc_now().date())
        return (await self.db.scalars(query)).all()

    async def registry(self):
        return (await self.db.scalars(select(CookieEntry).order_by(CookieEntry.name))).all()

    async def history(self):
        query = select(AuditLog).where(AuditLog.entity_type == "compliance").order_by(
            AuditLog.created_at.desc()).limit(100)
        return (await self.db.scalars(query)).all()

    async def version(self, key):
        return await self.db.get(PolicyVersion, key)

    async def create_version(self, slug):
        document = await self.db.get(PolicyDocument, slug)
        if not document:
            document = PolicyDocument(slug=slug, last_number=0)
            self.db.add(document)
        document.last_number += 1
        await self.db.flush()
        version = PolicyVersion(slug=slug, number=document.last_number)
        self.db.add(version)
        return version

    async def remove(self, row):
        await self.db.delete(row)

    async def cookie(self, name, create=False):
        row = await self.db.get(CookieEntry, name)
        if not row and create:
            row = CookieEntry(name=name)
            self.db.add(row)
        return row

    async def save(self, admin, action, details):
        self.db.add(AuditLog(admin_id=admin.id, action=action, entity_type="compliance", changes=details))
        try:
            await self.db.commit()
        except IntegrityError as exc:
            await self.db.rollback()
            raise ConflictException("Reload the policy workspace") from exc
