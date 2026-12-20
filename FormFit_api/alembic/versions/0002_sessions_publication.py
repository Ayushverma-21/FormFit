"""Add durable sessions and draft-by-default publication without dropping data."""
from alembic import op
import sqlalchemy as sa
from app.db.types import GUID, UTCTimestamp

revision = '0002_sessions_publication'
down_revision = '0001_initial_schema'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('exam_notifications', sa.Column('publication_status', sa.String(32), nullable=False, server_default='draft'))
    op.create_check_constraint('ck_notification_publication', 'exam_notifications', "publication_status IN ('draft', 'published', 'archived')")
    op.create_check_constraint('ck_notification_published_verified', 'exam_notifications', "publication_status != 'published' OR (verification_status = 'verified' AND last_verified_at IS NOT NULL)")
    op.create_table('admin_sessions',
        sa.Column('id', GUID(), primary_key=True),
        sa.Column('admin_id', GUID(), sa.ForeignKey('admins.id', ondelete='CASCADE'), nullable=False),
        sa.Column('family_id', GUID(), nullable=False),
        sa.Column('refresh_token_hash', sa.String(64), nullable=False, unique=True),
        sa.Column('expires_at', UTCTimestamp(), nullable=False),
        sa.Column('revoked_at', UTCTimestamp(), nullable=True),
        sa.Column('created_at', UTCTimestamp(), nullable=False),
    )
    op.create_index('ix_admin_sessions_admin_id', 'admin_sessions', ['admin_id'])
    op.create_index('ix_admin_sessions_family_id', 'admin_sessions', ['family_id'])


def downgrade():
    raise RuntimeError('Destructive rollback is intentionally disabled; use an owner-reviewed recovery migration.')
