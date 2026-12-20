from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

ToolCategory = Literal["image", "pdf", "exam"]


class ToolBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    slug: str = Field(..., min_length=2, max_length=120, pattern=r"^[a-z0-9-]+$")
    category: ToolCategory
    description: Optional[str] = Field(default=None, max_length=2000)
    is_featured: bool = False
    is_active: bool = True


class ToolCreate(ToolBase):
    pass


class ToolUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    slug: Optional[str] = Field(default=None, min_length=2, max_length=120, pattern=r"^[a-z0-9-]+$")
    category: Optional[ToolCategory] = None
    description: Optional[str] = Field(default=None, max_length=2000)
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None


class ToolOut(ToolBase):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    created_at: datetime
    updated_at: datetime


class ToolUsageTrackRequest(BaseModel):
    tool_slug: str = Field(..., min_length=2, max_length=120)
    success: bool = True
