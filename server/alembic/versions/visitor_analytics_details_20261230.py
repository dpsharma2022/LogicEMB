"""Store consented, anonymous visitor context."""

from alembic import op
import sqlalchemy as sa

revision = "visitor_analytics_20261230"
down_revision = "tutorials_cms_20261224"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("site_visitors", sa.Column("landing_page", sa.String(length=500), nullable=True))
    op.add_column("site_visitors", sa.Column("referrer", sa.String(length=500), nullable=True))
    op.add_column("site_visitors", sa.Column("browser", sa.String(length=120), nullable=True))
    op.add_column("site_visitors", sa.Column("language", sa.String(length=80), nullable=True))
    op.add_column("site_visitors", sa.Column("timezone", sa.String(length=100), nullable=True))
    op.add_column("site_visitors", sa.Column("screen_size", sa.String(length=40), nullable=True))


def downgrade() -> None:
    op.drop_column("site_visitors", "screen_size")
    op.drop_column("site_visitors", "timezone")
    op.drop_column("site_visitors", "language")
    op.drop_column("site_visitors", "browser")
    op.drop_column("site_visitors", "referrer")
    op.drop_column("site_visitors", "landing_page")
