"""Versioned bilingual policies and non-identifying consent settings."""
from alembic import op
import sqlalchemy as sa
from app.db.types import GUID, UTCTimestamp

revision = '0003_compliance'
down_revision = '0002_sessions_publication'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('policy_documents',
        sa.Column('slug', sa.String(32), primary_key=True),
        sa.Column('last_number', sa.Integer, nullable=False))
    op.create_table('policy_versions',
        sa.Column('id', GUID(), primary_key=True),
        sa.Column('slug', sa.String(32), sa.ForeignKey('policy_documents.slug'), nullable=False),
        sa.Column('number', sa.Integer, nullable=False),
        sa.Column('en', sa.Text, nullable=False),
        sa.Column('hi', sa.Text, nullable=False),
        sa.Column('effective', sa.Date, nullable=False),
        sa.Column('published_at', UTCTimestamp()),
        sa.UniqueConstraint('slug', 'number'))
    op.create_table('cookie_registry',
        sa.Column('name', sa.String(80), primary_key=True),
        sa.Column('category', sa.String(16), nullable=False),
        sa.Column('en', sa.Text, nullable=False),
        sa.Column('hi', sa.Text, nullable=False),
        sa.Column('lifetime', sa.String(80), nullable=False))
    op.create_table('consent_configuration',
        sa.Column('id', sa.Integer, primary_key=True, autoincrement=False),
        sa.Column('days', sa.Integer, nullable=False),
        sa.Column('revision', sa.Integer, nullable=False),
        sa.Column('generation', sa.Integer, nullable=False),
        sa.CheckConstraint('id = 1 AND days BETWEEN 1 AND 365'))
    op.execute("INSERT INTO consent_configuration VALUES (1, 180, 0, 0)")


def downgrade():
    for table in ('cookie_registry', 'policy_versions', 'policy_documents', 'consent_configuration'):
        op.drop_table(table)
