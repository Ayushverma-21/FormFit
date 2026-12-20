from typing import Any, Dict, Optional
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.content import (
    AdvertisementSlot,
    AuditLog,
    Feedback,
    SeoMetadata,
    SiteSetting,
)
from app.models.exam import ExamCategory, Examination, ExamNotification
from app.models.tool import Tool, ToolUsageDaily
from app.schemas.content import SeoMetadataCreate, AdvertisementSlotCreate
from app.repositories.content_repo import (
    AdvertisementSlotRepository,
    AuditLogRepository,
    FeedbackRepository,
    SeoMetadataRepository,
    SiteSettingRepository,
)


class ContentService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.feedback_repo = FeedbackRepository(session)
        self.seo_repo = SeoMetadataRepository(session)
        self.ad_repo = AdvertisementSlotRepository(session)
        self.setting_repo = SiteSettingRepository(session)
        self.audit_repo = AuditLogRepository(session)

    async def _log(
        self, admin_id: UUID, action: str, entity_type: str, entity_id: Optional[UUID], changes: Dict[str, Any]
    ) -> None:
        self.session.add(
            AuditLog(
                admin_id=admin_id,
                action=action,
                entity_type=entity_type,
                entity_id=entity_id,
                changes=changes,
            )
        )

    # ---------- Public ----------
    async def submit_feedback(self, data: Dict[str, Any]) -> Feedback:
        obj = await self.feedback_repo.create(Feedback(**data))
        await self.session.commit()
        return obj

    async def get_seo_by_slug(self, slug: str) -> SeoMetadata:
        row = await self.seo_repo.get_by_page_slug(slug)
        if not row:
            raise NotFoundException(f"SEO metadata for '{slug}' not found")
        return row

    async def get_public_settings(self) -> Dict[str, Any]:
        settings_list = await self.setting_repo.list_all()
        ad_slots = await self.ad_repo.list_active_slots()

        config: Dict[str, Any] = {
            "announcement": None,
            "ads_enabled": False,
            "support_email": None,
            "ad_slots": [
                {
                    "slot_name": slot.slot_name,
                    "page_location": slot.page_location,
                    "provider_slot_id": slot.provider_slot_id,
                }
                for slot in ad_slots
            ],
        }
        for item in settings_list:
            if item.setting_key == "announcement":
                config["announcement"] = item.setting_value.get("text")
            elif item.setting_key == "ads_enabled":
                config["ads_enabled"] = bool(item.setting_value.get("enabled", False))
            elif item.setting_key == "support_email":
                config["support_email"] = item.setting_value.get("email", config["support_email"])
        return config

    # ---------- Dashboard ----------
    async def get_dashboard_summary(self) -> Dict[str, Any]:
        exams_count = (await self.session.execute(select(func.count()).select_from(Examination))).scalar_one()
        cats_count = (await self.session.execute(select(func.count()).select_from(ExamCategory))).scalar_one()
        verified_notifs = (
            await self.session.execute(
                select(func.count())
                .select_from(ExamNotification)
                .where(ExamNotification.verification_status == "verified")
            )
        ).scalar_one()
        draft_notifs = (
            await self.session.execute(
                select(func.count())
                .select_from(ExamNotification)
                .where(ExamNotification.verification_status == "draft")
            )
        ).scalar_one()
        tools_count = (await self.session.execute(select(func.count()).select_from(Tool))).scalar_one()
        open_feedback = (
            await self.session.execute(
                select(func.count()).select_from(Feedback).where(Feedback.status == "new")
            )
        ).scalar_one()
        total_usage = (
            await self.session.execute(select(func.coalesce(func.sum(ToolUsageDaily.total_usage), 0)))
        ).scalar_one()

        return {
            "exam_categories": int(cats_count),
            "examinations": int(exams_count),
            "verified_notifications": int(verified_notifs),
            "draft_notifications": int(draft_notifs),
            "tools": int(tools_count),
            "new_feedback": int(open_feedback),
            "total_tool_runs": int(total_usage or 0),
        }

    # ---------- Admin Feedback ----------
    async def list_feedback(self, page: int, page_size: int, status_filter: Optional[str]):
        filters = [Feedback.status == status_filter] if status_filter else None
        return await self.feedback_repo.list_paginated(page=page, page_size=page_size, filters=filters)

    async def update_feedback(self, admin_id: UUID, fb_id: UUID, data: Dict[str, Any]) -> Feedback:
        obj = await self.feedback_repo.get_by_id(fb_id)
        if not obj:
            raise NotFoundException("Feedback not found")
        obj = await self.feedback_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "feedback", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_feedback(self, admin_id: UUID, fb_id: UUID) -> None:
        obj = await self.feedback_repo.get_by_id(fb_id)
        if not obj:
            raise NotFoundException("Feedback not found")
        await self._log(admin_id, "DELETE", "feedback", obj.id, {"subject": obj.subject})
        await self.feedback_repo.delete(obj)
        await self.session.commit()

    # ---------- Admin SEO ----------
    async def list_seo(self, page: int, page_size: int, search: Optional[str]):
        return await self.seo_repo.list_paginated(
            page=page,
            page_size=page_size,
            search_columns=[SeoMetadata.page_slug, SeoMetadata.meta_title],
            search_query=search,
            sort_by="page_slug",
            sort_order="asc",
        )

    async def create_seo(self, admin_id: UUID, data: Dict[str, Any]) -> SeoMetadata:
        if await self.seo_repo.get_by_page_slug(data["page_slug"]):
            raise ConflictException(f"SEO metadata for '{data['page_slug']}' already exists")
        obj = await self.seo_repo.create(SeoMetadata(**data))
        await self._log(admin_id, "CREATE", "seo_metadata", obj.id, data)
        await self.session.commit()
        return obj

    async def update_seo(self, admin_id: UUID, seo_id: UUID, data: Dict[str, Any]) -> SeoMetadata:
        obj = await self.seo_repo.get_by_id(seo_id)
        if not obj:
            raise NotFoundException("SEO record not found")
        merged = {key: getattr(obj, key) for key in SeoMetadataCreate.model_fields}
        merged.update(data)
        validated = SeoMetadataCreate.model_validate(merged).model_dump()
        data = {key: validated[key] for key in data}
        if 'page_slug' in data and data['page_slug'] != obj.page_slug and await self.seo_repo.get_by_page_slug(data['page_slug']):
            raise ConflictException('SEO page slug already exists')
        obj = await self.seo_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "seo_metadata", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_seo(self, admin_id: UUID, seo_id: UUID) -> None:
        obj = await self.seo_repo.get_by_id(seo_id)
        if not obj:
            raise NotFoundException("SEO record not found")
        await self._log(admin_id, "DELETE", "seo_metadata", obj.id, {"page_slug": obj.page_slug})
        await self.seo_repo.delete(obj)
        await self.session.commit()

    # ---------- Admin Ads ----------
    async def list_ads(self, page: int, page_size: int):
        return await self.ad_repo.list_paginated(page=page, page_size=page_size)

    async def create_ad(self, admin_id: UUID, data: Dict[str, Any]) -> AdvertisementSlot:
        obj = await self.ad_repo.create(AdvertisementSlot(**data))
        await self._log(admin_id, "CREATE", "advertisement_slot", obj.id, data)
        await self.session.commit()
        return obj

    async def update_ad(self, admin_id: UUID, ad_id: UUID, data: Dict[str, Any]) -> AdvertisementSlot:
        obj = await self.ad_repo.get_by_id(ad_id)
        if not obj:
            raise NotFoundException("Advertisement slot not found")
        merged = {key: getattr(obj, key) for key in AdvertisementSlotCreate.model_fields}
        merged.update(data)
        validated = AdvertisementSlotCreate.model_validate(merged).model_dump()
        data = {key: validated[key] for key in data}
        obj = await self.ad_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "advertisement_slot", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_ad(self, admin_id: UUID, ad_id: UUID) -> None:
        obj = await self.ad_repo.get_by_id(ad_id)
        if not obj:
            raise NotFoundException("Advertisement slot not found")
        await self._log(admin_id, "DELETE", "advertisement_slot", obj.id, {"slot_name": obj.slot_name})
        await self.ad_repo.delete(obj)
        await self.session.commit()

    # ---------- Admin Settings ----------
    async def list_settings(self):
        return await self.setting_repo.list_all()

    async def upsert_setting(self, admin_id: UUID, key: str, value: Dict[str, Any]) -> SiteSetting:
        existing = await self.setting_repo.get_by_key(key)
        if existing:
            obj = await self.setting_repo.update(existing, {"setting_value": value})
            action = "UPDATE"
        else:
            obj = await self.setting_repo.create(SiteSetting(setting_key=key, setting_value=value))
            action = "CREATE"
        await self._log(admin_id, action, "site_setting", obj.id, {"key": key})
        await self.session.commit()
        return obj

    # ---------- Audit Logs ----------
    async def list_audit_logs(self, page: int, page_size: int):
        return await self.audit_repo.list_paginated(page=page, page_size=page_size)
