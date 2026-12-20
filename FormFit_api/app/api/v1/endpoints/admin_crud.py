from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.dependencies.auth import get_current_admin, authorize_admin_request
from app.models.admin import Admin
from app.schemas.common import ApiResponse, PaginatedResponse, PaginationMeta
from app.schemas.content import (
    AdvertisementSlotCreate,
    AdvertisementSlotOut,
    AdvertisementSlotUpdate,
    AuditLogOut,
    FeedbackOut,
    FeedbackUpdate,
    SeoMetadataCreate,
    SeoMetadataOut,
    SeoMetadataUpdate,
    SiteSettingOut,
    SiteSettingUpdate,
)
from app.schemas.exam import (
    DocumentRequirementCreate,
    DocumentRequirementOut,
    DocumentRequirementUpdate,
    ExamCategoryCreate,
    ExamCategoryOut,
    ExamCategoryUpdate,
    ExaminationCreate,
    ExaminationOut,
    ExaminationUpdate,
    ExamNotificationCreate,
    ExamNotificationOut,
    ExamNotificationUpdate,
)
from app.schemas.tool import ToolCreate, ToolOut, ToolUpdate
from app.services.content_service import ContentService
from app.services.exam_service import ExamService
from app.services.tool_service import ToolService

router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(authorize_admin_request)],
)


@router.get("/dashboard", response_model=ApiResponse[dict])
async def get_dashboard(db: AsyncSession = Depends(get_db)):
    data = await ContentService(db).get_dashboard_summary()
    return ApiResponse(data=data)


@router.get("/analytics/usage", response_model=ApiResponse[list[dict]])
async def get_usage_analytics(
    days: int = Query(default=30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
):
    data = await ToolService(db).get_usage_analytics(days=days)
    return ApiResponse(data=data)


@router.get("/audit-logs", response_model=PaginatedResponse[AuditLogOut])
async def get_audit_logs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ContentService(db).list_audit_logs(page, page_size)
    return PaginatedResponse(
        items=[AuditLogOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


# ---------- Exam Categories ----------
@router.get("/exam-categories", response_model=PaginatedResponse[ExamCategoryOut])
async def admin_list_categories(
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ExamService(db).list_categories(page, page_size, search)
    return PaginatedResponse(
        items=[ExamCategoryOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/exam-categories", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[ExamCategoryOut])
async def admin_create_category(
    payload: ExamCategoryCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).create_category(admin.id, payload.model_dump())
    return ApiResponse(data=ExamCategoryOut.model_validate(obj))


@router.patch("/exam-categories/{category_id}", response_model=ApiResponse[ExamCategoryOut])
async def admin_update_category(
    category_id: UUID,
    payload: ExamCategoryUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).update_category(admin.id, category_id, payload.model_dump(exclude_unset=True))
    return ApiResponse(data=ExamCategoryOut.model_validate(obj))


@router.delete("/exam-categories/{category_id}", response_model=ApiResponse[dict])
async def admin_delete_category(
    category_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ExamService(db).delete_category(admin.id, category_id)
    return ApiResponse(message="Category deleted", data={"deleted": True})


# ---------- Examinations ----------
@router.get("/exams", response_model=PaginatedResponse[ExaminationOut])
async def admin_list_exams(
    search: Optional[str] = Query(default=None),
    category_id: Optional[UUID] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ExamService(db).list_exams(page, page_size, search, category_id)
    return PaginatedResponse(
        items=[ExaminationOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/exams", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[ExaminationOut])
async def admin_create_exam(
    payload: ExaminationCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).create_exam(admin.id, payload.model_dump())
    return ApiResponse(data=ExaminationOut.model_validate(obj))


@router.patch("/exams/{exam_id}", response_model=ApiResponse[ExaminationOut])
async def admin_update_exam(
    exam_id: UUID,
    payload: ExaminationUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).update_exam(admin.id, exam_id, payload.model_dump(exclude_unset=True))
    return ApiResponse(data=ExaminationOut.model_validate(obj))


@router.delete("/exams/{exam_id}", response_model=ApiResponse[dict])
async def admin_delete_exam(
    exam_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ExamService(db).delete_exam(admin.id, exam_id)
    return ApiResponse(message="Examination deleted", data={"deleted": True})


# ---------- Notifications ----------
@router.get("/notifications", response_model=PaginatedResponse[ExamNotificationOut])
async def admin_list_notifications(
    search: Optional[str] = Query(default=None),
    verification_status: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ExamService(db).list_notifications(page, page_size, search, verification_status)
    return PaginatedResponse(
        items=[ExamNotificationOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/notifications", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[ExamNotificationOut])
async def admin_create_notification(
    payload: ExamNotificationCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).create_notification(admin.id, payload.model_dump())
    return ApiResponse(data=ExamNotificationOut.model_validate(obj))


@router.patch("/notifications/{notification_id}", response_model=ApiResponse[ExamNotificationOut])
async def admin_update_notification(
    notification_id: UUID,
    payload: ExamNotificationUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).update_notification(
        admin.id, notification_id, payload.model_dump(exclude_unset=True)
    )
    return ApiResponse(data=ExamNotificationOut.model_validate(obj))


@router.delete("/notifications/{notification_id}", response_model=ApiResponse[dict])
async def admin_delete_notification(
    notification_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ExamService(db).delete_notification(admin.id, notification_id)
    return ApiResponse(message="Notification deleted", data={"deleted": True})


# ---------- Document Requirements ----------
@router.get("/requirements", response_model=PaginatedResponse[DocumentRequirementOut])
async def admin_list_requirements(
    notification_id: Optional[UUID] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ExamService(db).list_requirements(page, page_size, notification_id)
    return PaginatedResponse(
        items=[DocumentRequirementOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/requirements", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[DocumentRequirementOut])
async def admin_create_requirement(
    payload: DocumentRequirementCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).create_requirement(admin.id, payload.model_dump())
    return ApiResponse(data=DocumentRequirementOut.model_validate(obj))


@router.patch("/requirements/{requirement_id}", response_model=ApiResponse[DocumentRequirementOut])
async def admin_update_requirement(
    requirement_id: UUID,
    payload: DocumentRequirementUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ExamService(db).update_requirement(
        admin.id, requirement_id, payload.model_dump(exclude_unset=True)
    )
    return ApiResponse(data=DocumentRequirementOut.model_validate(obj))


@router.delete("/requirements/{requirement_id}", response_model=ApiResponse[dict])
async def admin_delete_requirement(
    requirement_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ExamService(db).delete_requirement(admin.id, requirement_id)
    return ApiResponse(message="Requirement deleted", data={"deleted": True})


# ---------- Tools ----------
@router.get("/tools", response_model=PaginatedResponse[ToolOut])
async def admin_list_tools(
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ToolService(db).list_all_tools(page, page_size, search)
    return PaginatedResponse(
        items=[ToolOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/tools", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[ToolOut])
async def admin_create_tool(
    payload: ToolCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ToolService(db).create_tool(admin.id, payload.model_dump())
    return ApiResponse(data=ToolOut.model_validate(obj))


@router.patch("/tools/{tool_id}", response_model=ApiResponse[ToolOut])
async def admin_update_tool(
    tool_id: UUID,
    payload: ToolUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ToolService(db).update_tool(admin.id, tool_id, payload.model_dump(exclude_unset=True))
    return ApiResponse(data=ToolOut.model_validate(obj))


@router.delete("/tools/{tool_id}", response_model=ApiResponse[dict])
async def admin_delete_tool(
    tool_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ToolService(db).delete_tool(admin.id, tool_id)
    return ApiResponse(message="Tool deleted", data={"deleted": True})


# ---------- Feedback ----------
@router.get("/feedback", response_model=PaginatedResponse[FeedbackOut])
async def admin_list_feedback(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ContentService(db).list_feedback(page, page_size, status_filter)
    return PaginatedResponse(
        items=[FeedbackOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.patch("/feedback/{feedback_id}", response_model=ApiResponse[FeedbackOut])
async def admin_update_feedback(
    feedback_id: UUID,
    payload: FeedbackUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ContentService(db).update_feedback(admin.id, feedback_id, payload.model_dump())
    return ApiResponse(data=FeedbackOut.model_validate(obj))


@router.delete("/feedback/{feedback_id}", response_model=ApiResponse[dict])
async def admin_delete_feedback(
    feedback_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ContentService(db).delete_feedback(admin.id, feedback_id)
    return ApiResponse(message="Feedback deleted", data={"deleted": True})


# ---------- SEO ----------
@router.get("/seo", response_model=PaginatedResponse[SeoMetadataOut])
async def admin_list_seo(
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ContentService(db).list_seo(page, page_size, search)
    return PaginatedResponse(
        items=[SeoMetadataOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/seo", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[SeoMetadataOut])
async def admin_create_seo(
    payload: SeoMetadataCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ContentService(db).create_seo(admin.id, payload.model_dump())
    return ApiResponse(data=SeoMetadataOut.model_validate(obj))


@router.patch("/seo/{seo_id}", response_model=ApiResponse[SeoMetadataOut])
async def admin_update_seo(
    seo_id: UUID,
    payload: SeoMetadataUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ContentService(db).update_seo(admin.id, seo_id, payload.model_dump(exclude_unset=True))
    return ApiResponse(data=SeoMetadataOut.model_validate(obj))


@router.delete("/seo/{seo_id}", response_model=ApiResponse[dict])
async def admin_delete_seo(
    seo_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ContentService(db).delete_seo(admin.id, seo_id)
    return ApiResponse(message="SEO record deleted", data={"deleted": True})


# ---------- Advertisements ----------
@router.get("/ads", response_model=PaginatedResponse[AdvertisementSlotOut])
async def admin_list_ads(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    items, total = await ContentService(db).list_ads(page, page_size)
    return PaginatedResponse(
        items=[AdvertisementSlotOut.model_validate(i) for i in items],
        meta=PaginationMeta.build(page, page_size, total),
    )


@router.post("/ads", status_code=status.HTTP_201_CREATED, response_model=ApiResponse[AdvertisementSlotOut])
async def admin_create_ad(
    payload: AdvertisementSlotCreate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ContentService(db).create_ad(admin.id, payload.model_dump())
    return ApiResponse(data=AdvertisementSlotOut.model_validate(obj))


@router.patch("/ads/{ad_id}", response_model=ApiResponse[AdvertisementSlotOut])
async def admin_update_ad(
    ad_id: UUID,
    payload: AdvertisementSlotUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ContentService(db).update_ad(admin.id, ad_id, payload.model_dump(exclude_unset=True))
    return ApiResponse(data=AdvertisementSlotOut.model_validate(obj))


@router.delete("/ads/{ad_id}", response_model=ApiResponse[dict])
async def admin_delete_ad(
    ad_id: UUID,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    await ContentService(db).delete_ad(admin.id, ad_id)
    return ApiResponse(message="Ad slot deleted", data={"deleted": True})


# ---------- Site Settings ----------
@router.get("/settings", response_model=ApiResponse[list[SiteSettingOut]])
async def admin_list_settings(db: AsyncSession = Depends(get_db)):
    items = await ContentService(db).list_settings()
    return ApiResponse(data=[SiteSettingOut.model_validate(i) for i in items])


@router.put("/settings/{key}", response_model=ApiResponse[SiteSettingOut])
async def admin_upsert_setting(
    key: str,
    payload: SiteSettingUpdate,
    admin: Admin = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    obj = await ContentService(db).upsert_setting(admin.id, key, payload.setting_value)
    return ApiResponse(data=SiteSettingOut.model_validate(obj))
