import uuid
from datetime import date
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import GUID, JSONBType, UTCTimestamp, utc_now


class ExamCategory(Base):
    """Top-level examination grouping (e.g., SSC, Railways, UPSC, Banking)."""

    __tablename__ = "exam_categories"
    __table_args__ = (Index("ix_exam_categories_slug", "slug", unique=True),)

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )

    examinations: Mapped[List["Examination"]] = relationship(
        "Examination", back_populates="category", cascade="all, delete-orphan"
    )


class Examination(Base):
    """Specific government or entrance examination."""

    __tablename__ = "examinations"
    __table_args__ = (
        Index("ix_examinations_slug", "slug", unique=True),
        Index("ix_examinations_category_id", "category_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    category_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("exam_categories.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    slug: Mapped[str] = mapped_column(String(160), nullable=False, unique=True)
    organization: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    official_website: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )

    category: Mapped["ExamCategory"] = relationship("ExamCategory", back_populates="examinations")
    notifications: Mapped[List["ExamNotification"]] = relationship(
        "ExamNotification", back_populates="examination", cascade="all, delete-orphan"
    )


class ExamNotification(Base):
    """Specific recruitment cycle / notification for an examination."""

    __tablename__ = "exam_notifications"
    __table_args__ = (
        UniqueConstraint("examination_id", "recruitment_cycle", name="uq_exam_cycle"),
        CheckConstraint(
            "verification_status IN ('draft', 'verified', 'archived')",
            name="ck_exam_notifications_status",
        ),
        Index("ix_exam_notifications_exam_status", "examination_id", "verification_status"),
        CheckConstraint("publication_status IN ('draft', 'published', 'archived')", name='ck_notification_publication'),
        CheckConstraint("publication_status != 'published' OR (verification_status = 'verified' AND last_verified_at IS NOT NULL)", name='ck_notification_published_verified'),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    examination_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("examinations.id", ondelete="CASCADE"), nullable=False
    )
    recruitment_cycle: Mapped[str] = mapped_column(String(120), nullable=False)
    notification_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    official_source_url: Mapped[str] = mapped_column(String(500), nullable=False)
    verification_status: Mapped[str] = mapped_column(
        String(32), nullable=False, default="draft"
    )
    last_verified_at: Mapped[Optional[object]] = mapped_column(UTCTimestamp(), nullable=True)
    publication_status: Mapped[str] = mapped_column(String(32), nullable=False, default='draft', server_default='draft')
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )

    examination: Mapped["Examination"] = relationship("Examination", back_populates="notifications")
    requirements: Mapped[List["DocumentRequirement"]] = relationship(
        "DocumentRequirement", back_populates="notification", cascade="all, delete-orphan"
    )


class DocumentRequirement(Base):
    """Verified file size, dimension, and format rules for a specific document in a notification."""

    __tablename__ = "document_requirements"
    __table_args__ = (
        CheckConstraint(
            "document_type IN ('photograph', 'signature', 'thumb_impression', 'handwritten_declaration', 'certificate', 'other')",
            name="ck_doc_req_type",
        ),
        CheckConstraint("min_file_size_bytes >= 0", name="ck_doc_req_min_bytes"),
        CheckConstraint(
            "max_file_size_bytes >= min_file_size_bytes", name="ck_doc_req_max_bytes"
        ),
        CheckConstraint(
            "dimension_unit IN ('px', 'cm', 'inch')", name="ck_doc_req_unit"
        ),
        CheckConstraint(
            "upload_method IN ('file_upload', 'live_camera', 'both')",
            name="ck_doc_req_upload_method",
        ),
        CheckConstraint(
            "min_width IS NULL OR min_width > 0", name="ck_doc_req_min_w"
        ),
        CheckConstraint(
            "max_width IS NULL OR min_width IS NULL OR max_width >= min_width",
            name="ck_doc_req_max_w",
        ),
        CheckConstraint(
            "min_height IS NULL OR min_height > 0", name="ck_doc_req_min_h"
        ),
        CheckConstraint(
            "max_height IS NULL OR min_height IS NULL OR max_height >= min_height",
            name="ck_doc_req_max_h",
        ),
        Index("ix_document_requirements_notification", "notification_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    notification_id: Mapped[uuid.UUID] = mapped_column(
        GUID(), ForeignKey("exam_notifications.id", ondelete="CASCADE"), nullable=False
    )
    document_type: Mapped[str] = mapped_column(String(64), nullable=False)
    min_file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    max_file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    min_width: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    max_width: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    min_height: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    max_height: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)
    dimension_unit: Mapped[str] = mapped_column(String(16), nullable=False, default="px")
    dpi: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    allowed_formats: Mapped[list] = mapped_column(JSONBType(), nullable=False, default=list)
    background_requirement: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    upload_method: Mapped[str] = mapped_column(
        String(32), nullable=False, default="file_upload"
    )
    instructions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )

    notification: Mapped["ExamNotification"] = relationship(
        "ExamNotification", back_populates="requirements"
    )
