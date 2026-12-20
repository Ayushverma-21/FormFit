import uuid
from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.types import GUID, UTCTimestamp, utc_now


class Admin(Base):
    """Administrator account for managing exam presets, tools, SEO, and site settings."""

    __tablename__ = "admins"
    __table_args__ = (
        CheckConstraint("role IN ('super_admin', 'editor', 'reviewer')", name="ck_admins_role"),
        Index("ix_admins_email", "email", unique=True),
    )

    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="super_admin")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    last_login_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
    updated_at: Mapped[object] = mapped_column(
        UTCTimestamp(), nullable=False, default=utc_now, onupdate=utc_now
    )

    audit_logs = relationship("AuditLog", back_populates="admin")


class AdminSession(Base):
    __tablename__ = 'admin_sessions'
    id: Mapped[uuid.UUID] = mapped_column(GUID(), primary_key=True, default=uuid.uuid4)
    admin_id: Mapped[uuid.UUID] = mapped_column(GUID(), ForeignKey('admins.id', ondelete='CASCADE'), nullable=False, index=True)
    family_id: Mapped[uuid.UUID] = mapped_column(GUID(), nullable=False, index=True)
    refresh_token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    expires_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False)
    revoked_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=True)
    created_at: Mapped[object] = mapped_column(UTCTimestamp(), nullable=False, default=utc_now)
