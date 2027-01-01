"""Add user avatar URL."""

from alembic import op
import sqlalchemy as sa

revision = "user_avatar_20270102"
down_revision = "admin_permissions_and_uploads_20270101"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("avatar_url", sa.String(length=500), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "avatar_url")
