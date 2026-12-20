from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.content import (
    AdvertisementSlot,
    AuditLog,
    Feedback,
    SeoMetadata,
    SiteSetting,
)
from app.repositories.base import BaseRepository


class FeedbackRepository(BaseRepository[Feedback]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Feedback, session)


class SeoMetadataRepository(BaseRepository[SeoMetadata]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(SeoMetadata, session)

    async def get_by_page_slug(self, page_slug: str) -> Optional[SeoMetadata]:
        stmt = select(SeoMetadata).where(SeoMetadata.page_slug == page_slug)
        return (await self.session.execute(stmt)).scalar_one_or_none()


class AdvertisementSlotRepository(BaseRepository[AdvertisementSlot]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(AdvertisementSlot, session)

    async def list_active_slots(self) -> List[AdvertisementSlot]:
        stmt = select(AdvertisementSlot).where(AdvertisementSlot.is_active.is_(True))
        return list((await self.session.execute(stmt)).scalars().all())


class SiteSettingRepository(BaseRepository[SiteSetting]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(SiteSetting, session)

    async def get_by_key(self, key: str) -> Optional[SiteSetting]:
        stmt = select(SiteSetting).where(SiteSetting.setting_key == key)
        return (await self.session.execute(stmt)).scalar_one_or_none()

    async def list_all(self) -> List[SiteSetting]:
        stmt = select(SiteSetting).order_by(SiteSetting.setting_key.asc())
        return list((await self.session.execute(stmt)).scalars().all())


class AuditLogRepository(BaseRepository[AuditLog]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(AuditLog, session)
