import uuid
from typing import Any, Dict, Optional

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import GUID, JSONBType, UTCTimestamp, utc_now


class Feedback(Base):
    """User feedback and contact messages."""

    __tablename__ = "feedback"
    __table_args__ = (
        CheckConstraint(
            "status IN ('new', 'reviewed', 'resolved', 'archived')",
            name="ck_feedback_status",
        ),
        Index("ix_feedback_status_created", "status", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    tool_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), ForeignKey("tools.id", ondelete="SET NULL"), nullable=True
    )
    subject: Mapped[str] = mapped_column(String(200), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="new")
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)

    tool = relationship("Tool", back_populates="feedback_items")


class SeoMetadata(Base):
    """Per-page SEO metadata managed from the admin dashboard."""

    __tablename__ = "seo_metadata"
    __table_args__ = (Index("ix_seo_metadata_slug", "page_slug", unique=True),)

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    page_slug: Mapped[str] = mapped_column(String(160), nullable=False, unique=True)
    meta_title: Mapped[str] = mapped_column(String(160), nullable=False)
    meta_description: Mapped[str] = mapped_column(Text, nullable=False)
    canonical_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    og_title: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    og_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )


class AdvertisementSlot(Base):
    """Configurable AdSense slot placements."""

    __tablename__ = "advertisement_slots"
    __table_args__ = (Index("ix_ad_slots_name", "slot_name", unique=True),)

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    slot_name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    page_location: Mapped[str] = mapped_column(String(120), nullable=False)
    provider_slot_id: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )


class SiteSetting(Base):
    """Key-value JSONB site configuration (announcements, flags, support email)."""

    __tablename__ = "site_settings"
    __table_args__ = (Index("ix_site_settings_key", "setting_key", unique=True),)

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    setting_key: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    setting_value: Mapped[Dict[str, Any]] = mapped_column(
        JSONBType(), nullable=False, default=dict
    )
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )


class AuditLog(Base):
    """Immutable audit trail of admin actions."""

    __tablename__ = "audit_logs"
    __table_args__ = (Index("ix_audit_logs_created", "created_at"),)

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    admin_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        GUID(), ForeignKey("admins.id", ondelete="SET NULL"), nullable=True
    )
    action: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_type: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_id: Mapped[Optional[uuid.UUID]] = mapped_column(GUID(), nullable=True)
    changes: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONBType(), nullable=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)

    admin = relationship("Admin", back_populates="audit_logs")
