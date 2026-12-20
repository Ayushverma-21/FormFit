from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.common import ApiResponse, PaginatedResponse, PaginationMeta
from app.schemas.content import FeedbackCreate, FeedbackOut, SeoMetadataOut
from app.schemas.exam import (
    DocumentRequirementOut,
    ExamCategoryOut,
    ExaminationOut,
    ExamNotificationOut,
)
from app.schemas.tool import ToolOut, ToolUsageTrackRequest
from app.services.content_service import ContentService
from app.services.exam_service import ExamService
from app.services.tool_service import ToolService

router = APIRouter(tags=["Public"])


@router.get("/tools", response_model=PaginatedResponse[ToolOut])
async def list_tools(
    category: Optional[str] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    search: Optional[str] = Query(default=None, max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = ToolService(db)
    items, total = await service.list_public_tools(
        category=category,
        featured=featured,
        search=search,
        page=page,
        page_size=page_size,
    )
    return PaginatedResponse(
        items=[ToolOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.get("/tools/{slug}", response_model=ApiResponse[ToolOut])
async def get_tool(slug: str, db: AsyncSession = Depends(get_db)):
    service = ToolService(db)
    tool = await service.get_public_tool(slug)
    return ApiResponse(data=ToolOut.model_validate(tool))


@router.get("/exam-categories", response_model=PaginatedResponse[ExamCategoryOut])
async def list_exam_categories(
    search: Optional[str] = Query(default=None, max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = ExamService(db)
    items, total = await service.list_public_categories(
        page=page, page_size=page_size, search=search
    )
    return PaginatedResponse(
        items=[ExamCategoryOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.get("/exams", response_model=PaginatedResponse[ExaminationOut])
async def list_exams(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None, max_length=100),
    sort_by: str = Query(default="name"),
    sort_order: str = Query(default="asc", pattern=r"^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = ExamService(db)
    items, total = await service.list_public_exams(
        category_slug=category,
        search=search,
        page=page,
        page_size=page_size,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return PaginatedResponse(
        items=[ExaminationOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.get("/exams/{slug}", response_model=ApiResponse[ExaminationOut])
async def get_exam(slug: str, db: AsyncSession = Depends(get_db)):
    service = ExamService(db)
    exam = await service.get_public_exam(slug)
    return ApiResponse(data=ExaminationOut.model_validate(exam))


@router.get("/exams/{slug}/notifications", response_model=ApiResponse[list[ExamNotificationOut]])
async def list_exam_notifications(slug: str, db: AsyncSession = Depends(get_db)):
    service = ExamService(db)
    items = await service.list_verified_notifications(slug)
    return ApiResponse(data=[ExamNotificationOut.model_validate(i) for i in items])


@router.get(
    "/notifications/{notification_id}/requirements",
    response_model=ApiResponse[list[DocumentRequirementOut]],
)
async def list_notification_requirements(
    notification_id: UUID, db: AsyncSession = Depends(get_db)
):
    service = ExamService(db)
    items = await service.list_verified_requirements(notification_id)
    return ApiResponse(data=[DocumentRequirementOut.model_validate(i) for i in items])


@router.get("/settings/public", response_model=ApiResponse[dict])
async def get_public_settings(db: AsyncSession = Depends(get_db)):
    service = ContentService(db)
    data = await service.get_public_settings()
    return ApiResponse(data=data)


@router.get("/seo/{slug:path}", response_model=ApiResponse[SeoMetadataOut])
async def get_seo_metadata(slug: str, db: AsyncSession = Depends(get_db)):
    service = ContentService(db)
    normalized = slug.lstrip("/") or "home"
    row = await service.get_seo_by_slug(normalized)
    return ApiResponse(data=SeoMetadataOut.model_validate(row))


@router.post(
    "/feedback",
    status_code=status.HTTP_201_CREATED,
    response_model=ApiResponse[FeedbackOut],
)
async def submit_feedback(payload: FeedbackCreate, db: AsyncSession = Depends(get_db)):
    service = ContentService(db)
    row = await service.submit_feedback(payload.model_dump())
    return ApiResponse(
        message="Thank you for your feedback. Our team will review it.",
        data=FeedbackOut.model_validate(row),
    )


@router.post("/analytics/tool-usage", response_model=ApiResponse[dict])
async def track_tool_usage(
    payload: ToolUsageTrackRequest, db: AsyncSession = Depends(get_db)
):
    service = ToolService(db)
    data = await service.track_usage(payload.tool_slug, payload.success)
    return ApiResponse(data=data)
