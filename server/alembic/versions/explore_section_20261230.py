"""Add admin managed navbar Explore links."""

from alembic import op
import sqlalchemy as sa

revision = "explore_section_20261230"
down_revision = "visitor_analytics_20261230"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "explore_sections",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("items", sa.JSON(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("explore_sections")
