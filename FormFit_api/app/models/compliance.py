from datetime import date, datetime
from uuid import uuid4, UUID

from sqlalchemy import CheckConstraint, Date, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.types import GUID, UTCTimestamp


class PolicyDocument(Base):
    __tablename__ = "policy_documents"
    slug: Mapped[str] = mapped_column(String(32), primary_key=True)
    last_number: Mapped[int] = mapped_column(default=0)


class PolicyVersion(Base):
    __tablename__ = "policy_versions"
    __table_args__ = (UniqueConstraint("slug", "number"),)
    id: Mapped[UUID] = mapped_column(GUID(), primary_key=True, default=uuid4)
    slug: Mapped[str] = mapped_column(ForeignKey("policy_documents.slug"))
    number: Mapped[int]
    en: Mapped[str] = mapped_column(Text)
    hi: Mapped[str] = mapped_column(Text)
    effective: Mapped[date] = mapped_column(Date)
    published_at: Mapped[datetime | None] = mapped_column(UTCTimestamp())


class CookieEntry(Base):
    __tablename__ = "cookie_registry"
    name: Mapped[str] = mapped_column(String(80), primary_key=True)
    category: Mapped[str] = mapped_column(String(16))
    en: Mapped[str] = mapped_column(Text)
    hi: Mapped[str] = mapped_column(Text)
    lifetime: Mapped[str] = mapped_column(String(80))


class ConsentConfig(Base):
    __tablename__ = "consent_configuration"
    __table_args__ = (CheckConstraint("id = 1 AND days BETWEEN 1 AND 365"),)
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=False)
    days: Mapped[int]
    revision: Mapped[int]
    generation: Mapped[int]
