"""Merge the site visitor counter migration into the main schema history."""

from typing import Sequence, Union


revision: str = "merge_visitor_counter_20261223"
down_revision: Union[str, Sequence[str], None] = ("a5cc29c8e4bd", "visitor_counter_001")
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
