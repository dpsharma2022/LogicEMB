"""Add database-backed tutorials CMS."""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "tutorials_cms_20261224"
down_revision: Union[str, Sequence[str], None] = "merge_visitor_counter_20261223"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "tutorials",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("slug", sa.String(length=280), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("category", sa.String(length=80), nullable=False),
        sa.Column("category_color", sa.String(length=160), nullable=False),
        sa.Column("read_time", sa.String(length=40), nullable=False),
        sa.Column("author", sa.String(length=160), nullable=False),
        sa.Column("difficulty", sa.String(length=32), nullable=False),
        sa.Column("image", sa.Text(), nullable=False),
        sa.Column("excerpt", sa.Text(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("tags", sa.JSON(), nullable=False),
        sa.Column("key_takeaways", sa.JSON(), nullable=False),
        sa.Column("code_snippet", sa.JSON(), nullable=True),
        sa.Column("is_published", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_tutorials_id", "tutorials", ["id"])
    op.create_index("ix_tutorials_slug", "tutorials", ["slug"], unique=True)
    op.create_index("ix_tutorials_category", "tutorials", ["category"])
    op.create_index("ix_tutorials_difficulty", "tutorials", ["difficulty"])
    op.create_index("ix_tutorials_is_published", "tutorials", ["is_published"])


def downgrade() -> None:
    op.drop_index("ix_tutorials_is_published", table_name="tutorials")
    op.drop_index("ix_tutorials_difficulty", table_name="tutorials")
    op.drop_index("ix_tutorials_category", table_name="tutorials")
    op.drop_index("ix_tutorials_slug", table_name="tutorials")
    op.drop_index("ix_tutorials_id", table_name="tutorials")
    op.drop_table("tutorials")
