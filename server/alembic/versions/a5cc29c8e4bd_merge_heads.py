"""merge heads

Revision ID: a5cc29c8e4bd
Revises: 3ca1261d5979, career_tables_001
Create Date: 2026-12-15 13:54:49.282856

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a5cc29c8e4bd'
down_revision: Union[str, Sequence[str], None] = ('3ca1261d5979', 'career_tables_001')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
