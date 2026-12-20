"""Initial FormFit PostgreSQL schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-02 00:00:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from app.db.types import GUID, JSONBType, UTCTimestamp

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "admins",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("full_name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=32), nullable=False, server_default="super_admin"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("last_login_at", UTCTimestamp(), nullable=True),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.CheckConstraint("role IN ('super_admin', 'editor', 'reviewer')", name="ck_admins_role"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
    )
    op.create_index("ix_admins_email", "admins", ["email"], unique=True)

    op.create_table(
        "exam_categories",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("slug", sa.String(length=120), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("icon", sa.String(length=64), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_exam_categories_slug", "exam_categories", ["slug"], unique=True)

    op.create_table(
        "examinations",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("category_id", GUID(), nullable=False),
        sa.Column("name", sa.String(length=160), nullable=False),
        sa.Column("slug", sa.String(length=160), nullable=False),
        sa.Column("organization", sa.String(length=180), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("official_website", sa.String(length=500), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.ForeignKeyConstraint(["category_id"], ["exam_categories.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_examinations_slug", "examinations", ["slug"], unique=True)
    op.create_index("ix_examinations_category_id", "examinations", ["category_id"], unique=False)

    op.create_table(
        "exam_notifications",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("examination_id", GUID(), nullable=False),
        sa.Column("recruitment_cycle", sa.String(length=120), nullable=False),
        sa.Column("notification_date", sa.Date(), nullable=True),
        sa.Column("official_source_url", sa.String(length=500), nullable=False),
        sa.Column("verification_status", sa.String(length=32), nullable=False, server_default="draft"),
        sa.Column("last_verified_at", UTCTimestamp(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.CheckConstraint(
            "verification_status IN ('draft', 'verified', 'archived')",
            name="ck_exam_notifications_status",
        ),
        sa.ForeignKeyConstraint(["examination_id"], ["examinations.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("examination_id", "recruitment_cycle", name="uq_exam_cycle"),
    )
    op.create_index(
        "ix_exam_notifications_exam_status",
        "exam_notifications",
        ["examination_id", "verification_status"],
        unique=False,
    )

    op.create_table(
        "document_requirements",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("notification_id", GUID(), nullable=False),
        sa.Column("document_type", sa.String(length=64), nullable=False),
        sa.Column("min_file_size_bytes", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("max_file_size_bytes", sa.Integer(), nullable=False),
        sa.Column("min_width", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("max_width", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("min_height", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("max_height", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("dimension_unit", sa.String(length=16), nullable=False, server_default="px"),
        sa.Column("dpi", sa.Integer(), nullable=True),
        sa.Column("allowed_formats", JSONBType(), nullable=False),
        sa.Column("background_requirement", sa.String(length=255), nullable=True),
        sa.Column("upload_method", sa.String(length=32), nullable=False, server_default="file_upload"),
        sa.Column("instructions", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.CheckConstraint(
            "document_type IN ('photograph', 'signature', 'thumb_impression', 'handwritten_declaration', 'certificate', 'other')",
            name="ck_doc_req_type",
        ),
        sa.CheckConstraint("min_file_size_bytes >= 0", name="ck_doc_req_min_bytes"),
        sa.CheckConstraint("max_file_size_bytes >= min_file_size_bytes", name="ck_doc_req_max_bytes"),
        sa.CheckConstraint("dimension_unit IN ('px', 'cm', 'inch')", name="ck_doc_req_unit"),
        sa.CheckConstraint("upload_method IN ('file_upload', 'live_camera', 'both')", name="ck_doc_req_upload_method"),
        sa.CheckConstraint("min_width IS NULL OR min_width > 0", name="ck_doc_req_min_w"),
        sa.CheckConstraint("max_width IS NULL OR min_width IS NULL OR max_width >= min_width", name="ck_doc_req_max_w"),
        sa.CheckConstraint("min_height IS NULL OR min_height > 0", name="ck_doc_req_min_h"),
        sa.CheckConstraint("max_height IS NULL OR min_height IS NULL OR max_height >= min_height", name="ck_doc_req_max_h"),
        sa.ForeignKeyConstraint(["notification_id"], ["exam_notifications.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_document_requirements_notification", "document_requirements", ["notification_id"], unique=False)

    op.create_table(
        "tools",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("slug", sa.String(length=120), nullable=False),
        sa.Column("category", sa.String(length=32), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("is_featured", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.CheckConstraint("category IN ('image', 'pdf', 'exam')", name="ck_tools_category"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_tools_slug", "tools", ["slug"], unique=True)
    op.create_index("ix_tools_category", "tools", ["category"], unique=False)

    op.create_table(
        "tool_usage_daily",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("tool_id", GUID(), nullable=False),
        sa.Column("usage_date", sa.Date(), nullable=False),
        sa.Column("total_usage", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("successful_processing", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("failed_processing", sa.Integer(), nullable=False, server_default="0"),
        sa.CheckConstraint("total_usage >= 0", name="ck_usage_total_nonneg"),
        sa.CheckConstraint("successful_processing >= 0", name="ck_usage_success_nonneg"),
        sa.CheckConstraint("failed_processing >= 0", name="ck_usage_fail_nonneg"),
        sa.ForeignKeyConstraint(["tool_id"], ["tools.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("tool_id", "usage_date", name="uq_tool_usage_date"),
    )
    op.create_index("ix_tool_usage_daily_date", "tool_usage_daily", ["usage_date"], unique=False)

    op.create_table(
        "feedback",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("tool_id", GUID(), nullable=True),
        sa.Column("subject", sa.String(length=200), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False, server_default="new"),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.CheckConstraint("status IN ('new', 'reviewed', 'resolved', 'archived')", name="ck_feedback_status"),
        sa.ForeignKeyConstraint(["tool_id"], ["tools.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_feedback_status_created", "feedback", ["status", "created_at"], unique=False)

    op.create_table(
        "seo_metadata",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("page_slug", sa.String(length=160), nullable=False),
        sa.Column("meta_title", sa.String(length=160), nullable=False),
        sa.Column("meta_description", sa.Text(), nullable=False),
        sa.Column("canonical_url", sa.String(length=500), nullable=True),
        sa.Column("og_title", sa.String(length=160), nullable=True),
        sa.Column("og_description", sa.Text(), nullable=True),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("page_slug"),
    )
    op.create_index("ix_seo_metadata_slug", "seo_metadata", ["page_slug"], unique=True)

    op.create_table(
        "advertisement_slots",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("slot_name", sa.String(length=120), nullable=False),
        sa.Column("page_location", sa.String(length=120), nullable=False),
        sa.Column("provider_slot_id", sa.String(length=120), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slot_name"),
    )
    op.create_index("ix_ad_slots_name", "advertisement_slots", ["slot_name"], unique=True)

    op.create_table(
        "site_settings",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("setting_key", sa.String(length=120), nullable=False),
        sa.Column("setting_value", JSONBType(), nullable=False),
        sa.Column("updated_at", UTCTimestamp(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("setting_key"),
    )
    op.create_index("ix_site_settings_key", "site_settings", ["setting_key"], unique=True)

    op.create_table(
        "audit_logs",
        sa.Column("id", GUID(), nullable=False),
        sa.Column("admin_id", GUID(), nullable=True),
        sa.Column("action", sa.String(length=64), nullable=False),
        sa.Column("entity_type", sa.String(length=64), nullable=False),
        sa.Column("entity_id", GUID(), nullable=True),
        sa.Column("changes", JSONBType(), nullable=True),
        sa.Column("created_at", UTCTimestamp(), nullable=False),
        sa.ForeignKeyConstraint(["admin_id"], ["admins.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_audit_logs_created", "audit_logs", ["created_at"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_audit_logs_created", table_name="audit_logs")
    op.drop_table("audit_logs")
    op.drop_index("ix_site_settings_key", table_name="site_settings")
    op.drop_table("site_settings")
    op.drop_index("ix_ad_slots_name", table_name="advertisement_slots")
    op.drop_table("advertisement_slots")
    op.drop_index("ix_seo_metadata_slug", table_name="seo_metadata")
    op.drop_table("seo_metadata")
    op.drop_index("ix_feedback_status_created", table_name="feedback")
    op.drop_table("feedback")
    op.drop_index("ix_tool_usage_daily_date", table_name="tool_usage_daily")
    op.drop_table("tool_usage_daily")
    op.drop_index("ix_tools_category", table_name="tools")
    op.drop_index("ix_tools_slug", table_name="tools")
    op.drop_table("tools")
    op.drop_index("ix_document_requirements_notification", table_name="document_requirements")
    op.drop_table("document_requirements")
    op.drop_index("ix_exam_notifications_exam_status", table_name="exam_notifications")
    op.drop_table("exam_notifications")
    op.drop_index("ix_examinations_category_id", table_name="examinations")
    op.drop_index("ix_examinations_slug", table_name="examinations")
    op.drop_table("examinations")
    op.drop_index("ix_exam_categories_slug", table_name="exam_categories")
    op.drop_table("exam_categories")
    op.drop_index("ix_admins_email", table_name="admins")
    op.drop_table("admins")
