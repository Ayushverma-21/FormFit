from datetime import date, datetime
from typing import List, Literal, Optional
from uuid import UUID

from pydantic import AnyHttpUrl, BaseModel, ConfigDict, Field, TypeAdapter, field_validator, model_validator


def validate_source_url(value: str) -> str:
    url = TypeAdapter(AnyHttpUrl).validate_python(value)
    if url.username or url.password:
        raise ValueError('Source URLs must not contain credentials')
    return str(url)


class ExamCategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    slug: str = Field(..., min_length=2, max_length=120, pattern=r"^[a-z0-9-]+$")
    description: Optional[str] = Field(default=None, max_length=2000)
    icon: Optional[str] = Field(default=None, max_length=64)
    is_active: bool = True


class ExamCategoryCreate(ExamCategoryBase):
    pass


class ExamCategoryUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    slug: Optional[str] = Field(default=None, min_length=2, max_length=120, pattern=r"^[a-z0-9-]+$")
    description: Optional[str] = Field(default=None, max_length=2000)
    icon: Optional[str] = Field(default=None, max_length=64)
    is_active: Optional[bool] = None


class ExamCategoryOut(ExamCategoryBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime
    updated_at: datetime


class ExaminationBase(BaseModel):
    category_id: UUID
    name: str = Field(..., min_length=2, max_length=160)
    slug: str = Field(..., min_length=2, max_length=160, pattern=r"^[a-z0-9-]+$")
    organization: str = Field(..., min_length=2, max_length=180)
    description: Optional[str] = Field(default=None, max_length=4000)
    official_website: Optional[str] = Field(default=None, max_length=500)
    is_active: bool = True

    @field_validator('official_website')
    @classmethod
    def validate_website(cls, value):
        return validate_source_url(value) if value is not None else None


class ExaminationCreate(ExaminationBase):
    pass


class ExaminationUpdate(BaseModel):
    category_id: Optional[UUID] = None
    name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    slug: Optional[str] = Field(default=None, min_length=2, max_length=160, pattern=r"^[a-z0-9-]+$")
    organization: Optional[str] = Field(default=None, min_length=2, max_length=180)
    description: Optional[str] = Field(default=None, max_length=4000)
    official_website: Optional[str] = Field(default=None, max_length=500)
    is_active: Optional[bool] = None


class ExaminationOut(ExaminationBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime
    updated_at: datetime


VerificationStatus = Literal["draft", "verified", "archived"]


class ExamNotificationBase(BaseModel):
    examination_id: UUID
    recruitment_cycle: str = Field(..., min_length=2, max_length=120)
    notification_date: Optional[date] = None
    official_source_url: str = Field(..., min_length=8, max_length=500)
    verification_status: VerificationStatus = "draft"
    publication_status: Literal['draft', 'published', 'archived'] = 'draft'
    is_active: bool = True

    @model_validator(mode='after')
    def published_requires_verified(self):
        if self.publication_status == 'published' and self.verification_status != 'verified':
            raise ValueError('Only verified notifications can be published')
        return self

    @field_validator("official_source_url")
    @classmethod
    def validate_url(cls, val: str) -> str:
        return validate_source_url(val)


class ExamNotificationCreate(ExamNotificationBase):
    pass


class ExamNotificationUpdate(BaseModel):
    recruitment_cycle: Optional[str] = Field(default=None, min_length=2, max_length=120)
    notification_date: Optional[date] = None
    official_source_url: Optional[str] = Field(default=None, min_length=8, max_length=500)
    verification_status: Optional[VerificationStatus] = None
    publication_status: Optional[Literal['draft', 'published', 'archived']] = None
    is_active: Optional[bool] = None


class ExamNotificationOut(ExamNotificationBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    last_verified_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


DocumentType = Literal[
    "photograph",
    "signature",
    "thumb_impression",
    "handwritten_declaration",
    "certificate",
    "other",
]
DimensionUnit = Literal["px", "cm", "inch"]
UploadMethod = Literal["file_upload", "live_camera", "both"]


class DocumentRequirementBase(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    notification_id: UUID
    document_type: DocumentType
    min_file_size_bytes: int = Field(default=0, ge=0, le=104857600)
    max_file_size_bytes: int = Field(..., gt=0, le=104857600)
    min_width: Optional[float] = Field(default=None, gt=0)
    max_width: Optional[float] = Field(default=None, gt=0)
    min_height: Optional[float] = Field(default=None, gt=0)
    max_height: Optional[float] = Field(default=None, gt=0)
    dimension_unit: DimensionUnit = "px"
    dpi: Optional[int] = Field(default=None, ge=72, le=1200)
    allowed_formats: List[str] = Field(default_factory=lambda: ["jpg", "jpeg"])
    background_requirement: Optional[str] = Field(default=None, max_length=255)
    upload_method: UploadMethod = "file_upload"
    instructions: Optional[str] = Field(default=None, max_length=4000)
    is_active: bool = True

    @field_validator('allowed_formats')
    @classmethod
    def validate_formats(cls, values):
        normalized = list(dict.fromkeys(value.strip().lower() for value in values))
        if not normalized or any(value not in {'jpg', 'jpeg', 'png', 'webp', 'pdf'} for value in normalized):
            raise ValueError('Choose at least one supported format: jpg, jpeg, png, webp or pdf')
        return normalized

    @model_validator(mode="after")
    def validate_ranges(self):
        if self.max_file_size_bytes < self.min_file_size_bytes:
            raise ValueError("max_file_size_bytes must be >= min_file_size_bytes")
        if self.min_width and self.max_width and self.max_width < self.min_width:
            raise ValueError("max_width must be >= min_width")
        if self.min_height and self.max_height and self.max_height < self.min_height:
            raise ValueError("max_height must be >= min_height")
        return self


class DocumentRequirementCreate(DocumentRequirementBase):
    pass


class DocumentRequirementUpdate(BaseModel):
    document_type: Optional[DocumentType] = None
    min_file_size_bytes: Optional[int] = Field(default=None, ge=0, le=104857600)
    max_file_size_bytes: Optional[int] = Field(default=None, gt=0, le=104857600)
    min_width: Optional[float] = Field(default=None, gt=0)
    max_width: Optional[float] = Field(default=None, gt=0)
    min_height: Optional[float] = Field(default=None, gt=0)
    max_height: Optional[float] = Field(default=None, gt=0)
    dimension_unit: Optional[DimensionUnit] = None
    dpi: Optional[int] = Field(default=None, ge=72, le=1200)
    allowed_formats: Optional[List[str]] = None
    background_requirement: Optional[str] = Field(default=None, max_length=255)
    upload_method: Optional[UploadMethod] = None
    instructions: Optional[str] = Field(default=None, max_length=4000)
    is_active: Optional[bool] = None


class DocumentRequirementOut(DocumentRequirementBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime
    updated_at: datetime
