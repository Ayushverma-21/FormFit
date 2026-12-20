import uuid
from datetime import date
from typing import Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import GUID, UTCTimestamp, utc_now


class Tool(Base):
    """Registered FormFit utility tool metadata."""

    __tablename__ = "tools"
    __table_args__ = (
        CheckConstraint("category IN ('image', 'pdf', 'exam')", name="ck_tools_category"),
        Index("ix_tools_slug", "slug", unique=True),
        Index("ix_tools_category", "category"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    category: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )

    daily_usage = relationship(
        "ToolUsageDaily", back_populates="tool", cascade="all, delete-orphan"
    )
    feedback_items = relationship("Feedback", back_populates="tool")


class ToolUsageDaily(Base):
    """Anonymous daily aggregate usage counts per tool (never stores user files)."""

    __tablename__ = "tool_usage_daily"
    __table_args__ = (
        UniqueConstraint("tool_id", "usage_date", name="uq_tool_usage_date"),
        CheckConstraint("total_usage >= 0", name="ck_usage_total_nonneg"),
        CheckConstraint("successful_processing >= 0", name="ck_usage_success_nonneg"),
        CheckConstraint("failed_processing >= 0", name="ck_usage_fail_nonneg"),
        Index("ix_tool_usage_daily_date", "usage_date"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    tool_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("tools.id", ondelete="CASCADE"), nullable=False
    )
    usage_date: Mapped[date] = mapped_column(Date, nullable=False)
    total_usage: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    successful_processing: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    failed_processing: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    tool: Mapped["Tool"] = relationship("Tool", back_populates="daily_usage")
