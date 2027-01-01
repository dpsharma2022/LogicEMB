"""Promote the configured admin account to the super_admin role.

The admin panel now operates as a "super admin" and is the only role allowed to
create or delete other admin accounts. The account identified by
``settings.ADMIN_EMAIL`` is promoted here.
"""

from alembic import op
import sqlalchemy as sa

from app.core.config import settings

revision = "super_admin_role_20270101"
down_revision = "seed_existing_topics_20270101"
branch_labels = None
depends_on = None


def _users_table():
    return sa.table(
        "users",
        sa.column("email", sa.String()),
        sa.column("role", sa.String()),
    )


def upgrade() -> None:
    admin_email = settings.ADMIN_EMAIL.lower().strip()
    users = _users_table()
    op.get_bind().execute(
        users.update()
        .where(sa.func.lower(users.c.email) == admin_email)
        .values(role="super_admin")
    )


def downgrade() -> None:
    admin_email = settings.ADMIN_EMAIL.lower().strip()
    users = _users_table()
    op.get_bind().execute(
        users.update()
        .where(sa.func.lower(users.c.email) == admin_email)
        .values(role="admin")
    )
