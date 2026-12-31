"""Move the existing navigation topics into the category table."""

from datetime import datetime, timezone

from alembic import op
import sqlalchemy as sa

revision = "seed_existing_topics_20270101"
down_revision = "community_discussions_20261230"
branch_labels = None
depends_on = None


TOPICS = [
    ("Python", "python"),
    ("JavaScript", "javascript"),
    ("Java", "java"),
    ("C", "c"),
    ("C++", "cpp"),
    ("C#", "csharp"),
    ("SQL", "sql"),
    ("Embedded Systems", "embedded"),
    ("PCB Design", "pcb-design"),
    ("Microcontrollers", "microcontrollers"),
    ("Electronics", "electronics"),
]


def upgrade() -> None:
    categories = sa.table(
        "categories",
        sa.column("name", sa.String()),
        sa.column("slug", sa.String()),
        sa.column("description", sa.String()),
        sa.column("parent_id", sa.Integer()),
        sa.column("is_active", sa.Boolean()),
        sa.column("created_at", sa.DateTime(timezone=True)),
        sa.column("updated_at", sa.DateTime(timezone=True)),
    )
    connection = op.get_bind()
    existing_slugs = set(connection.execute(sa.select(categories.c.slug)).scalars())
    now = datetime.now(timezone.utc)
    rows = [
        {"name": name, "slug": slug, "description": None, "parent_id": None, "is_active": True, "created_at": now, "updated_at": now}
        for name, slug in TOPICS
        if slug not in existing_slugs
    ]
    if rows:
        op.bulk_insert(categories, rows)


def downgrade() -> None:
    # Keep category records because admins may have edited or attached content to them.
    pass
