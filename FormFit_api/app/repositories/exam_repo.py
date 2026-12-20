from typing import List, Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.exam import (
    DocumentRequirement,
    ExamCategory,
    Examination,
    ExamNotification,
)
from app.repositories.base import BaseRepository


class ExamCategoryRepository(BaseRepository[ExamCategory]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ExamCategory, session)

    async def get_by_slug(self, slug: str) -> Optional[ExamCategory]:
        stmt = select(ExamCategory).where(ExamCategory.slug == slug)
        return (await self.session.execute(stmt)).scalar_one_or_none()


class ExaminationRepository(BaseRepository[Examination]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Examination, session)

    async def get_by_slug(
        self, slug: str, *, active_only: bool = False
    ) -> Optional[Examination]:
        stmt = (
            select(Examination)
            .options(selectinload(Examination.category))
            .where(Examination.slug == slug)
        )
        if active_only:
            stmt = stmt.where(Examination.is_active.is_(True), Examination.category.has(ExamCategory.is_active.is_(True)))
        return (await self.session.execute(stmt)).scalar_one_or_none()


class ExamNotificationRepository(BaseRepository[ExamNotification]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ExamNotification, session)

    async def list_verified_for_exam(self, exam_id: UUID) -> List[ExamNotification]:
        stmt = (
            select(ExamNotification)
            .where(
                ExamNotification.examination_id == exam_id,
                ExamNotification.verification_status == "verified",
                ExamNotification.publication_status == 'published',
                ExamNotification.examination.has(Examination.is_active.is_(True)),
                ExamNotification.examination.has(Examination.category.has(ExamCategory.is_active.is_(True))),
                ExamNotification.is_active.is_(True),
            )
            .order_by(ExamNotification.notification_date.desc())
        )
        return list((await self.session.execute(stmt)).scalars().all())


class DocumentRequirementRepository(BaseRepository[DocumentRequirement]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(DocumentRequirement, session)

    async def list_verified_for_notification(
        self, notification_id: UUID
    ) -> List[DocumentRequirement]:
        stmt = (
            select(DocumentRequirement)
            .join(ExamNotification, DocumentRequirement.notification_id == ExamNotification.id)
            .where(
                DocumentRequirement.notification_id == notification_id,
                DocumentRequirement.is_active.is_(True),
                ExamNotification.verification_status == "verified",
                ExamNotification.publication_status == 'published',
                ExamNotification.examination.has(Examination.is_active.is_(True)),
                ExamNotification.examination.has(Examination.category.has(ExamCategory.is_active.is_(True))),
                ExamNotification.is_active.is_(True),
            )
            .order_by(DocumentRequirement.document_type.asc())
        )
        return list((await self.session.execute(stmt)).scalars().all())
