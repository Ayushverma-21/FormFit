from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.content import AuditLog
from app.models.exam import (
    DocumentRequirement,
    ExamCategory,
    Examination,
    ExamNotification,
)
from app.repositories.exam_repo import (
    DocumentRequirementRepository,
    ExamCategoryRepository,
    ExaminationRepository,
    ExamNotificationRepository,
)
from app.schemas.exam import ExamCategoryCreate, ExaminationCreate, ExamNotificationCreate, DocumentRequirementCreate


def _json_safe(data: Dict[str, Any]) -> Dict[str, Any]:
    out = {}
    for k, v in data.items():
        if isinstance(v, UUID):
            out[k] = str(v)
        elif hasattr(v, "isoformat"):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out


class ExamService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.cat_repo = ExamCategoryRepository(session)
        self.exam_repo = ExaminationRepository(session)
        self.notif_repo = ExamNotificationRepository(session)
        self.req_repo = DocumentRequirementRepository(session)

    async def _log(
        self, admin_id: UUID, action: str, entity_type: str, entity_id: UUID, changes: Dict[str, Any]
    ) -> None:
        self.session.add(
            AuditLog(
                admin_id=admin_id,
                action=action,
                entity_type=entity_type,
                entity_id=entity_id,
                changes=_json_safe(changes),
            )
        )

    # ---------- Public Queries ----------
    async def list_public_categories(
        self, page: int = 1, page_size: int = 50, search: Optional[str] = None
    ) -> Tuple[List[ExamCategory], int]:
        return await self.cat_repo.list_paginated(
            page=page,
            page_size=page_size,
            filters=[ExamCategory.is_active.is_(True)],
            search_columns=[ExamCategory.name, ExamCategory.description],
            search_query=search,
            sort_by="name",
            sort_order="asc",
        )

    async def list_public_exams(
        self,
        *,
        category_slug: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
        sort_by: str = "name",
        sort_order: str = "asc",
    ) -> Tuple[List[Examination], int]:
        filters = [Examination.is_active.is_(True), Examination.category.has(ExamCategory.is_active.is_(True))]
        if category_slug:
            category = await self.cat_repo.get_by_slug(category_slug)
            if not category or not category.is_active:
                return [], 0
            filters.append(Examination.category_id == category.id)

        return await self.exam_repo.list_paginated(
            page=page,
            page_size=page_size,
            filters=filters,
            search_columns=[Examination.name, Examination.organization, Examination.description],
            search_query=search,
            sort_by=sort_by,
            sort_order=sort_order,
        )

    async def get_public_exam(self, slug: str) -> Examination:
        exam = await self.exam_repo.get_by_slug(slug, active_only=True)
        if not exam:
            raise NotFoundException(f"Examination '{slug}' not found")
        return exam

    async def list_verified_notifications(self, exam_slug: str) -> List[ExamNotification]:
        exam = await self.get_public_exam(exam_slug)
        return await self.notif_repo.list_verified_for_exam(exam.id)

    async def list_verified_requirements(self, notification_id: UUID) -> List[DocumentRequirement]:
        notif = await self.notif_repo.get_by_id(notification_id)
        if not notif or not notif.is_active or notif.verification_status != "verified" or notif.publication_status != 'published':
            raise NotFoundException("Verified notification not found")
        return await self.req_repo.list_verified_for_notification(notification_id)

    # ---------- Admin Category CRUD ----------
    async def list_categories(self, page: int, page_size: int, search: Optional[str]):
        return await self.cat_repo.list_paginated(
            page=page,
            page_size=page_size,
            search_columns=[ExamCategory.name, ExamCategory.slug],
            search_query=search,
        )

    async def create_category(self, admin_id: UUID, data: Dict[str, Any]) -> ExamCategory:
        if await self.cat_repo.get_by_slug(data["slug"]):
            raise ConflictException(f"Category slug '{data['slug']}' already exists")
        obj = await self.cat_repo.create(ExamCategory(**data))
        await self._log(admin_id, "CREATE", "exam_category", obj.id, data)
        await self.session.commit()
        return obj

    async def update_category(self, admin_id: UUID, cat_id: UUID, data: Dict[str, Any]) -> ExamCategory:
        obj = await self.cat_repo.get_by_id(cat_id)
        if not obj:
            raise NotFoundException("Exam category not found")
        merged = {key: getattr(obj, key) for key in ExamCategoryCreate.model_fields}
        merged.update(data)
        ExamCategoryCreate.model_validate(merged)
        if "slug" in data and data["slug"] != obj.slug:
            if await self.cat_repo.get_by_slug(data["slug"]):
                raise ConflictException(f"Category slug '{data['slug']}' already exists")
        obj = await self.cat_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "exam_category", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_category(self, admin_id: UUID, cat_id: UUID) -> None:
        obj = await self.cat_repo.get_by_id(cat_id)
        if not obj:
            raise NotFoundException("Exam category not found")
        await self._log(admin_id, "DELETE", "exam_category", obj.id, {"slug": obj.slug})
        await self.cat_repo.delete(obj)
        await self.session.commit()

    # ---------- Admin Exam CRUD ----------
    async def list_exams(self, page: int, page_size: int, search: Optional[str], category_id: Optional[UUID] = None):
        filters = [Examination.category_id == category_id] if category_id else None
        return await self.exam_repo.list_paginated(
            page=page,
            page_size=page_size,
            filters=filters,
            search_columns=[Examination.name, Examination.slug, Examination.organization],
            search_query=search,
        )

    async def create_exam(self, admin_id: UUID, data: Dict[str, Any]) -> Examination:
        if not await self.cat_repo.get_by_id(data["category_id"]):
            raise NotFoundException("Referenced exam category not found")
        if await self.exam_repo.get_by_slug(data["slug"]):
            raise ConflictException(f"Examination slug '{data['slug']}' already exists")
        obj = await self.exam_repo.create(Examination(**data))
        await self._log(admin_id, "CREATE", "examination", obj.id, data)
        await self.session.commit()
        return obj

    async def update_exam(self, admin_id: UUID, exam_id: UUID, data: Dict[str, Any]) -> Examination:
        obj = await self.exam_repo.get_by_id(exam_id)
        if not obj:
            raise NotFoundException("Examination not found")
        merged = {key: getattr(obj, key) for key in ExaminationCreate.model_fields}
        merged.update(data)
        validated = ExaminationCreate.model_validate(merged).model_dump()
        data = {key: validated[key] for key in data}
        if 'category_id' in data and not await self.cat_repo.get_by_id(data['category_id']):
            raise NotFoundException('Referenced exam category not found')
        if "slug" in data and data["slug"] != obj.slug:
            if await self.exam_repo.get_by_slug(data["slug"]):
                raise ConflictException(f"Examination slug '{data['slug']}' already exists")
        obj = await self.exam_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "examination", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_exam(self, admin_id: UUID, exam_id: UUID) -> None:
        obj = await self.exam_repo.get_by_id(exam_id)
        if not obj:
            raise NotFoundException("Examination not found")
        await self._log(admin_id, "DELETE", "examination", obj.id, {"slug": obj.slug})
        await self.exam_repo.delete(obj)
        await self.session.commit()

    # ---------- Admin Notification CRUD ----------
    async def list_notifications(
        self, page: int, page_size: int, search: Optional[str], status_filter: Optional[str] = None
    ):
        filters = [ExamNotification.verification_status == status_filter] if status_filter else None
        return await self.notif_repo.list_paginated(
            page=page,
            page_size=page_size,
            filters=filters,
            search_columns=[ExamNotification.recruitment_cycle],
            search_query=search,
        )

    async def create_notification(self, admin_id: UUID, data: Dict[str, Any]) -> ExamNotification:
        data = ExamNotificationCreate.model_validate(data).model_dump()
        if not await self.exam_repo.get_by_id(data["examination_id"]):
            raise NotFoundException("Referenced examination not found")
        if data.get("verification_status") == "verified":
            data["last_verified_at"] = datetime.now(timezone.utc)
        obj = await self.notif_repo.create(ExamNotification(**data))
        await self._log(admin_id, "CREATE", "exam_notification", obj.id, data)
        await self.session.commit()
        return obj

    async def update_notification(
        self, admin_id: UUID, notif_id: UUID, data: Dict[str, Any]
    ) -> ExamNotification:
        obj = await self.notif_repo.get_by_id(notif_id)
        if not obj:
            raise NotFoundException("Exam notification not found")
        if any(key in data for key in ('official_source_url', 'notification_date', 'recruitment_cycle')):
            data = {**data, 'verification_status': 'draft', 'publication_status': 'draft'}
        merged = {key: getattr(obj, key) for key in ExamNotificationCreate.model_fields}
        merged.update(data)
        ExamNotificationCreate.model_validate(merged)
        if data.get('verification_status') in ('draft', 'archived'):
            data['last_verified_at'] = None
        if data.get("verification_status") == "verified":
            data["last_verified_at"] = datetime.now(timezone.utc)
        obj = await self.notif_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "exam_notification", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_notification(self, admin_id: UUID, notif_id: UUID) -> None:
        obj = await self.notif_repo.get_by_id(notif_id)
        if not obj:
            raise NotFoundException("Exam notification not found")
        await self._log(admin_id, "DELETE", "exam_notification", obj.id, {"cycle": obj.recruitment_cycle})
        await self.notif_repo.delete(obj)
        await self.session.commit()

    # ---------- Admin Document Requirement CRUD ----------
    async def list_requirements(
        self, page: int, page_size: int, notification_id: Optional[UUID] = None
    ):
        filters = [DocumentRequirement.notification_id == notification_id] if notification_id else None
        return await self.req_repo.list_paginated(
            page=page,
            page_size=page_size,
            filters=filters,
        )

    async def create_requirement(self, admin_id: UUID, data: Dict[str, Any]) -> DocumentRequirement:
        if not await self.notif_repo.get_by_id(data["notification_id"]):
            raise NotFoundException("Referenced notification not found")
        data = DocumentRequirementCreate.model_validate(data).model_dump()
        await self._invalidate_review(data['notification_id'])
        obj = await self.req_repo.create(DocumentRequirement(**data))
        await self._log(admin_id, "CREATE", "document_requirement", obj.id, data)
        await self.session.commit()
        return obj

    async def update_requirement(
        self, admin_id: UUID, req_id: UUID, data: Dict[str, Any]
    ) -> DocumentRequirement:
        obj = await self.req_repo.get_by_id(req_id)
        if not obj:
            raise NotFoundException("Document requirement not found")
        merged = {key: getattr(obj, key) for key in DocumentRequirementCreate.model_fields}
        merged.update(data)
        validated = DocumentRequirementCreate.model_validate(merged).model_dump()
        data = {key: validated[key] for key in data}
        await self._invalidate_review(obj.notification_id)
        obj = await self.req_repo.update(obj, data)
        await self._log(admin_id, "UPDATE", "document_requirement", obj.id, data)
        await self.session.commit()
        return obj

    async def delete_requirement(self, admin_id: UUID, req_id: UUID) -> None:
        obj = await self.req_repo.get_by_id(req_id)
        if not obj:
            raise NotFoundException("Document requirement not found")
        await self._invalidate_review(obj.notification_id)
        await self._log(admin_id, "DELETE", "document_requirement", obj.id, {"type": obj.document_type})
        await self.req_repo.delete(obj)
        await self.session.commit()

    async def _invalidate_review(self, notification_id):
        notification = await self.notif_repo.get_by_id(notification_id)
        notification.publication_status = 'draft'
        notification.verification_status = 'draft'
        notification.last_verified_at = None
