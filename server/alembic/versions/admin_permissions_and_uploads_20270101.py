"""Add per-admin permissions and DB-backed image uploads."""

from alembic import op
import sqlalchemy as sa

revision = "admin_permissions_and_uploads_20270101"
down_revision = "super_admin_role_20270101"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("permissions", sa.JSON(), nullable=True))
    op.create_table(
        "uploaded_images",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("filename", sa.String(length=255), nullable=False),
        sa.Column("content_type", sa.String(length=100), nullable=False),
        sa.Column("size", sa.Integer(), nullable=False),
        sa.Column("data", sa.LargeBinary(), nullable=False),
        sa.Column(
            "uploaded_by_id",
            sa.Integer(),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("ix_uploaded_images_id", "uploaded_images", ["id"])


def downgrade() -> None:
    op.drop_index("ix_uploaded_images_id", table_name="uploaded_images")
    op.drop_table("uploaded_images")
    op.drop_column("users", "permissions")
