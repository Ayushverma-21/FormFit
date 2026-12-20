from datetime import datetime
from typing import Any, Dict, Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from app.schemas.exam import validate_source_url

FeedbackStatus = Literal["new", "reviewed", "resolved", "archived"]


class FeedbackCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    tool_id: Optional[UUID] = None
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=10, max_length=4000)


class FeedbackUpdate(BaseModel):
    status: FeedbackStatus


class FeedbackOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    name: str
    email: EmailStr
    tool_id: Optional[UUID] = None
    subject: str
    message: str
    status: str
    created_at: datetime


class SeoMetadataBase(BaseModel):
    page_slug: str = Field(..., min_length=1, max_length=160)
    meta_title: str = Field(..., min_length=5, max_length=160)
    meta_description: str = Field(..., min_length=10, max_length=500)
    canonical_url: Optional[str] = Field(default=None, max_length=500)
    og_title: Optional[str] = Field(default=None, max_length=160)
    og_description: Optional[str] = Field(default=None, max_length=500)

    @field_validator('canonical_url')
    @classmethod
    def safe_canonical_url(cls, value):
        return validate_source_url(value) if value is not None else None


class SeoMetadataCreate(SeoMetadataBase):
    pass


class SeoMetadataUpdate(BaseModel):
    page_slug: Optional[str] = Field(default=None, min_length=1, max_length=160)
    meta_title: Optional[str] = Field(default=None, min_length=5, max_length=160)
    meta_description: Optional[str] = Field(default=None, min_length=10, max_length=500)
    canonical_url: Optional[str] = Field(default=None, max_length=500)
    og_title: Optional[str] = Field(default=None, max_length=160)
    og_description: Optional[str] = Field(default=None, max_length=500)


class SeoMetadataOut(SeoMetadataBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    updated_at: datetime


class AdvertisementSlotBase(BaseModel):
    slot_name: str = Field(..., min_length=2, max_length=120)
    page_location: str = Field(..., min_length=2, max_length=120)
    provider_slot_id: Optional[str] = Field(default=None, max_length=120)
    is_active: bool = False


class AdvertisementSlotCreate(AdvertisementSlotBase):
    pass


class AdvertisementSlotUpdate(BaseModel):
    slot_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    page_location: Optional[str] = Field(default=None, min_length=2, max_length=120)
    provider_slot_id: Optional[str] = Field(default=None, max_length=120)
    is_active: Optional[bool] = None


class AdvertisementSlotOut(AdvertisementSlotBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime
    updated_at: datetime


class SiteSettingUpdate(BaseModel):
    setting_value: Dict[str, Any]


class SiteSettingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    setting_key: str
    setting_value: Dict[str, Any]
    updated_at: datetime


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    admin_id: Optional[UUID] = None
    action: str
    entity_type: str
    entity_id: Optional[UUID] = None
    changes: Optional[Dict[str, Any]] = None
    created_at: datetime
