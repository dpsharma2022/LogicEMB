"""Add unique site visitor counter."""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "visitor_counter_001"
down_revision: Union[str, Sequence[str], None] = "81a887b7cd4a"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "site_visitors",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("visitor_key", sa.String(length=64), nullable=False),
        sa.Column("first_seen_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_site_visitors_id", "site_visitors", ["id"], unique=False)
    op.create_index("ix_site_visitors_visitor_key", "site_visitors", ["visitor_key"], unique=True)


def downgrade() -> None:
    op.drop_index("ix_site_visitors_visitor_key", table_name="site_visitors")
    op.drop_index("ix_site_visitors_id", table_name="site_visitors")
    op.drop_table("site_visitors")
